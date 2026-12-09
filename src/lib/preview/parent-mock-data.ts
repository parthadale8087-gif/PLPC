import type {
  AnnouncementRecord,
  ClassRecord,
  ExamResultRecord,
  ParentRecord,
  StudentRecord,
  StudyMaterialRecord,
  SubjectRecord,
} from '@/types/database';
import type { AttendanceSessionItem } from '@/lib/domain/attendance';
import {
  PREVIEW_ANNOUNCEMENTS,
  PREVIEW_CLASSES,
  PREVIEW_MATERIALS,
  PREVIEW_STUDENT_ATTENDANCE,
  PREVIEW_SUBJECTS,
} from '@/lib/preview/mock-data';

/**
 * STRICTLY FOR NON-PERSISTENT UI PREVIEW.
 * Sample parent + linked children used only while Supabase Cloud is not connected.
 * Every name is suffixed with "(Preview)" so it can never be mistaken for a real
 * student result or a real parent account.
 */
export const PREVIEW_PARENT: ParentRecord = {
  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01',
  profile_id: 'bbbbbbbb-bbbb-4bbb-8bbb-000000000001',
  full_name: 'Vikas Patil (Preview)',
  mobile: '9890123450',
  email: 'vikas.patil.preview@example.invalid',
  relationship: 'Father',
  is_active: true,
  created_at: '2026-05-01T10:00:00Z',
};

export const PREVIEW_PARENT_CHILDREN: StudentRecord[] = [
  {
    id: '66666666-6666-4666-8666-666666666601',
    profile_id: '66666666-6666-4666-8666-000000000001',
    admission_application_id: null,
    student_code: 'PLPC-2026-0001',
    full_name: 'Ananya Patil (Preview)',
    date_of_birth: '2009-05-19',
    mobile: '9890123456',
    parent_name: 'Vikas Patil (Preview)',
    parent_mobile: '9890123450',
    email: 'ananya.preview@example.invalid',
    address: 'Barshi Road, Latur, Maharashtra',
    class_id: '11111111-1111-4111-8111-111111111104',
    batch_id: '22222222-2222-4222-8222-222222222201',
    class_name: '11th Science JEE',
    batch_name: 'Morning Prime',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-05-01T10:00:00Z',
  },
  {
    id: '66666666-6666-4666-8666-666666666602',
    profile_id: '66666666-6666-4666-8666-000000000002',
    admission_application_id: null,
    student_code: 'PLPC-2026-0002',
    full_name: 'Aarav Patil (Preview)',
    date_of_birth: '2011-08-11',
    mobile: '9890123450',
    parent_name: 'Vikas Patil (Preview)',
    parent_mobile: '9890123450',
    email: 'aarav.preview@example.invalid',
    address: 'Barshi Road, Latur, Maharashtra',
    class_id: '11111111-1111-4111-8111-111111111103',
    batch_id: '22222222-2222-4222-8222-222222222204',
    class_name: '10th Foundation',
    batch_name: 'Afternoon Scholar',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-05-04T10:00:00Z',
  },
];

const AARAV_ATTENDANCE: AttendanceSessionItem[] = [
  {
    id: 'att-aarav-1',
    session_date: '2026-12-01',
    subject_id: '33333333-3333-4333-8333-333333333303',
    subject_name: 'Mathematics',
    topic: 'Quadratic Equations — Nature of Roots',
    status: 'present',
    remarks: null,
  },
  {
    id: 'att-aarav-2',
    session_date: '2026-12-02',
    subject_id: '33333333-3333-4333-8333-333333333301',
    subject_name: 'Physics',
    topic: 'Refraction through a Prism',
    status: 'present',
    remarks: null,
  },
  {
    id: 'att-aarav-3',
    session_date: '2026-12-03',
    subject_id: '33333333-3333-4333-8333-333333333302',
    subject_name: 'Chemistry',
    topic: 'Acids, Bases and Salts',
    status: 'absent',
    remarks: 'Informed leave — family function',
  },
  {
    id: 'att-aarav-4',
    session_date: '2026-12-04',
    subject_id: '33333333-3333-4333-8333-333333333303',
    subject_name: 'Mathematics',
    topic: 'Arithmetic Progression Practice',
    status: 'present',
    remarks: null,
  },
  {
    id: 'att-aarav-5',
    session_date: '2026-12-05',
    subject_id: '33333333-3333-4333-8333-333333333301',
    subject_name: 'Physics',
    topic: 'Human Eye & Dispersion of Light',
    status: 'on_leave',
    remarks: 'Approved medical leave',
  },
  {
    id: 'att-aarav-6',
    session_date: '2026-12-06',
    subject_id: '33333333-3333-4333-8333-333333333302',
    subject_name: 'Chemistry',
    topic: 'Periodic Classification Revision Test',
    status: 'present',
    remarks: null,
  },
];

