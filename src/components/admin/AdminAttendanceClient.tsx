'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CalendarCheck,
  Download,
  Edit3,
  FileSpreadsheet,
  Users,
} from 'lucide-react';
import { calculateAttendanceStats } from '@/lib/domain/attendance';
import { downloadCsvFile, downloadTableReportPdf } from '@/lib/exports/csv-pdf';
import type {
  AttendanceStatus,
  BatchRecord,
  ClassRecord,
  StudentRecord,
} from '@/types/database';

interface AdminSessionRow {
  id: string;
  session_date: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  topic: string | null;
  classes?: { name?: string };
  batches?: { name?: string };
  subjects?: { name?: string };
  teachers?: { teacher_code?: string; full_name?: string };
}

interface AdminAttendanceRecordRow {
  id: string;
  session_id: string;
  student_id: string;
  status: AttendanceStatus;
  students?: { student_code?: string; full_name?: string; batch_id?: string };
  attendance_sessions?: { session_date?: string; batch_id?: string; subject_id?: string };
}

interface AdminAuditRow {
  id: string;
  old_status: string | null;
  new_status: string;
  reason: string;
  changed_at: string;
  students?: { student_code?: string; full_name?: string };
  profiles?: { full_name?: string };
}

interface AdminAttendanceClientProps {
  mode: 'live' | 'preview';
  classes: ClassRecord[];
  batches: BatchRecord[];
  students: StudentRecord[];
  sessions: AdminSessionRow[];
  records: AdminAttendanceRecordRow[];
  audits: AdminAuditRow[];
}

