'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Copy,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type {
  BatchRecord,
  ClassRecord,
  SubjectRecord,
  TeacherAssignmentRecord,
  TeacherRecord,
} from '@/types/database';

interface TeacherWithAssignments extends TeacherRecord {
  teacher_assignments?: Array<
    TeacherAssignmentRecord & {
      classes?: { name?: string };
      batches?: { name?: string };
      subjects?: { name?: string };
    }
  >;
  assignments?: Array<
    TeacherAssignmentRecord & {
      classes?: { name?: string };
      batches?: { name?: string };
      subjects?: { name?: string };
    }
  >;
}

interface AdminTeachersClientProps {
  mode: 'live' | 'preview';
  teachers: TeacherWithAssignments[];
  classes: ClassRecord[];
  batches: BatchRecord[];
  subjects: SubjectRecord[];
}

interface AssignmentDraft {
  classId: string;
  batchId: string;
  subjectId: string;
}

export function AdminTeachersClient({
  mode,
  teachers,
  classes,
  batches,
  subjects,
}: AdminTeachersClientProps) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [teacherCode, setTeacherCode] = useState('');
  const [qualification, setQualification] = useState('');
  const [password, setPassword] = useState('');
  const [assignments, setAssignments] = useState<AssignmentDraft[]>([
    {
      classId: classes[0]?.id ?? '',
      batchId: batches.find((b) => b.class_id === classes[0]?.id)?.id ?? '',
      subjectId: subjects[0]?.id ?? '',
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    fullName: string;
    teacherCode: string;
    temporaryPassword: string;
    dispatchSummary: string;
  } | null>(null);

  function addAssignmentRow() {
    const defaultClass = classes[0]?.id ?? '';
    const defaultBatch = batches.find((b) => b.class_id === defaultClass)?.id ?? '';
    setAssignments((prev) => [
      ...prev,
      { classId: defaultClass, batchId: defaultBatch, subjectId: subjects[0]?.id ?? '' },
    ]);
  }

  function updateAssignmentRow(idx: number, patch: Partial<AssignmentDraft>) {
    setAssignments((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        if (patch.classId) {
          const matchingBatch = batches.find((b) => b.class_id === patch.classId);
          next.batchId = matchingBatch?.id ?? '';
        }
        return next;
      })
    );
  }

  async function handleCreateTeacher(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') {
      setError('Creating teacher accounts requires Supabase Cloud connection.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          mobile,
          email,
          teacherCode,
          qualification,
          password,
          assignments,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create teacher account.');
        return;
      }

      setCreatedCredentials({
        fullName,
        teacherCode: data.credentials.teacherCode,
        temporaryPassword: data.credentials.temporaryPassword,
        dispatchSummary: data.dispatch?.summary ?? '',
      });

      setFullName('');
      setMobile('');
      setEmail('');
      setTeacherCode('');
      setQualification('');
      setPassword('');
      setShowAddForm(false);
      router.refresh();
    } catch {
      setError('Network error while creating teacher.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(teacher: TeacherWithAssignments) {
    if (mode === 'preview') return;
    await fetch('/api/admin/teachers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId: teacher.id, isActive: !teacher.is_active }),
    });
    router.refresh();
  }

  async function handleResetPassword(teacher: TeacherWithAssignments) {
    if (mode === 'preview') return;
    const res = await fetch('/api/admin/teachers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId: teacher.id, resetPassword: true }),
    });
    const data = await res.json();
    if (res.ok && data.temporaryPassword) {
      setCreatedCredentials({
        fullName: teacher.full_name,
        teacherCode: teacher.teacher_code,
        temporaryPassword: data.temporaryPassword,
        dispatchSummary: 'Password reset by Admin. Share securely with teacher.',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Faculty & Teacher Accounts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Admin-only teacher provisioning. Public teacher registration is strictly disabled.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          {showAddForm ? 'Close Form' : 'Add Teacher'}
        </button>
      </div>

      {createdCredentials && (
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-bold text-emerald-900 flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              Teacher Credentials Generated (Shown Once)
            </div>
            <button
              type="button"
              onClick={() => setCreatedCredentials(null)}
              className="text-xs font-semibold underline text-emerald-800"
            >
              Dismiss
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-white border border-emerald-200 p-4 text-xs">
            <div>
              <div className="text-slate-500">Faculty Name</div>
              <div className="font-bold text-slate-900">{createdCredentials.fullName}</div>
            </div>
            <div>
              <div className="text-slate-500">Teacher ID</div>
              <div className="font-mono font-bold text-red-700 text-sm">
                {createdCredentials.teacherCode}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Password</div>
              <div className="font-mono font-bold text-slate-900 text-sm flex items-center gap-2">
                <span>{createdCredentials.temporaryPassword}</span>
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard.writeText(
                      `PLPC Teacher ID: ${createdCredentials.teacherCode}\nPassword: ${createdCredentials.temporaryPassword}\nLogin URL: /login/teacher`
                    )
                  }
                  className="rounded border border-slate-300 p-1 hover:bg-slate-50 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
          {createdCredentials.dispatchSummary && (
            <div className="text-xs text-emerald-900">{createdCredentials.dispatchSummary}</div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateTeacher}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
        >
          <div className="font-bold text-slate-900 text-base">Create New Teacher Account</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-slate-600 mb-1">
                Teacher Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Prof. Mahesh Deshpande"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase text-slate-600 mb-1">
                Teacher ID *
              </label>
              <input
                type="text"
                required
                value={teacherCode}
                onChange={(e) => setTeacherCode(e.target.value.toUpperCase())}
                placeholder="e.g. PLPC-T-001"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase text-slate-600 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                maxLength={10}
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase text-slate-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="faculty@plpc.edu.in"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase text-slate-600 mb-1">
                Qualification (Optional)
              </label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g. M.Tech IIT / M.Sc. Physics"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase text-slate-600 mb-1">
                Password (Leave blank to auto-generate)
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Auto-generated secure password if empty"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          {/* Assigned Subjects & Batches */}
          <div className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-700">
                Assigned Classes, Batches & Subjects *
              </span>
              <button
                type="button"
                onClick={addAssignmentRow}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Assignment Slot
              </button>
            </div>

            {assignments.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <select
                  value={row.classId}
                  onChange={(e) => updateAssignmentRow(idx, { classId: e.target.value })}
                  className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={row.batchId}
                  onChange={(e) => updateAssignmentRow(idx, { batchId: e.target.value })}
                  className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  {batches
                    .filter((b) => b.class_id === row.classId)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                </select>
                <select
                  value={row.subjectId}
                  onChange={(e) => updateAssignmentRow(idx, { subjectId: e.target.value })}
                  className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={assignments.length === 1}
                  onClick={() =>
                    setAssignments((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="sm:col-span-1 flex justify-center text-red-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create & Activate Teacher Account
            </button>
          </div>
        </form>
      )}

      {/* Teachers Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Teacher ID</th>
                <th className="px-5 py-3">Faculty Details</th>
                <th className="px-5 py-3">Assigned Classes & Subjects</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                    No teachers provisioned yet. Click &ldquo;Add Teacher&rdquo; above to create one.
                  </td>
                </tr>
              ) : (
                teachers.map((t) => {
                  const list = t.teacher_assignments ?? t.assignments ?? [];
                  return (
                    <tr key={t.id}>
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-red-700">
                        {t.teacher_code}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                          {t.full_name}
                        </div>
                        <div className="text-slate-600">
                          {t.mobile} · {t.email}
                        </div>
                        {t.qualification && <div className="text-slate-500">{t.qualification}</div>}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {list.map((a) => (
                            <span
                              key={a.id}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700"
                            >
                              {a.subjects?.name ?? a.subject_name ?? 'Subject'} ·{' '}
                              {a.classes?.name ?? a.class_name ?? ''} ({a.batches?.name ?? a.batch_name ?? ''})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            t.is_active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {t.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleResetPassword(t)}
                          disabled={mode === 'preview'}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                        >
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(t)}
                          disabled={mode === 'preview'}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                        >
                          {t.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
