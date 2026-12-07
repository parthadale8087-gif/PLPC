import { NextRequest, NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { changePasswordSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  const auth = await getApiSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Password does not meet security requirements.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { error: updateError } = await supabase.auth.updateUser({
      password: parsed.data.newPassword,
    });

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    await admin
      .from('profiles')
      .update({ must_change_password: false })
      .eq('id', auth.session.userId);

    return NextResponse.json({
      message: 'Password updated successfully.',
      redirectTo: `/portal/${auth.session.role}`,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update password.' }, { status: 400 });
  }
}
