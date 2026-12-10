import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { generateSecureTempPassword } from '@/lib/security/crypto';

const createStudentSchema = z.object({
  fullName: z.string().min(1).max(100),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  parentName: z.string().min(1).max(100),
  parentMobile: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().email().max(255),
  address: z.string().max(500).optional(),
  schoolName: z.string().min(1).max(150),
  classId: z.string().uuid(),
  division: z.enum(['A', 'B', 'C']),
  rollNumber: z.number().int().min(1).max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/),
  batchId: z.string().uuid(),
});

async function generateStudentCode(admin: ReturnType<typeof createSupabaseAdminClient>, academicYear: string): Promise<string> {
  const yearPrefix = academicYear.slice(0, 4);
  
  // Use RPC for atomic increment
  const { data: counter } = await admin
    .rpc('increment_student_code_counter', { p_year_prefix: yearPrefix })
    .maybeSingle();
  
  const rpcSeq = (counter as { new_seq: number } | null)?.new_seq;
  
  if (rpcSeq) {
    return `PLPC-${yearPrefix}-${String(rpcSeq).padStart(4, '0')}`;
  }
  
  // Fallback: manual increment
  const { data: existing } = await admin
    .from('student_code_counters')
    .select('last_seq')
    .eq('academic_year_prefix', yearPrefix)
    .maybeSingle();
  
  const currentSeq = existing?.last_seq ?? 0;
  const manualSeq = currentSeq + 1;
  
  await admin
    .from('student_code_counters')
    .upsert({ academic_year_prefix: yearPrefix, last_seq: manualSeq });
  
  return `PLPC-${yearPrefix}-${String(manualSeq).padStart(4, '0')}`;
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = createStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid student creation payload.' }, { status: 400 });
    }

    const input = parsed.data;
    const admin = createSupabaseAdminClient();

    // Check for duplicate roll number in same class/division/year
    const { data: existing } = await admin
      .from('students')
      .select('id')
      .eq('class_id', input.classId)
      .eq('division', input.division)
      .eq('roll_number', input.rollNumber)
      .eq('academic_year', input.academicYear)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: 'Roll number already exists in this class/division/year.' }, { status: 400 });
    }

    // Generate student code
    const studentCode = await generateStudentCode(admin, input.academicYear);
    const temporaryPassword = generateSecureTempPassword(12);

    // Create auth user
    const { data: authUser, error: authErr } = await admin.auth.admin.createUser({
      email: input.email,
      password: temporaryPassword,
      email_confirm: true,
      user_metadata: { full_name: input.fullName },
    });
    if (authErr) {
      return NextResponse.json({ error: authErr.message }, { status: 500 });
    }

    const profileId = authUser.user.id;

    // Create profile
    const { error: profileErr } = await admin
      .from('profiles')
      .insert({
        id: profileId,
        role: 'student',
        full_name: input.fullName,
        email: input.email,
        phone: input.mobile,
        is_active: true,
        must_change_password: true,
      });
    if (profileErr) {
      await admin.auth.admin.deleteUser(profileId);
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    // Create student record
    const { data: student, error: studentErr } = await admin
      .from('students')
      .insert({
        profile_id: profileId,
        student_code: studentCode,
        full_name: input.fullName,
        date_of_birth: input.dateOfBirth,
        mobile: input.mobile,
        parent_name: input.parentName,
        parent_mobile: input.parentMobile,
        email: input.email,
        address: input.address ?? '',
        school_name: input.schoolName,
        class_id: input.classId,
        batch_id: input.batchId,
        academic_year: input.academicYear,
        roll_number: input.rollNumber,
        division: input.division,
        is_active: true,
        admitted_at: new Date().toISOString(),
        created_by: auth.session.userId,
      })
      .select()
      .single();

    if (studentErr) {
      await admin.auth.admin.deleteUser(profileId);
      return NextResponse.json({ error: studentErr.message }, { status: 500 });
    }

    // Create student_fees record
    const { data: feeStructure } = await admin
      .from('fee_structures')
      .select('id, total_amount, allow_partial_payment, min_partial_amount, default_installments')
      .eq('class_id', input.classId)
      .is('batch_id', null)
      .eq('academic_year', input.academicYear)
      .eq('is_active', true)
      .maybeSingle();

    if (feeStructure) {
      await admin.from('student_fees').insert({
        student_id: student.id,
        fee_structure_id: feeStructure.id,
        academic_year: input.academicYear,
        total_fees: feeStructure.total_amount,
        allow_partial_payment: feeStructure.allow_partial_payment,
        min_partial_amount: feeStructure.min_partial_amount,
        status: 'unpaid',
        remaining_fees: feeStructure.total_amount,
      });
    }

    return NextResponse.json({
      message: 'Student account created successfully.',
      studentCode,
      temporaryPassword,
      student: {
        id: student.id,
        student_code: studentCode,
        full_name: student.full_name,
        class_id: student.class_id,
        division: student.division,
        roll_number: student.roll_number,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to create student account.' }, { status: 400 });
  }
}

export async function GET() {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const { data: students, error } = await admin
    .from('students')
    .select('*, classes(name), batches(name), student_fees(total_fees, verified_payments, remaining_fees, status)')
    .order('admitted_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ students: students ?? [] });
}

const patchStudentSchema = z.object({
  studentId: z.string().uuid(),
  isActive: z.boolean().optional(),
  classId: z.string().uuid().optional(),
  batchId: z.string().uuid().optional(),
  resetPassword: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = patchStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid student update payload.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: student, error: fetchErr } = await admin
      .from('students')
      .select('*')
      .eq('id', parsed.data.studentId)
      .single();

    if (fetchErr || !student) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};
    if (typeof parsed.data.isActive === 'boolean') updates.is_active = parsed.data.isActive;
    if (parsed.data.classId) updates.class_id = parsed.data.classId;
    if (parsed.data.batchId) updates.batch_id = parsed.data.batchId;

    if (Object.keys(updates).length > 0) {
      await admin.from('students').update(updates).eq('id', student.id);
      if (typeof parsed.data.isActive === 'boolean') {
        await admin
          .from('profiles')
          .update({ is_active: parsed.data.isActive })
          .eq('id', student.profile_id);
      }
    }

    let temporaryPassword: string | undefined;
    if (parsed.data.resetPassword) {
      temporaryPassword = generateSecureTempPassword(12);
      const { error: resetErr } = await admin.auth.admin.updateUserById(student.profile_id, {
        password: temporaryPassword,
      });
      if (resetErr) {
        return NextResponse.json({ error: resetErr.message }, { status: 500 });
      }
      await admin
        .from('profiles')
        .update({ must_change_password: true })
        .eq('id', student.profile_id);
    }

    return NextResponse.json({
      message: 'Student updated successfully.',
      ...(temporaryPassword ? { temporaryPassword } : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update student.' }, { status: 400 });
  }
}
