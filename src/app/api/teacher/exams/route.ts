import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const querySchema = z.object({
  batchId: z.string().uuid(),
  subjectId: z.string().uuid(),
  examName: z.string().trim().min(1).max(160),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const marksEntrySchema = z.object({
  studentId: z.string().uuid(),
  obtainedMarks: z.union([z.number(), z.string()]),
  remarks: z.string().trim().max(500).optional().or(z.literal('')),
});

const saveSchema = z.object({
  classId: z.string().uuid(),
  batchId: z.string().uuid(),
  subjectId: z.string().uuid(),
  examName: z.string().trim().min(1).max(160),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  academicYear: z.string().trim().min(4).max(20),
  maxMarks: z.union([z.number(), z.string()]),
  entries: z.array(marksEntrySchema).min(1),
});

async function assertTeacherAssignment(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  sessionUserId: string,
  batchId: string,
  subjectId: string
) {
  const { data: teacher } = await admin
    .from('teachers')
    .select('id')
    .eq('profile_id', sessionUserId)
    .maybeSingle();

  if (!teacher) return false;

  const { data: assignment } = await admin
    .from('teacher_assignments')
    .select('id')
    .eq('teacher_id', teacher.id)
    .eq('batch_id', batchId)
    .eq('subject_id', subjectId)
    .maybeSingle();

  return Boolean(assignment);
}

export async function GET(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = request.nextUrl;
  const parsed = querySchema.safeParse({
    batchId: searchParams.get('batchId') ?? '',
    subjectId: searchParams.get('subjectId') ?? '',
    examName: searchParams.get('examName') ?? '',
    examDate: searchParams.get('examDate') ?? '',
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid examination lookup request.' }, { status: 400 });
  }

  const { batchId, subjectId, examName, examDate } = parsed.data;
  const admin = createSupabaseAdminClient();

  if (auth.session.role === 'teacher') {
    const allowed = await assertTeacherAssignment(
      admin,
      auth.session.userId,
      batchId,
      subjectId
    );
    if (!allowed) {
      return NextResponse.json(
        { error: 'You are not assigned to this batch and subject.' },
        { status: 403 }
      );
    }
  } else if (auth.session.role !== 'admin') {
    return NextResponse.json({ error: 'Not authorised to enter examination marks.' }, { status: 403 });
  }

  const [studentsRes, resultsRes] = await Promise.all([
    admin
      .from('students')
      .select('id, student_code, full_name, batch_id')
      .eq('batch_id', batchId)
      .eq('is_active', true)
      .order('student_code', { ascending: true }),
    admin
      .from('exam_results')
      .select('*')
      .eq('batch_id', batchId)
      .eq('subject_id', subjectId)
      .eq('exam_name', examName)
      .eq('exam_date', examDate),
  ]);

  return NextResponse.json({
    students: studentsRes.data ?? [],
    results: resultsRes.data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.session.role !== 'teacher' && auth.session.role !== 'admin') {
    return NextResponse.json({ error: 'Not authorised to enter examination marks.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid examination marks payload.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const maxMarks = Number(input.maxMarks);
    if (!Number.isFinite(maxMarks) || maxMarks <= 0) {
      return NextResponse.json({ error: 'Maximum marks must be greater than zero.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();

    if (auth.session.role === 'teacher') {
      const allowed = await assertTeacherAssignment(
        admin,
        auth.session.userId,
        input.batchId,
        input.subjectId
      );
      if (!allowed) {
        return NextResponse.json(
          { error: 'You can only enter marks for your assigned batches and subjects.' },
          { status: 403 }
        );
      }
    }

    const { data: roster, error: rosterErr } = await admin
      .from('students')
      .select('id')
      .eq('batch_id', input.batchId)
      .eq('is_active', true);

    if (rosterErr) {
      return NextResponse.json({ error: rosterErr.message }, { status: 500 });
    }

    const rosterIds = new Set((roster ?? []).map((row) => row.id));
    const seen = new Set<string>();
    const rows: Array<Record<string, unknown>> = [];

    for (const entry of input.entries) {
      const obtained = Number(entry.obtainedMarks);
      if (!Number.isFinite(obtained) || obtained < 0) {
        return NextResponse.json(
          { error: 'Obtained marks must be a valid non-negative number.' },
          { status: 400 }
        );
      }
      if (obtained > maxMarks) {
        return NextResponse.json(
          { error: 'Obtained marks cannot exceed the maximum marks.' },
          { status: 400 }
        );
      }
      if (!rosterIds.has(entry.studentId)) {
        return NextResponse.json(
          { error: 'One or more students do not belong to the selected batch.' },
          { status: 400 }
        );
      }
      if (seen.has(entry.studentId)) {
        return NextResponse.json(
          { error: 'Duplicate student entry detected in the marks submission.' },
          { status: 400 }
        );
      }
      seen.add(entry.studentId);

      rows.push({
        student_id: entry.studentId,
        class_id: input.classId,
        batch_id: input.batchId,
        subject_id: input.subjectId,
        exam_name: input.examName,
        exam_date: input.examDate,
        academic_year: input.academicYear,
        max_marks: maxMarks,
        obtained_marks: obtained,
        remarks: entry.remarks?.trim() || null,
        is_published: true,
        created_by: auth.session.userId,
      });
    }

    const { error } = await admin
      .from('exam_results')
      .upsert(rows, { onConflict: 'student_id,subject_id,exam_name,exam_date' });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: `Examination marks saved for ${rows.length} student${rows.length === 1 ? '' : 's'}.`,
      saved: rows.length,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to save examination marks.' },
      { status: 400 }
    );
  }
}
