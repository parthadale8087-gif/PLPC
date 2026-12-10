import React from 'react';
import Link from 'next/link';
import { Bell, BookOpen, Calendar, CalendarCheck, CreditCard, Download, Award, TrendingUp, Target, Shield, Users } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';
import { StatCard } from '@/components/portal/StatCard';
import { FEE_STATUS_LABELS, formatINR } from '@/lib/domain/fees';
import { calculateAttendanceStats } from '@/lib/domain/attendance';
import { MOCK_STUDENTS, MOCK_ATTENDANCE, MOCK_EXAM_RESULTS, MOCK_ANNOUNCEMENTS } from '@/lib/mock-data/mock-portal-data';

export default async function StudentDashboardPage() {
  const session = await requirePortalSession('student');

  // Use mock data for frontend prototype
  const student = MOCK_STUDENTS.find(s => s.profile_id === session.userId) || MOCK_STUDENTS[0];
  
  const attendance = MOCK_ATTENDANCE.filter(a => a.student_id === student.id);
  const examResults = MOCK_EXAM_RESULTS.filter(e => e.student_id === student.id && e.is_published);
  const announcements = MOCK_ANNOUNCEMENTS.filter(a => 
    a.is_published && (
      a.audience === 'all_portals' ||
      a.audience === 'students' ||
      a.audience === 'public' ||
      (a.audience === 'batch' && a.class_id === student.class_id && a.batch_id === student.batch_id)
    )
  );

  const attStats = calculateAttendanceStats(attendance.map(a => a.status));
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.find(a => a.date === today);

  // Monthly attendance summary
  const currentMonth = today.slice(0, 7); // YYYY-MM
  const monthlyAttendance = attendance.filter(a => a.date.startsWith(currentMonth));
  const monthlyPresent = monthlyAttendance.filter(a => a.status === 'present').length;
  const monthlyAbsent = monthlyAttendance.filter(a => a.status === 'absent').length;
  const monthlyLeave = monthlyAttendance.filter(a => a.status === 'on_leave').length;
  const monthlyLate = monthlyAttendance.filter(a => a.status === 'late').length;
  const monthlyTotal = monthlyAttendance.length;
  const monthlyPercentage = monthlyTotal > 0 ? Math.round((monthlyPresent / monthlyTotal) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome, {student.full_name}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Student ID <span className="font-mono font-bold text-red-700">{student.student_code}</span> · 
            {student.class_name} - Division {student.division} · Roll No. {student.roll_number}
          </p>
        </div>
        <Link href="/portal/student/fees" className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800">
          <CreditCard className="h-4 w-4" /> View Fees & Pay Now
        </Link>
      </div>

      {/* Student Profile Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">My Profile</h2>
          <span className="rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-bold uppercase tracking-wide">Active Student</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Standard</div>
            <div className="font-bold text-slate-900">{student.class_name}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Division</div>
            <div className="font-bold text-slate-900">{student.division}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Roll Number</div>
            <div className="font-bold text-slate-900">{student.roll_number}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Batch</div>
            <div className="font-bold text-slate-900">{student.batch_name}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">School</div>
            <div className="font-bold text-slate-900 truncate">{student.school_name}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Academic Year</div>
            <div className="font-bold text-slate-900">{student.academic_year}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Parent/Guardian</div>
            <div className="font-bold text-slate-900">{student.parent_name}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-slate-500">Parent Mobile</div>
            <div className="font-bold text-slate-900">{student.parent_mobile}</div>
          </div>
        </div>
      </div>

      {/* Today&apos;s Attendance Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <CalendarCheck className="h-5 w-5 text-red-700" />
          Today&apos;s Attendance ({today})
        </h2>
        <div className="rounded-xl p-6 text-center">
          {todayAttendance ? (
            <div className={`inline-flex items-center gap-3 rounded-full px-6 py-4 ${todayAttendance.status === 'present' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : todayAttendance.status === 'absent' ? 'bg-red-100 text-red-700 border-red-200' : todayAttendance.status === 'on_leave' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-blue-100 text-blue-700 border-blue-200'} border-2`}>
              <div className="text-4xl font-extrabold">{todayAttendance.status === 'present' ? '✓' : todayAttendance.status === 'absent' ? '✗' : todayAttendance.status === 'on_leave' ? '📝' : '⏰'}</div>
              <div>
                <div className="text-2xl font-extrabold">{todayAttendance.status.charAt(0).toUpperCase() + todayAttendance.status.slice(1).replace('_', ' ')}</div>
                <div className="text-xs opacity-80">Marked at {new Date(todayAttendance.marked_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 rounded-full px-6 py-4 bg-slate-100 text-slate-500 border border-slate-200">
              <div className="text-4xl">⏳</div>
              <div>
                <div className="text-xl font-extrabold">Not Marked Yet</div>
                <div className="text-xs">Your teacher has not recorded attendance for today.</div>
              </div>
            </div>
          )}
        </div>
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
          label="Monthly Attendance"
          value={`${monthlyPercentage}%`}
          accent={monthlyPercentage >= 75 ? 'emerald' : 'amber'}
          hint={`${monthlyPresent} present, ${monthlyAbsent} absent this month`}
          icon={<Calendar className="h-4 w-4" />}
        />
        <StatCard
          label="Exam Results"
          value={examResults.length}
          hint={examResults.length > 0 ? `Avg: ${Math.round(examResults.reduce((sum, e) => sum + (e.obtained_marks / e.max_marks) * 100, 0) / examResults.length)}%` : 'No published results'}
          icon={<Award className="h-4 w-4" />}
        />
        <StatCard
          label="Active Notices"
          value={announcements.length}
          hint="Class & Institute updates"
          icon={<Bell className="h-4 w-4" />}
        />
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/portal/student/attendance" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <CalendarCheck className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Attendance History</div>
        </Link>
        <Link href="/portal/student/results" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <Award className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Exam Results</div>
        </Link>
        <Link href="/portal/student/materials" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <BookOpen className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Study Materials</div>
        </Link>
        <Link href="/portal/student/announcements" className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-red-400 hover:bg-red-50 transition-colors text-center">
          <Bell className="h-10 w-10 mx-auto text-red-700 mb-2" />
          <div className="text-xs font-semibold text-slate-900">Announcements</div>
        </Link>
      </div>

      {/* Recent Exam Results */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Recent Examination Results</h2>
          <Link href="/portal/student/results" className="text-xs font-bold text-red-700">View All →</Link>
        </div>
        {examResults.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">No published examination results yet.</p>
        ) : (
          <div className="space-y-3">
            {examResults.slice(0, 4).map((exam) => (
              <div key={exam.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-slate-900">{exam.exam_name}</div>
                    <div className="text-xs text-slate-500">{exam.subject_name ?? 'Subject'} · {new Date(exam.exam_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-slate-900">{exam.obtained_marks}/{exam.max_marks}</div>
                    <div className="text-xs text-emerald-700">{Math.round((exam.obtained_marks / exam.max_marks) * 100)}%</div>
                  </div>
                </div>
                {exam.remarks && <div className="mt-1 text-xs text-slate-600">{exam.remarks}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Announcements */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900 flex items-center gap-2"><Bell className="h-4 w-4 text-red-700" /> Latest Announcements</h2>
          <Link href="/portal/student/announcements" className="text-xs font-bold text-red-700">View All →</Link>
        </div>
        {announcements.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">No announcements at this time.</p>
        ) : (
          <div className="space-y-3">
            {announcements.slice(0, 3).map((ann) => (
              <div key={ann.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold uppercase text-red-700">{ann.priority}</span>
                  <span className="text-slate-500">{new Date(ann.created_at).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="font-semibold text-sm text-slate-900">{ann.title}</div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{ann.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}