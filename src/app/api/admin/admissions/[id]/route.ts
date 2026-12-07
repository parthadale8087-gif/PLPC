import { NextRequest, NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { approveAdmissionSchema, rejectAdmissionSchema } from '@/lib/validation/schemas';
import { generateSecureTempPassword } from '@/lib/security/crypto';
import { dispatchAccountCredentials } from '@/lib/notifications/dispatch';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();

  try {
    const body = await request.json();
    const action = body.action as 'approve' | 'reject' | 'edit';

    const { data: application, error: appErr } = await admin
      .from('admission_applications')
      .select('*')
      .eq('id', id)
      .single();

    if (appErr || !application) {
      return NextResponse.json({ error: 'Admission application not found.' }, { status: 404 });
    }

    if (action === 'reject') {
      if (application.status !== 'pending') {
        return NextResponse.json(
          { error: `Cannot reject application already marked ${application.status}.` },
          { status: 409 }
        );
      }

      const parsed = rejectAdmissionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? 'Rejection reason required.' },
          { status: 400 }
        );
      }

      const { error: updateErr } = await admin
        .from('admission_applications')
        .update({
          status: 'rejected',
          rejection_reason: parsed.data.rejectionReason,
          reviewed_by: auth.session.userId,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      return NextResponse.json({ message: 'Admission application rejected.' });
    }

    if (action === 'edit') {
      const { error: editErr } = await admin
        .from('admission_applications')
        .update({
          student_full_name: body.studentFullName ?? application.student_full_name,
          mobile: body.mobile ?? application.mobile,
          parent_name: body.parentName ?? application.parent_name,
          parent_mobile: body.parentMobile ?? application.parent_mobile,
          email: body.email ? String(body.email).toLowerCase() : application.email,
          address: body.address ?? application.address,
          admin_notes: body.adminNotes ?? application.admin_notes,
        })
        .eq('id', id);

      if (editErr) {
        return NextResponse.json({ error: editErr.message }, { status: 500 });
      }
      return NextResponse.json({ message: 'Admission details updated.' });
    }

    if (action !== 'approve') {
      return NextResponse.json({ error: 'Invalid admission action.' }, { status: 400 });
    }

    if (application.status !== 'pending') {
      return NextResponse.json(
        { error: `Application has already been ${application.status}.` },
        { status: 409 }
      );
    }

    const parsed = approveAdmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check admission approval & fee fields.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const email = input.email.toLowerCase();

    // Prevent duplicate student accounts for same email
    const { data: existingStudent } = await admin
      .from('students')
      .select('id, student_code')
      .eq('email', email)
      .maybeSingle();

    if (existingStudent) {
      return NextResponse.json(
        { error: `A student account (${existingStudent.student_code}) already uses email ${email}.` },
        { status: 409 }
      );
    }

    // Generate atomic PLPC-YYYY-XXXX Student ID
    const { data: studentCode, error: codeErr } = await admin.rpc('generate_student_code', {
      p_academic_year: input.academicYear,
    });

    if (codeErr || !studentCode) {
      return NextResponse.json(
        { error: 'Failed to generate unique Student ID.' },
        { status: 500 }
      );
    }

    const tempPassword = generateSecureTempPassword(12);

    const { data: authCreated, error: authErr } = await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        role: 'student',
        full_name: input.studentFullName,
        student_code: studentCode,
      },
    });

    if (authErr || !authCreated.user) {
      return NextResponse.json(
        { error: authErr?.message || 'Failed to create student auth user.' },
        { status: 400 }
      );
    }

    const userId = authCreated.user.id;

    try {
      const { error: profileErr } = await admin.from('profiles').insert({
        id: userId,
        role: 'student',
        full_name: input.studentFullName,
        email,
        phone: input.mobile,
        is_active: true,
        must_change_password: true,
      });
      if (profileErr) throw profileErr;

      const { data: studentRow, error: studentErr } = await admin
        .from('students')
        .insert({
          profile_id: userId,
          admission_application_id: id,
          student_code: studentCode,
          full_name: input.studentFullName,
          date_of_birth: input.dateOfBirth,
          mobile: input.mobile,
          parent_name: input.parentName,
          parent_mobile: input.parentMobile,
          email,
          address: input.address,
          class_id: input.classId,
          batch_id: input.batchId,
          academic_year: input.academicYear,
          is_active: true,
          created_by: auth.session.userId,
        })
        .select('*')
        .single();
      if (studentErr || !studentRow) throw studentErr ?? new Error('Student insert failed');

      // Create Student Fee Ledger & Installments
      const remaining = Math.max(0, input.totalFees - input.approvedAdjustments);
      const defaultInstallments =
        input.installments && input.installments.length > 0
          ? input.installments
          : [
              {
                title: 'Admission Installment 1',
                amount: Math.round((remaining * 0.5) * 100) / 100,
                dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
              },
              {
                title: 'Final Term Installment 2',
                amount: Math.round((remaining - Math.round(remaining * 0.5 * 100) / 100) * 100) / 100,
                dueDate: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
              },
            ].filter((inst) => inst.amount > 0);

      const { data: feeRow, error: feeErr } = await admin
        .from('student_fees')
        .insert({
          student_id: studentRow.id,
          fee_structure_id: input.feeStructureId ?? null,
          academic_year: input.academicYear,
          total_fees: input.totalFees,
          approved_adjustments: input.approvedAdjustments,
          verified_payments: 0,
          remaining_fees: remaining,
          status: remaining <= 0 ? 'paid' : input.approvedAdjustments > 0 ? 'partially_paid' : 'unpaid',
          next_due_date: defaultInstallments[0]?.dueDate ?? null,
          allow_partial_payment: input.allowPartialPayment,
          min_partial_amount: input.minPartialAmount,
          updated_by: auth.session.userId,
        })
        .select('*')
        .single();
      if (feeErr || !feeRow) throw feeErr ?? new Error('Fee record insert failed');

      if (defaultInstallments.length > 0) {
        const { error: instErr } = await admin.from('fee_installments').insert(
          defaultInstallments.map((inst, idx) => ({
            student_fee_id: feeRow.id,
            installment_number: idx + 1,
            title: inst.title,
            amount: inst.amount,
            due_date: inst.dueDate,
          }))
        );
        if (instErr) throw instErr;
      }

      await admin.rpc('recalculate_student_fee', { p_student_fee_id: feeRow.id });

      const { data: clsRow } = await admin.from('classes').select('name').eq('id', input.classId).single();
      const { data: batchRow } = await admin.from('batches').select('name').eq('id', input.batchId).single();

      await admin
        .from('admission_applications')
        .update({
          student_full_name: input.studentFullName,
          date_of_birth: input.dateOfBirth,
          mobile: input.mobile,
          parent_name: input.parentName,
          parent_mobile: input.parentMobile,
          email,
          address: input.address,
          class_id: input.classId,
          class_standard: clsRow?.name ?? application.class_standard,
          preferred_batch_id: input.batchId,
          preferred_batch: batchRow?.name ?? application.preferred_batch,
          academic_year: input.academicYear,
          status: 'approved',
          admin_notes: input.adminNotes || null,
          reviewed_by: auth.session.userId,
          reviewed_at: new Date().toISOString(),
          created_student_id: studentRow.id,
        })
        .eq('id', id);

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const dispatch = await dispatchAccountCredentials({
        recipientName: input.studentFullName,
        email,
        mobile: input.mobile,
        accountType: 'student',
        loginId: studentCode,
        tempPassword,
        loginUrl: `${appUrl}/login/student`,
      });

      return NextResponse.json({
        message: `Admission approved! Student account ${studentCode} created.`,
        student: studentRow,
        credentials: {
          studentCode,
          temporaryPassword: tempPassword,
          loginUrl: '/login/student',
        },
        dispatch,
      });
    } catch (innerErr) {
      await admin.auth.admin.deleteUser(userId);
      console.error('Admission approval rollback:', innerErr);
      return NextResponse.json(
        { error: 'Failed to finalize student approval. Changes rolled back cleanly.' },
        { status: 500 }
      );
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
