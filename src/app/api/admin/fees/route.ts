import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  feeAdjustmentSchema,
  offlinePaymentSchema,
  transactionCorrectionSchema,
} from '@/lib/validation/schemas';

const feeStructureCreateSchema = z.object({
  kind: z.literal('fee_structure'),
  name: z.string().trim().min(3).max(120),
  classId: z.string().uuid(),
  batchId: z.string().uuid().nullable().optional(),
  academicYear: z.string().trim().min(4).max(20).default('2026-27'),
  totalAmount: z.number().min(0).max(1000000),
  allowPartialPayment: z.boolean().default(true),
  minPartialAmount: z.number().min(0).default(5000),
  defaultInstallments: z.number().int().min(1).max(12).default(3),
});

export async function GET() {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  const [structuresRes, studentFeesRes, transactionsRes, auditRes] = await Promise.all([
    admin.from('fee_structures').select('*, classes(name), batches(name)').order('created_at', { ascending: false }),
    admin
      .from('student_fees')
      .select(
        `
        *,
        students (
          id, student_code, full_name, mobile, email,
          classes (name),
          batches (name)
        ),
        fee_installments (*)
      `
      )
      .order('updated_at', { ascending: false }),
    admin
      .from('fee_transactions')
      .select('*, students(student_code, full_name)')
      .order('created_at', { ascending: false })
      .limit(200),
    admin.from('fee_audit_logs').select('*').order('changed_at', { ascending: false }).limit(100),
  ]);

  return NextResponse.json({
    feeStructures: structuresRes.data ?? [],
    studentFees: studentFeesRes.data ?? [],
    transactions: transactionsRes.data ?? [],
    auditLogs: auditRes.data ?? [],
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

    if (body.kind === 'fee_structure') {
      const parsed = feeStructureCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid fee structure fields.' }, { status: 400 });
      }
      const d = parsed.data;
      const { data, error } = await admin
        .from('fee_structures')
        .insert({
          name: d.name,
          class_id: d.classId,
          batch_id: d.batchId ?? null,
          academic_year: d.academicYear,
          total_amount: d.totalAmount,
          allow_partial_payment: d.allowPartialPayment,
          min_partial_amount: d.minPartialAmount,
          default_installments: d.defaultInstallments,
          created_by: auth.session.userId,
        })
        .select('*')
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ message: 'Fee structure saved.', feeStructure: data }, { status: 201 });
    }

    // Record Offline Payment (Cash, UPI, Bank Transfer, Cheque)
    const parsed = offlinePaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid offline payment payload.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const { data: feeRow, error: feeErr } = await admin
      .from('student_fees')
      .select('*')
      .eq('id', input.studentFeeId)
      .single();

    if (feeErr || !feeRow) {
      return NextResponse.json({ error: 'Student fee record not found.' }, { status: 404 });
    }

    if (input.amount > Number(feeRow.remaining_fees)) {
      return NextResponse.json(
        { error: `Offline payment exceeds remaining fee balance (INR ${feeRow.remaining_fees}).` },
        { status: 400 }
      );
    }

    const { data: tx, error: txErr } = await admin
      .from('fee_transactions')
      .insert({
        student_fee_id: feeRow.id,
        student_id: feeRow.student_id,
        amount: input.amount,
        transaction_type: 'payment',
        payment_method: input.paymentMethod,
        status: 'verified',
        external_reference: input.externalReference || null,
        notes: input.notes || `Offline ${input.paymentMethod} payment recorded by Admin`,
        recorded_by: auth.session.userId,
        verified_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (txErr || !tx) {
      return NextResponse.json({ error: txErr?.message || 'Failed to record payment.' }, { status: 500 });
    }

    await admin.from('fee_audit_logs').insert({
      student_fee_id: feeRow.id,
      transaction_id: tx.id,
      action: 'OFFLINE_PAYMENT_RECORDED',
      old_values: { remaining_fees: feeRow.remaining_fees },
      new_values: { amount: input.amount, payment_method: input.paymentMethod, receipt: tx.receipt_number },
      reason: input.notes || `Offline ${input.paymentMethod} payment recorded`,
      changed_by: auth.session.userId,
    });

    return NextResponse.json({ message: 'Offline payment recorded and receipt generated.', transaction: tx }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await getApiSession('admin');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  try {
    const body = await request.json();

    if (body.kind === 'correct_transaction') {
      const parsed = transactionCorrectionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? 'Invalid correction payload.' },
          { status: 400 }
        );
      }

      const { data: existingTx, error: fetchErr } = await admin
        .from('fee_transactions')
        .select('*')
        .eq('id', parsed.data.transactionId)
        .single();

      if (fetchErr || !existingTx) {
        return NextResponse.json({ error: 'Transaction not found.' }, { status: 404 });
      }

      const { error: updateErr } = await admin
        .from('fee_transactions')
        .update({
          status: parsed.data.newStatus,
          correction_reason: parsed.data.correctionReason,
        })
        .eq('id', existingTx.id);

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      await admin.from('fee_audit_logs').insert({
        student_fee_id: existingTx.student_fee_id,
        transaction_id: existingTx.id,
        action: 'TRANSACTION_STATUS_CORRECTED',
        old_values: { status: existingTx.status },
        new_values: { status: parsed.data.newStatus },
        reason: parsed.data.correctionReason,
        changed_by: auth.session.userId,
      });

      return NextResponse.json({ message: 'Transaction corrected and audited.' });
    }

    // Update student fee total / concessions / partial rules
    const parsed = feeAdjustmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid fee adjustment payload.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const { data: feeRow, error: feeErr } = await admin
      .from('student_fees')
      .select('*')
      .eq('id', input.studentFeeId)
      .single();

    if (feeErr || !feeRow) {
      return NextResponse.json({ error: 'Student fee record not found.' }, { status: 404 });
    }

    const { error: updateErr } = await admin
      .from('student_fees')
      .update({
        total_fees: input.totalFees,
        approved_adjustments: input.approvedAdjustments,
        allow_partial_payment: input.allowPartialPayment,
        min_partial_amount: input.minPartialAmount,
        updated_by: auth.session.userId,
      })
      .eq('id', feeRow.id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    await admin.from('fee_audit_logs').insert({
      student_fee_id: feeRow.id,
      action: 'STUDENT_FEE_STRUCTURE_ADJUSTED',
      old_values: {
        total_fees: feeRow.total_fees,
        approved_adjustments: feeRow.approved_adjustments,
      },
      new_values: {
        total_fees: input.totalFees,
        approved_adjustments: input.approvedAdjustments,
      },
      reason: input.reason,
      changed_by: auth.session.userId,
    });

    return NextResponse.json({ message: 'Student fee record updated with audit log.' });
  } catch {
    return NextResponse.json({ error: 'Invalid fee update request.' }, { status: 400 });
  }
}
