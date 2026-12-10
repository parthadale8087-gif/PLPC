import React from 'react';
import Link from 'next/link';
import { Bell, BookOpen, CalendarCheck, Shield, Users, Building2, Award } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadTeacherDashboardData } from '@/lib/data/portal-loaders';
import { StatCard } from '@/components/portal/StatCard';

export default async function TeacherDashboardPage() {
  const session = await requirePortalSession('teacher');
  const data = await loadTeacherDashboardData(session);

  // For frontend prototype, use mock data
  const { MOCK_TEACHERS, MOCK_STUDENTS, MOCK_ATTENDANCE, MOCK_ANNOUNCEMENTS } = 
    await import('@/lib/mock-data/mock-portal-data');

  const teacher = MOCK_TEACHERS.find(t => t.profile_id === session.userId) || MOCK_TEACHERS[0];
  const assignedStudents = MOCK_STUDENTS.filter(s => 
    s.class_id === teacher.class_id && 
    s.division === teacher.division && 
    s.is_active
  ).sort((a, b) => a.roll_number - b.roll_number);

  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = MOCK_ATTENDANCE.filter(a => 
    a.date === today && 
    assignedStudents.some(s => s.id === a.student_id)
  );

  const presentCount = todayAttendance.filter(a => a.status === 'present').length;
  const absentCount = todayAttendance.filter(a => a.status === 'absent').length;
  const leaveCount = todayAttendance.filter(a => a.status === 'on_leave').length;
  const lateCount = todayAttendance.filter(a => a.status === 'late').length;
  const totalStudents = assignedStudents.length;

  const announcements = MOCK_ANNOUNCEMENTS.filter(a => 
    a.is_published && (
      a.audience === 'all_portals' ||
      a.audience === 'teachers' ||
      a.audience === 'public' ||
      (a.audience === 'batch' && a.class_id === teacher.class_id && a.batch_id === teacher.batch_id)
    )
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome, {teacher.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Teacher ID <span className="font-mono font-bold text-red-700">{teacher.teacher_code}</span> · 
            Assigned: {teacher.class_name} - Division {teacher.division} · {teacher.subject_name}
          </p>
        </div>

        <Link
          href="/portal/teacher/attendance"
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
        >
          <CalendarCheck className="h-4 w-4" /> Take Daily Attendance
        </Link>
      </div>

      {/* Teacher Info Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-bold text-slate-900">My Assigned Class</div>
          <span className="rounded-full bg-red-100 text-red-700 px-3 py-1 text-xs font-bold uppercase tracking-wide">
            {teacher.class_name} - Division {teacher.division}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Subject</div>
            <div className="font-bold text-slate-900">{teacher.subject_name}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Batch</div>
            <div className="font-bold text-slate-900">{teacher.batch_name}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Total Students</div>
            <div className="font-bold text-slate-900">{totalStudents}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Today&apos;s Attendance</div>
            <div className="font-bold text-slate-900">{todayAttendance.length}/{totalStudents} marked</div>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Assigned Students"
          value={totalStudents}
          hint="In your class"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Present Today"
          value={presentCount}
          accent="emerald"
          hint={`${absentCount} absent, ${leaveCount} leave`}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Attendance %"
          value={`${totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0}%`}
          accent={totalStudents > 0 && presentCount / totalStudents >= 0.75 ? 'emerald' : 'amber'}
          hint="Based on today's marking"
          icon={<Award className="h-4 w-4" />}
        />
        <StatCard
          label="Active Notices"
          value={announcements.length}
          hint="For your class"
          icon={<Bell className="h-4 w-4" />}
        />
      </div>

      {/* Student Roster - Roll Number Wise */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">My Class Roster - Roll Number Order</h2>
          <span className="text-xs font-semibold text-slate-500">{assignedStudents.length} students</span>
        </div>
        
        {assignedStudents.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">No students assigned to this class yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 w-16">Roll No.</th>
                  <th className="px-4 py-3">Student Photo</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Today&apos;s Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignedStudents.map((student) => {
                  const attendance = todayAttendance.find(a => a.student_id === student.id);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-blue-700">{student.roll_number}</td>
                      <td className="px-4 py-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                          <span className="text-xs font-bold text-slate-500">{student.full_name.charAt(0)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{student.full_name}</div>
                        <div className="text-xs text-slate-500">{student.school_name}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-red-700">{student.student_code}</td>
                      <td className="px-4 py-3">
                        {attendance ? (
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${attendance.status === 'present' ? 'bg-emerald-100 text-emerald-700' : attendance.status === 'absent' ? 'bg-red-100 text-red-700' : attendance.status === 'on_leave' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                            {attendance.status.charAt(0).toUpperCase() + attendance.status.slice(1)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold bg-slate-100 text-slate-500">Not Marked</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/portal/teacher/attendance?student=${student.id}`} className="text-xs font-semibold text-red-700 hover:text-red-800 underline">Mark</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/portal/teacher/attendance" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <CalendarCheck className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Take Attendance</div>
        </Link>
        <Link href="/portal/teacher/materials" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <BookOpen className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Upload Materials</div>
        </Link>
        <Link href="/portal/teacher/announcements" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <Bell className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Post Notice</div>
        </Link>
        <Link href="/portal/teacher/exams" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <Award className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Enter Marks</div>
        </Link>
      </div>

      {/* Announcements */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-900 flex items-center gap-2"><Bell className="h-4 w-4 text-red-700" /> Latest Announcements</span>
          <Link href="/portal/teacher/announcements" className="text-xs font-bold text-red-700">Manage →</Link>
        </div>
        {announcements.slice(0, 3).map((ann) => (
          <div key={ann.id} className="rounded-lg border border-slate-200 p-3 text-xs">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold uppercase text-red-700">{ann.priority}</span>
              <span className="text-slate-500">{new Date(ann.created_at).toLocaleDateString('en-IN')}</span>
            </div>
            <div className="font-semibold text-sm text-slate-900">{ann.title}</div>
            <p className="mt-1 text-xs text-slate-600 line-clamp-2">{ann.content}</p>
          </div>
        ))}
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-600 flex items-center gap-2">
          <Shield className="h-3.5 w-3.5 text-slate-700 shrink-0" />
          <span>Financial privacy enforced: Student fee and payment records are restricted to Admin and Student accounts only.</span>
        </div>
      </div>
    </div>
  );
}