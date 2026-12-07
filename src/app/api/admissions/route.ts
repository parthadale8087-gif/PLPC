import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { admissionApplicationSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json();
    const parsed = admissionApplicationSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check the highlighted admission form fields.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!isSupabasePublicConfigured() || !isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            'Supabase Cloud is not configured yet. Connect NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local to store real admission applications.',
          code: 'SUPABASE_NOT_CONFIGURED',
        },
        { status: 503 }
      );
    }

    const input = parsed.data;
    const supabase = createSupabaseAdminClient();

    // Look up authoritative class & batch names from database
    const [classRes, batchRes] = await Promise.all([
      supabase.from('classes').select('id, name').eq('id', input.classId).single(),
      supabase.from('batches').select('id, name, class_id').eq('id', input.preferredBatchId).single(),
    ]);

    if (classRes.error || !classRes.data) {
      return NextResponse.json({ error: 'Selected class/standard does not exist.' }, { status: 400 });
    }
    if (batchRes.error || !batchRes.data || batchRes.data.class_id !== classRes.data.id) {
      return NextResponse.json(
        { error: 'Selected preferred batch does not belong to the selected class.' },
        { status: 400 }
      );
    }

    // Prevent accidental duplicate pending submission for same email + class + year
    const { data: existingPending } = await supabase
      .from('admission_applications')
      .select('id, application_number')
      .eq('email', input.email.toLowerCase())
      .eq('class_id', input.classId)
      .eq('academic_year', input.academicYear)
      .eq('status', 'pending')
      .maybeSingle();

    if (existingPending) {
      return NextResponse.json(
        {
          error: `An active pending admission application (${existingPending.application_number}) already exists for this email and course.`,
        },
        { status: 409 }
      );
    }

    const { data: inserted, error: insertError } = await supabase
      .from('admission_applications')
      .insert({
        student_full_name: input.studentFullName,
        date_of_birth: input.dateOfBirth,
        mobile: input.mobile,
        parent_name: input.parentName,
        parent_mobile: input.parentMobile,
        email: input.email.toLowerCase(),
        address: input.address,
        class_id: classRes.data.id,
        class_standard: classRes.data.name,
        preferred_batch_id: batchRes.data.id,
        preferred_batch: batchRes.data.name,
        academic_year: input.academicYear,
        status: 'pending',
      })
      .select('id, application_number, status, created_at')
      .single();

    if (insertError || !inserted) {
      console.error('Admission insert failed:', insertError);
      return NextResponse.json(
        { error: 'Failed to submit admission application. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Admission application submitted successfully for Admin review.',
        application: inserted,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Admission route error:', err);
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
