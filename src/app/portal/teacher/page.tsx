import React from 'react';
import Link from 'next/link';
import { Bell, BookOpen, CalendarCheck, Shield, Users } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadTeacherDashboardData } from '@/lib/data/portal-loaders';
import { StatCard } from '@/components/portal/StatCard';

export default async function TeacherDashboardPage() {
  const session = await requirePortalSession('teacher');
  const data = await loadTeacherDashboardData(session);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Faculty Dashboard · {data.teacher.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Teacher ID <span className="font-mono font-bold text-red-700">{data.teacher.teacher_code}</span> ·{' '}
            {data.assignments.length} Assigned Batch-Subject Slot(s)
          </p>
        </div>

        <Link
          href="/portal/teacher/attendance"
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
        >
          <CalendarCheck className="h-4 w-4" /> Take Attendance
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Assigned Batches"
          value={new Set(data.assignments.map((a) => a.batch_id)).size}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Assigned Students"
          value={data.students.length}
          hint="Across your teaching batches"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Uploaded Materials"
          value={data.materials.length}
          icon={<BookOpen className="h-4 w-4" />}
        />
        <StatCard
          label="Sessions Logged"
          value={data.recentSessions.length}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="font-bold text-slate-900">Your Assigned Classes, Batches & Subjects</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.assignments.map((a) => (
            <div key={a.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="font-bold text-slate-900">{a.subject_name}</div>
              <div className="text-slate-600 mt-0.5">
                {a.class_name} · {a.batch_name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="font-bold text-slate-900">Recent Attendance Sessions</div>
          {data.recentSessions.length === 0 ? (
            <p className="text-xs text-slate-500">No attendance sessions recorded yet.</p>
          ) : (
            data.recentSessions.slice(0, 5).map((ses) => (
              <div key={ses.id} className="rounded-lg border border-slate-200 p-3 text-xs flex justify-between">
                <div>
                  <div className="font-bold text-slate-900">
                    {(ses as { subjects?: { name?: string } }).subjects?.name} ·{' '}
                    {(ses as { batches?: { name?: string } }).batches?.name}
                  </div>
                  <div className="text-slate-500">{ses.topic || 'Regular Session'}</div>
                </div>
                <span className="font-mono text-slate-600">{ses.session_date}</span>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 flex items-center gap-2">
              <Bell className="h-4 w-4 text-red-700" /> Notices
            </span>
            <Link href="/portal/teacher/announcements" className="text-xs font-bold text-red-700">
              Manage →
            </Link>
          </div>
          {data.announcements.slice(0, 4).map((ann) => (
            <div key={ann.id} className="rounded-lg border border-slate-200 p-3 text-xs">
              <div className="font-bold text-slate-900">{ann.title}</div>
              <div className="text-slate-600 mt-0.5 line-clamp-2">{ann.content}</div>
            </div>
          ))}
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-600 flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            <span>
              Financial privacy enforced: Student fee and payment records are restricted to
              Admin and Student accounts only.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
