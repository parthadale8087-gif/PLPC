import 'server-only';
import type { PortalSessionContext } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  PREVIEW_ADMISSIONS,
  PREVIEW_ANNOUNCEMENTS,
  PREVIEW_ATTENDANCE_AUDIT,
  PREVIEW_BATCHES,
  PREVIEW_CLASSES,
  PREVIEW_FEE_STRUCTURES,
  PREVIEW_INSTALLMENTS,
  PREVIEW_MATERIALS,
  PREVIEW_STUDENT_ATTENDANCE,
  PREVIEW_STUDENT_FEES,
  PREVIEW_STUDENTS,
  PREVIEW_SUBJECTS,
  PREVIEW_TEACHERS,
  PREVIEW_TRANSACTIONS,
} from '@/lib/preview/mock-data';
import type { AttendanceSessionItem } from '@/lib/domain/attendance';

export async function loadStudentDashboardData(session: PortalSessionContext) {
  if (session.mode === 'preview' || !session.student) {
    return {
      student: PREVIEW_STUDENTS[0],
      fee: PREVIEW_STUDENT_FEES[0],
      installments: PREVIEW_INSTALLMENTS,
      transactions: PREVIEW_TRANSACTIONS,
      attendance: PREVIEW_STUDENT_ATTENDANCE,
      materials: PREVIEW_MATERIALS,
      announcements: PREVIEW_ANNOUNCEMENTS,
      classes: PREVIEW_CLASSES,
      batches: PREVIEW_BATCHES,
      subjects: PREVIEW_SUBJECTS,
    };
  }

  const admin = createSupabaseAdminClient();
  const student = session.student;

  const [feeRes, txRes, attRes, matRes, annRes, classesRes, batchesRes, subjectsRes] =
    await Promise.all([
      admin
        .from('student_fees')
        .select('*, fee_installments(*)')
        .eq('student_id', student.id)
        .maybeSingle(),
      admin
        .from('fee_transactions')
        .select('*')
        .eq('student_id', student.id)
        .order('created_at', { ascending: false }),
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
        .eq('student_id', student.id),
      admin
        .from('study_materials')
        .select('*, classes(name), batches(name), subjects(name)')
        .eq('is_published', true)
        .eq('class_id', student.class_id)
        .or(`batch_id.is.null,batch_id.eq.${student.batch_id}`)
        .order('created_at', { ascending: false }),
      admin
        .from('announcements')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false }),
      admin.from('classes').select('*').eq('is_active', true),
      admin.from('batches').select('*').eq('is_active', true),
      admin.from('subjects').select('*').eq('is_active', true),
    ]);

  const attendanceItems: AttendanceSessionItem[] = (attRes.data ?? []).map((row) => {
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

  attendanceItems.sort((a, b) => b.session_date.localeCompare(a.session_date));

  const rawAnnouncements = annRes.data ?? [];
  const filteredAnnouncements = rawAnnouncements.filter((a) => {
    if (['public', 'all_portals', 'students'].includes(a.audience)) return true;
    if (a.audience === 'batch') {
      return (
        (!a.class_id || a.class_id === student.class_id) &&
        (!a.batch_id || a.batch_id === student.batch_id)
      );
    }
    return false;
  });

  const feeData = feeRes.data;
  const installments = ((feeData as { fee_installments?: unknown[] } | null)?.fee_installments ??
    []) as typeof PREVIEW_INSTALLMENTS;

  return {
    student,
    fee: feeData ?? null,
    installments: [...installments].sort((a, b) => a.installment_number - b.installment_number),
    transactions: txRes.data ?? [],
    attendance: attendanceItems,
    materials: matRes.data ?? [],
    announcements: filteredAnnouncements,
    classes: classesRes.data ?? [],
    batches: batchesRes.data ?? [],
    subjects: subjectsRes.data ?? [],
  };
}

export async function loadTeacherDashboardData(session: PortalSessionContext) {
  if (session.mode === 'preview' || !session.teacher) {
    const t = PREVIEW_TEACHERS[0];
    return {
      teacher: t,
      assignments: t.assignments,
      students: PREVIEW_STUDENTS,
      materials: PREVIEW_MATERIALS,
      announcements: PREVIEW_ANNOUNCEMENTS,
      classes: PREVIEW_CLASSES,
      batches: PREVIEW_BATCHES,
      subjects: PREVIEW_SUBJECTS,
      recentSessions: [
        {
          id: 'ses-prev-1',
          session_date: '2026-12-06',
          topic: 'Rotational Motion Problems',
          classes: { name: '11th Science JEE' },
          batches: { name: 'Morning Prime' },
          subjects: { name: 'Physics' },
        },
      ],
    };
  }

  const admin = createSupabaseAdminClient();
  const teacher = session.teacher;

  const { data: assignments } = await admin
    .from('teacher_assignments')
    .select('*, classes(name), batches(name), subjects(name)')
    .eq('teacher_id', teacher.id);

  const formattedAssignments = (assignments ?? []).map((a) => ({
    ...a,
    class_name: (a as { classes?: { name?: string } }).classes?.name,
    batch_name: (a as { batches?: { name?: string } }).batches?.name,
    subject_name: (a as { subjects?: { name?: string } }).subjects?.name,
  }));

  const assignedBatchIds = Array.from(new Set(formattedAssignments.map((a) => a.batch_id)));

  const [studentsRes, materialsRes, announcementsRes, sessionsRes, classesRes, batchesRes, subjectsRes] =
    await Promise.all([
      assignedBatchIds.length > 0
        ? admin
            .from('students')
            .select('id, student_code, full_name, mobile, class_id, batch_id, is_active, classes(name), batches(name)')
            .in('batch_id', assignedBatchIds)
            .eq('is_active', true)
            .order('student_code', { ascending: true })
        : Promise.resolve({ data: [] }),
      assignedBatchIds.length > 0
        ? admin
            .from('study_materials')
            .select('*, classes(name), batches(name), subjects(name)')
            .or(`uploaded_by.eq.${session.userId},batch_id.in.(${assignedBatchIds.join(',')})`)
            .order('created_at', { ascending: false })
        : admin
            .from('study_materials')
            .select('*, classes(name), batches(name), subjects(name)')
            .eq('uploaded_by', session.userId)
            .order('created_at', { ascending: false }),
      admin
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(40),
      admin
        .from('attendance_sessions')
        .select('id, session_date, topic, classes(name), batches(name), subjects(name)')
        .eq('teacher_id', teacher.id)
        .order('session_date', { ascending: false })
        .limit(20),
      admin.from('classes').select('*').eq('is_active', true),
      admin.from('batches').select('*').eq('is_active', true),
      admin.from('subjects').select('*').eq('is_active', true),
    ]);

  const filteredAnnouncements = (announcementsRes.data ?? []).filter(
    (a) =>
      a.published_by === session.userId ||
      (a.is_published && ['public', 'all_portals', 'teachers', 'batch'].includes(a.audience))
  );

  return {
    teacher,
    assignments: formattedAssignments,
    students: studentsRes.data ?? [],
    materials: materialsRes.data ?? [],
    announcements: filteredAnnouncements,
    recentSessions: sessionsRes.data ?? [],
    classes: classesRes.data ?? [],
    batches: batchesRes.data ?? [],
    subjects: subjectsRes.data ?? [],
  };
}

export async function loadAdminDashboardData(session: PortalSessionContext) {
  if (session.mode === 'preview') {
    return {
      admissions: PREVIEW_ADMISSIONS,
      teachers: PREVIEW_TEACHERS,
      students: PREVIEW_STUDENTS,
      classes: PREVIEW_CLASSES,
      batches: PREVIEW_BATCHES,
      subjects: PREVIEW_SUBJECTS,
      feeStructures: PREVIEW_FEE_STRUCTURES,
      studentFees: PREVIEW_STUDENT_FEES.map((sf) => ({
        ...sf,
        students: PREVIEW_STUDENTS[0],
        fee_installments: PREVIEW_INSTALLMENTS,
      })),
      transactions: PREVIEW_TRANSACTIONS.map((tx) => ({
        ...tx,
        students: { student_code: PREVIEW_STUDENTS[0].student_code, full_name: PREVIEW_STUDENTS[0].full_name },
      })),
      feeAuditLogs: [],
      attendanceSessions: [
        {
          id: 'ses-prev-1',
          session_date: '2026-12-06',
          class_id: PREVIEW_CLASSES[3].id,
          batch_id: PREVIEW_BATCHES[0].id,
          subject_id: PREVIEW_SUBJECTS[0].id,
          topic: 'Rotational Dynamics',
          classes: { name: '11th Science JEE' },
          batches: { name: 'Morning Prime' },
          subjects: { name: 'Physics' },
          teachers: { teacher_code: 'PLPC-T-001', full_name: 'Prof. Rajeshwar Kulkarni (Preview)' },
        },
      ],
      attendanceRecords: [
        {
          id: 'ar-1',
          session_id: 'ses-prev-1',
          student_id: PREVIEW_STUDENTS[0].id,
          status: 'present',
          students: { student_code: 'PLPC-2026-0001', full_name: 'Ananya Patil (Preview)', batch_id: PREVIEW_BATCHES[0].id },
          attendance_sessions: { session_date: '2026-12-06', batch_id: PREVIEW_BATCHES[0].id, subject_id: PREVIEW_SUBJECTS[0].id },
        },
        {
          id: 'ar-2',
          session_id: 'ses-prev-1',
          student_id: PREVIEW_STUDENTS[1].id,
          status: 'absent',
          students: { student_code: 'PLPC-2026-0002', full_name: 'Rohan Suryawanshi (Preview)', batch_id: PREVIEW_BATCHES[0].id },
          attendance_sessions: { session_date: '2026-12-06', batch_id: PREVIEW_BATCHES[0].id, subject_id: PREVIEW_SUBJECTS[0].id },
        },
      ],
      attendanceAudits: PREVIEW_ATTENDANCE_AUDIT,
      materials: PREVIEW_MATERIALS,
      announcements: PREVIEW_ANNOUNCEMENTS,
    };
  }

  const admin = createSupabaseAdminClient();
  const [
    admissionsRes,
    teachersRes,
    studentsRes,
    classesRes,
    batchesRes,
    subjectsRes,
    structuresRes,
    studentFeesRes,
    transactionsRes,
    feeAuditRes,
    sessionsRes,
    recordsRes,
    attAuditRes,
    materialsRes,
    announcementsRes,
  ] = await Promise.all([
    admin.from('admission_applications').select('*').order('created_at', { ascending: false }),
    admin
      .from('teachers')
      .select('*, teacher_assignments(id, class_id, batch_id, subject_id, classes(name), batches(name), subjects(name))')
      .order('created_at', { ascending: false }),
    admin
      .from('students')
      .select('*, classes(name), batches(name)')
      .order('admitted_at', { ascending: false }),
    admin.from('classes').select('*').order('sort_order', { ascending: true }),
    admin.from('batches').select('*').order('name', { ascending: true }),
    admin.from('subjects').select('*').order('name', { ascending: true }),
    admin.from('fee_structures').select('*').order('created_at', { ascending: false }),
    admin
      .from('student_fees')
      .select('*, students(id, student_code, full_name, mobile, email, class_id, batch_id, classes(name), batches(name)), fee_installments(*)')
      .order('updated_at', { ascending: false }),
    admin
      .from('fee_transactions')
      .select('*, students(student_code, full_name)')
      .order('created_at', { ascending: false })
      .limit(200),
    admin.from('fee_audit_logs').select('*').order('changed_at', { ascending: false }).limit(100),
    admin
      .from('attendance_sessions')
      .select('*, classes(name), batches(name), subjects(name), teachers(teacher_code, full_name)')
      .order('session_date', { ascending: false })
      .limit(200),
    admin
      .from('attendance_records')
      .select('*, students(student_code, full_name, batch_id), attendance_sessions(session_date, batch_id, subject_id)')
      .order('marked_at', { ascending: false })
      .limit(2000),
    admin
      .from('attendance_audit_logs')
      .select('*, students(student_code, full_name), profiles(full_name)')
      .order('changed_at', { ascending: false })
      .limit(100),
    admin
      .from('study_materials')
      .select('*, classes(name), batches(name), subjects(name)')
      .order('created_at', { ascending: false }),
    admin.from('announcements').select('*').order('created_at', { ascending: false }),
  ]);

  return {
    admissions: admissionsRes.data ?? [],
    teachers: teachersRes.data ?? [],
    students: studentsRes.data ?? [],
    classes: classesRes.data ?? [],
    batches: batchesRes.data ?? [],
    subjects: subjectsRes.data ?? [],
    feeStructures: structuresRes.data ?? [],
    studentFees: studentFeesRes.data ?? [],
    transactions: transactionsRes.data ?? [],
    feeAuditLogs: feeAuditRes.data ?? [],
    attendanceSessions: sessionsRes.data ?? [],
    attendanceRecords: recordsRes.data ?? [],
    attendanceAudits: attAuditRes.data ?? [],
    materials: materialsRes.data ?? [],
    announcements: announcementsRes.data ?? [],
  };
}
