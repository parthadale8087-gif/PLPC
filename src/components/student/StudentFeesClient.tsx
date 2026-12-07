'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  IndianRupee,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { StatCard } from '@/components/portal/StatCard';
import {
  FEE_STATUS_LABELS,
  formatINR,
  validatePaymentAmount,
} from '@/lib/domain/fees';
import { downloadFeeReceiptPdf } from '@/lib/exports/csv-pdf';
import type {
  FeeInstallmentRecord,
  FeeTransactionRecord,
  StudentFeeRecord,
  StudentRecord,
} from '@/types/database';

interface RazorpayWindow {
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (event: string, cb: (res: unknown) => void) => void;
  };
}

interface StudentFeesClientProps {
  mode: 'live' | 'preview';
  razorpayConfigured: boolean;
  student: StudentRecord;
  fee: StudentFeeRecord | null;
  installments: FeeInstallmentRecord[];
  transactions: FeeTransactionRecord[];
}

export function StudentFeesClient({
  mode,
  razorpayConfigured,
  student,
  fee,
  installments,
  transactions,
}: StudentFeesClientProps) {
  const router = useRouter();
  const [payOpen, setPayOpen] = useState(false);
  const [amountInput, setAmountInput] = useState(
    fee ? String(Math.max(0, Number(fee.remaining_fees))) : '0'
  );
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!fee) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        No fee ledger has been assigned yet. Contact the PLPC Admissions Office.
      </div>
    );
  }

  const totalFees = Number(fee.total_fees);
  const verifiedPaid = Number(fee.verified_payments);
  const adjustments = Number(fee.approved_adjustments);
  const remainingFees = Number(fee.remaining_fees);
  const statusInfo = FEE_STATUS_LABELS[fee.status];

  async function handleStartPayment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (mode === 'preview') {
      setError(
        'Online payments are disabled in Preview Mode. Connect Supabase Cloud and Razorpay keys in .env.local to process real test/live payments.'
      );
      return;
    }

    if (!razorpayConfigured) {
      setError(
        'Razorpay checkout is not configured yet. Ask the institute administrator to add Razorpay API keys in .env.local.'
      );
      return;
    }

    const requestedAmount = Number(amountInput);
    const check = validatePaymentAmount({
      requestedAmount,
      remainingFees,
      allowPartialPayment: fee!.allow_partial_payment,
      minPartialAmount: Number(fee!.min_partial_amount),
    });

    if (!check.valid) {
      setError(check.error);
      return;
    }

    setProcessing(true);
    try {
      const orderRes = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: requestedAmount }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || 'Could not initialize payment order.');
        setProcessing(false);
        return;
      }

      const RazorpayCtor = (window as unknown as RazorpayWindow).Razorpay;
      if (!RazorpayCtor) {
        setError('Razorpay checkout script is still loading. Please retry in a second.');
        setProcessing(false);
        return;
      }

      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: orderData.currency,
        name: 'PRIME LATUR PATTERN CLASSES (PLPC)',
        description: `Tuition Fee Payment · ${student.student_code}`,
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        theme: { color: '#b91c1c' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStatusMessage('Verifying payment signature with PLPC server...');
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setError(verifyData.error || 'Payment verification failed on server.');
          } else {
            setStatusMessage(verifyData.message || 'Payment verified!');
            setPayOpen(false);
            router.refresh();
          }
          setProcessing(false);
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      });

      rzp.on('payment.failed', () => {
        setError('Payment failed or was cancelled at the gateway. Failed payments are never deducted from remaining balance.');
        setProcessing(false);
      });

      rzp.open();
    } catch {
      setError('Network error while connecting to payment service.');
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-8">
      {razorpayConfigured && (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900">Fee Summary & Payments</h1>
            <span
              className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-bold ${statusInfo.badgeClass}`}
            >
              {statusInfo.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Student ID <span className="font-mono font-semibold">{student.student_code}</span> ·
            Academic Year {fee.academic_year}
          </p>
        </div>

        {remainingFees > 0 && (
          <button
            type="button"
            onClick={() => {
              setAmountInput(String(remainingFees));
              setPayOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-red-800 transition-colors cursor-pointer"
          >
            <CreditCard className="h-4 w-4" />
            Pay Fees Now
          </button>
        )}
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Fees"
          value={formatINR(totalFees)}
          hint={adjustments > 0 ? `Includes ${formatINR(adjustments)} approved concession` : 'Program fee structure'}
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <StatCard
          label="Fees Paid"
          value={formatINR(verifiedPaid)}
          accent="emerald"
          hint="Verified transactions only"
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-700" />}
        />
        <StatCard
          label="Remaining Fees"
          value={formatINR(remainingFees)}
          accent={remainingFees > 0 ? 'red' : 'emerald'}
          hint={`Status: ${statusInfo.label}`}
          icon={<CreditCard className="h-4 w-4 text-red-700" />}
        />
        <StatCard
          label="Next Due Date"
          value={
            remainingFees <= 0
              ? 'Cleared'
              : fee.next_due_date
              ? new Date(fee.next_due_date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Not Scheduled'
          }
          accent={fee.status === 'overdue' ? 'amber' : 'default'}
          hint={fee.allow_partial_payment ? `Min partial: ${formatINR(fee.min_partial_amount)}` : 'Full payment required'}
          icon={<Calendar className="h-4 w-4" />}
        />
      </div>

      {/* Secure Online Payment Panel */}
      {payOpen && remainingFees > 0 && (
        <form
          onSubmit={handleStartPayment}
          className="rounded-2xl border-2 border-red-200 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Secure Online Fee Payment (Razorpay)
              </h2>
              <p className="text-xs text-slate-600">
                Supports UPI, Debit/Credit Cards & Net Banking enabled on PLPC merchant checkout.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPayOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 mb-1.5">
                Amount to Pay (INR)
              </label>
              <input
                type="number"
                min={1}
                max={remainingFees}
                step="1"
                required
                readOnly={!fee.allow_partial_payment}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-red-700 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                {fee.allow_partial_payment
                  ? `Enter between ${formatINR(Math.min(fee.min_partial_amount, remainingFees))} and ${formatINR(remainingFees)}`
                  : 'Partial payment is disabled; full remaining balance selected.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Initializing Checkout...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" /> Proceed to Razorpay Checkout
                </>
              )}
            </button>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-[11px] text-slate-600">
            Security Notice: PLPC never stores card or UPI credentials. Payment status updates only
            after server-side cryptographic signature verification & Razorpay webhook confirmation.
          </div>
        </form>
      )}

      {/* Installment Plan */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-bold text-slate-900">
          Upcoming & Scheduled Installments
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Installment</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Scheduled Amount</th>
                <th className="px-5 py-3">Paid</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {installments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-xs text-slate-500">
                    No separate installment milestones defined.
                  </td>
                </tr>
              ) : (
                installments.map((inst) => (
                  <tr key={inst.id}>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">
                      #{inst.installment_number}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900">{inst.title}</td>
                    <td className="px-5 py-3 text-xs text-slate-700">
                      {new Date(inst.due_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-5 py-3 font-semibold">{formatINR(inst.amount)}</td>
                    <td className="px-5 py-3 text-emerald-700 font-semibold">
                      {formatINR(inst.paid_amount)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          inst.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : inst.status === 'overdue'
                            ? 'bg-red-50 text-red-700'
                            : inst.status === 'partial'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {inst.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment History & Receipts */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-bold text-slate-900">
          Payment History & Official Receipts
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Transaction / Order ID</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-xs text-slate-500">
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-5 py-3 text-xs text-slate-700">
                      {new Date(tx.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">
                      <div>{tx.razorpay_payment_id || tx.external_reference || tx.id.slice(0, 12)}</div>
                      {tx.receipt_number && (
                        <div className="text-[11px] text-slate-500">Receipt: {tx.receipt_number}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold uppercase text-slate-700">
                      {tx.payment_method.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-3 font-bold text-slate-900">
                      {formatINR(tx.amount)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          tx.status === 'verified'
                            ? 'bg-emerald-50 text-emerald-700'
                            : tx.status === 'failed'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {tx.status === 'verified' && tx.receipt_number ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadFeeReceiptPdf({
                              receiptNumber: tx.receipt_number!,
                              studentCode: student.student_code,
                              studentName: student.full_name,
                              className: student.class_name ?? 'Course',
                              batchName: student.batch_name ?? 'Batch',
                              academicYear: fee.academic_year,
                              paymentDate: new Date(tx.verified_at || tx.created_at).toLocaleDateString('en-IN'),
                              paymentMethod: tx.payment_method,
                              transactionRef:
                                tx.razorpay_payment_id || tx.external_reference || tx.id,
                              amountPaid: Number(tx.amount),
                              totalFees,
                              verifiedPaidTotal: verifiedPaid,
                              approvedAdjustments: adjustments,
                              remainingBalance: remainingFees,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 text-red-700" /> PDF Receipt
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Available after verification</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