export function AdminAttendanceClient({
  mode,
  classes,
  batches,
  students,
  sessions,
  records,
  audits,
}: AdminAttendanceClientProps) {
  const router = useRouter();
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [monthFilter, setMonthFilter] = useState('');
  const [onlyLowAttendance, setOnlyLowAttendance] = useState(false);

  const [editSession, setEditSession] = useState<AdminSessionRow | null>(null);
  const [editReason, setEditReason] = useState('');
  const [editMap, setEditMap] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);

  const studentSummaries = useMemo(() => {
    return students
      .filter((s) => batchFilter === 'ALL' || s.batch_id === batchFilter)
      .map((s) => {
        const studentRecs = records.filter((r) => {
          const matchesStudent = r.student_id === s.id;
          const matchesMonth =
            !monthFilter ||
            (r.attendance_sessions?.session_date ?? '').startsWith(monthFilter);
          return matchesStudent && matchesMonth;
        });
        const stats = calculateAttendanceStats(studentRecs.map((r) => r.status));
        const clsName = classes.find((c) => c.id === s.class_id)?.name ?? '';
        const batchName = batches.find((b) => b.id === s.batch_id)?.name ?? '';
        return {
          student: s,
          clsName,
          batchName,
          ...stats,
        };
      })
      .filter((row) => !onlyLowAttendance || (row.totalClassesHeld > 0 && row.attendancePercentage < 75));
  }, [students, records, classes, batches, batchFilter, monthFilter, onlyLowAttendance]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((ses) => {
      const okBatch = batchFilter === 'ALL' || ses.batch_id === batchFilter;
      const okMonth = !monthFilter || ses.session_date.startsWith(monthFilter);
      return okBatch && okMonth;
    });
  }, [sessions, batchFilter, monthFilter]);

  function openSessionEditor(ses: AdminSessionRow) {
    const sesRecs = records.filter((r) => r.session_id === ses.id);
    const batchStudents = students.filter((s) => s.batch_id === ses.batch_id);
    const nextMap: Record<string, AttendanceStatus> = {};
    for (const s of batchStudents) {
      const found = sesRecs.find((r) => r.student_id === s.id);
      nextMap[s.id] = found?.status ?? 'present';
    }
    setEditMap(nextMap);
    setEditReason('');
    setEditSession(ses);
  }

  async function handleSaveCorrection(e: React.FormEvent) {
    e.preventDefault();
    if (!editSession || mode === 'preview') return;
    setSaving(true);
    try {
      const batchStudents = students.filter((s) => s.batch_id === editSession.batch_id);
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: editSession.class_id,
          batchId: editSession.batch_id,
          subjectId: editSession.subject_id,
          sessionDate: editSession.session_date,
          topic: editSession.topic || '',
          editReason,
          records: batchStudents.map((s) => ({
            studentId: s.id,
            status: editMap[s.id] ?? 'present',
          })),
        }),
      });
      if (res.ok) {
        setEditSession(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  function exportAttendanceCsv() {
    downloadCsvFile(
      `PLPC_Attendance_Report_${monthFilter || 'All'}.csv`,
      ['Student ID', 'Student Name', 'Class', 'Batch', 'Sessions Held', 'Attended', 'Missed', 'Percentage'],
      studentSummaries.map((row) => [
        row.student.student_code,
        row.student.full_name,
        row.clsName,
        row.batchName,
        row.totalClassesHeld,
        row.classesAttended,
        row.classesMissed,
        `${row.attendancePercentage}%`,
      ])
    );
  }

  function exportAttendancePdf() {
    downloadTableReportPdf({
      filename: `PLPC_Attendance_Report_${monthFilter || 'All'}.pdf`,
      title: 'Student Attendance Summary Report',
      subtitle: `Period: ${monthFilter || 'All Recorded Sessions'} · Low-Attendance Filter: ${onlyLowAttendance ? 'Yes (<75%)' : 'No'}`,
      headers: ['Student ID', 'Student Name', 'Class / Batch', 'Held', 'Attended', 'Missed', 'Attendance %'],
      rows: studentSummaries.map((row) => [
        row.student.student_code,
        row.student.full_name,
        `${row.clsName} (${row.batchName})`,
        row.totalClassesHeld,
        row.classesAttended,
        row.classesMissed,
        `${row.attendancePercentage}%`,
      ]),
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin Attendance Monitoring & Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track batch-wise attendance, teacher submission activity, low-attendance alerts, and
            audited corrections.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportAttendanceCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={exportAttendancePdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-4 text-xs">
        <div>
          <label className="block font-semibold text-slate-600 mb-1">Filter by Batch</label>
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="ALL">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {classes.find((c) => c.id === b.class_id)?.name} · {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-600 mb-1">Filter by Month</label>
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <label className="inline-flex items-center gap-2 font-bold text-amber-900 mt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyLowAttendance}
            onChange={(e) => setOnlyLowAttendance(e.target.checked)}
          />
          <AlertTriangle className="h-4 w-4 text-amber-700" />
          Show Only Low Attendance (&lt; 75%)
        </label>
      </div>

      {/* Student Attendance Summary Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-4 w-4 text-red-700" />
          Student Attendance Percentages ({studentSummaries.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Student ID</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Class & Batch</th>
                <th className="px-5 py-3">Held</th>
                <th className="px-5 py-3">Attended</th>
                <th className="px-5 py-3">Missed</th>
                <th className="px-5 py-3">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentSummaries.map((row) => (
                <tr key={row.student.id}>
                  <td className="px-5 py-3 font-mono text-xs font-bold text-red-700">
                    {row.student.student_code}
                  </td>
                  <td className="px-5 py-3 font-semibold text-slate-900">{row.student.full_name}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {row.clsName} · {row.batchName}
                  </td>
                  <td className="px-5 py-3">{row.totalClassesHeld}</td>
                  <td className="px-5 py-3 text-emerald-700 font-semibold">{row.classesAttended}</td>
                  <td className="px-5 py-3 text-red-700 font-semibold">{row.classesMissed}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        row.totalClassesHeld === 0
                          ? 'bg-slate-100 text-slate-600'
                          : row.attendancePercentage >= 75
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {row.attendancePercentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teacher Activity & Session Correction */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-bold text-slate-900 flex items-center gap-2">
          <CalendarCheck className="h-4 w-4 text-red-700" />
          Teacher Attendance Activity & Session Corrections ({filteredSessions.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Class & Batch</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Teacher</th>
                <th className="px-5 py-3 text-right">Correction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSessions.map((ses) => (
                <tr key={ses.id}>
                  <td className="px-5 py-3 font-mono text-xs">{ses.session_date}</td>
                  <td className="px-5 py-3 text-xs">
                    {ses.classes?.name} · {ses.batches?.name}
                  </td>
                  <td className="px-5 py-3 font-semibold text-xs">{ses.subjects?.name}</td>
                  <td className="px-5 py-3 text-xs text-slate-700">
                    {ses.teachers?.full_name ?? 'Admin'} ({ses.teachers?.teacher_code ?? 'ADMIN'})
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openSessionEditor(ses)}
                      disabled={mode === 'preview'}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" /> Edit with Audit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance Audit Logs */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="font-bold text-slate-900">Attendance Audit Trail</div>
        {audits.length === 0 ? (
          <p className="text-xs text-slate-500">No attendance edits audited yet.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {audits.slice(0, 15).map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex flex-wrap justify-between gap-2"
              >
                <div>
                  <span className="font-mono font-bold text-red-700">
                    {log.students?.student_code}
                  </span>{' '}
                  <strong>{log.students?.full_name}</strong>: {log.old_status ?? 'none'} →{' '}
                  <strong>{log.new_status}</strong> · Reason: <em>{log.reason}</em>
                </div>
                <span className="text-slate-500">
                  {new Date(log.changed_at).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Session Correction Modal */}
      {editSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveCorrection}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="font-bold text-slate-900">
              Correct Attendance ({editSession.session_date} · {editSession.subjects?.name})
            </h3>
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {students
                .filter((s) => s.batch_id === editSession.batch_id)
                .map((s) => (
                  <div key={s.id} className="flex items-center justify-between px-4 py-2 text-xs">
                    <span>
                      <strong className="font-mono">{s.student_code}</strong> · {s.full_name}
                    </span>
                    <select
                      value={editMap[s.id] ?? 'present'}
                      onChange={(e) =>
                        setEditMap((prev) => ({
                          ...prev,
                          [s.id]: e.target.value as AttendanceStatus,
                        }))
                      }
                      className="rounded border border-slate-300 px-2 py-1"
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                      <option value="on_leave">On Leave</option>
                    </select>
                  </div>
                ))}
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Mandatory Audit Reason *
              </label>
              <input
                type="text"
                required
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Reason for admin correction"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditSession(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white"
              >
                {saving ? 'Saving...' : 'Save Audited Update'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
