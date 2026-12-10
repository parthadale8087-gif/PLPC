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
  Users,
  Award,
  Building2,
  Clock,
  Shield,
} from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { StatCard } from '@/components/portal/StatCard';
import { formatINR } from '@/lib/domain/fees';

export default async function AdminDashboardPage() {
  const session = await requirePortalSession('admin');

  // Import mock data for frontend prototype
  const { MOCK_STUDENTS, MOCK_TEACHERS, MOCK_CLASSES, MOCK_BATCHES, MOCK_ATTENDANCE, MOCK_ADMINS } = 
    await import('@/lib/mock-data/mock-portal-data');

  const activeStudents = MOCK_STUDENTS.filter(s => s.is_active);
  const activeTeachers = MOCK_TEACHERS.filter(t => t.is_active);
  const totalClasses = MOCK_CLASSES.length;
  const totalDivisions = MOCK_CLASSES.reduce((sum, c) => sum + c.divisions.length, 0);
  
  // Today's attendance stats
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = MOCK_ATTENDANCE.filter(a => a.date === today);
  const presentToday = todayAttendance.filter(a => a.status === 'present').length;
  const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
  const leaveToday = todayAttendance.filter(a => a.status === 'on_leave').length;
  const lateToday = todayAttendance.filter(a => a.status === 'late').length;

  // Recent activities (mock)
  const recentActivities = [
    { id: 1, type: 'student_created', message: 'New student Aarav Sharma enrolled in 8th A (Roll No. 1)', time: '2 hours ago', icon: UserPlus, color: 'emerald' },
    { id: 2, type: 'teacher_created', message: 'Teacher Prof. Suresh Deshmukh assigned to 8th A - Mathematics', time: '4 hours ago', icon: UserCheck, color: 'blue' },
    { id: 3, type: 'attendance', message: 'Attendance marked for 8th A - Mathematics (45/50 present)', time: '5 hours ago', icon: CalendarCheck, color: 'amber' },
    { id: 4, type: 'fee', message: 'Fee payment received: PLPC-STU-2026-0001 (₹5,000)', time: '6 hours ago', icon: CreditCard, color: 'red' },
    { id: 5, type: 'admission', message: 'New admission application received for 9th B', time: '1 day ago', icon: UserPlus, color: 'purple' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome to PRIME Administration</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage Students, Teachers, Classes and Academic Activities from One Place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/portal/admin/students?action=create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
          >
            <UserPlus className="h-4 w-4" /> Create Student Account
          </Link>
          <Link
            href="/portal/admin/teachers?action=create"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <UserCheck className="h-4 w-4" /> Create Teacher Account
          </Link>
        </div>
      </div>

      {/* Executive KPI Grid - 8 Cards as specified */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4">
        <StatCard
          label="Total Students"
          value={activeStudents.length}
          accent="red"
          hint={`${MOCK_STUDENTS.filter(s => !s.is_active).length} inactive`}
          icon={<GraduationCap className="h-4 w-4" />}
        />
        <StatCard
          label="Total Teachers"
          value={activeTeachers.length}
          accent="emerald"
          hint={`${MOCK_TEACHERS.filter(t => !t.is_active).length} inactive`}
          icon={<UserCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Total Classes"
          value={totalClasses}
          accent="amber"
          hint="Standards 8-10"
          icon={<Building2 className="h-4 w-4" />}
        />
        <StatCard
          label="Total Divisions"
          value={totalDivisions}
          accent="red"
          hint="Across all standards"
          icon={<Award className="h-4 w-4" />}
        />
        <StatCard
          label="Active Student Accounts"
          value={activeStudents.length}
          accent="emerald"
          hint="Ready to login"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Active Teacher Accounts"
          value={activeTeachers.length}
          accent="amber"
          hint="Ready to login"
          icon={<UserCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Today's Attendance"
          value={`${presentToday}/${todayAttendance.length}`}
          accent={absentToday > 0 ? 'amber' : 'emerald'}
          hint={`${absentToday} absent, ${leaveToday} leave, ${lateToday} late`}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Recent Activities"
          value={recentActivities.length}
          accent="red"
          hint="Last 24 hours"
          icon={<Clock className="h-4 w-4" />}
        />
      </div>

      {/* Admin Accounts Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-700" />
            Administrator Accounts (Restricted to 2 Authorized Devices)
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MOCK_ADMINS.map((admin) => (
            <div key={admin.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{admin.full_name}</div>
                  <div className="text-xs text-slate-500">{admin.admin_code}</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${admin.is_primary ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                  {admin.is_primary ? 'Primary Owner' : 'Secondary Owner'}
                </span>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div className="flex items-center gap-1.5"><span className="w-4 h-4 text-slate-400">📧</span> {admin.email}</div>
                <div className="flex items-center gap-1.5"><span className="w-4 h-4 text-slate-400">📱</span> {admin.mobile}</div>
              </div>
              <div className="rounded border border-slate-200 bg-white p-3">
                <div className="font-semibold text-xs text-slate-700 mb-2">Authorized Devices (Max 2)</div>
                <div className="space-y-1">
                  {admin.authorized_devices.length > 0 ? (
                    admin.authorized_devices.map((device, idx) => (
                      <div key={device} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Device {idx + 1}</span>
                        <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700">Active</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-400">No devices authorized yet</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Navigation Cards */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link href="/portal/admin/students?action=create" className="rounded-lg border border-slate-200 p-4 hover:border-red-400 hover:bg-red-50 transition-colors text-center">
              <UserPlus className="h-8 w-8 mx-auto text-red-700 mb-2" />
              <div className="text-xs font-semibold text-slate-900">Create Student</div>
            </Link>
            <Link href="/portal/admin/teachers?action=create" className="rounded-lg border border-slate-200 p-4 hover:border-red-400 hover:bg-red-50 transition-colors text-center">
              <UserCheck className="h-8 w-8 mx-auto text-red-700 mb-2" />
              <div className="text-xs font-semibold text-slate-900">Create Teacher</div>
            </Link>
            <Link href="/portal/admin/academics" className="rounded-lg border border-slate-200 p-4 hover:border-red-400 hover:bg-red-50 transition-colors text-center">
              <Building2 className="h-8 w-8 mx-auto text-red-700 mb-2" />
              <div className="text-xs font-semibold text-slate-900">Classes & Divisions</div>
            </Link>
            <Link href="/portal/admin/attendance" className="rounded-lg border border-slate-200 p-4 hover:border-red-400 hover:bg-red-50 transition-colors text-center">
              <CalendarCheck className="h-8 w-8 mx-auto text-red-700 mb-2" />
              <div className="text-xs font-semibold text-slate-900">Attendance Monitor</div>
            </Link>
            <Link href="/portal/admin/fees" className="rounded-lg border border-slate-200 p-4 hover:border-red-400 hover:bg-red-50 transition-colors text-center">
              <CreditCard className="h-8 w-8 mx-auto text-red-700 mb-2" />
              <div className="text-xs font-semibold text-slate-900">Fee Management</div>
            </Link>
            <Link href="/portal/admin/students" className="rounded-lg border border-slate-200 p-4 hover:border-red-400 hover:bg-red-50 transition-colors text-center">
              <Users className="h-8 w-8 mx-auto text-red-700 mb-2" />
              <div className="text-xs font-semibold text-slate-900">Manage Students</div>
            </Link>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Clock className="h-5 w-5 text-red-700" />
            Recent Activities
          </h2>
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50">
                <div className={`rounded-full p-2 bg-${activity.color}-100`}>
                  <activity.icon className={`h-4 w-4 text-${activity.color}-700`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">{activity.message}</p>
                  <p className="text-xs text-slate-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}