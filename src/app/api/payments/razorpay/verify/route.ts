import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getApiSession } from '@/lib/auth/session';
import { isRazorpayConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { verifyRazorpayPaymentSchema } from '@/lib/validation/schemas';
import { verifyRazorpayPaymentSignature } from '@/lib/security/crypto';

export async function POST(request: NextRequest) {
  const auth = await getApiSession('student');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json({ error: 'Razorpay is not configured.' }, { status: 503 });
  }

  const student = auth.session.student;
  if (!student) {
    return NextResponse.json({ error: 'Student profile missing.' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = verifyRazorpayPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payment verification payload.' }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    // Step 1: Verify cryptographic HMAC-SHA256 signature on server
    const validSignature = verifyRazorpayPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      keySecret: process.env.RAZORPAY_KEY_SECRET!,
    });

    if (!validSignature) {
      return NextResponse.json(
        { error: 'Payment signature verification failed. Transaction rejected.' },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: tx, error: txErr } = await admin
      .from('fee_transactions')
      .select('*')
      .eq('razorpay_order_id', razorpay_order_id)
      .eq('student_id', student.id)
      .single();

    if (txErr || !tx) {
      return NextResponse.json({ error: 'Matching payment order not found for student.' }, { status: 404 });
    }

    if (tx.status === 'verified') {
      return NextResponse.json({
        message: 'Payment already verified.',
        status: 'verified',
        receiptNumber: tx.receipt_number,
      });
    }

    // Step 2: Query Razorpay Server API directly (never rely solely on frontend callback)
    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
    if (paymentDetails.order_id !== razorpay_order_id) {
      return NextResponse.json(
        { error: 'Razorpay payment order mismatch.' },
        { status: 400 }
      );
    }

    const expectedPaise = Math.round(Number(tx.amount) * 100);
    if (Number(paymentDetails.amount) !== expectedPaise) {
      return NextResponse.json(
        { error: 'Razorpay payment amount mismatch.' },
        { status: 400 }
      );
    }

    const methodMap: Record<string, string> = {
      upi: 'upi',
      card: 'card',
      netbanking: 'netbanking',
    };
    const resolvedMethod = methodMap[paymentDetails.method ?? ''] ?? 'razorpay';

    if (paymentDetails.status === 'captured') {
      const { data: updated } = await admin
        .from('fee_transactions')
        .update({
          status: 'verified',
          payment_method: resolvedMethod,
          razorpay_payment_id,
          razorpay_signature,
          verified_at: new Date().toISOString(),
          notes: 'Verified via Razorpay server signature + API capture confirmation',
        })
        .eq('id', tx.id)
        .select('receipt_number, status')
        .single();

      return NextResponse.json({
        message: 'Payment verified and fee balance updated.',
        status: updated?.status ?? 'verified',
        receiptNumber: updated?.receipt_number,
      });
    }

    if (paymentDetails.status === 'authorized') {
      await admin
        .from('fee_transactions')
        .update({
          status: 'authorized',
          payment_method: resolvedMethod,
          razorpay_payment_id,
          razorpay_signature,
          notes: 'Authorized by gateway; awaiting capture webhook confirmation',
        })
        .eq('id', tx.id);

      return NextResponse.json({
        message:
          'Payment authorized and awaiting final gateway capture webhook before marking paid.',
        status: 'authorized',
      });
    }

    await admin
      .from('fee_transactions')
      .update({
        status: 'failed',
        razorpay_payment_id,
        notes: `Gateway reported status: ${paymentDetails.status}`,
      })
      .eq('id', tx.id);

    return NextResponse.json(
      { error: `Payment was not captured (status: ${paymentDetails.status}).` },
      { status: 402 }
    );
  } catch (err) {
    console.error('Razorpay verify error:', err);
    return NextResponse.json({ error: 'Unable to verify payment with Razorpay.' }, { status: 500 });
  }
}
