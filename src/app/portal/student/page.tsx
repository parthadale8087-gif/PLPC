import React from 'react';
import Link from 'next/link';
import { Bell, BookOpen, CalendarCheck, CreditCard, Download } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';
import { StatCard } from '@/components/portal/StatCard';
import { FEE_STATUS_LABELS, formatINR } from '@/lib/domain/fees';
import { calculateAttendanceStats } from '@/lib/domain/attendance';

export default async function StudentDashboardPage() {
  const session = await requirePortalSession('student');
  const data = await loadStudentDashboardData(session);

  const attStats = calculateAttendanceStats(data.attendance.map((a) => a.status));
  const feeStatus = data.fee ? FEE_STATUS_LABELS[data.fee.status as keyof typeof FEE_STATUS_LABELS] : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome, {data.student.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Student ID <span className="font-mono font-bold text-red-700">{data.student.student_code}</span> ·{' '}
            {data.student.class_name} · {data.student.batch_name}
          </p>
        </div>

        <Link
          href="/portal/student/fees"
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
        >
          <CreditCard className="h-4 w-4" /> View Fees & Pay Now
        </Link>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Attendance Percentage"
          value={`${attStats.attendancePercentage}%`}
          accent={attStats.attendancePercentage >= 75 ? 'emerald' : 'amber'}
          hint={`${attStats.classesAttended} of ${attStats.totalClassesHeld} classes attended`}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Remaining Fees"
          value={data.fee ? formatINR(data.fee.remaining_fees) : '—'}
          accent={data.fee && data.fee.remaining_fees > 0 ? 'red' : 'emerald'}
          hint={feeStatus ? `Status: ${feeStatus.label}` : 'Pending assignment'}
          icon={<CreditCard className="h-4 w-4" />}
        />
        <StatCard
          label="Study Materials"
          value={data.materials.length}
          hint="Available for your class & batch"
          icon={<BookOpen className="h-4 w-4" />}
        />
        <StatCard
          label="Active Notices"
          value={data.announcements.length}
          hint="Institute & batch circulars"
          icon={<Bell className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Study Materials */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Recent Study Materials</h2>
            <Link
              href="/portal/student/materials"
              className="text-xs font-bold text-red-700 hover:text-red-800"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {data.materials.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900 truncate">{m.title}</div>
                  <div className="text-xs text-slate-500">
                    {(m as { subjects?: { name?: string } }).subjects?.name ?? 'Subject'} ·{' '}
                    {m.file_name}
                  </div>
                </div>
                {session.mode === 'live' ? (
                  <a
                    href={`/api/materials/download?id=${m.id}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400">Preview</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Latest Announcements</h2>
            <Link
              href="/portal/student/announcements"
              className="text-xs font-bold text-red-700 hover:text-red-800"
            >
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {data.announcements.slice(0, 4).map((ann) => (
              <div key={ann.id} className="rounded-lg border border-slate-200 p-3.5">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold uppercase text-red-700">{ann.priority}</span>
                  <span className="text-slate-500">
                    {new Date(ann.created_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <div className="font-semibold text-sm text-slate-900">{ann.title}</div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
