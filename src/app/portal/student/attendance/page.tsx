'use client';

import React, { useState, useMemo } from 'react';
import { Calendar, CalendarCheck, CalendarX2, CalendarClock, CalendarDays, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMockStudentSession } from '@/lib/auth/client-session';
import { MOCK_STUDENTS, MOCK_ATTENDANCE } from '@/lib/mock-data/mock-portal-data';

export default function StudentAttendancePage() {
  const { session, student } = useMockStudentSession();
  
  const attendance = MOCK_ATTENDANCE.filter(a => a.student_id === student.id);
  
  const [viewDate, setViewDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');

  const currentMonth = viewDate.getMonth();
  const currentYear = viewDate.getFullYear();
  const monthName = viewDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  
  // Get first day of month and number of days
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

  // Filter attendance for current month
  const monthAttendance = attendance.filter(a => a.date.startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`));
  
  // Monthly stats
  const presentCount = monthAttendance.filter(a => a.status === 'present').length;
  const absentCount = monthAttendance.filter(a => a.status === 'absent').length;
  const leaveCount = monthAttendance.filter(a => a.status === 'on_leave').length;
  const lateCount = monthAttendance.filter(a => a.status === 'late').length;
  const totalMarked = monthAttendance.length;
  const percentage = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;

  function getStatusForDate(day: number) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return monthAttendance.find(a => a.date === dateStr);
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'present': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'absent': return 'bg-red-100 text-red-700 border-red-200';
      case 'late': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'on_leave': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'present': return <CalendarCheck className="h-3 w-3" />;
      case 'absent': return <CalendarX2 className="h-3 w-3" />;
      case 'late': return <CalendarClock className="h-3 w-3" />;
      case 'on_leave': return <CalendarDays className="h-3 w-3" />;
      default: return null;
    }
  }

  function prevMonth() {
    setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  function nextMonth() {
    setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Attendance Record</h1>
          <p className="mt-1 text-sm text-slate-600">
            {student.class_name} - Division {student.division} · Roll No. {student.roll_number}
          </p>
        </div>
      </div>

      {/* Monthly Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Working Days</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{totalMarked}</div>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Present</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-900">{presentCount}</div>
          {lateCount > 0 && <div className="text-[10px] text-emerald-700">{lateCount} late</div>}
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">Absent</div>
          <div className="mt-1 text-2xl font-extrabold text-red-900">{absentCount}</div>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Leave</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-900">{leaveCount}</div>
        </div>
        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Attendance %</div>
          <div className="mt-1 text-2xl font-extrabold text-blue-900">{percentage}%</div>
        </div>
      </div>

      {/* Calendar View */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={prevMonth} className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50"><ChevronLeft className="h-5 w-5" /></button>
            <h2 className="font-bold text-slate-900 text-lg">{monthName}</h2>
            <button onClick={nextMonth} className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50"><ChevronRight className="h-5 w-5" /></button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setViewMode('month')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${viewMode === 'month' ? 'bg-red-700 text-white' : 'bg-slate-100 text-slate-700'}`}>Calendar</button>
            <button onClick={() => setViewMode('list')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${viewMode === 'list' ? 'bg-red-700 text-white' : 'bg-slate-100 text-slate-700'}`}>List View</button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <th key={day} className="px-2 py-2 font-semibold text-slate-600">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(() => {
                const weeks: React.ReactNode[] = [];
                let day = 1;
                for (let i = 0; i < 6; i++) {
                  const week: React.ReactNode[] = [];
                  for (let j = 0; j < 7; j++) {
                    if (i === 0 && j < firstDay) {
                      const prevDay = prevMonthDays - firstDay + j + 1;
                      week.push(<td key={`prev-${j}`} className="px-1 py-2 text-slate-300">{prevDay}</td>);
                    } else if (day > daysInMonth) {
                      const nextDay = day - daysInMonth;
                      week.push(<td key={`next-${j}`} className="px-1 py-2 text-slate-300">{nextDay}</td>);
                      day++;
                    } else {
                      const attendanceRecord = getStatusForDate(day);
                      const isToday = day === new Date().getDate() && currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();
                      
                      week.push(
                        <td key={day} className={`relative px-1 py-2 ${isToday ? 'bg-red-50 ring-2 ring-red-300' : ''}`}>
                          <div className="font-medium text-slate-900">{day}</div>
                          {attendanceRecord && (
                            <div className={`mt-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${getStatusColor(attendanceRecord.status)}`}>
                              {getStatusIcon(attendanceRecord.status)}
                            </div>
                          )}
                        </td>
                      );
                      day++;
                    }
                  }
                  if (day > daysInMonth && i > 0) break;
                  weeks.push(<tr key={i}>{week}</tr>);
                }
                return weeks;
              })()}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-emerald-100 border border-emerald-200 flex items-center justify-center"><CalendarCheck className="h-2.5 w-2.5 text-emerald-700" /></span><span className="text-xs text-slate-600">Present</span></div>
          <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-red-100 border border-red-200"></span><span className="text-xs text-slate-600">Absent</span></div>
          <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-blue-100 border border-blue-200"><CalendarClock className="h-2.5 w-2.5 text-blue-700" /></span><span className="text-xs text-slate-600">Late</span></div>
          <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-amber-100 border border-amber-200"><CalendarDays className="h-2.5 w-2.5 text-amber-700" /></span><span className="text-xs text-slate-600">Leave</span></div>
        </div>
      </div>

      {/* Detailed List View */}
      {viewMode === 'list' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Attendance History (Latest First)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Marked At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.slice().reverse().map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{new Date(record.date).toLocaleDateString('en-IN', { weekday: 'long' })}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1).replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(record.marked_at).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper to get first day
function firstDay(): number {
  return new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay();
}