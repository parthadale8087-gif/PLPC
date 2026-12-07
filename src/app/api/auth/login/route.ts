import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const loginSchema = z.object({
  role: z.enum(['student', 'teacher', 'admin']),
  identifier: z.string().trim().min(3, 'Enter your ID or email'),
  password: z.string().min(1, 'Enter your password'),
});

const GENERIC_AUTH_ERROR = 'Invalid login credentials or inactive account.';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter both ID/email and password.' }, { status: 400 });
    }

    if (!isSupabasePublicConfigured() || !isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            'Supabase Cloud authentication is not configured yet. Set your keys in .env.local or use Preview Mode below to inspect the dashboard UI.',
          code: 'SUPABASE_NOT_CONFIGURED',
        },
        { status: 503 }
      );
    }

    const { role, identifier, password } = parsed.data;
    const admin = createSupabaseAdminClient();

    let loginEmail: string | null = null;
    let targetProfileId: string | null = null;

    if (role === 'teacher') {
      const normalized = identifier.toUpperCase();
      const { data: teacher } = await admin
        .from('teachers')
        .select('email, profile_id, is_active')
        .eq('teacher_code', normalized)
        .maybeSingle();

      if (!teacher || !teacher.is_active) {
        return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
      }
      loginEmail = teacher.email;
      targetProfileId = teacher.profile_id;
    } else if (role === 'student') {
      const normalized = identifier.toUpperCase();
      const { data: student } = await admin
        .from('students')
        .select('email, profile_id, is_active')
        .eq('student_code', normalized)
        .maybeSingle();

      if (!student || !student.is_active) {
        return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
      }
      loginEmail = student.email;
      targetProfileId = student.profile_id;
    } else {
      const { data: adminProfile } = await admin
        .from('profiles')
        .select('id, email, role, is_active')
        .eq('email', identifier.toLowerCase())
        .eq('role', 'admin')
        .maybeSingle();

      if (!adminProfile || !adminProfile.is_active) {
        return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
      }
      loginEmail = adminProfile.email;
      targetProfileId = adminProfile.id;
    }

    if (!loginEmail || !targetProfileId) {
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    // Verify profile role & active status
    const { data: profile } = await admin
      .from('profiles')
      .select('role, is_active, must_change_password')
      .eq('id', targetProfileId)
      .single();

    if (!profile || !profile.is_active || profile.role !== role) {
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (signInError) {
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    const redirectTo =
      role === 'student' && profile.must_change_password
        ? '/portal/student/change-password'
        : `/portal/${role}`;

    return NextResponse.json({
      message: 'Login successful.',
      role,
      mustChangePassword: profile.must_change_password,
      redirectTo,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Unable to process login request.' }, { status: 400 });
  }
}
