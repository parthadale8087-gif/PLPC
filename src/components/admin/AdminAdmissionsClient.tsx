'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  UserPlus,
  XCircle,
} from 'lucide-react';
import type {
  AdmissionApplicationRecord,
  BatchRecord,
  ClassRecord,
  FeeStructureRecord,
} from '@/types/database';
import { formatINR } from '@/lib/domain/fees';

interface AdminAdmissionsClientProps {
  mode: 'live' | 'preview';
  admissions: AdmissionApplicationRecord[];
  classes: ClassRecord[];
  batches: BatchRecord[];
  feeStructures: FeeStructureRecord[];
}

export function AdminAdmissionsClient({
  mode,
  admissions,
  classes,
  batches,
  feeStructures,
}: AdminAdmissionsClientProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedApp, setSelectedApp] = useState<AdmissionApplicationRecord | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdmissionApplicationRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Approval edit fields
  const [studentFullName, setStudentFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [mobile, setMobile] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentMobile, setParentMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [classId, setClassId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [feeStructureId, setFeeStructureId] = useState('');
  const [totalFees, setTotalFees] = useState('0');
  const [approvedAdjustments, setApprovedAdjustments] = useState('0');
  const [allowPartialPayment, setAllowPartialPayment] = useState(true);
  const [minPartialAmount, setMinPartialAmount] = useState('5000');
  const [adminNotes, setAdminNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issuedCredentials, setIssuedCredentials] = useState<{
    studentName: string;
    studentCode: string;
    temporaryPassword: string;
    dispatchSummary: string;
  } | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return admissions;
    return admissions.filter((a) => a.status === statusFilter);
  }, [admissions, statusFilter]);

  function openApprovalModal(app: AdmissionApplicationRecord) {
    setError(null);
    setSelectedApp(app);
    setStudentFullName(app.student_full_name);
    setDateOfBirth(app.date_of_birth);
    setMobile(app.mobile);
    setParentName(app.parent_name);
    setParentMobile(app.parent_mobile);
    setEmail(app.email);
    setAddress(app.address);
    const resolvedClassId = app.class_id ?? classes[0]?.id ?? '';
    setClassId(resolvedClassId);
    const matchingBatch =
      batches.find((b) => b.id === app.preferred_batch_id) ??
      batches.find((b) => b.class_id === resolvedClassId);
    setBatchId(matchingBatch?.id ?? '');
    setAcademicYear(app.academic_year || '2026-27');

    const matchingFee =
      feeStructures.find((fs) => fs.class_id === resolvedClassId && fs.batch_id === matchingBatch?.id) ??
      feeStructures.find((fs) => fs.class_id === resolvedClassId);
    setFeeStructureId(matchingFee?.id ?? '');
    setTotalFees(String(matchingFee?.total_amount ?? 30000));
    setApprovedAdjustments('0');
    setAllowPartialPayment(matchingFee?.allow_partial_payment ?? true);
    setMinPartialAmount(String(matchingFee?.min_partial_amount ?? 5000));
    setAdminNotes(app.admin_notes ?? '');
  }

  function handleClassChange(nextClassId: string) {
    setClassId(nextClassId);
    const firstBatch = batches.find((b) => b.class_id === nextClassId);
    setBatchId(firstBatch?.id ?? '');
    const fs = feeStructures.find((f) => f.class_id === nextClassId);
    if (fs) {
      setFeeStructureId(fs.id);
      setTotalFees(String(fs.total_amount));
      setAllowPartialPayment(fs.allow_partial_payment);
      setMinPartialAmount(String(fs.min_partial_amount));
    }
  }

  async function handleApprove(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedApp) return;
    if (mode === 'preview') {
      setError('Approving admissions requires Supabase Cloud connection.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/admissions/${selectedApp.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          studentFullName,
          dateOfBirth,
          mobile,
          parentName,
          parentMobile,
          email,
          address,
          classId,
          batchId,
          academicYear,
          feeStructureId: feeStructureId || null,
          totalFees: Number(totalFees),
          approvedAdjustments: Number(approvedAdjustments || 0),
          allowPartialPayment,
          minPartialAmount: Number(minPartialAmount || 0),
          adminNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not approve application.');
        return;
      }

      setIssuedCredentials({
        studentName: studentFullName,
        studentCode: data.credentials.studentCode,
        temporaryPassword: data.credentials.temporaryPassword,
        dispatchSummary: data.dispatch?.summary ?? '',
      });
      setSelectedApp(null);
      router.refresh();
    } catch {
      setError('Network error while approving admission.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    if (mode === 'preview') {
      setError('Rejecting admissions requires Supabase Cloud connection.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/admissions/${rejectTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          rejectionReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not reject application.');
        return;
      }
      setRejectTarget(null);
      setRejectionReason('');
      router.refresh();
    } catch {
      setError('Network error while rejecting admission.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Student Admissions Queue</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review applications, edit details, assign batches and fee structures, and generate
            unique PLPC Student IDs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase cursor-pointer ${
                statusFilter === st
                  ? 'bg-red-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {st} ({st === 'all' ? admissions.length : admissions.filter((a) => a.status === st).length})
            </button>
          ))}
        </div>
      </div>

      {/* One-Time Generated Credentials Banner */}
      {issuedCredentials && (
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-emerald-900">
              <KeyRound className="h-5 w-5" />
              Student Account Created — Save / Share Credentials Now
            </div>
            <button
              type="button"
              onClick={() => setIssuedCredentials(null)}
              className="text-xs font-semibold text-emerald-800 underline"
            >
              Dismiss
            </button>
          </div>
          <p className="text-xs text-emerald-800">
            For security, this temporary password is shown only once. The student will be forced to
            change it upon first login.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-white border border-emerald-200 p-4 text-xs">
            <div>
              <div className="text-slate-500">Student Name</div>
              <div className="font-bold text-slate-900">{issuedCredentials.studentName}</div>
            </div>
            <div>
              <div className="text-slate-500">Generated Student ID</div>
              <div className="font-mono font-bold text-red-700 text-sm">
                {issuedCredentials.studentCode}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Temporary Password</div>
              <div className="font-mono font-bold text-slate-900 text-sm flex items-center gap-2">
                <span>{issuedCredentials.temporaryPassword}</span>
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard.writeText(
                      `PLPC Student ID: ${issuedCredentials.studentCode}\nTemporary Password: ${issuedCredentials.temporaryPassword}\nLogin at: /login/student`
                    )
                  }
                  className="rounded border border-slate-300 p-1 hover:bg-slate-50 cursor-pointer"
                  title="Copy Credentials"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
          {issuedCredentials.dispatchSummary && (
            <div className="text-xs text-emerald-900">
              Notification Status: {issuedCredentials.dispatchSummary}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Ref # & Date</th>
                <th className="px-5 py-3">Applicant & Parent</th>
                <th className="px-5 py-3">Course & Batch</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                    No admission applications in this status.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-mono font-bold text-slate-900">
                        {app.application_number || app.id.slice(0, 8)}
                      </div>
                      <div className="text-slate-500">
                        {new Date(app.created_at).toLocaleDateString('en-IN')}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-bold text-slate-900 text-sm">{app.student_full_name}</div>
                      <div className="text-slate-600">
                        Mobile: {app.mobile} · {app.email}
                      </div>
                      <div className="text-slate-500">
                        Guardian: {app.parent_name} ({app.parent_mobile})
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-semibold text-slate-900">{app.class_standard}</div>
                      <div className="text-slate-600">
                        {app.preferred_batch} · {app.academic_year}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          app.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : app.status === 'rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {app.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openApprovalModal(app)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                          >
                            <UserPlus className="h-3.5 w-3.5" /> Review & Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTarget(app);
                              setRejectionReason('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {app.reviewed_at
                            ? `Reviewed ${new Date(app.reviewed_at).toLocaleDateString('en-IN')}`
                            : 'Closed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval & Edit & Fee Assignment Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <form
            onSubmit={handleApprove}
            className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl space-y-5 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Approve Admission & Create Student Account
                </h2>
                <p className="text-xs text-slate-500">
                  Verify or edit student info, assign batch & fees, and generate PLPC Student ID.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Student Full Name
                </label>
                <input
                  type="text"
                  required
                  value={studentFullName}
                  onChange={(e) => setStudentFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Student Mobile
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Parent Name
                </label>
                <input
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Parent Mobile
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={parentMobile}
                  onChange={(e) => setParentMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Assign Class
                </label>
                <select
                  value={classId}
                  onChange={(e) => handleClassChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold uppercase text-slate-600 mb-1">
                  Assign Batch
                </label>
                <select
                  required
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {batches
                    .filter((b) => b.class_id === classId)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.schedule})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
              <div className="font-bold text-slate-900">Applicable Fee Structure Assignment</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Total Program Fees (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={totalFees}
                    onChange={(e) => setTotalFees(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Discount / Concession (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={approvedAdjustments}
                    onChange={(e) => setApprovedAdjustments(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Net Payable Balance
                  </label>
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-red-700">
                    {formatINR(Math.max(0, Number(totalFees) - Number(approvedAdjustments || 0)))}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={allowPartialPayment}
                    onChange={(e) => setAllowPartialPayment(e.target.checked)}
                  />
                  Allow partial online installments
                </label>
                {allowPartialPayment && (
                  <div className="flex items-center gap-2">
                    <span>Min partial (INR):</span>
                    <input
                      type="number"
                      min={0}
                      value={minPartialAmount}
                      onChange={(e) => setMinPartialAmount(e.target.value)}
                      className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Approve & Generate Student ID + Password
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleReject}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">
              Reject Application ({rejectTarget.student_full_name})
            </h2>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Rejection Reason *
              </label>
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason for rejection"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
              >
                {submitting ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
