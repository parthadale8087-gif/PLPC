-- ==============================================================================
-- PLPC Migration 0003: Row Level Security (RLS) & Storage Bucket Policies
-- Strict Separation:
--   - Teachers CANNOT access any fees, transactions, or admission financial records.
--   - Students ONLY see their own fees, transactions, and attendance records.
--   - Teachers ONLY take attendance & view students in their assigned batches.
--   - Nobody can self-assign roles or self-approve admissions.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Security Definer Helper Functions
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles
  WHERE id = auth.uid() AND is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() = 'admin', FALSE);
$$;

CREATE OR REPLACE FUNCTION public.current_teacher_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.id FROM public.teachers t
  JOIN public.profiles p ON p.id = t.profile_id
  WHERE t.profile_id = auth.uid()
    AND t.is_active = TRUE
    AND p.is_active = TRUE
    AND p.role = 'teacher'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_student_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id FROM public.students s
  JOIN public.profiles p ON p.id = s.profile_id
  WHERE s.profile_id = auth.uid()
    AND s.is_active = TRUE
    AND p.is_active = TRUE
    AND p.role = 'student'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.teacher_assigned_to_batch(p_batch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teacher_assignments ta
    WHERE ta.teacher_id = public.current_teacher_id()
      AND ta.batch_id = p_batch_id
  );
$$;

CREATE OR REPLACE FUNCTION public.teacher_assigned_to_batch_subject(p_batch_id UUID, p_subject_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teacher_assignments ta
    WHERE ta.teacher_id = public.current_teacher_id()
      AND ta.batch_id = p_batch_id
      AND ta.subject_id = p_subject_id
  );
$$;

-- ------------------------------------------------------------------------------
-- 2. Enable RLS on Every Table
-- ------------------------------------------------------------------------------
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_code_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipt_number_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 3. Academic Catalog Policies (classes, batches, subjects)
-- ------------------------------------------------------------------------------
CREATE POLICY "Public can view active classes"
  ON public.classes FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admin manages classes"
  ON public.classes FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public can view active batches"
  ON public.batches FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admin manages batches"
  ON public.batches FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public can view active subjects"
  ON public.subjects FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admin manages subjects"
  ON public.subjects FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 4. Profiles & Teachers Policies
-- ------------------------------------------------------------------------------
CREATE POLICY "Users read own profile and admin reads all"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users update own profile safely and admin updates all"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

CREATE POLICY "Only admin inserts or deletes profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Only admin deletes profiles"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

CREATE POLICY "Teacher reads own record and admin reads all teachers"
  ON public.teachers FOR SELECT
  USING (profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "Only admin manages teachers"
  ON public.teachers FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Teacher reads own assignments and admin reads all"
  ON public.teacher_assignments FOR SELECT
  USING (teacher_id = public.current_teacher_id() OR public.is_admin());

CREATE POLICY "Only admin manages teacher assignments"
  ON public.teacher_assignments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 5. Admission Applications & Students Policies
-- ------------------------------------------------------------------------------
CREATE POLICY "Public can submit pending admission applications"
  ON public.admission_applications FOR INSERT
  WITH CHECK (status = 'pending');

CREATE POLICY "Only admin reads admission applications"
  ON public.admission_applications FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Only admin updates admission applications"
  ON public.admission_applications FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Only admin deletes admission applications"
  ON public.admission_applications FOR DELETE
  USING (public.is_admin());

CREATE POLICY "Students read own record, assigned teachers read batch students, admin reads all"
  ON public.students FOR SELECT
  USING (
    profile_id = auth.uid()
    OR public.is_admin()
    OR public.teacher_assigned_to_batch(batch_id)
  );

CREATE POLICY "Only admin manages students"
  ON public.students FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 6. Fees & Payments Policies (Teachers STRICTLY Excluded)
-- ------------------------------------------------------------------------------
CREATE POLICY "Students and admin view fee structures"
  ON public.fee_structures FOR SELECT
  USING (
    public.is_admin()
    OR (public.current_user_role() = 'student' AND is_active = TRUE)
  );

CREATE POLICY "Only admin manages fee structures"
  ON public.fee_structures FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Student sees own fee summary and admin sees all"
  ON public.student_fees FOR SELECT
  USING (
    public.is_admin()
    OR student_id = public.current_student_id()
  );

CREATE POLICY "Only admin manages student fees"
  ON public.student_fees FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Student sees own installments and admin sees all"
  ON public.fee_installments FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.student_fees sf
      WHERE sf.id = fee_installments.student_fee_id
        AND sf.student_id = public.current_student_id()
    )
  );

