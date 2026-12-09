import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';

const PORTAL_PREFIX_ROLES: Array<{ prefix: string; loginPath: string }> = [
  { prefix: '/portal/admin', loginPath: '/login/admin' },
  { prefix: '/portal/teacher', loginPath: '/login/teacher' },
  { prefix: '/portal/student', loginPath: '/login/student' },
  { prefix: '/portal/parent', loginPath: '/login/parent' },
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isSupabasePublicConfigured()) {
    const matchedPortal = PORTAL_PREFIX_ROLES.find((p) => pathname.startsWith(p.prefix));
    if (matchedPortal && isPreviewModeAllowed()) {
      const previewRole = request.cookies.get('plpc_preview_role')?.value;
      if (!previewRole) {
        return NextResponse.redirect(new URL(matchedPortal.loginPath, request.url));
      }
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const matchedPortal = PORTAL_PREFIX_ROLES.find((p) => pathname.startsWith(p.prefix));
  if (matchedPortal && !user) {
    return NextResponse.redirect(new URL(matchedPortal.loginPath, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
