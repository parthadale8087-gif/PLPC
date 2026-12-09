import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  TrendingUp,
  UserRound,
} from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import {
  loadParentPortalData,
  resolveSelectedChild,
} from '@/lib/data/parent-loaders';
import { ParentChildSwitcher, ParentNoChildNotice } from '@/components/parent/ParentChildSwitcher';
import { StatCard } from '@/components/portal/StatCard';
import { calculateAttendanceStats } from '@/lib/domain/attendance';
import { computeExamSummary, percentageOf, sortResultsNewestFirst } from '@/lib/domain/exams';

function localTodayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export default async function ParentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const session = await requirePortalSession('parent');
  const data = await loadParentPortalData(session);
  const params = await searchParams;
  const child = resolveSelectedChild(data.children, params.child);

  if (!child) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome, {data.parent.full_name.replace(' (Preview)', '')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Here&apos;s your child&apos;s academic overview.
          </p>
        </div>
        <ParentNoChildNotice />
      </div>
    );
  }

  const childData = data.byChild[child.id];
  const attendance = childData?.attendance ?? [];
  const exams = childData?.exams ?? [];
  const notifications = childData?.notifications ?? [];
  const announcements = childData?.announcements ?? [];
  const materials = childData?.materials ?? [];

  const attStats = calculateAttendanceStats(attendance.map((a) => a.status));
  const examSummary = computeExamSummary(exams);
  const latestResults = sortResultsNewestFirst(exams).slice(0, 3);

  const today = localTodayISO();
  const todayEntries = attendance.filter((a) => a.session_date === today);
  const todayPresent = todayEntries.filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;

  const now = new Date();
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthStats = calculateAttendanceStats(
    attendance.filter((a) => a.session_date.startsWith(monthPrefix)).map((a) => a.status)
  );

  const readSet = new Set(data.readKeys);
  const unreadUpdates = notifications.filter((n) => !readSet.has(n.key)).length;

  const initials = child.full_name
    .replace(' (Preview)', '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Welcome, {data.parent.full_name.replace(' (Preview)', '')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Here&apos;s your child&apos;s academic overview.
        </p>
      </div>

      <ParentChildSwitcher students={data.children} selectedId={child.id} />

      {/* Child identity card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-700 to-amber-600 text-xl font-extrabold text-white">
            {initials || 'PL'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {child.full_name.replace(' (Preview)', '')}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> Active
              </span>
            </div>
            <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-1 text-xs text-slate-600">
              <span>
                Student ID:{' '}
                <strong className="font-mono text-red-700">{child.student_code}</strong>
              </span>
              <span>
                Class: <strong className="text-slate-800">{child.class_name ?? '—'}</strong>
              </span>
              <span>
                Batch: <strong className="text-slate-800">{child.batch_name ?? '—'}</strong>
              </span>
              <span>
                Academic Year: <strong className="text-slate-800">{child.academic_year}</strong>
              </span>
            </div>
          </div>
          <Link
            href={`/portal/parent/my-child?child=${child.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <UserRound className="h-3.5 w-3.5" /> Full Profile
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Link href={`/portal/parent/attendance?child=${child.id}`} className="block">
          <StatCard
            label="Today's Attendance"
            value={
              todayEntries.length === 0
                ? 'Not Marked'
                : `${todayPresent}/${todayEntries.length}`
            }
            accent={todayEntries.length === 0 ? 'default' : todayPresent > 0 ? 'emerald' : 'red'}
            hint={
              todayEntries.length === 0
                ? 'No session recorded for today yet'
                : todayPresent > 0
                ? 'Marked present in recorded sessions'
                : 'Marked absent in recorded sessions'
            }
            icon={<CalendarCheck className="h-4 w-4" />}
          />
        </Link>
        <Link href={`/portal/parent/attendance?child=${child.id}`} className="block">
          <StatCard
            label="Overall Attendance"
            value={`${attStats.attendancePercentage}%`}
            accent={attStats.attendancePercentage >= 75 ? 'emerald' : 'amber'}
            hint={`${attStats.classesAttended} of ${attStats.totalClassesHeld} classes attended`}
            icon={<CalendarCheck className="h-4 w-4" />}
          />
        </Link>
        <Link href={`/portal/parent/results?child=${child.id}`} className="block">
          <StatCard
            label="Last Examination"
            value={
              examSummary.latestExamPercentage === null
                ? 'No Marks'
                : `${examSummary.latestExamPercentage}%`
            }
            hint={examSummary.latestExamName ?? 'No examination published yet'}
            icon={<ClipboardList className="h-4 w-4" />}
          />
        </Link>
        <Link href={`/portal/parent/results?child=${child.id}`} className="block">
          <StatCard
            label="Previous Test Performance"
            value={
              examSummary.improvement === null
                ? '—'
                : `${examSummary.improvement > 0 ? '+' : ''}${examSummary.improvement}%`
            }
            accent={
              examSummary.improvement === null
                ? 'default'
                : examSummary.improvement >= 0
                ? 'emerald'
                : 'red'
            }
            hint={
              examSummary.improvement === null
                ? 'Need at least two comparable tests'
                : 'Compared with the previous examination'
            }
            icon={<TrendingUp className="h-4 w-4" />}
          />
        </Link>
        <Link href={`/portal/parent/updates?child=${child.id}`} className="block">
          <StatCard
            label="Academic Updates"
            value={unreadUpdates}
            hint={`${announcements.length} active notice${announcements.length === 1 ? '' : 's'} · ${unreadUpdates} unread`}
            icon={<Bell className="h-4 w-4" />}
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest results */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-slate-900">Latest Examination Marks</h2>
            <Link
              href={`/portal/parent/results?child=${child.id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {latestResults.length === 0 ? (
            <p className="text-xs text-slate-500">
              No examination marks have been published yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {latestResults.map((result) => (
                <div
                  key={result.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {result.subject_name ?? 'Subject'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {result.exam_name} ·{' '}
                      {new Date(result.exam_date).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-slate-900">
                      {result.obtained_marks}/{result.max_marks}
                    </div>
                    <div className="text-[11px] font-semibold text-red-700">
                      {percentageOf(result.obtained_marks, result.max_marks)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Monthly attendance snapshot */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-slate-900">This Month&apos;s Attendance</h2>
            <Link
              href={`/portal/parent/attendance?child=${child.id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800"
            >
              Calendar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Present
              </div>
              <div className="text-lg font-extrabold text-emerald-900">
                {monthStats.presentCount + monthStats.lateCount}
              </div>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50/60 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                Absent
              </div>
              <div className="text-lg font-extrabold text-red-900">{monthStats.absentCount}</div>
            </div>
            <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                Approved Leave
              </div>
              <div className="text-lg font-extrabold text-sky-900">{monthStats.onLeaveCount}</div>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                Percentage
              </div>
              <div className="text-lg font-extrabold text-amber-900">
                {monthStats.attendancePercentage}%
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Calculated from {monthStats.totalClassesHeld} officially recorded session
            {monthStats.totalClassesHeld === 1 ? '' : 's'} this month.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent updates */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-slate-900">Important Updates</h2>
            <Link
              href={`/portal/parent/updates?child=${child.id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500">No updates yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.slice(0, 3).map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="block rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div className="text-xs font-bold text-slate-900 line-clamp-1">{item.title}</div>
                  <div className="text-[11px] text-slate-600 line-clamp-2">{item.content}</div>
                  <div className="mt-1 text-[10px] text-slate-500">
                    {new Date(item.created_at).toLocaleDateString('en-IN')}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Papers & quick links */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Academic Resources</h2>
          <div className="space-y-2.5">
            <Link
              href={`/portal/parent/papers?child=${child.id}`}
              className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-900">Previous Test Papers</div>
                <div className="text-[11px] text-slate-500">
                  {materials.filter((m) => m.material_type === 'test_paper').length} question paper
                  {materials.filter((m) => m.material_type === 'test_paper').length === 1 ? '' : 's'} available
                </div>
              </div>
            </Link>
            <Link
              href={`/portal/parent/progress?child=${child.id}`}
              className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-900">Academic Progress</div>
                <div className="text-[11px] text-slate-500">
                  {exams.length} recorded paper{exams.length === 1 ? '' : 's'} · trend and subject
                  analysis
                </div>
              </div>
            </Link>
            <Link
              href={`/portal/parent/my-child?child=${child.id}`}
              className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-700">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-900">My Child Profile</div>
                <div className="text-[11px] text-slate-500">
                  Batch, class, academic year, and contact details
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
