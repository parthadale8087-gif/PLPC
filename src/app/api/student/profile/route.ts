import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const updateProfileSchema = z.object({
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  parentMobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit parent mobile'),
  address: z.string().trim().min(10, 'Address must be at least 10 characters').max(400),
});

export async function PATCH(request: NextRequest) {
  const auth = await getApiSession('student');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!auth.session.student) {
    return NextResponse.json({ error: 'Student profile not found.' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid profile fields.' },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    await Promise.all([
      admin
        .from('students')
        .update({
          mobile: parsed.data.mobile,
          parent_mobile: parsed.data.parentMobile,
          address: parsed.data.address,
        })
        .eq('id', auth.session.student.id),
      admin
        .from('profiles')
        .update({ phone: parsed.data.mobile })
        .eq('id', auth.session.userId),
    ]);

    return NextResponse.json({ message: 'Contact details updated successfully.' });
  } catch {
    return NextResponse.json({ error: 'Unable to update profile.' }, { status: 400 });
  }
}
