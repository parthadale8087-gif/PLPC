'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  Save,
  Users,
} from 'lucide-react';
import { ATTENDANCE_STATUS_CONFIG } from '@/lib/domain/attendance';
import type { AttendanceStatus } from '@/types/database';

interface AssignmentItem {
  id: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  class_name?: string;
  batch_name?: string;
  subject_name?: string;
}

interface RosterStudent {
  id: string;
  student_code: string;
  full_name: string;
  batch_id?: string;
}

interface TeacherAttendanceClientProps {
  mode: 'live' | 'preview';
  assignments: AssignmentItem[];
  previewStudents: RosterStudent[];
}

export function TeacherAttendanceClient({
  mode,
  assignments,
  previewStudents,
}: TeacherAttendanceClientProps) {
  const router = useRouter();

  const [selectedClassId, setSelectedClassId] = useState(assignments[0]?.class_id ?? '');
  const [selectedBatchId, setSelectedBatchId] = useState(assignments[0]?.batch_id ?? '');
  const [selectedSubjectId, setSelectedSubjectId] = useState(assignments[0]?.subject_id ?? '');
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [topic, setTopic] = useState('');

  const [students, setStudents] = useState<RosterStudent[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});
  const [existingSessionId, setExistingSessionId] = useState<string | null>(null);
  const [editReason, setEditReason] = useState('');
  const [loadingRoster, setLoadingRoster] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const classOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assignments) {
      map.set(a.class_id, a.class_name ?? a.class_id);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [assignments]);

  const batchOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assignments) {
      if (a.class_id === selectedClassId) {
        map.set(a.batch_id, a.batch_name ?? a.batch_id);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [assignments, selectedClassId]);

  const subjectOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assignments) {
      if (a.batch_id === selectedBatchId) {
        map.set(a.subject_id, a.subject_name ?? a.subject_id);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [assignments, selectedBatchId]);

  const loadRoster = useCallback(async () => {
    if (!selectedBatchId || !selectedSubjectId || !sessionDate) return;

    if (mode === 'preview') {
      const list = previewStudents.filter(
        (s) => !s.batch_id || s.batch_id === selectedBatchId
      );
      setStudents(list);
      const initial: Record<string, AttendanceStatus> = {};
      list.forEach((s) => {
        initial[s.id] = 'present';
      });
      setStatusMap(initial);
      setExistingSessionId(null);
      return;
    }

    setLoadingRoster(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/attendance?batchId=${encodeURIComponent(selectedBatchId)}&subjectId=${encodeURIComponent(
          selectedSubjectId
        )}&date=${encodeURIComponent(sessionDate)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load student roster.');
        setStudents([]);
        return;
      }

      const roster: RosterStudent[] = data.students ?? [];
      setStudents(roster);

      const existing = data.existingSession as {
        id: string;
        topic?: string | null;
        attendance_records?: Array<{ student_id: string; status: AttendanceStatus }>;
      } | null;

      setExistingSessionId(existing?.id ?? null);
      if (existing?.topic) setTopic(existing.topic);

      const nextMap: Record<string, AttendanceStatus> = {};
      const existingMap = new Map(
        (existing?.attendance_records ?? []).map((r) => [r.student_id, r.status])
      );
      for (const s of roster) {
        nextMap[s.id] = existingMap.get(s.id) ?? 'present';
      }
      setStatusMap(nextMap);
    } catch {
      setError('Failed to fetch batch student list.');
    } finally {
      setLoadingRoster(false);
    }
  }, [selectedBatchId, selectedSubjectId, sessionDate, mode, previewStudents]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching roster updates state after async load
    loadRoster();
  }, [loadRoster]);

  function handleMarkAllPresent() {
    const updated: Record<string, AttendanceStatus> = {};
    for (const s of students) updated[s.id] = 'present';
    setStatusMap(updated);
  }

  const summaryCounts = useMemo(() => {
    const counts = { present: 0, absent: 0, late: 0, on_leave: 0 };
    for (const s of students) {
      const st = statusMap[s.id] ?? 'present';
      counts[st] += 1;
    }
    return counts;
  }, [students, statusMap]);

  async function handleConfirmSubmit() {
    if (mode === 'preview') {
      setConfirmOpen(false);
      setError('Saving attendance requires connecting Supabase Cloud in .env.local.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: selectedClassId,
          batchId: selectedBatchId,
          subjectId: selectedSubjectId,
          sessionDate,
          topic,
          editReason: existingSessionId ? editReason : '',
          records: students.map((s) => ({
            studentId: s.id,
            status: statusMap[s.id] ?? 'present',
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save attendance.');
      } else {
        setSuccess(data.message || 'Attendance saved.');
        setEditReason('');
        await loadRoster();
        router.refresh();
      }
    } catch {
      setError('Network error while saving attendance.');
    } finally {
      setSaving(false);
      setConfirmOpen(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Take Batch Attendance</h1>
        <p className="mt-1 text-sm text-slate-600">
          Select your assigned class, batch, subject, and session date. Duplicate session records are
          blocked automatically, and edits require an audit reason.
        </p>
      </div>

      {/* Filters Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                const nextClass = e.target.value;
                setSelectedClassId(nextClass);
                const firstAssign = assignments.find((a) => a.class_id === nextClass);
                if (firstAssign) {
                  setSelectedBatchId(firstAssign.batch_id);
                  setSelectedSubjectId(firstAssign.subject_id);
                }
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {classOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Batch
            </label>
            <select
              value={selectedBatchId}
              onChange={(e) => {
                const nextBatch = e.target.value;
                setSelectedBatchId(nextBatch);
                const firstSub = assignments.find((a) => a.batch_id === nextBatch);
                if (firstSub) setSelectedSubjectId(firstSub.subject_id);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {batchOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Subject
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {subjectOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Attendance Date
            </label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Lecture Topic (Optional)
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Gauss Law Applications"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {existingSessionId && (
            <div>
              <label className="block text-xs font-semibold uppercase text-amber-800 mb-1">
                Edit Reason (Required when modifying saved attendance)
              </label>
              <input
                type="text"
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Reason for updating previously saved attendance"
                className="w-full rounded-lg border border-amber-300 bg-amber-50/50 px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>
      </div>

      {existingSessionId && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Attendance is already recorded for this batch, subject, and date. Modifying statuses will
          append an immutable entry to the Attendance Audit Log.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Attendance Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-900 flex items-center gap-2">
              <Users className="h-4 w-4 text-red-700" />
              Student List ({students.length})
            </span>
            <span className="text-xs text-slate-500">
              P: {summaryCounts.present} · A: {summaryCounts.absent} · L: {summaryCounts.late} · OL:{' '}
              {summaryCounts.on_leave}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              disabled={students.length === 0}
              className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              Mark All Present
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={students.length === 0 || saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {existingSessionId ? 'Update Attendance' : 'Save Attendance'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Student ID</th>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingRoster ? (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-500">
                    Loading batch roster...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-500">
                    No active students enrolled in this batch yet.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const current = statusMap[student.id] ?? 'present';
                  return (
                    <tr key={student.id}>
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-800">
                        {student.student_code}
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {student.full_name}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {(['present', 'absent', 'late', 'on_leave'] as const).map((opt) => {
                            const cfg = ATTENDANCE_STATUS_CONFIG[opt];
                            const selected = current === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setStatusMap((prev) => ({ ...prev, [student.id]: opt }))
                                }
                                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                  selected
                                    ? cfg.badgeClass + ' ring-1 ring-slate-900/15'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {cfg.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 font-bold text-slate-900">
              <CalendarCheck className="h-5 w-5 text-red-700" />
              Confirm Attendance Submission
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are about to {existingSessionId ? 'update' : 'submit'} attendance for{' '}
              <strong>{students.length}</strong> students on <strong>{sessionDate}</strong>:
            </p>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-50 p-2 font-bold text-emerald-800">
                Present: {summaryCounts.present}
              </div>
              <div className="rounded-lg bg-red-50 p-2 font-bold text-red-800">
                Absent: {summaryCounts.absent}
              </div>
              <div className="rounded-lg bg-amber-50 p-2 font-bold text-amber-800">
                Late: {summaryCounts.late}
              </div>
              <div className="rounded-lg bg-sky-50 p-2 font-bold text-sky-800">
                Leave: {summaryCounts.on_leave}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Review Again
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
