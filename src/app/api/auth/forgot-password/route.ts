import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const forgotSchema = z.object({
  role: z.enum(['student', 'teacher', 'admin', 'parent']),
  identifier: z.string().trim().min(3),
});

const SAFE_RESPONSE_MESSAGE =
  'If an active account matches that ID or email, a password reset link has been sent to the registered email address.';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter a valid ID or email.' }, { status: 400 });
    }

    if (!isSupabasePublicConfigured() || !isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: 'Supabase Cloud is not configured yet.' },
        { status: 503 }
      );
    }

    const { role, identifier } = parsed.data;
    const admin = createSupabaseAdminClient();
    let email: string | null = null;

    if (role === 'teacher') {
      const { data } = await admin
        .from('teachers')
        .select('email, is_active')
        .eq('teacher_code', identifier.toUpperCase())
        .maybeSingle();
      if (data?.is_active) email = data.email;
    } else if (role === 'student') {
      const { data } = await admin
        .from('students')
        .select('email, is_active')
        .eq('student_code', identifier.toUpperCase())
        .maybeSingle();
      if (data?.is_active) email = data.email;
    } else if (role === 'parent') {
      if (identifier.includes('@')) {
        const { data } = await admin
          .from('profiles')
          .select('email, is_active')
          .eq('email', identifier.toLowerCase())
          .eq('role', 'parent')
          .maybeSingle();
        if (data?.is_active) email = data.email;
      } else {
        const { data } = await admin
          .from('parents')
          .select('email, is_active')
          .eq('mobile', identifier.trim())
          .maybeSingle();
        if (data?.is_active) email = data.email;
      }
    } else {
      const { data } = await admin
        .from('profiles')
        .select('email, is_active')
        .eq('email', identifier.toLowerCase())
        .eq('role', 'admin')
        .maybeSingle();
      if (data?.is_active) email = data.email;
    }

    if (email) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const supabase = await createSupabaseServerClient();
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${appUrl}/reset-password`,
      });
    }

    return NextResponse.json({ message: SAFE_RESPONSE_MESSAGE });
  } catch {
    return NextResponse.json({ message: SAFE_RESPONSE_MESSAGE });
  }
}
