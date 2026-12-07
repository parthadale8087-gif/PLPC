-- ==============================================================================
-- PLPC Migration 0002: Triggers, Atomic ID Generators & Financial Calculations
-- ==============================================================================

-- 1. Standard updated_at timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'classes', 'batches', 'profiles', 'teachers', 'admission_applications',
    'students', 'fee_structures', 'student_fees', 'fee_installments',
    'fee_transactions', 'attendance_sessions', 'attendance_records',
    'study_materials', 'announcements'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- 2. Enforce safe defaults on public admission applications (cannot self-approve)
CREATE OR REPLACE FUNCTION public.enforce_admission_application_defaults()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- If submitted by anon or non-admin authenticated user, force pending status
  IF auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  ) THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NULL AND current_user IN ('service_role', 'postgres', 'supabase_admin') THEN
    RETURN NEW;
  END IF;

  NEW.status := 'pending';
  NEW.reviewed_by := NULL;
  NEW.reviewed_at := NULL;
  NEW.rejection_reason := NULL;
  NEW.admin_notes := NULL;
  NEW.created_student_id := NULL;
  IF NEW.application_number IS NULL OR NEW.application_number = '' THEN
    NEW.application_number := 'PLPC-APP-' || to_char(CURRENT_DATE, 'YYYY') || '-' || upper(substring(replace(gen_random_uuid()::TEXT, '-', '') FROM 1 FOR 6));
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_admission_defaults ON public.admission_applications;
CREATE TRIGGER trg_admission_defaults
  BEFORE INSERT ON public.admission_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_admission_application_defaults();

-- 3. Prevent non-admin privilege escalation on profiles
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_is_admin BOOLEAN := FALSE;
BEGIN
  -- Service role / postgres superuser bypasses when auth.uid() is null
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  ) INTO v_caller_is_admin;

  IF NOT v_caller_is_admin THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Forbidden: users cannot modify their own role';
    END IF;
    IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'Forbidden: users cannot modify account activation status';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Forbidden: profile id is immutable';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_no_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_no_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- 4. Atomic Student ID generator: e.g. PLPC-2026-0001
CREATE OR REPLACE FUNCTION public.generate_student_code(p_academic_year TEXT DEFAULT '2026-27')
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_year_prefix TEXT;
  v_seq INTEGER;
BEGIN
  v_year_prefix := COALESCE(substring(p_academic_year FROM '([0-9]{4})'), to_char(CURRENT_DATE, 'YYYY'));

  INSERT INTO public.student_code_counters (academic_year_prefix, last_seq)
  VALUES (v_year_prefix, 1)
  ON CONFLICT (academic_year_prefix)
  DO UPDATE SET last_seq = public.student_code_counters.last_seq + 1
  RETURNING last_seq INTO v_seq;

  RETURN format('PLPC-%s-%s', v_year_prefix, lpad(v_seq::TEXT, 4, '0'));
END;
$$;

-- 5. Atomic Receipt Number generator: e.g. PLPC-RCP-2026-00001
CREATE OR REPLACE FUNCTION public.generate_receipt_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_year_key TEXT;
  v_seq INTEGER;
BEGIN
  v_year_key := to_char(CURRENT_DATE, 'YYYY');

  INSERT INTO public.receipt_number_counters (year_key, last_seq)
  VALUES (v_year_key, 1)
  ON CONFLICT (year_key)
  DO UPDATE SET last_seq = public.receipt_number_counters.last_seq + 1
  RETURNING last_seq INTO v_seq;

  RETURN format('PLPC-RCP-%s-%s', v_year_key, lpad(v_seq::TEXT, 5, '0'));
END;
$$;

-- 6. Automatically assign receipt number when a transaction becomes verified
CREATE OR REPLACE FUNCTION public.assign_receipt_number_on_verify()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'verified' AND NEW.transaction_type = 'payment' THEN
    IF NEW.receipt_number IS NULL OR NEW.receipt_number = '' THEN
      NEW.receipt_number := public.generate_receipt_number();
    END IF;
    IF NEW.verified_at IS NULL THEN
      NEW.verified_at := NOW();
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_fee_tx_assign_receipt ON public.fee_transactions;
CREATE TRIGGER trg_fee_tx_assign_receipt
  BEFORE INSERT OR UPDATE OF status ON public.fee_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_receipt_number_on_verify();

