import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { generateSecureTempPassword } from '@/lib/security/crypto';

export async function GET() {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const { data: students, error } = await admin
    .from('students')
    .select('*, classes(name), batches(name), student_fees(total_fees, verified_payments, remaining_fees, status)')
    .order('admitted_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ students: students ?? [] });
}

const patchStudentSchema = z.object({
  studentId: z.string().uuid(),
  isActive: z.boolean().optional(),
  classId: z.string().uuid().optional(),
  batchId: z.string().uuid().optional(),
  resetPassword: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = patchStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid student update payload.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: student, error: fetchErr } = await admin
      .from('students')
      .select('*')
      .eq('id', parsed.data.studentId)
      .single();

    if (fetchErr || !student) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};
    if (typeof parsed.data.isActive === 'boolean') updates.is_active = parsed.data.isActive;
    if (parsed.data.classId) updates.class_id = parsed.data.classId;
    if (parsed.data.batchId) updates.batch_id = parsed.data.batchId;

    if (Object.keys(updates).length > 0) {
      await admin.from('students').update(updates).eq('id', student.id);
      if (typeof parsed.data.isActive === 'boolean') {
        await admin
          .from('profiles')
          .update({ is_active: parsed.data.isActive })
          .eq('id', student.profile_id);
      }
    }

    let temporaryPassword: string | undefined;
    if (parsed.data.resetPassword) {
      temporaryPassword = generateSecureTempPassword(12);
      const { error: resetErr } = await admin.auth.admin.updateUserById(student.profile_id, {
        password: temporaryPassword,
      });
      if (resetErr) {
        return NextResponse.json({ error: resetErr.message }, { status: 500 });
      }
      await admin
        .from('profiles')
        .update({ must_change_password: true })
        .eq('id', student.profile_id);
    }

    return NextResponse.json({
      message: 'Student updated successfully.',
      ...(temporaryPassword ? { temporaryPassword } : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update student.' }, { status: 400 });
  }
}
