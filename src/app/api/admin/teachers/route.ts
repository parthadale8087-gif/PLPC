import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createTeacherSchema } from '@/lib/validation/schemas';
import { generateSecureTempPassword } from '@/lib/security/crypto';
import { dispatchAccountCredentials } from '@/lib/notifications/dispatch';

export async function GET() {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const { data: teachers, error } = await admin
    .from('teachers')
    .select(
      `
      *,
      teacher_assignments (
        id, class_id, batch_id, subject_id,
        classes (name),
        batches (name),
        subjects (name)
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ teachers: teachers ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = createTeacherSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check teacher details and assignments.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const admin = createSupabaseAdminClient();
    const email = input.email.toLowerCase();
    const teacherCode = input.teacherCode.toUpperCase();

    const { data: existing } = await admin
      .from('teachers')
      .select('id')
      .or(`teacher_code.eq.${teacherCode},email.eq.${email}`)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'A teacher with this Teacher ID or email already exists.' },
        { status: 409 }
      );
    }

    const password = input.password && input.password.length >= 8 ? input.password : generateSecureTempPassword(12);

    const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: 'teacher', full_name: input.fullName, teacher_code: teacherCode },
    });

    if (authErr || !createdAuth.user) {
      return NextResponse.json(
        { error: authErr?.message || 'Failed to create auth user for teacher.' },
        { status: 400 }
      );
    }

    const userId = createdAuth.user.id;

    try {
      const { error: profileErr } = await admin.from('profiles').insert({
        id: userId,
        role: 'teacher',
        full_name: input.fullName,
        email,
        phone: input.mobile,
        is_active: true,
        must_change_password: false,
      });
      if (profileErr) throw profileErr;

      const { data: teacherRow, error: teacherErr } = await admin
        .from('teachers')
        .insert({
          profile_id: userId,
          teacher_code: teacherCode,
          full_name: input.fullName,
          mobile: input.mobile,
          email,
          qualification: input.qualification || null,
          is_active: true,
          created_by: auth.session.userId,
        })
        .select('*')
        .single();
      if (teacherErr || !teacherRow) throw teacherErr ?? new Error('Failed to insert teacher record');

      const assignmentRows = input.assignments.map((a) => ({
        teacher_id: teacherRow.id,
        class_id: a.classId,
        batch_id: a.batchId,
        subject_id: a.subjectId,
      }));

      const { error: assignErr } = await admin.from('teacher_assignments').insert(assignmentRows);
      if (assignErr) throw assignErr;

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const dispatch = await dispatchAccountCredentials({
        recipientName: input.fullName,
        email,
        mobile: input.mobile,
        accountType: 'teacher',
        loginId: teacherCode,
        tempPassword: password,
        loginUrl: `${appUrl}/login/teacher`,
      });

      return NextResponse.json(
        {
          message: 'Teacher account created and activated.',
          teacher: teacherRow,
          credentials: {
            teacherCode,
            temporaryPassword: password,
            loginUrl: '/login/teacher',
          },
          dispatch,
        },
        { status: 201 }
      );
    } catch (innerErr) {
      // Clean rollback of auth user if profile/teacher insert failed
      await admin.auth.admin.deleteUser(userId);
      console.error('Teacher provisioning rollback:', innerErr);
      return NextResponse.json(
        { error: 'Failed to provision teacher record cleanly. Rolled back.' },
        { status: 500 }
      );
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}

const patchTeacherSchema = z.object({
  teacherId: z.string().uuid(),
  isActive: z.boolean().optional(),
  resetPassword: z.boolean().optional(),
  assignments: z
    .array(
      z.object({
        classId: z.string().uuid(),
        batchId: z.string().uuid(),
        subjectId: z.string().uuid(),
      })
    )
    .optional(),
});

export async function PATCH(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = patchTeacherSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid teacher update payload.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: teacher, error: fetchErr } = await admin
      .from('teachers')
      .select('*')
      .eq('id', parsed.data.teacherId)
      .single();

    if (fetchErr || !teacher) {
      return NextResponse.json({ error: 'Teacher not found.' }, { status: 404 });
    }

    if (typeof parsed.data.isActive === 'boolean') {
      await Promise.all([
        admin.from('teachers').update({ is_active: parsed.data.isActive }).eq('id', teacher.id),
        admin
          .from('profiles')
          .update({ is_active: parsed.data.isActive })
          .eq('id', teacher.profile_id),
      ]);
    }

    if (parsed.data.assignments) {
      await admin.from('teacher_assignments').delete().eq('teacher_id', teacher.id);
      if (parsed.data.assignments.length > 0) {
        await admin.from('teacher_assignments').insert(
          parsed.data.assignments.map((a) => ({
            teacher_id: teacher.id,
            class_id: a.classId,
            batch_id: a.batchId,
            subject_id: a.subjectId,
          }))
        );
      }
    }

    let newPassword: string | undefined;
    if (parsed.data.resetPassword) {
      newPassword = generateSecureTempPassword(12);
      const { error: resetErr } = await admin.auth.admin.updateUserById(teacher.profile_id, {
        password: newPassword,
      });
      if (resetErr) {
        return NextResponse.json({ error: resetErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      message: 'Teacher updated successfully.',
      ...(newPassword ? { temporaryPassword: newPassword } : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update teacher.' }, { status: 400 });
  }
}
