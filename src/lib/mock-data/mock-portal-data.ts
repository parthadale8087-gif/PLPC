// Centralized Mock Data Store for PLPC Admin, Teacher, Student Portals
// This provides shared data across all three portals for the frontend prototype phase

export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface MockStudent {
  id: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
  mobile: string;
  parent_name: string;
  parent_mobile: string;
  email: string;
  address: string;
  school_name: string;
  class_id: string;
  class_name: string;
  division: string;
  roll_number: number;
  batch_id: string;
  batch_name: string;
  academic_year: string;
  is_active: boolean;
  admitted_at: string;
  profile_id: string;
  photograph?: string;
}

export interface MockTeacher {
  id: string;
  teacher_code: string;
  full_name: string;
  mobile: string;
  email: string;
  qualification: string;
  class_id: string;
  class_name: string;
  division: string;
  batch_id: string;
  batch_name: string;
  subject_id: string;
  subject_name: string;
  is_active: boolean;
  created_at: string;
  profile_id: string;
  photograph?: string;
}

export interface MockClass {
  id: string;
  name: string;
  code: string;
  standard: string;
  divisions: string[];
}

export interface MockBatch {
  id: string;
  class_id: string;
  name: string;
  code: string;
  schedule: string;
  capacity: number;
}

export interface MockSubject {
  id: string;
  name: string;
  code: string;
}

export interface MockAttendanceRecord {
  id: string;
  student_id: string;
  student_code: string;
  student_name: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'on_leave';
  marked_by: string;
  marked_at: string;
}

export interface MockExamResult {
  id: string;
  student_id: string;
  student_code: string;
  student_name: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  subject_name?: string;
  exam_name: string;
  exam_date: string;
  academic_year: string;
  max_marks: number;
  obtained_marks: number;
  remarks: string;
  is_published: boolean;
}

export interface MockAnnouncement {
  id: string;
  title: string;
  content: string;
  audience: 'public' | 'all_portals' | 'students' | 'teachers' | 'batch';
  class_id: string | null;
  batch_id: string | null;
  priority: 'normal' | 'important' | 'urgent';
  published_by: string;
  is_published: boolean;
  created_at: string;
}

// ============================================================================
// MOCK DATA - STUDENTS
// ============================================================================

export const MOCK_CLASSES: MockClass[] = [
  { id: 'class-8', name: '8th', code: '8', standard: '8th', divisions: ['A', 'B'] },
  { id: 'class-9', name: '9th', code: '9', standard: '9th', divisions: ['A', 'B'] },
  { id: 'class-10', name: '10th', code: '10', standard: '10th', divisions: ['A', 'B'] },
];

export const MOCK_BATCHES: MockBatch[] = [
  { id: 'batch-8a', class_id: 'class-8', name: '8th A Morning', code: '8A-M', schedule: 'Mon-Sat 7:00-11:30', capacity: 60 },
  { id: 'batch-8b', class_id: 'class-8', name: '8th B Morning', code: '8B-M', schedule: 'Mon-Sat 7:00-11:30', capacity: 60 },
  { id: 'batch-9a', class_id: 'class-9', name: '9th A Morning', code: '9A-M', schedule: 'Mon-Sat 7:00-11:30', capacity: 60 },
  { id: 'batch-9b', class_id: 'class-9', name: '9th B Morning', code: '9B-M', schedule: 'Mon-Sat 7:00-11:30', capacity: 60 },
  { id: 'batch-10a', class_id: 'class-10', name: '10th A Morning', code: '10A-M', schedule: 'Mon-Sat 7:00-11:30', capacity: 60 },
  { id: 'batch-10b', class_id: 'class-10', name: '10th B Morning', code: '10B-M', schedule: 'Mon-Sat 7:00-11:30', capacity: 60 },
];

export const MOCK_SUBJECTS: MockSubject[] = [
  { id: 'sub-math', name: 'Mathematics', code: 'MATH' },
  { id: 'sub-science', name: 'Science', code: 'SCI' },
  { id: 'sub-english', name: 'English', code: 'ENG' },
  { id: 'sub-hindi', name: 'Hindi', code: 'HIN' },
  { id: 'sub-marathi', name: 'Marathi', code: 'MAR' },
  { id: 'sub-ss', name: 'Social Studies', code: 'SS' },
];

function generateStudentCode(sequence: number): string {
  return `PLPC-STU-2026-${String(sequence).padStart(4, '0')}`;
}

function generateTeacherCode(sequence: number): string {
  return `PLPC-TCH-2026-${String(sequence).padStart(4, '0')}`;
}

