import { NextRequest, NextResponse } from 'next/server';
import { isRazorpayWebhookConfigured, isSupabaseAdminConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { verifyRazorpayWebhookSignature } from '@/lib/security/crypto';

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured() || !isRazorpayWebhookConfigured()) {
    return NextResponse.json(
      { error: 'Webhook verification secrets or Supabase are not configured.' },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get('x-razorpay-signature') ?? '';
  const eventIdHeader = request.headers.get('x-razorpay-event-id');

  const isSignatureValid = verifyRazorpayWebhookSignature({
    rawBody,
    signatureHeader,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET!,
  });

  const admin = createSupabaseAdminClient();
  let parsedPayload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          method?: string;
          status?: string;
          error_description?: string;
        };
      };
      order?: {
        entity?: {
          id?: string;
        };
      };
    };
  };

  try {
    parsedPayload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid webhook JSON.' }, { status: 400 });
  }

  const eventType = parsedPayload.event ?? 'unknown';
  const paymentEntity = parsedPayload.payload?.payment?.entity;
  const orderEntity = parsedPayload.payload?.order?.entity;
  const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id ?? null;
  const razorpayPaymentId = paymentEntity?.id ?? null;
  const dedupeEventId =
    eventIdHeader || `${eventType}:${razorpayPaymentId ?? razorpayOrderId ?? Date.now()}`;

  // Always audit invalid webhook attempts and reject
  if (!isSignatureValid) {
    await admin.from('payment_webhook_events').insert({
      razorpay_event_id: `invalid:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
      event_type: eventType,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      signature_verified: false,
      payload: parsedPayload,
      processed: false,
      processing_error: 'Invalid X-Razorpay-Signature',
    });
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  // Idempotent check against payment_webhook_events
  const { data: existingEvent } = await admin
    .from('payment_webhook_events')
    .select('id, processed')
    .eq('razorpay_event_id', dedupeEventId)
    .maybeSingle();

  if (existingEvent?.processed) {
    return NextResponse.json({ status: 'already_processed' });
  }

  const { data: webhookRow, error: insertErr } = await admin
    .from('payment_webhook_events')
    .upsert(
      {
        razorpay_event_id: dedupeEventId,
        event_type: eventType,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        signature_verified: true,
        payload: parsedPayload,
        processed: false,
      },
      { onConflict: 'razorpay_event_id' }
    )
    .select('id')
    .single();

  if (insertErr) {
    return NextResponse.json({ error: 'Could not log webhook event.' }, { status: 500 });
  }

  try {
    if (razorpayOrderId && (eventType === 'payment.captured' || eventType === 'order.paid')) {
      const { data: tx } = await admin
        .from('fee_transactions')
        .select('*')
        .eq('razorpay_order_id', razorpayOrderId)
        .maybeSingle();

      if (tx && tx.status !== 'verified') {
        const expectedPaise = Math.round(Number(tx.amount) * 100);
        const gatewayAmount = paymentEntity?.amount;
        if (typeof gatewayAmount === 'number' && gatewayAmount !== expectedPaise) {
          throw new Error(`Amount mismatch: expected ${expectedPaise}, got ${gatewayAmount}`);
        }

        const methodMap: Record<string, string> = {
          upi: 'upi',
          card: 'card',
          netbanking: 'netbanking',
        };
        const resolvedMethod = methodMap[paymentEntity?.method ?? ''] ?? 'razorpay';

        await admin
          .from('fee_transactions')
          .update({
            status: 'verified',
            payment_method: resolvedMethod,
            razorpay_payment_id: razorpayPaymentId ?? tx.razorpay_payment_id,
            verified_at: new Date().toISOString(),
            notes: `Verified by Razorpay webhook (${eventType})`,
          })
          .eq('id', tx.id);
      }
    } else if (razorpayOrderId && eventType === 'payment.failed') {
      const { data: tx } = await admin
        .from('fee_transactions')
        .select('*')
        .eq('razorpay_order_id', razorpayOrderId)
        .maybeSingle();

      // Never downgrade an already verified payment
      if (tx && tx.status !== 'verified') {
        await admin
          .from('fee_transactions')
          .update({
            status: 'failed',
            razorpay_payment_id: razorpayPaymentId ?? tx.razorpay_payment_id,
            notes: paymentEntity?.error_description || 'Payment failed at Razorpay gateway',
          })
          .eq('id', tx.id);
      }
    }

    if (webhookRow?.id) {
      await admin
        .from('payment_webhook_events')
        .update({ processed: true, processed_at: new Date().toISOString() })
        .eq('id', webhookRow.id);
    }

    return NextResponse.json({ status: 'ok' });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Webhook processing error';
    if (webhookRow?.id) {
      await admin
        .from('payment_webhook_events')
        .update({ processing_error: errMsg })
        .eq('id', webhookRow.id);
    }
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
