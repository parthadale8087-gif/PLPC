import { isSupabaseAdminConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  PREVIEW_ANNOUNCEMENTS,
  PREVIEW_BATCHES,
  PREVIEW_CLASSES,
  PREVIEW_SUBJECTS,
} from '@/lib/preview/mock-data';
import type { AnnouncementRecord, BatchRecord, ClassRecord, SubjectRecord } from '@/types/database';

export interface PublicCatalogData {
  mode: 'live' | 'preview';
  classes: ClassRecord[];
  batches: BatchRecord[];
  subjects: SubjectRecord[];
  announcements: AnnouncementRecord[];
}

export async function loadPublicCatalog(): Promise<PublicCatalogData> {
  if (!isSupabaseAdminConfigured()) {
    return {
      mode: 'preview',
      classes: PREVIEW_CLASSES,
      batches: PREVIEW_BATCHES,
      subjects: PREVIEW_SUBJECTS,
      announcements: PREVIEW_ANNOUNCEMENTS.filter((a) => a.audience === 'public'),
    };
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

    return {
      mode: 'live',
      classes: (classesRes.data as ClassRecord[] | null) ?? [],
      batches: (batchesRes.data as BatchRecord[] | null) ?? [],
      subjects: (subjectsRes.data as SubjectRecord[] | null) ?? [],
      announcements: (announcementsRes.data as AnnouncementRecord[] | null) ?? [],
    };
  } catch {
    return {
      mode: 'preview',
      classes: PREVIEW_CLASSES,
      batches: PREVIEW_BATCHES,
      subjects: PREVIEW_SUBJECTS,
      announcements: PREVIEW_ANNOUNCEMENTS.filter((a) => a.audience === 'public'),
    };
  }
}
