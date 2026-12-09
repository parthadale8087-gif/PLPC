import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const loginSchema = z.object({
  role: z.enum(['student', 'teacher', 'admin', 'parent']),
  identifier: z.string().trim().min(3, 'Enter your ID or email'),
  password: z.string().min(1, 'Enter your password'),
});

const GENERIC_AUTH_ERROR = 'Invalid login credentials or inactive account.';

// Lightweight in-process brute-force guard for portal sign-ins.
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const loginAttempts = new Map<string, { count: number; firstAt: number }>();

function isRateLimited(key: string): boolean {
  const entry = loginAttempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.firstAt > LOGIN_WINDOW_MS) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(key: string) {
  const entry = loginAttempts.get(key);
  if (!entry || Date.now() - entry.firstAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAt: Date.now() });
    return;
  }
  entry.count += 1;
}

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

    const clientKey = `${role}:${identifier.toLowerCase()}`;
    if (isRateLimited(clientKey)) {
      return NextResponse.json(
        { error: 'Too many failed attempts. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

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
        recordFailedAttempt(clientKey);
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
        recordFailedAttempt(clientKey);
        return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
      }
      loginEmail = student.email;
      targetProfileId = student.profile_id;
    } else if (role === 'parent') {
      // Parents may sign in with their registered email address or 10-digit mobile.
      const normalized = identifier.trim();
      let parentProfile: { id: string; email: string; is_active: boolean } | null = null;

      if (normalized.includes('@')) {
        const { data } = await admin
          .from('profiles')
          .select('id, email, is_active, role')
          .eq('email', normalized.toLowerCase())
          .eq('role', 'parent')
          .maybeSingle();
        if (data) parentProfile = data;
      } else {
        const { data } = await admin
          .from('profiles')
          .select('id, email, is_active, role')
          .eq('phone', normalized)
          .eq('role', 'parent')
          .maybeSingle();

        if (data) {
          parentProfile = data;
        } else {
          const { data: parentRow } = await admin
            .from('parents')
            .select('profile_id, email, is_active')
            .eq('mobile', normalized)
            .maybeSingle();
          if (parentRow?.is_active) {
            parentProfile = {
              id: parentRow.profile_id,
              email: parentRow.email,
              is_active: true,
            };
          }
        }
      }

      if (!parentProfile || !parentProfile.is_active) {
        recordFailedAttempt(clientKey);
        return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
      }
      loginEmail = parentProfile.email;
      targetProfileId = parentProfile.id;
    } else {
      const { data: adminProfile } = await admin
        .from('profiles')
        .select('id, email, role, is_active')
        .eq('email', identifier.toLowerCase())
        .eq('role', 'admin')
        .maybeSingle();

      if (!adminProfile || !adminProfile.is_active) {
        recordFailedAttempt(clientKey);
        return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
      }
      loginEmail = adminProfile.email;
      targetProfileId = adminProfile.id;
    }

    if (!loginEmail || !targetProfileId) {
      recordFailedAttempt(clientKey);
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    // Verify profile role & active status
    const { data: profile } = await admin
      .from('profiles')
      .select('role, is_active, must_change_password')
      .eq('id', targetProfileId)
      .single();

    if (!profile || !profile.is_active || profile.role !== role) {
      recordFailedAttempt(clientKey);
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (signInError) {
      recordFailedAttempt(clientKey);
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    loginAttempts.delete(clientKey);

    const redirectTo =
      (role === 'student' || role === 'parent') && profile.must_change_password
        ? `/portal/${role}/change-password`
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
