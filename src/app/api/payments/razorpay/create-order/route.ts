import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getApiSession } from '@/lib/auth/session';
import { isRazorpayConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createRazorpayOrderSchema } from '@/lib/validation/schemas';
import { validatePaymentAmount } from '@/lib/domain/fees';

export async function POST(request: NextRequest) {
  const auth = await getApiSession('student');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        error:
          'Razorpay API credentials are not configured yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.',
        code: 'RAZORPAY_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  const student = auth.session.student;
  if (!student) {
    return NextResponse.json({ error: 'Student profile missing.' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = createRazorpayOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid payment amount.' },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: studentFee, error: feeErr } = await admin
      .from('student_fees')
      .select('*')
      .eq('student_id', student.id)
      .single();

    if (feeErr || !studentFee) {
      return NextResponse.json({ error: 'Student fee ledger not found.' }, { status: 404 });
    }

    const validation = validatePaymentAmount({
      requestedAmount: parsed.data.amount,
      remainingFees: Number(studentFee.remaining_fees),
      allowPartialPayment: Boolean(studentFee.allow_partial_payment),
      minPartialAmount: Number(studentFee.min_partial_amount),
    });

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const amountPaise = Math.round(parsed.data.amount * 100);
    const receiptRef = `PLPC_${student.student_code}_${Date.now()}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: receiptRef,
      notes: {
        student_id: student.id,
        student_code: student.student_code,
        student_fee_id: studentFee.id,
      },
    });

    const { data: txRow, error: txErr } = await admin
      .from('fee_transactions')
      .insert({
        student_fee_id: studentFee.id,
        student_id: student.id,
        installment_id: parsed.data.installmentId ?? null,
        amount: parsed.data.amount,
        transaction_type: 'payment',
        payment_method: 'razorpay',
        status: 'pending',
        razorpay_order_id: order.id,
        notes: 'Online Razorpay checkout initiated (awaiting verification)',
        recorded_by: auth.session.userId,
      })
      .select('id')
      .single();

    if (txErr || !txRow) {
      return NextResponse.json({ error: 'Failed to create pending fee transaction.' }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amountInPaise: amountPaise,
      currency: 'INR',
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      prefill: {
        name: student.full_name,
        email: student.email,
        contact: student.mobile,
      },
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    return NextResponse.json({ error: 'Unable to create Razorpay payment order.' }, { status: 500 });
  }
}
