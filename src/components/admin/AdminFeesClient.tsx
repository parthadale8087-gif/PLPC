'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  IndianRupee,
  Loader2,
  Plus,
} from 'lucide-react';
import { StatCard } from '@/components/portal/StatCard';
import { FEE_STATUS_LABELS, formatINR } from '@/lib/domain/fees';
import {
  downloadCsvFile,
  downloadFeeReceiptPdf,
  downloadTableReportPdf,
} from '@/lib/exports/csv-pdf';
import type {
  BatchRecord,
  ClassRecord,
  FeeStatus,
  FeeStructureRecord,
  FeeTransactionRecord,
  StudentFeeRecord,
} from '@/types/database';

interface AdminStudentFeeRow extends StudentFeeRecord {
  students?: {
    id: string;
    student_code: string;
    full_name: string;
    mobile: string;
    email: string;
    classes?: { name?: string };
    batches?: { name?: string };
    class_name?: string;
    batch_name?: string;
  };
}

interface AdminTxRow extends FeeTransactionRecord {
  students?: { student_code: string; full_name: string };
}

interface AdminFeesClientProps {
  mode: 'live' | 'preview';
  classes: ClassRecord[];
  batches: BatchRecord[];
  feeStructures: FeeStructureRecord[];
  studentFees: AdminStudentFeeRow[];
  transactions: AdminTxRow[];
  auditLogs: Array<{
    id: string;
    action: string;
    reason: string;
    changed_at: string;
  }>;
}

