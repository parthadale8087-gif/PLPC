import { NextResponse } from 'next/server';
import { isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { PREVIEW_ROLE_COOKIE } from '@/lib/auth/session';

export async function POST() {
  if (isSupabasePublicConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if session already expired
    }
  }

  const response = NextResponse.json({ message: 'Signed out cleanly.' });
  response.cookies.delete(PREVIEW_ROLE_COOKIE);
  return response;
}