export const MOCK_STUDENTS: MockStudent[] = [
  // 8th A Students
  {
    id: 'stu-1',
    student_code: generateStudentCode(1),
    full_name: 'Aarav Sharma',
    date_of_birth: '2012-03-15',
    mobile: '9876543210',
    parent_name: 'Rajesh Sharma',
    parent_mobile: '9876543211',
    email: 'aarav.sharma@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    roll_number: 1,
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-1',
  },
  {
    id: 'stu-2',
    student_code: generateStudentCode(2),
    full_name: 'Priya Patel',
    date_of_birth: '2012-07-22',
    mobile: '9876543212',
    parent_name: 'Mahesh Patel',
    parent_mobile: '9876543213',
    email: 'priya.patel@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    roll_number: 2,
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-2',
  },
  {
    id: 'stu-3',
    student_code: generateStudentCode(3),
    full_name: 'Rohan Deshmukh',
    date_of_birth: '2012-11-08',
    mobile: '9876543214',
    parent_name: 'Sunil Deshmukh',
    parent_mobile: '9876543215',
    email: 'rohan.deshmukh@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    roll_number: 3,
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-3',
  },
  {
    id: 'stu-4',
    student_code: generateStudentCode(4),
    full_name: 'Sneha Kulkarni',
    date_of_birth: '2012-05-30',
    mobile: '9876543216',
    parent_name: 'Anil Kulkarni',
    parent_mobile: '9876543217',
    email: 'sneha.kulkarni@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    roll_number: 4,
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-4',
  },
  {
    id: 'stu-5',
    student_code: generateStudentCode(5),
    full_name: 'Vikram Joshi',
    date_of_birth: '2012-09-12',
    mobile: '9876543218',
    parent_name: 'Pradeep Joshi',
    parent_mobile: '9876543219',
    email: 'vikram.joshi@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    roll_number: 5,
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-5',
  },
  // 8th B Students
  {
    id: 'stu-6',
    student_code: generateStudentCode(6),
    full_name: 'Anjali More',
    date_of_birth: '2012-02-18',
    mobile: '9876543220',
    parent_name: 'Dilip More',
    parent_mobile: '9876543221',
    email: 'anjali.more@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'B',
    roll_number: 1,
    batch_id: 'batch-8b',
    batch_name: '8th B Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-6',
  },
  {
    id: 'stu-7',
    student_code: generateStudentCode(7),
    full_name: 'Karan Pawar',
    date_of_birth: '2012-06-25',
    mobile: '9876543222',
    parent_name: 'Suresh Pawar',
    parent_mobile: '9876543223',
    email: 'karan.pawar@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-8',
    class_name: '8th',
    division: 'B',
    roll_number: 2,
    batch_id: 'batch-8b',
    batch_name: '8th B Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2026-06-15',
    profile_id: 'profile-stu-7',
  },
  // 9th A Students
  {
    id: 'stu-8',
    student_code: generateStudentCode(8),
    full_name: 'Riya Singh',
    date_of_birth: '2011-04-10',
    mobile: '9876543224',
    parent_name: 'Vijay Singh',
    parent_mobile: '9876543225',
    email: 'riya.singh@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-9',
    class_name: '9th',
    division: 'A',
    roll_number: 1,
    batch_id: 'batch-9a',
    batch_name: '9th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2025-06-15',
    profile_id: 'profile-stu-8',
  },
  {
    id: 'stu-9',
    student_code: generateStudentCode(9),
    full_name: 'Aditya Gupta',
    date_of_birth: '2011-08-05',
    mobile: '9876543226',
    parent_name: 'Ramesh Gupta',
    parent_mobile: '9876543227',
    email: 'aditya.gupta@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-9',
    class_name: '9th',
    division: 'A',
    roll_number: 2,
    batch_id: 'batch-9a',
    batch_name: '9th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2025-06-15',
    profile_id: 'profile-stu-9',
  },
  // 10th A Students
  {
    id: 'stu-10',
    student_code: generateStudentCode(10),
    full_name: 'Neha Reddy',
    date_of_birth: '2010-12-20',
    mobile: '9876543228',
    parent_name: 'Srinivas Reddy',
    parent_mobile: '9876543229',
    email: 'neha.reddy@student.plpc.in',
    address: 'Gevrai, Dist. Beed',
    school_name: 'Zilla Parishad School, Gevrai',
    class_id: 'class-10',
    class_name: '10th',
    division: 'A',
    roll_number: 1,
    batch_id: 'batch-10a',
    batch_name: '10th A Morning',
    academic_year: '2026-27',
    is_active: true,
    admitted_at: '2024-06-15',
    profile_id: 'profile-stu-10',
  },
];

