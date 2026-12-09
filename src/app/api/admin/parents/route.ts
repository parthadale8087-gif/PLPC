import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { generateSecureTempPassword } from '@/lib/security/crypto';

const phoneRegex = /^[6-9]\d{9}$/;

const createParentSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  mobile: z.string().trim().regex(phoneRegex, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().email(),
  relationship: z.string().trim().max(40).optional().default('Guardian'),
  studentIds: z.array(z.string().uuid()).min(1, 'Link at least one student'),
  password: z.string().min(8).max(72).optional().or(z.literal('')),
});

const updateParentSchema = z.object({
  parentProfileId: z.string().uuid(),
  isActive: z.boolean().optional(),
  resetPassword: z.boolean().optional(),
  studentIds: z.array(z.string().uuid()).optional(),
});

export async function GET() {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from('parents')
    .select(
      '*, parent_students(id, relationship, student_id, students(id, student_code, full_name, class_id, batch_id, is_active))'
    )
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ parents: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = createParentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid parent details.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const admin = createSupabaseAdminClient();
    const email = input.email.toLowerCase();

    const { data: existingProfile } = await admin
      .from('profiles')
      .select('id, role')
      .eq('email', email)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        {
          error:
            'An account with this email already exists. Use a different email or link the existing parent from the list.',
        },
        { status: 409 }
      );
    }

    const { data: students, error: studentErr } = await admin
      .from('students')
      .select('id, is_active')
      .in('id', input.studentIds);

    if (studentErr || (students ?? []).length !== new Set(input.studentIds).size) {
      return NextResponse.json(
        { error: 'One or more selected students could not be found.' },
        { status: 400 }
      );
    }

    const tempPassword =
      input.password && input.password.length >= 8
        ? input.password
        : generateSecureTempPassword(12);

    const { data: authCreated, error: authErr } = await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        role: 'parent',
        full_name: input.fullName,
      },
    });

    if (authErr || !authCreated.user) {
      return NextResponse.json(
        { error: authErr?.message || 'Failed to create parent login account.' },
        { status: 400 }
      );
    }

    const userId = authCreated.user.id;

    try {
      const { error: profileErr } = await admin.from('profiles').insert({
        id: userId,
        role: 'parent',
        full_name: input.fullName,
        email,
        phone: input.mobile,
        is_active: true,
        must_change_password: !input.password,
      });
      if (profileErr) throw profileErr;

      const { data: parentRow, error: parentErr } = await admin
        .from('parents')
        .insert({
          profile_id: userId,
          full_name: input.fullName,
          mobile: input.mobile,
          email,
          relationship: input.relationship || 'Guardian',
          is_active: true,
          created_by: auth.session.userId,
        })
        .select('*')
        .single();
      if (parentErr || !parentRow) throw parentErr ?? new Error('Parent insert failed');

      const { error: linkErr } = await admin.from('parent_students').insert(
        Array.from(new Set(input.studentIds)).map((studentId) => ({
          parent_id: parentRow.id,
          student_id: studentId,
          relationship: input.relationship || 'Guardian',
        }))
      );
      if (linkErr) throw linkErr;

      return NextResponse.json(
        {
          message: 'Parent account created and linked to the selected students.',
          parent: parentRow,
          ...(input.password ? {} : { temporaryPassword: tempPassword }),
        },
        { status: 201 }
      );
    } catch (err) {
      await admin.auth.admin.deleteUser(userId).catch(() => undefined);
      const message = err instanceof Error ? err.message : 'Failed to finish parent setup.';
      return NextResponse.json({ error: message }, { status: 500 });
    }
  } catch {
    return NextResponse.json({ error: 'Unable to create parent account.' }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = updateParentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid parent update payload.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: parentRow, error: parentErr } = await admin
      .from('parents')
      .select('*')
      .eq('profile_id', parsed.data.parentProfileId)
      .maybeSingle();

    if (parentErr || !parentRow) {
      return NextResponse.json({ error: 'Parent account not found.' }, { status: 404 });
    }

    if (typeof parsed.data.isActive === 'boolean') {
      await admin
        .from('parents')
        .update({ is_active: parsed.data.isActive })
        .eq('id', parentRow.id);
      await admin
        .from('profiles')
        .update({ is_active: parsed.data.isActive })
        .eq('id', parsed.data.parentProfileId);
    }

    if (parsed.data.studentIds) {
      const uniqueIds = Array.from(new Set(parsed.data.studentIds));
      if (uniqueIds.length > 0) {
        const { data: validStudents } = await admin
          .from('students')
          .select('id')
          .in('id', uniqueIds);
        if ((validStudents ?? []).length !== uniqueIds.length) {
          return NextResponse.json(
            { error: 'One or more selected students could not be found.' },
            { status: 400 }
          );
        }
      }

      await admin.from('parent_students').delete().eq('parent_id', parentRow.id);
      if (uniqueIds.length > 0) {
        await admin.from('parent_students').insert(
          uniqueIds.map((studentId) => ({
            parent_id: parentRow.id,
            student_id: studentId,
            relationship: parentRow.relationship ?? 'Guardian',
          }))
        );
      }
    }

    let temporaryPassword: string | undefined;
    if (parsed.data.resetPassword) {
      temporaryPassword = generateSecureTempPassword(12);
      const { error: resetErr } = await admin.auth.admin.updateUserById(
        parsed.data.parentProfileId,
        { password: temporaryPassword }
      );
      if (resetErr) {
        return NextResponse.json({ error: resetErr.message }, { status: 500 });
      }
      await admin
        .from('profiles')
        .update({ must_change_password: true })
        .eq('id', parsed.data.parentProfileId);
    }

    return NextResponse.json({
      message: 'Parent account updated.',
      ...(temporaryPassword ? { temporaryPassword } : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update parent account.' }, { status: 400 });
  }
}
