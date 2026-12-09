export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export type AdmissionStatus = 'pending' | 'approved' | 'rejected';

export type FeeStatus = 'unpaid' | 'partially_paid' | 'paid' | 'overdue';

export type InstallmentStatus = 'pending' | 'partial' | 'paid' | 'overdue';

export type TransactionType = 'payment' | 'adjustment' | 'refund';

export type PaymentMethod =
  | 'razorpay'
  | 'upi'
  | 'card'
  | 'netbanking'
  | 'cash'
  | 'bank_transfer'
  | 'cheque'
  | 'concession';

export type TransactionStatus =
  | 'pending'
  | 'authorized'
  | 'verified'
  | 'failed'
  | 'refunded';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'on_leave';

export type MaterialType = 'notes' | 'dpp' | 'test_paper' | 'reference' | 'syllabus';

export type AnnouncementAudience = 'public' | 'all_portals' | 'students' | 'teachers' | 'batch';

export type AnnouncementPriority = 'normal' | 'important' | 'urgent';

export interface ClassRecord {
  id: string;
  name: string;
  code: string;
  stream: 'Foundation' | 'JEE' | 'NEET' | 'MHT-CET' | 'Target';
  description: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface BatchRecord {
  id: string;
  class_id: string;
  name: string;
  code: string;
  schedule: string;
  academic_year: string;
  capacity: number;
  is_active: boolean;
}

export interface SubjectRecord {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
}

export interface ProfileRecord {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
}

export interface TeacherRecord {
  id: string;
  profile_id: string;
  teacher_code: string;
  full_name: string;
  mobile: string;
  email: string;
  qualification: string | null;
  is_active: boolean;
  created_at: string;
}

export interface TeacherAssignmentRecord {
  id: string;
  teacher_id: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  class_name?: string;
  batch_name?: string;
  subject_name?: string;
}

export interface AdmissionApplicationRecord {
  id: string;
  application_number: string | null;
  student_full_name: string;
  date_of_birth: string;
  mobile: string;
  parent_name: string;
  parent_mobile: string;
  email: string;
  address: string;
  class_id: string | null;
  class_standard: string;
  preferred_batch_id: string | null;
  preferred_batch: string;
  academic_year: string;
  status: AdmissionStatus;
  admin_notes: string | null;
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_student_id: string | null;
  created_at: string;
}

export interface StudentRecord {
  id: string;
  profile_id: string;
  admission_application_id: string | null;
  student_code: string;
  full_name: string;
  date_of_birth: string;
  mobile: string;
  parent_name: string;
  parent_mobile: string;
  email: string;
  address: string;
  class_id: string;
  batch_id: string;
  class_name?: string;
  batch_name?: string;
  academic_year: string;
  is_active: boolean;
  admitted_at: string;
}

export interface FeeStructureRecord {
  id: string;
  name: string;
  class_id: string;
  batch_id: string | null;
  academic_year: string;
  total_amount: number;
  allow_partial_payment: boolean;
  min_partial_amount: number;
  default_installments: number;
  is_active: boolean;
}

export interface StudentFeeRecord {
  id: string;
  student_id: string;
  fee_structure_id: string | null;
  academic_year: string;
  total_fees: number;
  approved_adjustments: number;
  verified_payments: number;
  remaining_fees: number;
  status: FeeStatus;
  next_due_date: string | null;
  allow_partial_payment: boolean;
  min_partial_amount: number;
  notes: string | null;
  updated_at: string;
}

export interface FeeInstallmentRecord {
  id: string;
  student_fee_id: string;
  installment_number: number;
  title: string;
  amount: number;
  paid_amount: number;
  due_date: string;
  status: InstallmentStatus;
}

export interface FeeTransactionRecord {
  id: string;
  student_fee_id: string;
  student_id: string;
  installment_id: string | null;
  receipt_number: string | null;
  amount: number;
  transaction_type: TransactionType;
  payment_method: PaymentMethod;
  status: TransactionStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  external_reference: string | null;
  notes: string | null;
  correction_reason: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface AttendanceSessionRecord {
  id: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  teacher_id: string | null;
  session_date: string;
  topic: string | null;
  created_at: string;
}

export interface AttendanceEntryRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: AttendanceStatus;
  remarks: string | null;
  marked_at: string;
  updated_at: string;
}

export interface AttendanceAuditRecord {
  id: string;
  attendance_record_id: string;
  session_id: string;
  student_id: string;
  old_status: AttendanceStatus | null;
  new_status: AttendanceStatus;
  reason: string;
  changed_by: string;
  changed_at: string;
}

export interface StudyMaterialRecord {
  id: string;
  title: string;
  description: string | null;
  class_id: string;
  batch_id: string | null;
  subject_id: string;
  material_type: MaterialType;
  file_path: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  uploaded_by: string;
  is_published: boolean;
  created_at: string;
}

export interface ParentRecord {
  id: string;
  profile_id: string;
  full_name: string;
  mobile: string;
  email: string;
  relationship: string | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ParentStudentLinkRecord {
  id: string;
  parent_id: string;
  student_id: string;
  relationship: string | null;
  created_at: string;
}

export interface ExamResultRecord {
  id: string;
  student_id: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  exam_name: string;
  exam_date: string;
  academic_year: string;
  max_marks: number;
  obtained_marks: number;
  remarks: string | null;
  is_published: boolean;
  created_by: string;
  created_at: string;
  updated_at?: string;
  subject_name?: string;
}

export type NotificationCategory =
  | 'attendance'
  | 'result'
  | 'paper'
  | 'announcement';

export interface PortalNotification {
  key: string;
  title: string;
  content: string;
  category: NotificationCategory;
  created_at: string;
  href: string;
  isRead?: boolean;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  content: string;
  audience: AnnouncementAudience;
  class_id: string | null;
  batch_id: string | null;
  priority: AnnouncementPriority;
  published_by: string;
  is_published: boolean;
  expires_at: string | null;
  created_at: string;
}