// ============================================================================
// MOCK DATA - TEACHERS
// ============================================================================

export const MOCK_TEACHERS: MockTeacher[] = [
  {
    id: 'tch-1',
    teacher_code: generateTeacherCode(1),
    full_name: 'Prof. Suresh Deshmukh',
    mobile: '9876500001',
    email: 'suresh.deshmukh@plpc.in',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    subject_id: 'sub-math',
    subject_name: 'Mathematics',
    is_active: true,
    created_at: '2026-06-01',
    profile_id: 'profile-tch-1',
  },
  {
    id: 'tch-2',
    teacher_code: generateTeacherCode(2),
    full_name: 'Prof. Anita Patil',
    mobile: '9876500002',
    email: 'anita.patil@plpc.in',
    qualification: 'M.Sc. Physics, B.Ed.',
    class_id: 'class-8',
    class_name: '8th',
    division: 'A',
    batch_id: 'batch-8a',
    batch_name: '8th A Morning',
    subject_id: 'sub-science',
    subject_name: 'Science',
    is_active: true,
    created_at: '2026-06-01',
    profile_id: 'profile-tch-2',
  },
  {
    id: 'tch-3',
    teacher_code: generateTeacherCode(3),
    full_name: 'Prof. Ramesh Kulkarni',
    mobile: '9876500003',
    email: 'ramesh.kulkarni@plpc.in',
    qualification: 'M.A. English, B.Ed.',
    class_id: 'class-8',
    class_name: '8th',
    division: 'B',
    batch_id: 'batch-8b',
    batch_name: '8th B Morning',
    subject_id: 'sub-english',
    subject_name: 'English',
    is_active: true,
    created_at: '2026-06-01',
    profile_id: 'profile-tch-3',
  },
  {
    id: 'tch-4',
    teacher_code: generateTeacherCode(4),
    full_name: 'Prof. Meena Joshi',
    mobile: '9876500004',
    email: 'meena.joshi@plpc.in',
    qualification: 'M.Sc. Chemistry, B.Ed.',
    class_id: 'class-9',
    class_name: '9th',
    division: 'A',
    batch_id: 'batch-9a',
    batch_name: '9th A Morning',
    subject_id: 'sub-science',
    subject_name: 'Science',
    is_active: true,
    created_at: '2026-06-01',
    profile_id: 'profile-tch-4',
  },
  {
    id: 'tch-5',
    teacher_code: generateTeacherCode(5),
    full_name: 'Prof. Vikram More',
    mobile: '9876500005',
    email: 'vikram.more@plpc.in',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    class_id: 'class-10',
    class_name: '10th',
    division: 'A',
    batch_id: 'batch-10a',
    batch_name: '10th A Morning',
    subject_id: 'sub-math',
    subject_name: 'Mathematics',
    is_active: true,
    created_at: '2026-06-01',
    profile_id: 'profile-tch-5',
  },
];

// ============================================================================
// MOCK DATA - ATTENDANCE
// ============================================================================

export const MOCK_ATTENDANCE: MockAttendanceRecord[] = [
  // Today's attendance for 8th A
  {
    id: 'att-1',
    student_id: 'stu-1',
    student_code: 'PLPC-STU-2026-0001',
    student_name: 'Aarav Sharma',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-10',
    status: 'present',
    marked_by: 'tch-1',
    marked_at: '2026-12-10 07:15:00',
  },
  {
    id: 'att-2',
    student_id: 'stu-2',
    student_code: 'PLPC-STU-2026-0002',
    student_name: 'Priya Patel',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-10',
    status: 'present',
    marked_by: 'tch-1',
    marked_at: '2026-12-10 07:15:00',
  },
  {
    id: 'att-3',
    student_id: 'stu-3',
    student_code: 'PLPC-STU-2026-0003',
    student_name: 'Rohan Deshmukh',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-10',
    status: 'absent',
    marked_by: 'tch-1',
    marked_at: '2026-12-10 07:15:00',
  },
  {
    id: 'att-4',
    student_id: 'stu-4',
    student_code: 'PLPC-STU-2026-0004',
    student_name: 'Sneha Kulkarni',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-10',
    status: 'present',
    marked_by: 'tch-1',
    marked_at: '2026-12-10 07:15:00',
  },
  {
    id: 'att-5',
    student_id: 'stu-5',
    student_code: 'PLPC-STU-2026-0005',
    student_name: 'Vikram Joshi',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-10',
    status: 'on_leave',
    marked_by: 'tch-1',
    marked_at: '2026-12-10 07:15:00',
  },
  // Previous days attendance
  {
    id: 'att-6',
    student_id: 'stu-1',
    student_code: 'PLPC-STU-2026-0001',
    student_name: 'Aarav Sharma',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-09',
    status: 'present',
    marked_by: 'tch-1',
    marked_at: '2026-12-09 07:15:00',
  },
  {
    id: 'att-7',
    student_id: 'stu-2',
    student_code: 'PLPC-STU-2026-0002',
    student_name: 'Priya Patel',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-09',
    status: 'present',
    marked_by: 'tch-1',
    marked_at: '2026-12-09 07:15:00',
  },
  {
    id: 'att-8',
    student_id: 'stu-3',
    student_code: 'PLPC-STU-2026-0003',
    student_name: 'Rohan Deshmukh',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    date: '2026-12-09',
    status: 'present',
    marked_by: 'tch-1',
    marked_at: '2026-12-09 07:15:00',
  },
];