-- 7. Recalculate student_fees & installment allocations automatically
-- Remaining Fees = Total Fees - Verified Payments - Approved Adjustments
-- Never counts failed or pending transactions as verified payments.
CREATE OR REPLACE FUNCTION public.recalculate_student_fee(p_student_fee_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fee RECORD;
  v_verified NUMERIC(12, 2);
  v_refunded NUMERIC(12, 2);
  v_remaining NUMERIC(12, 2);
  v_credit_pool NUMERIC(12, 2);
  v_inst RECORD;
  v_alloc NUMERIC(12, 2);
  v_inst_status TEXT;
  v_has_overdue BOOLEAN := FALSE;
  v_next_due DATE := NULL;
  v_overall_status TEXT;
BEGIN
  SELECT * INTO v_fee FROM public.student_fees WHERE id = p_student_fee_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT COALESCE(SUM(amount), 0)
  INTO v_verified
  FROM public.fee_transactions
  WHERE student_fee_id = p_student_fee_id
    AND transaction_type = 'payment'
    AND status = 'verified';

  SELECT COALESCE(SUM(amount), 0)
  INTO v_refunded
  FROM public.fee_transactions
  WHERE student_fee_id = p_student_fee_id
    AND transaction_type = 'refund'
    AND status = 'verified';

  v_verified := GREATEST(0, v_verified - v_refunded);
  v_remaining := GREATEST(0, v_fee.total_fees - v_verified - v_fee.approved_adjustments);
  v_credit_pool := v_verified + v_fee.approved_adjustments;

  FOR v_inst IN
    SELECT * FROM public.fee_installments
    WHERE student_fee_id = p_student_fee_id
    ORDER BY installment_number ASC
  LOOP
    v_alloc := LEAST(v_inst.amount, GREATEST(0, v_credit_pool));
    v_credit_pool := GREATEST(0, v_credit_pool - v_alloc);

    IF v_alloc >= v_inst.amount THEN
      v_inst_status := 'paid';
    ELSIF v_inst.due_date < CURRENT_DATE THEN
      v_inst_status := 'overdue';
      v_has_overdue := TRUE;
      IF v_next_due IS NULL THEN
        v_next_due := v_inst.due_date;
      END IF;
    ELSIF v_alloc > 0 THEN
      v_inst_status := 'partial';
      IF v_next_due IS NULL THEN
        v_next_due := v_inst.due_date;
      END IF;
    ELSE
      v_inst_status := 'pending';
      IF v_next_due IS NULL THEN
        v_next_due := v_inst.due_date;
      END IF;
    END IF;

    UPDATE public.fee_installments
    SET paid_amount = v_alloc,
        status = v_inst_status
    WHERE id = v_inst.id;
  END LOOP;

  IF v_next_due IS NULL AND v_remaining > 0 THEN
    v_next_due := v_fee.next_due_date;
  END IF;

  IF v_remaining <= 0 THEN
    v_overall_status := 'paid';
    v_next_due := NULL;
  ELSIF v_has_overdue OR (v_next_due IS NOT NULL AND v_next_due < CURRENT_DATE) THEN
    v_overall_status := 'overdue';
  ELSIF v_verified > 0 OR v_fee.approved_adjustments > 0 THEN
    v_overall_status := 'partially_paid';
  ELSE
    v_overall_status := 'unpaid';
  END IF;

  UPDATE public.student_fees
  SET verified_payments = v_verified,
      remaining_fees = v_remaining,
      status = v_overall_status,
      next_due_date = v_next_due
  WHERE id = p_student_fee_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_recalculate_fee_on_tx()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalculate_student_fee(OLD.student_fee_id);
    RETURN OLD;
  END IF;

  PERFORM public.recalculate_student_fee(NEW.student_fee_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_fee_tx_recalculate ON public.fee_transactions;
CREATE TRIGGER trg_fee_tx_recalculate
  AFTER INSERT OR UPDATE OR DELETE ON public.fee_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_recalculate_fee_on_tx();

CREATE OR REPLACE FUNCTION public.trg_recalculate_fee_on_base_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (
    OLD.total_fees IS DISTINCT FROM NEW.total_fees
    OR OLD.approved_adjustments IS DISTINCT FROM NEW.approved_adjustments
  ) THEN
    PERFORM public.recalculate_student_fee(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_student_fees_base_change ON public.student_fees;
CREATE TRIGGER trg_student_fees_base_change
  AFTER UPDATE OF total_fees, approved_adjustments ON public.student_fees
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_recalculate_fee_on_base_change();
