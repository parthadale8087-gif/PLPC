import { NextRequest, NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { submitAttendanceSchema } from '@/lib/validation/schemas';

export async function GET(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const { searchParams } = request.nextUrl;
  const batchId = searchParams.get('batchId');
  const subjectId = searchParams.get('subjectId');
  const sessionDate = searchParams.get('date');

  if (auth.session.role === 'student') {
    const studentId = auth.session.student?.id;
    if (!studentId) {
      return NextResponse.json({ error: 'Student profile missing.' }, { status: 404 });
    }

    const { data, error } = await admin
      .from('attendance_records')
      .select(
        `
        id, status, remarks, marked_at,
        attendance_sessions!inner (
          id, session_date, topic, subject_id,
          subjects (name)
        )
      `
      )
      .eq('student_id', studentId)
      .order('marked_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ records: data ?? [] });
  }

  if (auth.session.role === 'teacher') {
    const teacherId = auth.session.teacher?.id;
    if (!teacherId) return NextResponse.json({ error: 'Teacher profile missing.' }, { status: 404 });

    if (!batchId || !subjectId) {
      const { data: assignments } = await admin
        .from('teacher_assignments')
        .select('*, classes(name), batches(name), subjects(name)')
        .eq('teacher_id', teacherId);

      return NextResponse.json({ assignments: assignments ?? [] });
    }

    // Verify teacher is assigned to this batch + subject
    const { data: allowed } = await admin
      .from('teacher_assignments')
      .select('id')
      .eq('teacher_id', teacherId)
      .eq('batch_id', batchId)
      .eq('subject_id', subjectId)
      .maybeSingle();

    if (!allowed) {
      return NextResponse.json(
        { error: 'Access denied: you are not assigned to this batch and subject.' },
        { status: 403 }
      );
    }

    const [studentsRes, sessionRes] = await Promise.all([
      admin
        .from('students')
        .select('id, student_code, full_name')
        .eq('batch_id', batchId)
        .eq('is_active', true)
        .order('student_code', { ascending: true }),
      sessionDate
        ? admin
            .from('attendance_sessions')
            .select('*, attendance_records(*)')
            .eq('batch_id', batchId)
            .eq('subject_id', subjectId)
            .eq('session_date', sessionDate)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    return NextResponse.json({
      students: studentsRes.data ?? [],
      existingSession: sessionRes.data ?? null,
    });
  }

  // Admin full overview
  const [sessionsRes, recordsRes, auditsRes] = await Promise.all([
    admin
      .from('attendance_sessions')
      .select('*, classes(name), batches(name), subjects(name), teachers(teacher_code, full_name)')
      .order('session_date', { ascending: false })
      .limit(150),
    admin
      .from('attendance_records')
      .select('*, students(student_code, full_name, batch_id), attendance_sessions(session_date, batch_id, subject_id)')
      .order('marked_at', { ascending: false })
      .limit(1000),
    admin
      .from('attendance_audit_logs')
      .select('*, students(student_code, full_name), profiles(full_name)')
      .order('changed_at', { ascending: false })
      .limit(100),
  ]);

  return NextResponse.json({
    sessions: sessionsRes.data ?? [],
    records: recordsRes.data ?? [],
    auditLogs: auditsRes.data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.session.role === 'student') {
    return NextResponse.json({ error: 'Students cannot mark attendance.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = submitAttendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid attendance submission.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const admin = createSupabaseAdminClient();

    // If Teacher, strictly verify assignment to this batch + subject
    let teacherId: string | null = null;
    if (auth.session.role === 'teacher') {
      teacherId = auth.session.teacher?.id ?? null;
      if (!teacherId) {
        return NextResponse.json({ error: 'Teacher profile missing.' }, { status: 403 });
      }
      const { data: assignment } = await admin
        .from('teacher_assignments')
        .select('id')
        .eq('teacher_id', teacherId)
        .eq('batch_id', input.batchId)
        .eq('subject_id', input.subjectId)
        .maybeSingle();

      if (!assignment) {
        return NextResponse.json(
          { error: 'Forbidden: you can only take attendance for your assigned batches and subjects.' },
          { status: 403 }
        );
      }
    }

    // Verify all students belong to the selected batch (prevent cross-batch tampering)
    const { data: validStudents } = await admin
      .from('students')
      .select('id')
      .eq('batch_id', input.batchId)
      .eq('is_active', true);

    const validSet = new Set((validStudents ?? []).map((s) => s.id));
    const uniqueStudentIds = new Set<string>();
    for (const rec of input.records) {
      if (!validSet.has(rec.studentId)) {
        return NextResponse.json(
          { error: 'One or more students do not belong to the selected batch.' },
          { status: 400 }
        );
      }
      if (uniqueStudentIds.has(rec.studentId)) {
        return NextResponse.json(
          { error: 'Duplicate student entry detected in attendance submission.' },
          { status: 400 }
        );
      }
      uniqueStudentIds.add(rec.studentId);
    }

    // Check if session already exists for (batch_id, subject_id, session_date)
    const { data: existingSession } = await admin
      .from('attendance_sessions')
      .select('id')
      .eq('batch_id', input.batchId)
      .eq('subject_id', input.subjectId)
      .eq('session_date', input.sessionDate)
      .maybeSingle();

    if (!existingSession) {
      const { data: createdSession, error: sesErr } = await admin
        .from('attendance_sessions')
        .insert({
          class_id: input.classId,
          batch_id: input.batchId,
          subject_id: input.subjectId,
          teacher_id: teacherId,
          session_date: input.sessionDate,
          topic: input.topic || null,
          created_by: auth.session.userId,
        })
        .select('*')
        .single();

      if (sesErr || !createdSession) {
        return NextResponse.json(
          { error: sesErr?.message || 'Failed to create attendance session.' },
          { status: 409 }
        );
      }

      const { error: recErr } = await admin.from('attendance_records').insert(
        input.records.map((r) => ({
          session_id: createdSession.id,
          student_id: r.studentId,
          status: r.status,
          remarks: r.remarks || null,
          marked_by: auth.session.userId,
        }))
      );

      if (recErr) {
        await admin.from('attendance_sessions').delete().eq('id', createdSession.id);
        return NextResponse.json({ error: recErr.message }, { status: 500 });
      }

      return NextResponse.json(
        { message: 'Attendance saved for session.', sessionId: createdSession.id },
        { status: 201 }
      );
    }

    // Updating existing session -> requires audit reason if any status changes
    const { data: oldRecords } = await admin
      .from('attendance_records')
      .select('*')
      .eq('session_id', existingSession.id);

    const oldMap = new Map((oldRecords ?? []).map((r) => [r.student_id, r]));
    const auditEntries: Array<{
      attendance_record_id: string;
      session_id: string;
      student_id: string;
      old_status: string | null;
      new_status: string;
      reason: string;
      changed_by: string;
    }> = [];

    const changedItems = input.records.filter((r) => {
      const old = oldMap.get(r.studentId);
      return !old || old.status !== r.status;
    });

    if (changedItems.length > 0 && (!input.editReason || input.editReason.trim().length < 4)) {
      return NextResponse.json(
        { error: 'Editing existing attendance requires a clear reason for the audit log.' },
        { status: 400 }
      );
    }

    if (input.topic) {
      await admin
        .from('attendance_sessions')
        .update({ topic: input.topic })
        .eq('id', existingSession.id);
    }

    for (const rec of input.records) {
      const old = oldMap.get(rec.studentId);
      if (!old) {
        const { data: inserted } = await admin
          .from('attendance_records')
          .insert({
            session_id: existingSession.id,
            student_id: rec.studentId,
            status: rec.status,
            remarks: rec.remarks || null,
            marked_by: auth.session.userId,
          })
          .select('id')
          .single();

        if (inserted) {
          auditEntries.push({
            attendance_record_id: inserted.id,
            session_id: existingSession.id,
            student_id: rec.studentId,
            old_status: null,
            new_status: rec.status,
            reason: input.editReason.trim(),
            changed_by: auth.session.userId,
          });
        }
      } else if (old.status !== rec.status || (rec.remarks ?? null) !== old.remarks) {
        await admin
          .from('attendance_records')
          .update({
            status: rec.status,
            remarks: rec.remarks || null,
            marked_by: auth.session.userId,
          })
          .eq('id', old.id);

        if (old.status !== rec.status) {
          auditEntries.push({
            attendance_record_id: old.id,
            session_id: existingSession.id,
            student_id: rec.studentId,
            old_status: old.status,
            new_status: rec.status,
            reason: input.editReason.trim(),
            changed_by: auth.session.userId,
          });
        }
      }
    }

    if (auditEntries.length > 0) {
      await admin.from('attendance_audit_logs').insert(auditEntries);
    }

    return NextResponse.json({
      message: `Attendance updated (${auditEntries.length} change${auditEntries.length === 1 ? '' : 's'} logged).`,
      sessionId: existingSession.id,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid attendance request.' }, { status: 400 });
  }
}
