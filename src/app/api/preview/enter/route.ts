import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';
import { PREVIEW_ROLE_COOKIE } from '@/lib/auth/session';

const previewSchema = z.object({
  role: z.enum(['student', 'teacher', 'admin', 'parent']),
});

export async function POST(request: NextRequest) {
  if (isSupabasePublicConfigured() || !isPreviewModeAllowed()) {
    return NextResponse.json(
      { error: 'Preview mode is disabled when Supabase Cloud is configured.' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = previewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid preview role.' }, { status: 400 });
  }

  const response = NextResponse.json({
    message: `Entered non-persistent UI Preview for ${parsed.data.role}.`,
    redirectTo: `/portal/${parsed.data.role}`,
  });

  response.cookies.set(PREVIEW_ROLE_COOKIE, parsed.data.role, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 4,
  });

  return response;
}
