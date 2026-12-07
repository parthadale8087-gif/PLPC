'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, GraduationCap, KeyRound } from 'lucide-react';
import type { BatchRecord, ClassRecord, StudentRecord } from '@/types/database';

interface StudentRow extends StudentRecord {
  classes?: { name?: string };
  batches?: { name?: string };
}

interface AdminStudentsClientProps {
  mode: 'live' | 'preview';
  students: StudentRow[];
  classes: ClassRecord[];
  batches: BatchRecord[];
}

export function AdminStudentsClient({
  mode,
  students,
  classes,
  batches,
}: AdminStudentsClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [resetResult, setResetResult] = useState<{
    studentCode: string;
    fullName: string;
    temporaryPassword: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesClass = classFilter === 'ALL' || s.class_id === classFilter;
      const matchesSearch =
        !q ||
        s.full_name.toLowerCase().includes(q) ||
        s.student_code.toLowerCase().includes(q) ||
        s.mobile.includes(q);
      return matchesClass && matchesSearch;
    });
  }, [students, search, classFilter]);

  async function handleToggleActive(student: StudentRow) {
    if (mode === 'preview') return;
    await fetch('/api/admin/students', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: student.id, isActive: !student.is_active }),
    });
    router.refresh();
  }

  async function handleResetPassword(student: StudentRow) {
    if (mode === 'preview') return;
    const res = await fetch('/api/admin/students', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: student.id, resetPassword: true }),
    });
    const data = await res.json();
    if (res.ok && data.temporaryPassword) {
      setResetResult({
        studentCode: student.student_code,
        fullName: student.full_name,
        temporaryPassword: data.temporaryPassword,
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Enrolled Students Directory</h1>
          <p className="mt-1 text-sm text-slate-600">
            Active and inactive student accounts generated upon admission approval.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, name or mobile..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs w-56"
          />
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="ALL">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {resetResult && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs space-y-2">
          <div className="font-bold text-emerald-900 flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            New Temporary Password Issued for {resetResult.fullName} ({resetResult.studentCode})
          </div>
          <div className="flex items-center gap-2 font-mono font-bold text-slate-900">
            <span>{resetResult.temporaryPassword}</span>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(resetResult.temporaryPassword)}
              className="rounded border border-slate-300 bg-white p-1"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setResetResult(null)}
              className="ml-auto underline text-emerald-800 font-sans"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Student ID</th>
                <th className="px-5 py-3">Name & Contact</th>
                <th className="px-5 py-3">Class & Batch</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                    No students match the selected filter.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-red-700">
                      {s.student_code}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-slate-500" />
                        {s.full_name}
                      </div>
                      <div className="text-slate-600">
                        {s.mobile} · Parent: {s.parent_mobile}
                      </div>
                      <div className="text-slate-500">{s.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-semibold text-slate-900">
                        {s.classes?.name ?? s.class_name ?? classes.find((c) => c.id === s.class_id)?.name}
                      </div>
                      <div className="text-slate-500">
                        {s.batches?.name ?? s.batch_name ?? batches.find((b) => b.id === s.batch_id)?.name}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          s.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleResetPassword(s)}
                        disabled={mode === 'preview'}
                        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        Reset Temp Password
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(s)}
                        disabled={mode === 'preview'}
                        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        {s.is_active ? 'Deactivate' : 'Activate'}
                      </button>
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