// ============================================================================
// MOCK DATA - EXAM RESULTS
// ============================================================================

export const MOCK_EXAM_RESULTS: MockExamResult[] = [
  {
    id: 'exam-1',
    student_id: 'stu-1',
    student_code: 'PLPC-STU-2026-0001',
    student_name: 'Aarav Sharma',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    subject_name: 'Mathematics',
    exam_name: 'Unit Test 1 - Algebra',
    exam_date: '2026-11-15',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 47,
    remarks: 'Excellent understanding of concepts',
    is_published: true,
  },
  {
    id: 'exam-2',
    student_id: 'stu-1',
    student_code: 'PLPC-STU-2026-0001',
    student_name: 'Aarav Sharma',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-science',
    subject_name: 'Science',
    exam_name: 'Unit Test 1 - Physics',
    exam_date: '2026-11-18',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 42,
    remarks: 'Good performance',
    is_published: true,
  },
  {
    id: 'exam-3',
    student_id: 'stu-2',
    student_code: 'PLPC-STU-2026-0002',
    student_name: 'Priya Patel',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-math',
    subject_name: 'Mathematics',
    exam_name: 'Unit Test 1 - Algebra',
    exam_date: '2026-11-15',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 45,
    remarks: 'Very good',
    is_published: true,
  },
  {
    id: 'exam-4',
    student_id: 'stu-2',
    student_code: 'PLPC-STU-2026-0002',
    student_name: 'Priya Patel',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    subject_id: 'sub-science',
    subject_name: 'Science',
    exam_name: 'Unit Test 1 - Physics',
    exam_date: '2026-11-18',
    academic_year: '2026-27',
    max_marks: 50,
    obtained_marks: 48,
    remarks: 'Excellent',
    is_published: true,
  },
];

// ============================================================================
// MOCK DATA - ANNOUNCEMENTS
// ============================================================================

export const MOCK_ANNOUNCEMENTS: MockAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Parent-Teacher Meeting Schedule',
    content: 'Dear Parents, The Parent-Teacher Meeting is scheduled for Saturday, 15th December 2026 from 9:00 AM to 12:00 PM. Please attend to discuss your ward\'s progress.',
    audience: 'all_portals',
    class_id: null,
    batch_id: null,
    priority: 'important',
    published_by: 'admin-1',
    is_published: true,
    created_at: '2026-12-08 10:00:00',
  },
  {
    id: 'ann-2',
    title: 'Winter Vacation Notice',
    content: 'School will remain closed for winter vacation from 25th December 2026 to 5th January 2027. Classes will resume on 6th January 2027.',
    audience: 'all_portals',
    class_id: null,
    batch_id: null,
    priority: 'urgent',
    published_by: 'admin-1',
    is_published: true,
    created_at: '2026-12-05 14:00:00',
  },
  {
    id: 'ann-3',
    title: 'Science Project Submission',
    content: 'All students of 8th A are reminded to submit their Science projects by 20th December 2026. Late submissions will not be accepted.',
    audience: 'batch',
    class_id: 'class-8',
    batch_id: 'batch-8a',
    priority: 'normal',
    published_by: 'tch-2',
    is_published: true,
    created_at: '2026-12-09 11:00:00',
  },
];

// ============================================================================
// ADMIN ACCOUNTS (Two admin accounts as specified)
// ============================================================================

export interface MockAdmin {
  id: string;
  admin_code: string;
  full_name: string;
  email: string;
  mobile: string;
  is_primary: boolean;
  is_active: boolean;
  authorized_devices: string[];
  last_login: string | null;
}

