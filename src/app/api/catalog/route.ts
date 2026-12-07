import { NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  PREVIEW_ANNOUNCEMENTS,
  PREVIEW_BATCHES,
  PREVIEW_CLASSES,
  PREVIEW_SUBJECTS,
} from '@/lib/preview/mock-data';

export async function GET() {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      mode: 'preview',
      classes: PREVIEW_CLASSES,
      batches: PREVIEW_BATCHES,
      subjects: PREVIEW_SUBJECTS,
      announcements: PREVIEW_ANNOUNCEMENTS.filter((a) => a.audience === 'public'),
    });
  }

  try {
    const supabase = createSupabaseAdminClient();
    const [classesRes, batchesRes, subjectsRes, announcementsRes] = await Promise.all([
      supabase.from('classes').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
      supabase.from('batches').select('*').eq('is_active', true).order('name', { ascending: true }),
      supabase.from('subjects').select('*').eq('is_active', true).order('name', { ascending: true }),
      supabase
        .from('announcements')
        .select('*')
        .eq('is_published', true)
        .eq('audience', 'public')
        .order('created_at', { ascending: false })
        .limit(6),
    ]);

    return NextResponse.json({
      mode: 'live',
      classes: classesRes.data ?? [],
      batches: batchesRes.data ?? [],
      subjects: subjectsRes.data ?? [],
      announcements: announcementsRes.data ?? [],
    });
  } catch (err) {
    console.error('Catalog fetch error:', err);
    return NextResponse.json({ error: 'Unable to load academic catalog.' }, { status: 500 });
  }
}