export function AdminFeesClient({
  mode,
  classes,
  batches,
  feeStructures,
  studentFees,
  transactions,
  auditLogs,
}: AdminFeesClientProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<'all' | FeeStatus>('all');
  const [offlineTarget, setOfflineTarget] = useState<AdminStudentFeeRow | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<AdminStudentFeeRow | null>(null);
  const [correctTxTarget, setCorrectTxTarget] = useState<AdminTxRow | null>(null);
  const [showNewStructure, setShowNewStructure] = useState(false);

  // Offline Payment Form
  const [offAmount, setOffAmount] = useState('');
  const [offMethod, setOffMethod] = useState<'cash' | 'upi' | 'bank_transfer' | 'cheque'>('cash');
  const [offRef, setOffRef] = useState('');
  const [offNotes, setOffNotes] = useState('');

  // Fee Adjustment Form
  const [adjTotal, setAdjTotal] = useState('');
  const [adjDiscount, setAdjDiscount] = useState('');
  const [adjAllowPartial, setAdjAllowPartial] = useState(true);
  const [adjMinPartial, setAdjMinPartial] = useState('5000');
  const [adjReason, setAdjReason] = useState('');

  // Transaction Correction Form
  const [corrStatus, setCorrStatus] = useState<'verified' | 'failed' | 'refunded'>('verified');
  const [corrReason, setCorrReason] = useState('');

  // New Fee Structure Form
  const [fsName, setFsName] = useState('');
  const [fsClassId, setFsClassId] = useState(classes[0]?.id ?? '');
  const [fsBatchId, setFsBatchId] = useState('');
  const [fsAmount, setFsAmount] = useState('45000');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const filteredFees = useMemo(() => {
    if (statusFilter === 'all') return studentFees;
    return studentFees.filter((sf) => sf.status === statusFilter);
  }, [studentFees, statusFilter]);

  const totals = useMemo(() => {
    let expected = 0;
    let collected = 0;
    let remaining = 0;
    let overdueCount = 0;
    for (const sf of studentFees) {
      expected += Number(sf.total_fees) - Number(sf.approved_adjustments);
      collected += Number(sf.verified_payments);
      remaining += Number(sf.remaining_fees);
      if (sf.status === 'overdue') overdueCount += 1;
    }
    return { expected, collected, remaining, overdueCount };
  }, [studentFees]);

  function openOfflineModal(sf: AdminStudentFeeRow) {
    setOfflineTarget(sf);
    setOffAmount(String(sf.remaining_fees));
    setOffMethod('cash');
    setOffRef('');
    setOffNotes('');
    setError(null);
  }

  function openAdjustModal(sf: AdminStudentFeeRow) {
    setAdjustTarget(sf);
    setAdjTotal(String(sf.total_fees));
    setAdjDiscount(String(sf.approved_adjustments));
    setAdjAllowPartial(sf.allow_partial_payment);
    setAdjMinPartial(String(sf.min_partial_amount));
    setAdjReason('');
    setError(null);
  }

  async function handleRecordOffline(e: React.FormEvent) {
    e.preventDefault();
    if (!offlineTarget || mode === 'preview') return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentFeeId: offlineTarget.id,
          amount: Number(offAmount),
          paymentMethod: offMethod,
          externalReference: offRef,
          notes: offNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to record payment.');
        return;
      }
      setSuccess('Offline payment recorded and receipt generated.');
      setOfflineTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleAdjustFee(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustTarget || mode === 'preview') return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/fees', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentFeeId: adjustTarget.id,
          totalFees: Number(adjTotal),
          approvedAdjustments: Number(adjDiscount),
          allowPartialPayment: adjAllowPartial,
          minPartialAmount: Number(adjMinPartial),
          reason: adjReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to adjust fee.');
        return;
      }
      setSuccess('Student fee balance adjusted and audited.');
      setAdjustTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleCorrectTx(e: React.FormEvent) {
    e.preventDefault();
    if (!correctTxTarget || mode === 'preview') return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/fees', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'correct_transaction',
          transactionId: correctTxTarget.id,
          newStatus: corrStatus,
          correctionReason: corrReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not correct transaction.');
        return;
      }
      setSuccess('Transaction corrected with audit entry.');
      setCorrectTxTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateStructure(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'fee_structure',
          name: fsName,
          classId: fsClassId,
          batchId: fsBatchId || null,
          totalAmount: Number(fsAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save fee structure.');
        return;
      }
      setSuccess('Fee structure created.');
      setShowNewStructure(false);
      setFsName('');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  function exportFeeCsv() {
    downloadCsvFile(
      `PLPC_Fee_Report_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Student ID', 'Student Name', 'Class', 'Total Fees', 'Concessions', 'Verified Paid', 'Remaining', 'Status'],
      filteredFees.map((sf) => [
        sf.students?.student_code ?? '',
        sf.students?.full_name ?? '',
        sf.students?.classes?.name ?? sf.students?.class_name ?? '',
        sf.total_fees,
        sf.approved_adjustments,
        sf.verified_payments,
        sf.remaining_fees,
        sf.status,
      ])
    );
  }

  function exportFeePdf() {
    downloadTableReportPdf({
      filename: `PLPC_Fee_Report_${new Date().toISOString().slice(0, 10)}.pdf`,
      title: 'Student Fees & Collections Report',
      subtitle: `Generated ${new Date().toLocaleDateString('en-IN')} · Filter: ${statusFilter.toUpperCase()}`,
      headers: ['Student ID', 'Name', 'Total (INR)', 'Adjustments', 'Paid (INR)', 'Remaining', 'Status'],
      rows: filteredFees.map((sf) => [
        sf.students?.student_code ?? '',
        sf.students?.full_name ?? '',
        Number(sf.total_fees).toLocaleString('en-IN'),
        Number(sf.approved_adjustments).toLocaleString('en-IN'),
        Number(sf.verified_payments).toLocaleString('en-IN'),
        Number(sf.remaining_fees).toLocaleString('en-IN'),
        FEE_STATUS_LABELS[sf.status].label,
      ]),
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin Fees & Transactions Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage fee structures, concessions, offline payments, manual audit corrections, and
            financial reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowNewStructure((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> New Fee Structure
          </button>
          <button
            type="button"
            onClick={exportFeeCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={exportFeePdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Net Collectible" value={formatINR(totals.expected)} icon={<IndianRupee className="h-4 w-4" />} />
        <StatCard label="Verified Collected" value={formatINR(totals.collected)} accent="emerald" />
        <StatCard label="Outstanding Balance" value={formatINR(totals.remaining)} accent="red" />
        <StatCard label="Overdue Accounts" value={totals.overdueCount} accent={totals.overdueCount > 0 ? 'amber' : 'default'} />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {showNewStructure && (
        <form
          onSubmit={handleCreateStructure}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
        >
          <div className="font-bold text-slate-900">Create Class/Batch Fee Structure</div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <input
              type="text"
              required
              value={fsName}
              onChange={(e) => setFsName(e.target.value)}
              placeholder="Plan Name (e.g. 11th JEE Early Bird)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={fsClassId}
              onChange={(e) => setFsClassId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={fsBatchId}
              onChange={(e) => setFsBatchId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">All Batches</option>
              {batches
                .filter((b) => b.class_id === fsClassId)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </select>
            <input
              type="number"
              required
              value={fsAmount}
              onChange={(e) => setFsAmount(e.target.value)}
              placeholder="Amount (INR)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewStructure(false)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || mode === 'preview'}
              className="rounded-lg bg-red-700 px-4 py-1.5 text-xs font-bold text-white"
            >
              Save Structure ({feeStructures.length} active)
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'unpaid', 'partially_paid', 'paid', 'overdue'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase cursor-pointer ${
              statusFilter === st
                ? 'bg-red-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Student Fees Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Total Fees</th>
                <th className="px-5 py-3">Concessions</th>
                <th className="px-5 py-3">Verified Paid</th>
                <th className="px-5 py-3">Remaining</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFees.map((sf) => {
                const badge = FEE_STATUS_LABELS[sf.status];
                return (
                  <tr key={sf.id}>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-mono font-bold text-red-700">
                        {sf.students?.student_code}
                      </div>
                      <div className="font-bold text-slate-900">{sf.students?.full_name}</div>
                      <div className="text-slate-500">
                        {sf.students?.classes?.name ?? sf.students?.class_name ?? ''}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold">{formatINR(sf.total_fees)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatINR(sf.approved_adjustments)}</td>
                    <td className="px-5 py-3.5 font-semibold text-emerald-700">
                      {formatINR(sf.verified_payments)}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold text-slate-900">
                      {formatINR(sf.remaining_fees)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.badgeClass}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {sf.remaining_fees > 0 && (
                        <button
                          type="button"
                          onClick={() => openOfflineModal(sf)}
                          disabled={mode === 'preview'}
                          className="rounded-md bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-40 cursor-pointer"
                        >
                          Record Payment
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openAdjustModal(sf)}
                        disabled={mode === 'preview'}
                        className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        Adjust / Discount
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Transactions & Receipt Generator */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-bold text-slate-900">
          All Transactions & Manual Audit Correction ({transactions.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date & Receipt</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Method & Ref</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Tools</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => {
                const sfMatch = studentFees.find((s) => s.id === tx.student_fee_id);
                return (
                  <tr key={tx.id}>
                    <td className="px-5 py-3 text-xs">
                      <div>{new Date(tx.created_at).toLocaleDateString('en-IN')}</div>
                      <div className="font-mono text-slate-500">{tx.receipt_number || 'Pending'}</div>
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <div className="font-mono font-bold text-red-700">
                        {tx.students?.student_code}
                      </div>
                      <div className="font-semibold text-slate-900">{tx.students?.full_name}</div>
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <div className="font-semibold uppercase">{tx.payment_method.replace('_', ' ')}</div>
                      <div className="font-mono text-slate-500">
                        {tx.razorpay_payment_id || tx.external_reference || tx.id.slice(0, 10)}
                      </div>
                    </td>
                    <td className="px-5 py-3 font-bold">{formatINR(tx.amount)}</td>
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
                    <td className="px-5 py-3 text-right space-x-2">
                      {tx.status === 'verified' && tx.receipt_number && sfMatch && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadFeeReceiptPdf({
                              receiptNumber: tx.receipt_number!,
                              studentCode: tx.students?.student_code ?? '',
                              studentName: tx.students?.full_name ?? '',
                              className: sfMatch.students?.classes?.name ?? sfMatch.students?.class_name ?? 'Course',
                              batchName: sfMatch.students?.batches?.name ?? sfMatch.students?.batch_name ?? 'Batch',
                              academicYear: sfMatch.academic_year,
                              paymentDate: new Date(tx.verified_at || tx.created_at).toLocaleDateString('en-IN'),
                              paymentMethod: tx.payment_method,
                              transactionRef: tx.razorpay_payment_id || tx.external_reference || tx.id,
                              amountPaid: Number(tx.amount),
                              totalFees: Number(sfMatch.total_fees),
                              verifiedPaidTotal: Number(sfMatch.verified_payments),
                              approvedAdjustments: Number(sfMatch.approved_adjustments),
                              remainingBalance: Number(sfMatch.remaining_fees),
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Download className="h-3 w-3" /> Receipt
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectTxTarget(tx);
                          setCorrStatus(tx.status === 'failed' ? 'verified' : 'failed');
                          setCorrReason('');
                        }}
                        disabled={mode === 'preview'}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" /> Correct
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Logs */}
      {auditLogs.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="font-bold text-slate-900">Financial Audit Log</div>
          <div className="space-y-2 text-xs">
            {auditLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex justify-between gap-4">
                <div>
                  <span className="font-bold text-slate-900">{log.action}</span> — {log.reason}
                </div>
                <span className="text-slate-500 shrink-0">
                  {new Date(log.changed_at).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Offline Payment Modal */}
      {offlineTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleRecordOffline}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Record Offline Payment ({offlineTarget.students?.student_code})
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Amount (Max {formatINR(offlineTarget.remaining_fees)})
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={offlineTarget.remaining_fees}
                  value={offAmount}
                  onChange={(e) => setOffAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Payment Method
                </label>
                <select
                  value={offMethod}
                  onChange={(e) => setOffMethod(e.target.value as typeof offMethod)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="cash">Cash at Counter</option>
                  <option value="upi">Institute UPI QR</option>
                  <option value="bank_transfer">NEFT / RTGS / IMPS Transfer</option>
                  <option value="cheque">Cheque / DD</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Reference / UTR / Cheque No.
                </label>
                <input
                  type="text"
                  value={offRef}
                  onChange={(e) => setOffRef(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">Notes</label>
                <input
                  type="text"
                  value={offNotes}
                  onChange={(e) => setOffNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOfflineTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save & Generate Receipt
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Adjust / Concession Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleAdjustFee}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Adjust Fees & Concession ({adjustTarget.students?.student_code})
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Total Program Fees (INR)
                </label>
                <input
                  type="number"
                  required
                  value={adjTotal}
                  onChange={(e) => setAdjTotal(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Approved Adjustments / Discount (INR)
                </label>
                <input
                  type="number"
                  required
                  value={adjDiscount}
                  onChange={(e) => setAdjDiscount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={adjAllowPartial}
                  onChange={(e) => setAdjAllowPartial(e.target.checked)}
                />
                Permit Partial Payments (Min INR {adjMinPartial})
              </label>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Audit Reason *
                </label>
                <textarea
                  required
                  rows={2}
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  placeholder="Mandatory reason for audit log"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white"
              >
                {saving ? 'Saving...' : 'Save Adjustment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Correct Transaction Modal */}
      {correctTxTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleCorrectTx}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Correct Transaction ({formatINR(correctTxTarget.amount)})
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  New Status
                </label>
                <select
                  value={corrStatus}
                  onChange={(e) => setCorrStatus(e.target.value as typeof corrStatus)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="verified">Verified</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Audit Correction Reason *
                </label>
                <textarea
                  required
                  rows={2}
                  value={corrReason}
                  onChange={(e) => setCorrReason(e.target.value)}
                  placeholder="Explain why this transaction status is corrected"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCorrectTxTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white"
              >
                Apply Audited Correction
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
