'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CalendarCheck, Calendar, Save, Download, AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { useMockTeacherSession } from '@/lib/auth/client-session';
import { MOCK_STUDENTS, MOCK_ATTENDANCE, MOCK_BATCHES, MOCK_SUBJECTS } from '@/lib/mock-data/mock-portal-data';

export default function TeacherAttendancePage() {
  const { session, teacher } = useMockTeacherSession();
  const searchParams = useSearchParams();
  const studentParam = searchParams.get('student');
  const assignedStudents = MOCK_STUDENTS.filter(s => 
    s.class_id === teacher.class_id && 
    s.division === teacher.division && 
    s.is_active
  ).sort((a, b) => a.roll_number - b.roll_number);

  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [topic, setTopic] = useState('');
  const [statusMap, setStatusMap] = useState<Record<string, 'present' | 'absent' | 'late' | 'on_leave'>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Load existing attendance for selected date
  useEffect(() => {
    const existing = MOCK_ATTENDANCE.filter(a => 
      a.date === sessionDate && 
      assignedStudents.some(s => s.id === a.student_id)
    );
    const newMap: Record<string, 'present' | 'absent' | 'late' | 'on_leave'> = {};
    existing.forEach(a => { newMap[a.student_id] = a.status; });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Loading attendance for selected date
    setStatusMap(newMap);
    setSaved(false);
  }, [sessionDate, assignedStudents]);

  // If student param provided, highlight that student
  const highlightedStudent = studentParam ? assignedStudents.find(s => s.id === studentParam) : null;

  function handleMarkAll(status: 'present' | 'absent' | 'late' | 'on_leave') {
    const newMap: Record<string, 'present' | 'absent' | 'late' | 'on_leave'> = {};
    assignedStudents.forEach(s => { newMap[s.id] = status; });
    setStatusMap(newMap);
  }

  function handleSave() {
    if (session.mode === 'preview') {
      setError('Saving attendance requires Supabase Cloud connection.');
      return;
    }
    setSaving(true);
    setError(null);
    
    // Simulate API call
    setTimeout(() => {
      // In real app, this would save to database
      // For prototype, we update the mock data
      const newRecords = assignedStudents.map(student => ({
        id: `att-${Date.now()}-${student.id}`,
        student_id: student.id,
        student_code: student.student_code,
        student_name: student.full_name,
        class_id: teacher.class_id,
        batch_id: teacher.batch_id,
        subject_id: teacher.subject_id,
        date: sessionDate,
        status: statusMap[student.id] || 'present',
        marked_by: teacher.id,
        marked_at: new Date().toISOString(),
      }));
      
      // Update mock data (in real app, this would be a database insert)
      console.log('Attendance saved:', newRecords);
      
      setSaved(true);
      setSaving(false);
    }, 1000);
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

  function getStatusLabel(status: string) {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  }

  const presentCount = Object.values(statusMap).filter(s => s === 'present').length;
  const absentCount = Object.values(statusMap).filter(s => s === 'absent').length;
  const leaveCount = Object.values(statusMap).filter(s => s === 'on_leave').length;
  const lateCount = Object.values(statusMap).filter(s => s === 'late').length;
  const markedCount = Object.keys(statusMap).length;
  const totalStudents = assignedStudents.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Take Daily Attendance</h1>
          <p className="mt-1 text-sm text-slate-600">
            {teacher.class_name} - Division {teacher.division} · {teacher.subject_name} · {teacher.batch_name}
          </p>
        </div>
        <Link href="/portal/teacher" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
          <X className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>

      {/* Session Info Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="font-bold text-slate-900">Session Details</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Date *</label>
            <input type="date" value={sessionDate} onChange={e => setSessionDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Topic</label>
            <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Introduction to Algebra" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex items-end">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Subject</label>
            <div className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium">{teacher.subject_name}</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <button onClick={() => handleMarkAll('present')} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"><CheckCircle2 className="h-4 w-4" /> Mark All Present</button>
        <button onClick={() => handleMarkAll('absent')} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"><CalendarCheck className="h-4 w-4" /> Mark All Absent</button>
        <button onClick={() => handleMarkAll('on_leave')} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"><Calendar className="h-4 w-4" /> Mark All Leave</button>
        <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800"><Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Attendance'}</button>
      </div>

      {/* Attendance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Students</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{totalStudents}</div>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Present</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-900">{presentCount}</div>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">Absent</div>
          <div className="mt-1 text-2xl font-extrabold text-red-900">{absentCount}</div>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">On Leave</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-900">{leaveCount}</div>
        </div>
        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Late</div>
          <div className="mt-1 text-2xl font-extrabold text-blue-900">{lateCount}</div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 w-12">Roll No.</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignedStudents.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">No students assigned to this class.</td></tr>
              ) : (
                assignedStudents.map((student) => {
                  const currentStatus = statusMap[student.id];
                  const isHighlighted = highlightedStudent?.id === student.id;
                  return (
                    <tr key={student.id} className={`${isHighlighted ? 'bg-amber-50' : ''} hover:bg-slate-50`}>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-blue-700">{student.roll_number}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden"><span className="text-xs font-bold text-slate-500">{student.full_name.charAt(0)}</span></div>
                          <div>
                            <div className="font-semibold text-slate-900 text-sm">{student.full_name}</div>
                            <div className="text-[10px] text-slate-500">{student.school_name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-red-700">{student.student_code}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {(['present', 'absent', 'late', 'on_leave'] as const).map((status) => (
                            <button
                              key={status}
                              onClick={() => setStatusMap(prev => ({ ...prev, [student.id]: status }))}
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase transition-colors ${currentStatus === status ? 'ring-2 ring-red-500' : ''} ${getStatusColor(status)} border`}
                            >
                              {getStatusLabel(status)}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <select value={currentStatus || ''} onChange={e => setStatusMap(prev => ({ ...prev, [student.id]: e.target.value as 'present' | 'absent' | 'late' | 'on_leave' }))} className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700">
                          <option value="">Select</option>
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                          <option value="late">Late</option>
                          <option value="on_leave">On Leave</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {saved && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Attendance saved successfully for {markedCount} students.</span>
          <button onClick={() => setSaved(false)} className="ml-auto text-emerald-700 underline">Dismiss</button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}