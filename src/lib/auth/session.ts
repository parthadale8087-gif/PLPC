import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isPreviewModeAllowed, isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { PREVIEW_STUDENTS, PREVIEW_TEACHERS } from '@/lib/preview/mock-data';
import type {
  ProfileRecord,
  StudentRecord,
  TeacherRecord,
  UserRole,
} from '@/types/database';

export const PREVIEW_ROLE_COOKIE = 'plpc_preview_role';

export interface PortalSessionContext {
  mode: 'live' | 'preview';
  userId: string;
  role: UserRole;
  profile: ProfileRecord;
  student: StudentRecord | null;
  teacher: TeacherRecord | null;
}

export async function getPortalSession(): Promise<PortalSessionContext | null> {
  if (!isSupabasePublicConfigured() || !isSupabaseAdminConfigured()) {
    if (!isPreviewModeAllowed()) return null;

    const cookieStore = await cookies();
    const previewRole = cookieStore.get(PREVIEW_ROLE_COOKIE)?.value as UserRole | undefined;
    if (!previewRole || !['admin', 'teacher', 'student'].includes(previewRole)) {
      return null;
    }

    if (previewRole === 'student') {
      const s = PREVIEW_STUDENTS[0];
      return {
        mode: 'preview',
        userId: s.profile_id,
        role: 'student',
        profile: {
          id: s.profile_id,
          role: 'student',
          full_name: s.full_name,
          email: s.email,
          phone: s.mobile,
          is_active: true,
          must_change_password: false,
          created_at: s.admitted_at,
        },
        student: s,
        teacher: null,
      };
    }

    if (previewRole === 'teacher') {
      const t = PREVIEW_TEACHERS[0];
      return {
        mode: 'preview',
        userId: t.profile_id,
        role: 'teacher',
        profile: {
          id: t.profile_id,
          role: 'teacher',
          full_name: t.full_name,
          email: t.email,
          phone: t.mobile,
          is_active: true,
          must_change_password: false,
          created_at: t.created_at,
        },
        student: null,
        teacher: t,
      };
    }

    return {
      mode: 'preview',
      userId: '00000000-0000-0000-0000-000000000001',
      role: 'admin',
      profile: {
        id: '00000000-0000-0000-0000-000000000001',
        role: 'admin',
        full_name: 'PLPC Institute Admin (Preview)',
        email: 'admin.preview@example.invalid',
        phone: '9822000000',
        is_active: true,
        must_change_password: false,
        created_at: '2026-04-01T09:00:00Z',
      },
      student: null,
      teacher: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile || !profile.is_active) {
    return null;
  }

  const typedProfile = profile as ProfileRecord;

  let student: StudentRecord | null = null;
  let teacher: TeacherRecord | null = null;

  if (typedProfile.role === 'student') {
    const { data: studentRow } = await admin
      .from('students')
      .select('*, classes(name), batches(name)')
      .eq('profile_id', user.id)
      .single();

    if (!studentRow || !studentRow.is_active) {
      return null;
    }

    student = {
      ...(studentRow as StudentRecord),
      class_name: (studentRow as { classes?: { name?: string } }).classes?.name,
      batch_name: (studentRow as { batches?: { name?: string } }).batches?.name,
    };
  } else if (typedProfile.role === 'teacher') {
    const { data: teacherRow } = await admin
      .from('teachers')
      .select('*')
      .eq('profile_id', user.id)
      .single();

    if (!teacherRow || !teacherRow.is_active) {
      return null;
    }

    teacher = teacherRow as TeacherRecord;
  }

  return {
    mode: 'live',
    userId: user.id,
    role: typedProfile.role,
    profile: typedProfile,
    student,
    teacher,
  };
}

export async function requirePortalSession(
  requiredRole: UserRole,
  options?: { allowMustChangePassword?: boolean }
): Promise<PortalSessionContext> {
  const session = await getPortalSession();

  if (!session) {
    redirect(`/login/${requiredRole}`);
  }

  if (session.role !== requiredRole) {
    redirect(`/portal/${session.role}`);
  }

  if (
    session.mode === 'live' &&
    session.role === 'student' &&
    session.profile.must_change_password &&
    !options?.allowMustChangePassword
  ) {
    redirect(`/portal/${session.role}/change-password`);
  }

  return session;
}

export async function getApiSession(
  requiredRole?: UserRole
): Promise<
  | { ok: true; session: PortalSessionContext }
  | { ok: false; status: 401 | 403; error: string }
> {
  const session = await getPortalSession();

  if (!session) {
    return { ok: false, status: 401, error: 'Authentication required.' };
  }

  if (session.mode === 'preview') {
    return {
      ok: false,
      status: 403,
      error: 'Write/API mutations are disabled in unconfigured Preview Mode. Connect Supabase Cloud first.',
    };
  }

  if (requiredRole && session.role !== requiredRole) {
    return { ok: false, status: 403, error: 'You do not have permission for this action.' };
  }

  return { ok: true, session };
}