CREATE POLICY "Only admin manages fee installments"
  ON public.fee_installments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Student sees own fee transactions and admin sees all"
  ON public.fee_transactions FOR SELECT
  USING (
    public.is_admin()
    OR student_id = public.current_student_id()
  );

CREATE POLICY "Only admin inserts or updates fee transactions directly"
  ON public.fee_transactions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Only admin views payment webhook events"
  ON public.payment_webhook_events FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Only admin views and inserts fee audit logs"
  ON public.fee_audit_logs FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Only admin inserts fee audit logs"
  ON public.fee_audit_logs FOR INSERT
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 7. Attendance Policies
-- ------------------------------------------------------------------------------
CREATE POLICY "View attendance sessions by role and assignment"
  ON public.attendance_sessions FOR SELECT
  USING (
    public.is_admin()
    OR public.teacher_assigned_to_batch_subject(batch_id, subject_id)
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = public.current_student_id()
        AND s.batch_id = attendance_sessions.batch_id
    )
  );

CREATE POLICY "Admin or assigned teacher creates attendance sessions"
  ON public.attendance_sessions FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR public.teacher_assigned_to_batch_subject(batch_id, subject_id)
  );

CREATE POLICY "Admin or assigned teacher updates attendance sessions"
  ON public.attendance_sessions FOR UPDATE
  USING (
    public.is_admin()
    OR public.teacher_assigned_to_batch_subject(batch_id, subject_id)
  )
  WITH CHECK (
    public.is_admin()
    OR public.teacher_assigned_to_batch_subject(batch_id, subject_id)
  );

CREATE POLICY "Only admin deletes attendance sessions"
  ON public.attendance_sessions FOR DELETE
  USING (public.is_admin());

CREATE POLICY "View attendance records: own student, assigned teacher, or admin"
  ON public.attendance_records FOR SELECT
  USING (
    public.is_admin()
    OR student_id = public.current_student_id()
    OR EXISTS (
      SELECT 1 FROM public.attendance_sessions ses
      WHERE ses.id = attendance_records.session_id
        AND public.teacher_assigned_to_batch_subject(ses.batch_id, ses.subject_id)
    )
  );

CREATE POLICY "Admin or assigned teacher marks attendance records"
  ON public.attendance_records FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.attendance_sessions ses
      WHERE ses.id = attendance_records.session_id
        AND public.teacher_assigned_to_batch_subject(ses.batch_id, ses.subject_id)
    )
  );

CREATE POLICY "Admin or assigned teacher updates attendance records"
  ON public.attendance_records FOR UPDATE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.attendance_sessions ses
      WHERE ses.id = attendance_records.session_id
        AND public.teacher_assigned_to_batch_subject(ses.batch_id, ses.subject_id)
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.attendance_sessions ses
      WHERE ses.id = attendance_records.session_id
        AND public.teacher_assigned_to_batch_subject(ses.batch_id, ses.subject_id)
    )
  );

CREATE POLICY "Only admin deletes attendance records"
  ON public.attendance_records FOR DELETE
  USING (public.is_admin());

CREATE POLICY "Admin and assigned teacher view attendance audit logs"
  ON public.attendance_audit_logs FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.attendance_sessions ses
      WHERE ses.id = attendance_audit_logs.session_id
        AND public.teacher_assigned_to_batch_subject(ses.batch_id, ses.subject_id)
    )
  );

CREATE POLICY "Admin and assigned teacher append attendance audit logs"
  ON public.attendance_audit_logs FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.attendance_sessions ses
      WHERE ses.id = attendance_audit_logs.session_id
        AND public.teacher_assigned_to_batch_subject(ses.batch_id, ses.subject_id)
    )
  );

-- ------------------------------------------------------------------------------
-- 8. Study Materials & Announcements Policies
-- ------------------------------------------------------------------------------
CREATE POLICY "Authorized users view permitted study materials"
  ON public.study_materials FOR SELECT
  USING (
    public.is_admin()
    OR (
      uploaded_by = auth.uid() AND public.current_user_role() = 'teacher'
    )
    OR (
      batch_id IS NOT NULL AND public.teacher_assigned_to_batch_subject(batch_id, subject_id)
    )
    OR (
      is_published = TRUE
      AND EXISTS (
        SELECT 1 FROM public.students s
        WHERE s.id = public.current_student_id()
          AND s.class_id = study_materials.class_id
          AND (study_materials.batch_id IS NULL OR study_materials.batch_id = s.batch_id)
      )
    )
  );

