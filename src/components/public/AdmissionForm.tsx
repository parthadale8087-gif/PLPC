'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileText, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import type { BatchRecord, ClassRecord } from '@/types/database';

interface AdmissionFormProps {
  classes: ClassRecord[];
  batches: BatchRecord[];
  supabaseConfigured: boolean;
}

export function AdmissionForm({ classes, batches, supabaseConfigured }: AdmissionFormProps) {
  const [studentFullName, setStudentFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [mobile, setMobile] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentMobile, setParentMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [classId, setClassId] = useState(classes[0]?.id ?? '');
  const [academicYear, setAcademicYear] = useState('2026-27');

  const availableBatches = useMemo(
    () => batches.filter((b) => b.class_id === classId && b.is_active),
    [batches, classId]
  );

  const [preferredBatchId, setPreferredBatchId] = useState(
    batches.find((b) => b.class_id === classes[0]?.id)?.id ?? ''
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleClassChange = (nextClassId: string) => {
    setClassId(nextClassId);
    const matching = batches.filter((b) => b.class_id === nextClassId && b.is_active);
    setPreferredBatchId(matching[0]?.id ?? '');
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentFullName,
          dateOfBirth,
          mobile,
          parentName,
          parentMobile,
          email,
          address,
          classId,
          preferredBatchId,
          academicYear,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Could not submit admission application.');
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setSubmittedRef(data.application?.application_number ?? 'SUBMITTED');
      setStudentFullName('');
      setDateOfBirth('');
      setMobile('');
      setParentName('');
      setParentMobile('');
      setEmail('');
      setAddress('');
    } catch {
      setErrorMsg('Network error while submitting admission application.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-7 w-7 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Admission Application Received
            </h3>
            <p className="mt-1 text-sm text-slate-700">
              Your application has been sent to the PLPC Admissions Office for verification and
              approval.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900">
              <span>Reference Number:</span>
              <span className="font-mono text-red-700">{submittedRef}</span>
            </div>
            <p className="mt-3 text-xs text-slate-600">
              Note: Student login accounts (such as <span className="font-mono">PLPC-2026-0001</span>)
              and temporary passwords are generated strictly after Admin approval.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedRef(null)}
              className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!supabaseConfigured && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Supabase Cloud Not Connected Yet:</strong> You can inspect and test form
            validation now. Real submissions require connecting your Supabase keys in{' '}
            <code className="font-mono">.env.local</code>.
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Student Full Name *
          </label>
          <input
            type="text"
            required
            value={studentFullName}
            onChange={(e) => setStudentFullName(e.target.value)}
            placeholder="e.g. Aarav Sanjay Deshmukh"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.studentFullName && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.studentFullName[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Date of Birth *
          </label>
          <input
            type="date"
            required
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.dateOfBirth && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.dateOfBirth[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Student Mobile Number *
          </label>
          <input
            type="tel"
            required
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit mobile number"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.mobile && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.mobile[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Parent / Guardian Name *
          </label>
          <input
            type="text"
            required
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="Father / Mother / Guardian full name"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.parentName && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.parentName[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Parent / Guardian Mobile *
          </label>
          <input
            type="tel"
            required
            maxLength={10}
            value={parentMobile}
            onChange={(e) => setParentMobile(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit parent mobile"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.parentMobile && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.parentMobile[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Class / Standard *
          </label>
          <select
            required
            value={classId}
            onChange={(e) => handleClassChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({cls.stream})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Preferred Batch *
          </label>
          <select
            required
            value={preferredBatchId}
            onChange={(e) => setPreferredBatchId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          >
            {availableBatches.length === 0 ? (
              <option value="">No batches available</option>
            ) : (
              availableBatches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name} ({batch.schedule})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Academic Year *
          </label>
          <select
            required
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          >
            <option value="2026-27">2026–27</option>
            <option value="2027-28">2027–28</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Residential Address *
          </label>
          <textarea
            required
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House No., Street, Locality, City, Pin Code"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
          />
          {fieldErrors.address && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.address[0]}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>No automatic login created · Account activates only upon Admin approval.</span>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4" />
              Submit Admission Application
            </>
          )}
        </button>
      </div>
    </form>
  );
}
