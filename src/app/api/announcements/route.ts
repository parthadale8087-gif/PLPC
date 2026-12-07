import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const announcementSchema = z.object({
  title: z.string().trim().min(3).max(160),
  content: z.string().trim().min(5).max(2000),
  audience: z.enum(['public', 'all_portals', 'students', 'teachers', 'batch']),
  classId: z.string().uuid().nullable().optional(),
  batchId: z.string().uuid().nullable().optional(),
  priority: z.enum(['normal', 'important', 'urgent']).default('normal'),
});

export async function GET() {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  let query = admin
    .from('announcements')
    .select('*, classes(name), batches(name), profiles(full_name)')
    .order('created_at', { ascending: false });

  if (auth.session.role === 'student') {
    const s = auth.session.student;
    query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const filtered = (data ?? []).filter((a) => {
      if (['public', 'all_portals', 'students'].includes(a.audience)) return true;
      if (a.audience === 'batch' && s) {
        return (!a.class_id || a.class_id === s.class_id) && (!a.batch_id || a.batch_id === s.batch_id);
      }
      return false;
    });
    return NextResponse.json({ announcements: filtered });
  }

  if (auth.session.role === 'teacher') {
    const { data, error } = await query.eq('is_published', true);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const filtered = (data ?? []).filter(
      (a) =>
        ['public', 'all_portals', 'teachers', 'batch', 'students'].includes(a.audience) ||
        a.published_by === auth.session.userId
    );
    return NextResponse.json({ announcements: filtered });
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ announcements: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role === 'student') {
    return NextResponse.json({ error: 'Students cannot publish announcements.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid announcement fields.' }, { status: 400 });
    }

    const input = parsed.data;
    const admin = createSupabaseAdminClient();

    if (auth.session.role === 'teacher') {
      if (!['students', 'batch'].includes(input.audience)) {
        return NextResponse.json(
          { error: 'Teachers may only post announcements for students or their assigned batches.' },
          { status: 403 }
        );
      }
      if (input.batchId) {
        const { data: assigned } = await admin
          .from('teacher_assignments')
          .select('id')
          .eq('teacher_id', auth.session.teacher?.id ?? '')
          .eq('batch_id', input.batchId)
          .maybeSingle();

        if (!assigned) {
          return NextResponse.json(
            { error: 'You are not assigned to this batch.' },
            { status: 403 }
          );
        }
      }
    }

    const { data, error } = await admin
      .from('announcements')
      .insert({
        title: input.title,
        content: input.content,
        audience: input.audience,
        class_id: input.classId ?? null,
        batch_id: input.batchId ?? null,
        priority: input.priority,
        published_by: auth.session.userId,
        is_published: true,
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ message: 'Announcement published.', announcement: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid announcement request.' }, { status: 400 });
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

  const id = request.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing announcement id.' }, { status: 400 });

  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin.from('announcements').select('*').eq('id', id).single();
  if (!existing) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

  if (auth.session.role === 'teacher' && existing.published_by !== auth.session.userId) {
    return NextResponse.json({ error: 'Cannot delete another user announcement.' }, { status: 403 });
  }

  await admin.from('announcements').delete().eq('id', id);
  return NextResponse.json({ message: 'Announcement deleted.' });
}