export const MOCK_ADMINS: MockAdmin[] = [
  {
    id: 'admin-1',
    admin_code: 'PLPC-ADM-001',
    full_name: 'Dr. Pradeep Deshmukh (Primary Owner)',
    email: 'admin1@plpc.in',
    mobile: '9876500000',
    is_primary: true,
    is_active: true,
    authorized_devices: ['device-1', 'device-2'],
    last_login: '2026-12-10 08:30:00',
  },
  {
    id: 'admin-2',
    admin_code: 'PLPC-ADM-002',
    full_name: 'Prof. Sunita Deshmukh (Secondary Owner)',
    email: 'admin2@plpc.in',
    mobile: '9876500009',
    is_primary: false,
    is_active: true,
    authorized_devices: [],
    last_login: '2026-12-09 16:45:00',
  },
];

// Parent accounts
export interface MockParent {
  id: string;
  profile_id: string;
  full_name: string;
  mobile: string;
  email: string;
  relationship: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export const MOCK_PARENTS: MockParent[] = [
  {
    id: 'parent-1',
    profile_id: 'profile-parent-1',
    full_name: 'Test Parent One',
    mobile: '9876500000',
    email: 'parent1@plpc.in',
    relationship: 'Father',
    is_active: true,
    created_by: 'admin-1',
    created_at: '2026-06-15',
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getStudentsByClassDivision(classId: string, division: string): MockStudent[] {
  return MOCK_STUDENTS
    .filter(s => s.class_id === classId && s.division === division && s.is_active)
    .sort((a, b) => a.roll_number - b.roll_number);
}

export function getTeacherByClassDivision(classId: string, division: string): MockTeacher[] {
  return MOCK_TEACHERS
    .filter(t => t.class_id === classId && t.division === division && t.is_active);
}

export function getStudentById(studentId: string): MockStudent | undefined {
  return MOCK_STUDENTS.find(s => s.id === studentId || s.student_code === studentId);
}

export function getStudentByProfileId(profileId: string): MockStudent | undefined {
  return MOCK_STUDENTS.find(s => s.profile_id === profileId);
}

export function getTeacherByProfileId(profileId: string): MockTeacher | undefined {
  return MOCK_TEACHERS.find(t => t.profile_id === profileId);
}

export function getTeacherByTeacherCode(teacherCode: string): MockTeacher | undefined {
  return MOCK_TEACHERS.find(t => t.teacher_code === teacherCode);
}

export function getAttendanceByStudentDate(studentId: string, date: string): MockAttendanceRecord | undefined {
  return MOCK_ATTENDANCE.find(a => a.student_id === studentId && a.date === date);
}

export function getAttendanceByClassBatchDate(classId: string, batchId: string, date: string): MockAttendanceRecord[] {
  return MOCK_ATTENDANCE.filter(a => a.class_id === classId && a.batch_id === batchId && a.date === date);
}

export function getExamResultsByStudent(studentId: string): MockExamResult[] {
  return MOCK_EXAM_RESULTS.filter(e => e.student_id === studentId && e.is_published);
}

export function getAnnouncementsForStudent(classId: string, batchId: string): MockAnnouncement[] {
  return MOCK_ANNOUNCEMENTS.filter(a => 
    a.is_published && (
      a.audience === 'all_portals' ||
      a.audience === 'students' ||
      a.audience === 'public' ||
      (a.audience === 'batch' && a.class_id === classId && a.batch_id === batchId)
    )
  );
}

export function getAnnouncementsForTeacher(classId: string, batchId: string): MockAnnouncement[] {
  return MOCK_ANNOUNCEMENTS.filter(a => 
    a.is_published && (
      a.audience === 'all_portals' ||
      a.audience === 'teachers' ||
      a.audience === 'public' ||
      (a.audience === 'batch' && a.class_id === classId && a.batch_id === batchId)
    )
  );
}

export function getNextStudentCode(): string {
  const maxSeq = Math.max(...MOCK_STUDENTS.map(s => parseInt(s.student_code.split('-')[3])));
  return generateStudentCode(maxSeq + 1);
}

export function getNextTeacherCode(): string {
  const maxSeq = Math.max(...MOCK_TEACHERS.map(t => parseInt(t.teacher_code.split('-')[3])));
  return generateTeacherCode(maxSeq + 1);
}

export function isRollNumberAvailable(classId: string, division: string, rollNumber: number, excludeStudentId?: string): boolean {
  return !MOCK_STUDENTS.some(s => 
    s.class_id === classId && 
    s.division === division && 
    s.roll_number === rollNumber && 
    s.id !== excludeStudentId
  );
}

export function getAdminByEmail(email: string): MockAdmin | undefined {
  return MOCK_ADMINS.find(a => a.email === email);
}

export function getAdminByCode(code: string): MockAdmin | undefined {
  return MOCK_ADMINS.find(a => a.admin_code === code);
}