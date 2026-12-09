import { NextRequest, NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const materialId = request.nextUrl.searchParams.get('id');
  if (!materialId) {
    return NextResponse.json({ error: 'Missing material id.' }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: material, error } = await admin
    .from('study_materials')
    .select('*')
    .eq('id', materialId)
    .single();

  if (error || !material) {
    return NextResponse.json({ error: 'Study material not found.' }, { status: 404 });
  }

  if (auth.session.role === 'student') {
    const student = auth.session.student;
    const permitted =
      material.is_published &&
      student &&
      material.class_id === student.class_id &&
      (material.batch_id === null || material.batch_id === student.batch_id);

    if (!permitted) {
      return NextResponse.json({ error: 'Access denied to this study material.' }, { status: 403 });
    }
  } else if (auth.session.role === 'parent') {
    const permitted =
      material.is_published &&
      material.material_type === 'test_paper' &&
      auth.session.children.some(
        (child) =>
          material.class_id === child.class_id &&
          (material.batch_id === null || material.batch_id === child.batch_id)
      );

    if (!permitted) {
      return NextResponse.json(
        { error: 'Access denied: this material is not assigned to a linked child.' },
        { status: 403 }
      );
    }
  } else if (auth.session.role === 'teacher') {
    const isOwner = material.uploaded_by === auth.session.userId;
    const { data: assigned } = material.batch_id
      ? await admin
          .from('teacher_assignments')
          .select('id')
          .eq('teacher_id', auth.session.teacher?.id ?? '')
          .eq('batch_id', material.batch_id)
          .eq('subject_id', material.subject_id)
          .maybeSingle()
      : { data: null };

    if (!isOwner && !assigned) {
      return NextResponse.json({ error: 'Access denied to this study material.' }, { status: 403 });
    }
  }

  const { data: signed, error: signErr } = await admin.storage
    .from('study-materials')
    .createSignedUrl(material.file_path, 120, { download: material.file_name });

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json({ error: 'Could not generate download link.' }, { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
