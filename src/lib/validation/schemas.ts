import { z } from 'zod';

const phoneRegex = /^[6-9]\d{9}$/;

export const admissionApplicationSchema = z.object({
  studentFullName: z.string().trim().min(3, 'Full name must be at least 3 characters').max(120),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date of birth (YYYY-MM-DD)'),
  mobile: z.string().trim().regex(phoneRegex, 'Enter a valid 10-digit Indian mobile number'),
  parentName: z.string().trim().min(3, 'Parent/Guardian name is required').max(120),
  parentMobile: z.string().trim().regex(phoneRegex, 'Enter a valid 10-digit parent mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  address: z.string().trim().min(10, 'Please enter complete residential address').max(400),
  classId: z.string().uuid('Please select a valid class/course'),
  preferredBatchId: z.string().uuid('Please select a preferred batch'),
  academicYear: z.string().trim().min(4).max(20).default('2026-27'),
});

export const createTeacherSchema = z.object({
  fullName: z.string().trim().min(3, 'Teacher name is required').max(120),
  mobile: z.string().trim().regex(phoneRegex, 'Enter a valid 10-digit mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  teacherCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{4,24}$/, 'Teacher ID must be 4-24 alphanumeric/hyphen characters (e.g. PLPC-T-001)'),
  qualification: z.string().trim().max(120).optional().default(''),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .optional()
    .or(z.literal('')),
  assignments: z
    .array(
      z.object({
        classId: z.string().uuid(),
        batchId: z.string().uuid(),
        subjectId: z.string().uuid(),
      })
    )
    .min(1, 'Assign at least one class/batch/subject to the teacher'),
});

export const approveAdmissionSchema = z.object({
  studentFullName: z.string().trim().min(3).max(120),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mobile: z.string().trim().regex(phoneRegex),
  parentName: z.string().trim().min(3).max(120),
  parentMobile: z.string().trim().regex(phoneRegex),
  email: z.string().trim().email(),
  address: z.string().trim().min(5).max(400),
  classId: z.string().uuid(),
  batchId: z.string().uuid(),
  academicYear: z.string().trim().min(4).max(20),
  feeStructureId: z.string().uuid().optional().nullable(),
  totalFees: z.number().min(0).max(1000000),
  approvedAdjustments: z.number().min(0).max(1000000).default(0),
  allowPartialPayment: z.boolean().default(true),
  minPartialAmount: z.number().min(0).default(5000),
  installments: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(80),
        amount: z.number().positive(),
        dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
    )
    .optional(),
  adminNotes: z.string().trim().max(400).optional().default(''),
});

export const rejectAdmissionSchema = z.object({
  rejectionReason: z.string().trim().min(5, 'Please provide a rejection reason').max(400),
});

export const offlinePaymentSchema = z.object({
  studentFeeId: z.string().uuid(),
  amount: z.number().positive().max(1000000),
  paymentMethod: z.enum(['cash', 'upi', 'bank_transfer', 'cheque']),
  externalReference: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(300).optional().default(''),
});

export const feeAdjustmentSchema = z.object({
  studentFeeId: z.string().uuid(),
  totalFees: z.number().min(0).max(1000000),
  approvedAdjustments: z.number().min(0).max(1000000),
  allowPartialPayment: z.boolean(),
  minPartialAmount: z.number().min(0).max(1000000),
  reason: z.string().trim().min(5, 'Audit reason is required').max(300),
});

export const transactionCorrectionSchema = z.object({
  transactionId: z.string().uuid(),
  newStatus: z.enum(['verified', 'failed', 'refunded']),
  correctionReason: z.string().trim().min(5, 'Audit correction reason is required').max(300),
});

export const createRazorpayOrderSchema = z.object({
  amount: z.number().positive('Payment amount must be positive').max(1000000),
  installmentId: z.string().uuid().optional().nullable(),
});

export const verifyRazorpayPaymentSchema = z.object({
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
});

export const submitAttendanceSchema = z.object({
  classId: z.string().uuid(),
  batchId: z.string().uuid(),
  subjectId: z.string().uuid(),
  sessionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  topic: z.string().trim().max(200).optional().default(''),
  editReason: z.string().trim().max(300).optional().default(''),
  records: z
    .array(
      z.object({
        studentId: z.string().uuid(),
        status: z.enum(['present', 'absent', 'late', 'on_leave']),
        remarks: z.string().trim().max(200).optional().default(''),
      })
    )
    .min(1, 'At least one student record is required'),
});

export const changePasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(72)
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
