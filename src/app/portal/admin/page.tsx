import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  IndianRupee,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { StatCard } from '@/components/portal/StatCard';
import { formatINR } from '@/lib/domain/fees';

export default async function AdminDashboardPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  const pendingAdmissions = data.admissions.filter((a) => a.status === 'pending');
  const totalCollected = data.studentFees.reduce(
    (sum, sf) => sum + Number(sf.verified_payments || 0),
    0
  );
  const totalRemaining = data.studentFees.reduce(
    (sum, sf) => sum + Number(sf.remaining_fees || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            PLPC Institute Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Central governance for admissions, teacher accounts, fee collections, attendance, and
            study materials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/portal/admin/admissions"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
          >
            <UserPlus className="h-4 w-4" /> Pending Admissions ({pendingAdmissions.length})
          </Link>
          <Link
            href="/portal/admin/teachers"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <UserCheck className="h-4 w-4" /> Add Teacher
          </Link>
        </div>
      </div>

      {/* Executive KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Pending Admissions"
          value={pendingAdmissions.length}
          accent={pendingAdmissions.length > 0 ? 'amber' : 'default'}
          hint="Awaiting Admin approval"
          icon={<UserPlus className="h-4 w-4" />}
        />
        <StatCard
          label="Enrolled Students"
          value={data.students.length}
          hint={`${data.teachers.length} Active Faculty Members`}
          icon={<GraduationCap className="h-4 w-4" />}
        />
        <StatCard
          label="Verified Fee Collections"
          value={formatINR(totalCollected)}
          accent="emerald"
          hint="Online Razorpay + Offline Verified"
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <StatCard
          label="Outstanding Fee Dues"
          value={formatINR(totalRemaining)}
          accent="red"
          hint={`${data.studentFees.filter((sf) => sf.status === 'overdue').length} overdue accounts`}
          icon={<CreditCard className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Admissions Queue Preview */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Pending Admissions Queue</h2>
            <Link href="/portal/admin/admissions" className="text-xs font-bold text-red-700">
              Review All →
            </Link>
          </div>
          {pendingAdmissions.length === 0 ? (
            <p className="text-xs text-slate-500">All admission applications have been reviewed.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingAdmissions.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="rounded-lg border border-slate-200 p-3 text-xs flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900">{app.student_full_name}</div>
                    <div className="text-slate-600">
                      {app.class_standard} · {app.preferred_batch}
                    </div>
                  </div>
                  <Link
                    href="/portal/admin/admissions"
                    className="rounded-md bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Approve
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Attendance & Transactions */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-red-700" />
              Recent Transactions & Sessions
            </h2>
            <Link href="/portal/admin/fees" className="text-xs font-bold text-red-700">
              Manage Fees →
            </Link>
          </div>

          <div className="space-y-2.5 text-xs">
            {data.transactions.slice(0, 4).map((tx) => (
              <div
                key={tx.id}
                className="rounded-lg border border-slate-200 p-3 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {(tx as { students?: { student_code?: string; full_name?: string } }).students?.full_name}{' '}
                    ({(tx as { students?: { student_code?: string } }).students?.student_code})
                  </div>
                  <div className="text-slate-500 uppercase">
                    {tx.payment_method} · {tx.status}
                  </div>
                </div>
                <span className="font-bold text-slate-900">{formatINR(tx.amount)}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {data.attendanceSessions.length} attendance sessions logged ·{' '}
              <Link href="/portal/admin/attendance" className="font-bold underline">
                Open Attendance Monitor
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
