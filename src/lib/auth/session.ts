import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isPreviewModeAllowed, isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { PREVIEW_STUDENTS, PREVIEW_TEACHERS } from '@/lib/preview/mock-data';
import { PREVIEW_PARENT, PREVIEW_PARENT_CHILDREN } from '@/lib/preview/parent-mock-data';
import type {
  ParentRecord,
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
  parent: ParentRecord | null;
  children: StudentRecord[];
}

export async function getPortalSession(): Promise<PortalSessionContext | null> {
  if (!isSupabasePublicConfigured() || !isSupabaseAdminConfigured()) {
    if (!isPreviewModeAllowed()) return null;

    const cookieStore = await cookies();
    const previewRole = cookieStore.get(PREVIEW_ROLE_COOKIE)?.value as UserRole | undefined;
    if (!previewRole || !['admin', 'teacher', 'student', 'parent'].includes(previewRole)) {
      return null;
    }

    if (previewRole === 'parent') {
      return {
        mode: 'preview',
        userId: PREVIEW_PARENT.profile_id,
        role: 'parent',
        profile: {
          id: PREVIEW_PARENT.profile_id,
          role: 'parent',
          full_name: PREVIEW_PARENT.full_name,
          email: PREVIEW_PARENT.email,
          phone: PREVIEW_PARENT.mobile,
          is_active: true,
          must_change_password: false,
          created_at: PREVIEW_PARENT.created_at,
        },
        student: null,
        teacher: null,
        parent: PREVIEW_PARENT,
        children: PREVIEW_PARENT_CHILDREN,
      };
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
        parent: null,
        children: [],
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
        parent: null,
        children: [],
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
      parent: null,
      children: [],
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
  let parent: ParentRecord | null = null;
  let children: StudentRecord[] = [];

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
  } else if (typedProfile.role === 'parent') {
    const { data: parentRow } = await admin
      .from('parents')
      .select('*')
      .eq('profile_id', user.id)
      .single();

    if (!parentRow || !parentRow.is_active) {
      return null;
    }

    parent = parentRow as ParentRecord;

    const { data: links } = await admin
      .from('parent_students')
      .select('student_id, relationship, students(*, classes(name), batches(name))')
      .eq('parent_id', parent.id);

    type LinkedStudentRow = StudentRecord & {
      classes?: { name?: string } | null;
      batches?: { name?: string } | null;
    };

    const rawLinks = (links ?? []) as unknown as Array<{
      students?: LinkedStudentRow | LinkedStudentRow[] | null;
    }>;

    children = rawLinks
      .flatMap((link) => {
        const row = Array.isArray(link.students) ? link.students[0] : link.students;
        if (!row || row.is_active === false) return [];
        return [
          {
            ...row,
            class_name: row.classes?.name,
            batch_name: row.batches?.name,
          } as StudentRecord,
        ];
      });
  }

  return {
    mode: 'live',
    userId: user.id,
    role: typedProfile.role,
    profile: typedProfile,
    student,
    teacher,
    parent,
    children,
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
    (session.role === 'student' || session.role === 'parent') &&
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
