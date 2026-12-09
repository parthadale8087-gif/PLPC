'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';
import { StatCard } from '@/components/portal/StatCard';
import {
  ATTENDANCE_STATUS_CONFIG,
  buildMonthlyCalendarGrid,
  buildSubjectBreakdown,
  calculateAttendanceStats,
  type AttendanceSessionItem,
} from '@/lib/domain/attendance';

interface StudentAttendanceClientProps {
  items: AttendanceSessionItem[];
  heading?: string;
  description?: string;
}

export function StudentAttendanceClient({
  items,
  heading = 'My Attendance Record',
  description = 'Live session attendance percentage calculated strictly from faculty-recorded classes.',
}: StudentAttendanceClientProps) {
  const initialDate = items[0]?.session_date
    ? new Date(items[0].session_date)
    : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  const stats = useMemo(
    () => calculateAttendanceStats(items.map((i) => i.status)),
    [items]
  );

  const subjectBreakdown = useMemo(() => buildSubjectBreakdown(items), [items]);
  const calendarCells = useMemo(
    () => buildMonthlyCalendarGrid(viewYear, viewMonth, items),
    [viewYear, viewMonth, items]
  );

  const filteredHistory = useMemo(() => {
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return items.filter(
      (i) =>
        i.session_date.startsWith(monthPrefix) &&
        (subjectFilter === 'ALL' || i.subject_id === subjectFilter)
    );
  }, [items, viewYear, viewMonth, subjectFilter]);

  const monthItems = useMemo(() => {
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return items.filter((i) => i.session_date.startsWith(monthPrefix));
  }, [items, viewYear, viewMonth]);

  const monthStats = useMemo(
    () => calculateAttendanceStats(monthItems.map((i) => i.status)),
    [monthItems]
  );

  function stepMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>

      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Classes Held"
          value={stats.totalClassesHeld}
          hint="Recorded classroom sessions"
          icon={<Calendar className="h-4 w-4" />}
        />
        <StatCard
          label="Classes Attended"
          value={stats.classesAttended}
          accent="emerald"
          hint={`${stats.presentCount} Present · ${stats.lateCount} Late`}
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-700" />}
        />
        <StatCard
          label="Classes Missed"
          value={stats.classesMissed}
          accent="red"
          hint={`${stats.absentCount} Absent · ${stats.onLeaveCount} On Leave`}
          icon={<XCircle className="h-4 w-4 text-red-700" />}
        />
        <StatCard
          label="Attendance Percentage"
          value={`${stats.attendancePercentage}%`}
          accent={stats.attendancePercentage >= 75 ? 'emerald' : 'amber'}
          hint={stats.attendancePercentage >= 75 ? 'Meets 75% benchmark' : 'Below 75% warning threshold'}
        />
      </div>

      {/* Monthly Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Monthly Attendance Summary — {monthTitle}
          </h2>
          <span className="text-[11px] font-semibold text-slate-500">
            Based on officially recorded sessions
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Total Working Days
            </div>
            <div className="mt-1 text-xl font-extrabold text-slate-900">
              {monthStats.totalClassesHeld}
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Present Days
            </div>
            <div className="mt-1 text-xl font-extrabold text-emerald-900">
              {monthStats.presentCount + monthStats.lateCount}
            </div>
            <div className="text-[10px] text-emerald-700">{monthStats.lateCount} marked late</div>
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50/60 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">
              Absent Days
            </div>
            <div className="mt-1 text-xl font-extrabold text-red-900">{monthStats.absentCount}</div>
          </div>
          <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
              Leave Days
            </div>
            <div className="mt-1 text-xl font-extrabold text-sky-900">{monthStats.onLeaveCount}</div>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Attendance Percentage
            </div>
            <div className="mt-1 text-xl font-extrabold text-amber-900">
              {monthStats.attendancePercentage}%
            </div>
          </div>
        </div>
      </div>

      {/* Visual Breakdown & Subject-Wise Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-slate-900">Overall Attendance Breakdown</h2>
          <div className="flex items-center gap-6">
            <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0">
              <circle cx="60" cy="60" r="48" fill="none" stroke="#e2e8f0" strokeWidth="14" />
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke={stats.attendancePercentage >= 75 ? '#047857' : '#b91c1c'}
                strokeWidth="14"
                strokeDasharray={`${(stats.attendancePercentage / 100) * 301.6} 301.6`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
              />
              <text
                x="60"
                y="65"
                textAnchor="middle"
                className="fill-slate-900 text-lg font-extrabold"
              >
                {stats.attendancePercentage}%
              </text>
            </svg>
            <div className="space-y-2 text-xs flex-1">
              {(['present', 'late', 'absent', 'on_leave'] as const).map((st) => {
                const cfg = ATTENDANCE_STATUS_CONFIG[st];
                const count =
                  st === 'present'
                    ? stats.presentCount
                    : st === 'late'
                    ? stats.lateCount
                    : st === 'absent'
                    ? stats.absentCount
                    : stats.onLeaveCount;
                return (
                  <div key={st} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span className={`h-2.5 w-2.5 rounded-full ${cfg.dotClass}`} />
                      {cfg.label}
                    </span>
                    <span className="font-bold text-slate-900">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Subject-Wise Attendance</h2>
          {subjectBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500">No subject sessions recorded yet.</p>
          ) : (
            <div className="space-y-3.5">
              {subjectBreakdown.map((sub) => (
                <div key={sub.subjectId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{sub.subjectName}</span>
                    <span className="font-semibold text-slate-700">
                      {sub.classesAttended}/{sub.totalClassesHeld} ({sub.attendancePercentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sub.attendancePercentage >= 75 ? 'bg-emerald-600' : 'bg-red-600'
                      }`}
                      style={{ width: `${Math.min(100, sub.attendancePercentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Calendar Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Monthly Attendance Calendar</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-36 text-center text-sm font-bold text-slate-900">
              {monthTitle}
            </span>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-slate-500">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1.5">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) =>
            cell.dayNumber === null ? (
              <div key={`blank-${idx}`} className="h-16 rounded-lg bg-slate-50/50" />
            ) : (
              <div
                key={cell.dateISO}
                className="min-h-16 rounded-lg border border-slate-200 p-1.5 flex flex-col justify-between bg-white"
              >
                <span className="text-[11px] font-semibold text-slate-500">{cell.dayNumber}</span>
                <div className="flex flex-wrap gap-1">
                  {cell.entries.map((entry) => {
                    const cfg = ATTENDANCE_STATUS_CONFIG[entry.status];
                    return (
                      <span
                        key={entry.id}
                        title={`${entry.subject_name}: ${cfg.label}`}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold border ${cfg.badgeClass}`}
                      >
                        {cfg.short}
                      </span>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Daily Attendance History Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="font-bold text-slate-900">
            Daily Attendance History ({monthTitle})
          </div>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          >
            <option value="ALL">All Subjects</option>
            {subjectBreakdown.map((sub) => (
              <option key={sub.subjectId} value={sub.subjectId}>
                {sub.subjectName}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Topic Covered</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-xs text-slate-500">
                    No attendance sessions recorded for {monthTitle}.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((item) => {
                  const cfg = ATTENDANCE_STATUS_CONFIG[item.status];
                  return (
                    <tr key={item.id}>
                      <td className="px-5 py-3 font-mono text-xs text-slate-700">
                        {new Date(item.session_date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {item.subject_name}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">
                        {item.topic || 'Regular Class Session'}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cfg.badgeClass}`}
                        >
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">{item.remarks || '—'}</td>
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
