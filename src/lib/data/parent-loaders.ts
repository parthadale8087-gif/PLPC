import 'server-only';
import type { PortalSessionContext } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { AttendanceSessionItem } from '@/lib/domain/attendance';
import { buildExamTrend, computeExamSummary, percentageOf } from '@/lib/domain/exams';
import { PREVIEW_STUDENTS } from '@/lib/preview/mock-data';
import {
  PREVIEW_PARENT,
  PREVIEW_PARENT_ANNOUNCEMENTS,
  PREVIEW_PARENT_ATTENDANCE,
  PREVIEW_PARENT_CHILDREN,
  PREVIEW_PARENT_EXAMS,
  PREVIEW_PARENT_MATERIALS,
  PREVIEW_PARENT_SUBJECTS,
} from '@/lib/preview/parent-mock-data';
import type {
  AnnouncementRecord,
  ExamResultRecord,
  ParentRecord,
  PortalNotification,
  StudentRecord,
  StudyMaterialRecord,
  SubjectRecord,
} from '@/types/database';

export interface ParentChildData {
  student: StudentRecord;
  attendance: AttendanceSessionItem[];
  exams: ExamResultRecord[];
  materials: StudyMaterialRecord[];
  announcements: AnnouncementRecord[];
  notifications: PortalNotification[];
}

export interface ParentPortalData {
  parent: ParentRecord;
  children: StudentRecord[];
  byChild: Record<string, ParentChildData>;
  readKeys: string[];
  subjects: SubjectRecord[];
}

export function resolveSelectedChild(
  children: StudentRecord[],
  requestedId: string | string[] | undefined
): StudentRecord | null {
  if (children.length === 0) return null;
  const candidate = Array.isArray(requestedId) ? requestedId[0] : requestedId;
  if (candidate) {
    const match = children.find((child) => child.id === candidate);
    if (match) return match;
  }
  return children[0];
}

function buildNotifications(input: {
  student: StudentRecord;
  attendance: AttendanceSessionItem[];
  exams: ExamResultRecord[];
  materials: StudyMaterialRecord[];
  announcements: AnnouncementRecord[];
}): PortalNotification[] {
  const items: PortalNotification[] = [];

  for (const ann of input.announcements) {
    items.push({
      key: `ann:${ann.id}`,
      title: ann.title,
      content: ann.content,
      category: 'announcement',
      created_at: ann.created_at,
      href: '/portal/parent/updates',
    });
  }

  const trend = buildExamTrend(input.exams);
  for (let i = 0; i < trend.length; i += 1) {
    const point = trend[i];
    items.push({
      key: `exam:${point.examName}:${point.examDate}`,
      title: `Results published — ${point.examName}`,
      content: `${input.student.full_name.split(' (')[0]} scored an average of ${point.percentage}% across ${point.subjectCount} subject${
        point.subjectCount === 1 ? '' : 's'
      }.`,
      category: 'result',
      created_at: `${point.examDate}T12:00:00Z`,
      href: '/portal/parent/results',
    });
  }

  for (const item of input.attendance.slice(0, 5)) {
    const statusLabel =
      item.status === 'present'
        ? 'Present'
        : item.status === 'absent'
        ? 'Absent'
        : item.status === 'late'
        ? 'Late'
        : 'On approved leave';
    items.push({
      key: `att:${item.id}`,
      title: `Attendance updated — ${new Date(item.session_date).toLocaleDateString('en-IN')}`,
      content: `${item.subject_name}: ${statusLabel}.`,
      category: 'attendance',
      created_at: `${item.session_date}T18:00:00Z`,
      href: '/portal/parent/attendance',
    });
  }

  for (const material of input.materials.filter((m) => m.material_type === 'test_paper')) {
    items.push({
      key: `mat:${material.id}`,
      title: `Question paper uploaded — ${material.title}`,
      content: material.description ?? `Previous test paper for ${input.student.class_name ?? 'your child'}.`,
      category: 'paper',
      created_at: material.created_at,
      href: '/portal/parent/papers',
    });
  }

  return items
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 30);
}

function buildPreviewData(): ParentPortalData {
  const byChild: Record<string, ParentChildData> = {};

  for (const child of PREVIEW_PARENT_CHILDREN) {
    const attendance = PREVIEW_PARENT_ATTENDANCE[child.id] ?? [];
    const exams = PREVIEW_PARENT_EXAMS[child.id] ?? [];
    const materials = PREVIEW_PARENT_MATERIALS.filter(
      (m) =>
        m.is_published &&
        m.class_id === child.class_id &&
        (m.batch_id === null || m.batch_id === child.batch_id)
    );
    const announcements = PREVIEW_PARENT_ANNOUNCEMENTS.filter((a) => {
      if (['public', 'all_portals', 'students'].includes(a.audience)) return true;
      if (a.audience === 'batch') {
        return (
          (!a.class_id || a.class_id === child.class_id) &&
          (!a.batch_id || a.batch_id === child.batch_id)
        );
      }
      return false;
    });

    byChild[child.id] = {
      student: child,
      attendance,
      exams,
      materials,
      announcements,
      notifications: buildNotifications({
        student: child,
        attendance,
        exams,
        materials,
        announcements,
      }),
    };
  }

  return {
    parent: PREVIEW_PARENT,
    children: PREVIEW_PARENT_CHILDREN,
    byChild,
    readKeys: [],
    subjects: PREVIEW_PARENT_SUBJECTS,
  };
}