export const PREVIEW_PARENT_ATTENDANCE: Record<string, AttendanceSessionItem[]> = {
  [PREVIEW_PARENT_CHILDREN[0].id]: PREVIEW_STUDENT_ATTENDANCE,
  [PREVIEW_PARENT_CHILDREN[1].id]: AARAV_ATTENDANCE,
};

const ANANYA_EXAMS: Array<
  Omit<ExamResultRecord, 'id' | 'student_id' | 'class_id' | 'batch_id' | 'created_by' | 'subject_name'>
> = [
  {
    subject_id: '33333333-3333-4333-8333-333333333301',
    exam_name: 'Weekly Test 01',
    exam_date: '2026-11-15',
    academic_year: '2026-27',
    max_marks: 100,
    obtained_marks: 72,
    remarks: 'Good conceptual grip; improve numerical speed.',
    is_published: true,
    created_at: '2026-11-17T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333302',
    exam_name: 'Weekly Test 01',
    exam_date: '2026-11-15',
    academic_year: '2026-27',
    max_marks: 100,
    obtained_marks: 78,
    remarks: 'Balanced attempt.',
    is_published: true,
    created_at: '2026-11-17T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333303',
    exam_name: 'Weekly Test 01',
    exam_date: '2026-11-15',
    academic_year: '2026-27',
    max_marks: 100,
    obtained_marks: 66,
    remarks: 'Revise definite integration properties.',
    is_published: true,
    created_at: '2026-11-17T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333301',
    exam_name: 'Monthly Test — November',
    exam_date: '2026-11-29',
    academic_year: '2026-27',
    max_marks: 100,
    obtained_marks: 81,
    remarks: 'Clear improvement in rotational dynamics.',
    is_published: true,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333302',
    exam_name: 'Monthly Test — November',
    exam_date: '2026-11-29',
    academic_year: '2026-27',
    max_marks: 100,
    obtained_marks: 84,
    remarks: 'Excellent accuracy.',
    is_published: true,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333303',
    exam_name: 'Monthly Test — November',
    exam_date: '2026-11-29',
    academic_year: '2026-27',
    max_marks: 100,
    obtained_marks: 74,
    remarks: 'Steady progress; keep practising.',
    is_published: true,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333301',
    exam_name: 'Weekly Test 02',
    exam_date: '2026-12-06',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 43,
    remarks: 'Strong numerical accuracy.',
    is_published: true,
    created_at: '2026-12-07T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333302',
    exam_name: 'Weekly Test 02',
    exam_date: '2026-12-06',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 45,
    remarks: 'Top quartile of the batch.',
    is_published: true,
    created_at: '2026-12-07T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333303',
    exam_name: 'Weekly Test 02',
    exam_date: '2026-12-06',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 38,
    remarks: 'Improving steadily.',
    is_published: true,
    created_at: '2026-12-07T10:00:00Z',
  },
];

const AARAV_EXAMS: Array<
  Omit<ExamResultRecord, 'id' | 'student_id' | 'class_id' | 'batch_id' | 'created_by' | 'subject_name'>
> = [
  {
    subject_id: '33333333-3333-4333-8333-333333333303',
    exam_name: 'Unit Test 01',
    exam_date: '2026-11-20',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 34,
    remarks: 'Basics are clear; revise word problems.',
    is_published: true,
    created_at: '2026-11-22T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333301',
    exam_name: 'Unit Test 01',
    exam_date: '2026-11-20',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 38,
    remarks: 'Good diagram practice.',
    is_published: true,
    created_at: '2026-11-22T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333302',
    exam_name: 'Unit Test 01',
    exam_date: '2026-11-20',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 30,
    remarks: 'Learn chemical equations by heart.',
    is_published: true,
    created_at: '2026-11-22T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333303',
    exam_name: 'Unit Test 02',
    exam_date: '2026-12-04',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 41,
    remarks: 'Big improvement in algebra.',
    is_published: true,
    created_at: '2026-12-06T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333301',
    exam_name: 'Unit Test 02',
    exam_date: '2026-12-04',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 42,
    remarks: 'Excellent understanding of optics.',
    is_published: true,
    created_at: '2026-12-06T10:00:00Z',
  },
  {
    subject_id: '33333333-3333-4333-8333-333333333302',
    exam_name: 'Unit Test 02',
    exam_date: '2026-12-04',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 36,
    remarks: 'Improving; keep revising equations.',
    is_published: true,
    created_at: '2026-12-06T10:00:00Z',
  },
];

