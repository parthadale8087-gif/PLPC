import { NextRequest, NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function GET() {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  let query = admin
    .from('study_materials')
    .select('*, classes(name), batches(name), subjects(name), profiles(full_name)')
    .order('created_at', { ascending: false });

  if (auth.session.role === 'student') {
    const student = auth.session.student;
    if (!student) return NextResponse.json({ materials: [] });
    query = query
      .eq('is_published', true)
      .eq('class_id', student.class_id)
      .or(`batch_id.is.null,batch_id.eq.${student.batch_id}`);
  } else if (auth.session.role === 'teacher') {
    const teacherId = auth.session.teacher?.id;
    const { data: assignments } = await admin
      .from('teacher_assignments')
      .select('batch_id, subject_id')
      .eq('teacher_id', teacherId ?? '');

    const batchIds = Array.from(new Set((assignments ?? []).map((a) => a.batch_id)));
    if (batchIds.length > 0) {
      query = query.or(`uploaded_by.eq.${auth.session.userId},batch_id.in.(${batchIds.join(',')})`);
    } else {
      query = query.eq('uploaded_by', auth.session.userId);
    }
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ materials: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role === 'student') {
    return NextResponse.json({ error: 'Students cannot upload study materials.' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const title = String(formData.get('title') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const classId = String(formData.get('classId') ?? '').trim();
    const batchIdRaw = String(formData.get('batchId') ?? '').trim();
    const batchId = batchIdRaw || null;
    const subjectId = String(formData.get('subjectId') ?? '').trim();
    const materialType = String(formData.get('materialType') ?? 'notes').trim();
    const file = formData.get('file') as File | null;

    if (!title || !classId || !subjectId || !file) {
      return NextResponse.json(
        { error: 'Title, class, subject, and PDF/document file are required.' },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();

    if (auth.session.role === 'teacher') {
      if (!batchId) {
        return NextResponse.json(
          { error: 'Teachers must select one of their assigned batches.' },
          { status: 400 }
        );
      }
      const { data: assigned } = await admin
        .from('teacher_assignments')
        .select('id')
        .eq('teacher_id', auth.session.teacher?.id ?? '')
        .eq('batch_id', batchId)
        .eq('subject_id', subjectId)
        .maybeSingle();

      if (!assigned) {
        return NextResponse.json(
          { error: 'Forbidden: you can only upload materials for your assigned batch & subject.' },
          { status: 403 }
        );
      }
    }

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${classId}/${subjectId}/${Date.now()}-${sanitizedName}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadErr } = await admin.storage
      .from('study-materials')
      .upload(storagePath, Buffer.from(arrayBuffer), {
        contentType: file.type || 'application/pdf',
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json({ error: `Storage upload failed: ${uploadErr.message}` }, { status: 500 });
    }

    const { data: inserted, error: dbErr } = await admin
      .from('study_materials')
      .insert({
        title,
        description: description || null,
        class_id: classId,
        batch_id: batchId,
        subject_id: subjectId,
        material_type: ['notes', 'dpp', 'test_paper', 'reference', 'syllabus'].includes(materialType)
          ? materialType
          : 'notes',
        file_path: storagePath,
        file_name: file.name,
        file_size_bytes: file.size,
        mime_type: file.type || 'application/pdf',
        uploaded_by: auth.session.userId,
        is_published: true,
      })
      .select('*')
      .single();

    if (dbErr) {
      await admin.storage.from('study-materials').remove([storagePath]);
      return NextResponse.json({ error: dbErr.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Study material uploaded.', material: inserted }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to upload study material.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role === 'student') {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const materialId = request.nextUrl.searchParams.get('id');
  if (!materialId) return NextResponse.json({ error: 'Material id required.' }, { status: 400 });

  const admin = createSupabaseAdminClient();
  const { data: material } = await admin
    .from('study_materials')
    .select('*')
    .eq('id', materialId)
    .single();

  if (!material) return NextResponse.json({ error: 'Material not found.' }, { status: 404 });

  if (auth.session.role === 'teacher' && material.uploaded_by !== auth.session.userId) {
    return NextResponse.json(
      { error: 'Teachers can only delete study materials they uploaded.' },
      { status: 403 }
    );
  }

  await admin.storage.from('study-materials').remove([material.file_path]);
  await admin.from('study_materials').delete().eq('id', materialId);

  return NextResponse.json({ message: 'Study material deleted.' });
}