export async function loadParentPortalData(
  session: PortalSessionContext
): Promise<ParentPortalData> {
  if (session.mode === 'preview' || !session.parent) {
    return buildPreviewData();
  }

  const parent = session.parent;
  const children = session.children;
  const admin = createSupabaseAdminClient();

  const [subjectsRes, announcementsRes, readsRes] = await Promise.all([
    admin.from('subjects').select('*').eq('is_active', true).order('name'),
    admin.from('announcements').select('*').eq('is_published', true).order('created_at', {
      ascending: false,
    }),
    admin
      .from('parent_notification_reads')
      .select('notification_key')
      .eq('parent_profile_id', session.userId),
  ]);

  const allAnnouncements = (announcementsRes.data ?? []) as AnnouncementRecord[];
  const readKeys = (readsRes.data ?? []).map((r) => r.notification_key as string);

  const byChild: Record<string, ParentChildData> = {};

  for (const child of children) {
    const [attRes, examRes, matRes] = await Promise.all([
      admin
        .from('attendance_records')
        .select(
          `
          id, status, remarks,
          attendance_sessions!inner (
            id, session_date, topic, subject_id,
            subjects (name)
          )
        `
        )
        .eq('student_id', child.id),
      admin
        .from('exam_results')
        .select('*, subjects(name)')
        .eq('student_id', child.id)
        .eq('is_published', true)
        .order('exam_date', { ascending: false }),
      admin
        .from('study_materials')
        .select('*, classes(name), batches(name), subjects(name)')
        .eq('is_published', true)
        .eq('class_id', child.class_id)
        .or(`batch_id.is.null,batch_id.eq.${child.batch_id}`)
        .order('created_at', { ascending: false }),
    ]);

    const attendance: AttendanceSessionItem[] = (attRes.data ?? []).map((row) => {
      const ses = row.attendance_sessions as unknown as {
        id: string;
        session_date: string;
        topic: string | null;
        subject_id: string;
        subjects?: { name?: string };
      };
      return {
        id: row.id,
        session_date: ses.session_date,
        subject_id: ses.subject_id,
        subject_name: ses.subjects?.name ?? 'Subject',
        topic: ses.topic,
        status: row.status,
        remarks: row.remarks,
      };
    });
    attendance.sort((a, b) => b.session_date.localeCompare(a.session_date));

    const exams: ExamResultRecord[] = (examRes.data ?? []).map((row) => ({
      ...(row as ExamResultRecord),
      subject_name: (row as { subjects?: { name?: string } }).subjects?.name ?? 'Subject',
    }));

    const materials = (matRes.data ?? []) as StudyMaterialRecord[];

    const announcements = allAnnouncements.filter((a) => {
      if (['public', 'all_portals', 'students'].includes(a.audience)) return true;
      if (a.audience === 'batch') {
        return (
          (!a.class_id || a.class_id === child.class_id) &&
          (!a.batch_id || a.batch_id === child.batch_id)
        );
      }
      return false;
    });

    byChild[child.id] = {
      student: child,
      attendance,
      exams,
      materials,
      announcements,
      notifications: buildNotifications({
        student: child,
        attendance,
        exams,
        materials,
        announcements,
      }),
    };
  }

  return {
    parent,
    children,
    byChild,
    readKeys,
    subjects: (subjectsRes.data ?? []) as SubjectRecord[],
  };
}

export function childExamStats(exams: ExamResultRecord[]) {
  return computeExamSummary(exams);
}

export interface AdminParentLinkRow {
  id: string;
  student_id: string;
  relationship: string | null;
  students: {
    id: string;
    student_code: string;
    full_name: string;
    class_id: string;
    batch_id: string;
    is_active: boolean;
  } | null;
}

export interface AdminParentRow extends ParentRecord {
  parent_students: AdminParentLinkRow[];
}

export interface AdminParentsData {
  parents: AdminParentRow[];
  students: StudentRecord[];
}

export async function loadAdminParentsData(
  session: PortalSessionContext
): Promise<AdminParentsData> {
  const students: StudentRecord[] = PREVIEW_STUDENTS;
  const previewLinks: AdminParentLinkRow[] = PREVIEW_STUDENTS.map((student, index) => ({
    id: `parent-link-preview-${index + 1}`,
    student_id: student.id,
    relationship: PREVIEW_PARENT.relationship,
    students: {
      id: student.id,
      student_code: student.student_code,
      full_name: student.full_name,
      class_id: student.class_id,
      batch_id: student.batch_id,
      is_active: student.is_active,
    },
  }));

  if (session.mode === 'preview') {
    return {
      parents: [{ ...PREVIEW_PARENT, parent_students: previewLinks }],
      students,
    };
  }

  const admin = createSupabaseAdminClient();
  const [parentsRes, studentsRes] = await Promise.all([
    admin
      .from('parents')
      .select(
        '*, parent_students(id, relationship, student_id, students(id, student_code, full_name, class_id, batch_id, is_active))'
      )
      .order('created_at', { ascending: false }),
    admin
      .from('students')
      .select('*, classes(name), batches(name)')
      .eq('is_active', true)
      .order('student_code', { ascending: true }),
  ]);

  const mappedStudents: StudentRecord[] = (studentsRes.data ?? []).map((row) => {
    const student = row as StudentRecord & {
      classes?: { name?: string };
      batches?: { name?: string };
    };
    return {
      ...student,
      class_name: student.classes?.name,
      batch_name: student.batches?.name,
    };
  });

  return {
    parents: (parentsRes.data ?? []) as AdminParentRow[],
    students: mappedStudents,
  };
}

export { percentageOf };
