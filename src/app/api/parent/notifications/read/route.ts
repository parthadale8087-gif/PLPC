import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const readSchema = z.object({
  keys: z.array(z.string().trim().min(1).max(200)).min(1).max(100),
});

export async function POST(request: NextRequest) {
  const auth = await getApiSession('parent');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = readSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid notification read payload.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const rows = parsed.data.keys.map((key) => ({
      parent_profile_id: auth.session.userId,
      notification_key: key,
    }));

    const { error } = await admin
      .from('parent_notification_reads')
      .upsert(rows, { onConflict: 'parent_profile_id,notification_key' });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Notifications marked as read.' });
  } catch {
    return NextResponse.json({ error: 'Unable to update notification state.' }, { status: 400 });
  }
}
