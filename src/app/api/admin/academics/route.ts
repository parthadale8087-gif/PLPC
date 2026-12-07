import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const createClassSchema = z.object({
  entity: z.literal('class'),
  name: z.string().trim().min(2).max(100),
  code: z.string().trim().toUpperCase().min(2).max(20),
  stream: z.enum(['Foundation', 'JEE', 'NEET', 'MHT-CET', 'Target']),
  description: z.string().trim().max(300).optional().default(''),
});

const createBatchSchema = z.object({
  entity: z.literal('batch'),
  classId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  code: z.string().trim().toUpperCase().min(2).max(30),
  schedule: z.string().trim().min(4).max(120),
  academicYear: z.string().trim().min(4).max(20).default('2026-27'),
  capacity: z.number().int().min(5).max(500).default(60),
});

const createSubjectSchema = z.object({
  entity: z.literal('subject'),
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().toUpperCase().min(2).max(20),
});

export async function GET() {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const [classesRes, batchesRes, subjectsRes] = await Promise.all([
    admin.from('classes').select('*').order('sort_order', { ascending: true }),
    admin.from('batches').select('*, classes(name)').order('created_at', { ascending: false }),
    admin.from('subjects').select('*').order('name', { ascending: true }),
  ]);

  return NextResponse.json({
    classes: classesRes.data ?? [],
    batches: batchesRes.data ?? [],
    subjects: subjectsRes.data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  try {
    const body = await request.json();

    if (body.entity === 'class') {
      const parsed = createClassSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: 'Invalid class fields.' }, { status: 400 });
      const { data, error } = await admin
        .from('classes')
        .insert({
          name: parsed.data.name,
          code: parsed.data.code,
          stream: parsed.data.stream,
          description: parsed.data.description || null,
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ item: data }, { status: 201 });
    }

    if (body.entity === 'batch') {
      const parsed = createBatchSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: 'Invalid batch fields.' }, { status: 400 });
      const { data, error } = await admin
        .from('batches')
        .insert({
          class_id: parsed.data.classId,
          name: parsed.data.name,
          code: parsed.data.code,
          schedule: parsed.data.schedule,
          academic_year: parsed.data.academicYear,
          capacity: parsed.data.capacity,
        })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ item: data }, { status: 201 });
    }

    if (body.entity === 'subject') {
      const parsed = createSubjectSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: 'Invalid subject fields.' }, { status: 400 });
      const { data, error } = await admin
        .from('subjects')
        .insert({ name: parsed.data.name, code: parsed.data.code })
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ item: data }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown academic entity.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