function withChild(
  child: StudentRecord,
  rows: Array<Omit<ExamResultRecord, 'id' | 'student_id' | 'class_id' | 'batch_id' | 'created_by' | 'subject_name'>>,
  seed: string
): ExamResultRecord[] {
  const subjectNameById = new Map(PREVIEW_SUBJECTS.map((s) => [s.id, s.name]));
  return rows.map((row, index) => ({
    ...row,
    id: `${seed}-${index + 1}`,
    student_id: child.id,
    class_id: child.class_id,
    batch_id: child.batch_id,
    created_by: '44444444-4444-4444-8444-000000000001',
    subject_name: subjectNameById.get(row.subject_id) ?? 'Subject',
  }));
}

export const PREVIEW_PARENT_EXAMS: Record<string, ExamResultRecord[]> = {
  [PREVIEW_PARENT_CHILDREN[0].id]: withChild(
    PREVIEW_PARENT_CHILDREN[0],
    ANANYA_EXAMS,
    'exam-prev-ananya'
  ),
  [PREVIEW_PARENT_CHILDREN[1].id]: withChild(
    PREVIEW_PARENT_CHILDREN[1],
    AARAV_EXAMS,
    'exam-prev-aarav'
  ),
};

const TEST_PAPERS: StudyMaterialRecord[] = [
  {
    id: 'mat-prev-paper-1',
    title: 'Weekly Test 01 — Physics Question Paper',
    description: 'Original question paper for Weekly Test 01 (Rotational Dynamics).',
    class_id: '11111111-1111-4111-8111-111111111104',
    batch_id: '22222222-2222-4222-8222-222222222201',
    subject_id: '33333333-3333-4333-8333-333333333301',
    material_type: 'test_paper',
    file_path: 'preview/weekly-test-01-physics.pdf',
    file_name: 'PLPC_Weekly_Test_01_Physics.pdf',
    file_size_bytes: 720400,
    mime_type: 'application/pdf',
    uploaded_by: '44444444-4444-4444-8444-000000000001',
    is_published: true,
    created_at: '2026-11-16T09:00:00Z',
  },
  {
    id: 'mat-prev-paper-2',
    title: 'Unit Test 02 — Mathematics Question Paper',
    description: 'Original question paper for Unit Test 02 (Algebra & Geometry).',
    class_id: '11111111-1111-4111-8111-111111111103',
    batch_id: '22222222-2222-4222-8222-222222222204',
    subject_id: '33333333-3333-4333-8333-333333333303',
    material_type: 'test_paper',
    file_path: 'preview/unit-test-02-maths.pdf',
    file_name: 'PLPC_Unit_Test_02_Mathematics.pdf',
    file_size_bytes: 640200,
    mime_type: 'application/pdf',
    uploaded_by: '44444444-4444-4444-8444-000000000001',
    is_published: true,
    created_at: '2026-12-05T09:00:00Z',
  },
];

export const PREVIEW_PARENT_MATERIALS: StudyMaterialRecord[] = [
  ...PREVIEW_MATERIALS,
  ...TEST_PAPERS,
];

export const PREVIEW_PARENT_ANNOUNCEMENTS: AnnouncementRecord[] = [
  ...PREVIEW_ANNOUNCEMENTS,
  {
    id: 'ann-prev-parent-1',
    title: 'Parent-Teacher Meeting — Saturday, 13 December 2026',
    content:
      'Parents of 10th Foundation and 11th Science students are invited to review progress with subject faculty between 10:00 AM and 1:00 PM at the main campus.',
    audience: 'all_portals',
    class_id: null,
    batch_id: null,
    priority: 'important',
    published_by: '00000000-0000-0000-0000-000000000001',
    is_published: true,
    expires_at: null,
    created_at: '2026-12-08T09:00:00Z',
  },
];

export const PREVIEW_PARENT_CLASSES: ClassRecord[] = PREVIEW_CLASSES;
export const PREVIEW_PARENT_SUBJECTS: SubjectRecord[] = PREVIEW_SUBJECTS;