CREATE POLICY "Admin or assigned teacher uploads study materials"
  ON public.study_materials FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      public.current_user_role() = 'teacher'
      AND uploaded_by = auth.uid()
      AND batch_id IS NOT NULL
      AND public.teacher_assigned_to_batch_subject(batch_id, subject_id)
    )
  );

CREATE POLICY "Admin or uploading assigned teacher deletes or edits study materials"
  ON public.study_materials FOR UPDATE
  USING (
    public.is_admin()
    OR (uploaded_by = auth.uid() AND public.current_user_role() = 'teacher')
  )
  WITH CHECK (
    public.is_admin()
    OR (uploaded_by = auth.uid() AND public.current_user_role() = 'teacher')
  );

CREATE POLICY "Admin or uploading teacher deletes study materials"
  ON public.study_materials FOR DELETE
  USING (
    public.is_admin()
    OR (uploaded_by = auth.uid() AND public.current_user_role() = 'teacher')
  );

CREATE POLICY "Announcements visibility by role and batch"
  ON public.announcements FOR SELECT
  USING (
    public.is_admin()
    OR (is_published = TRUE AND audience = 'public')
    OR (
      is_published = TRUE
      AND public.current_user_role() = 'teacher'
      AND audience IN ('public', 'all_portals', 'teachers', 'batch')
    )
    OR (
      is_published = TRUE
      AND public.current_user_role() = 'student'
      AND (
        audience IN ('public', 'all_portals', 'students')
        OR (
          audience = 'batch'
          AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = public.current_student_id()
              AND (announcements.class_id IS NULL OR announcements.class_id = s.class_id)
              AND (announcements.batch_id IS NULL OR announcements.batch_id = s.batch_id)
          )
        )
      )
    )
  );

CREATE POLICY "Admin or assigned teacher publishes announcements"
  ON public.announcements FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      public.current_user_role() = 'teacher'
      AND published_by = auth.uid()
      AND audience IN ('students', 'batch')
      AND (batch_id IS NULL OR public.teacher_assigned_to_batch(batch_id))
    )
  );

CREATE POLICY "Admin or author teacher updates announcements"
  ON public.announcements FOR UPDATE
  USING (
    public.is_admin()
    OR (published_by = auth.uid() AND public.current_user_role() = 'teacher')
  )
  WITH CHECK (
    public.is_admin()
    OR (published_by = auth.uid() AND public.current_user_role() = 'teacher')
  );

CREATE POLICY "Admin or author teacher deletes announcements"
  ON public.announcements FOR DELETE
  USING (
    public.is_admin()
    OR (published_by = auth.uid() AND public.current_user_role() = 'teacher')
  );

-- ------------------------------------------------------------------------------
-- 9. Private Storage Bucket & RLS for Study Materials (PDFs / Notes)
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'study-materials',
  'study-materials',
  FALSE,
  26214400, -- 25 MB max per file
  ARRAY['application/pdf', 'image/png', 'image/jpeg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Admin full access to study-materials storage"
  ON storage.objects FOR ALL
  USING (bucket_id = 'study-materials' AND public.is_admin())
  WITH CHECK (bucket_id = 'study-materials' AND public.is_admin());

CREATE POLICY "Teachers upload study materials to storage"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'study-materials'
    AND public.current_user_role() = 'teacher'
  );

CREATE POLICY "Teachers read or delete own uploaded storage objects"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'study-materials'
    AND public.current_user_role() = 'teacher'
  );

CREATE POLICY "Teachers delete own uploaded storage objects"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'study-materials'
    AND public.current_user_role() = 'teacher'
    AND owner = auth.uid()
  );

CREATE POLICY "Students download permitted study material storage objects"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'study-materials'
    AND EXISTS (
      SELECT 1
      FROM public.study_materials sm
      JOIN public.students s ON s.id = public.current_student_id()
      WHERE sm.file_path = storage.objects.name
        AND sm.is_published = TRUE
        AND sm.class_id = s.class_id
        AND (sm.batch_id IS NULL OR sm.batch_id = s.batch_id)
    )
  );
