'use client';

import React, { useState, useMemo } from 'react';
import { Calendar, Award, Download, Filter, TrendingUp, BarChart2 } from 'lucide-react';
import { useMockStudentSession } from '@/lib/auth/client-session';
import { MOCK_STUDENTS, MOCK_EXAM_RESULTS, MOCK_SUBJECTS } from '@/lib/mock-data/mock-portal-data';

export default function StudentResultsPage() {
  const { session, student } = useMockStudentSession();
  
  const examResults = MOCK_EXAM_RESULTS.filter(e => e.student_id === student.id && e.is_published);
  
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'subject' | 'percentage'>('date');

  const availableSubjects = useMemo(() => {
    const subs = new Set(examResults.map(e => e.subject_name).filter(Boolean));
    return Array.from(subs);
  }, [examResults]);

  const availableYears = useMemo(() => {
    const years = new Set(examResults.map(e => e.academic_year));
    return Array.from(years).sort().reverse();
  }, [examResults]);

  const filteredResults = useMemo(() => {
    return examResults
      .filter(e => subjectFilter === 'ALL' || e.subject_name === subjectFilter)
      .filter(e => yearFilter === 'ALL' || e.academic_year === yearFilter)
      .sort((a, b) => {
        if (sortBy === 'date') return new Date(b.exam_date).getTime() - new Date(a.exam_date).getTime();
        if (sortBy === 'subject') return (a.subject_name || '').localeCompare(b.subject_name || '');
        if (sortBy === 'percentage') return (b.obtained_marks / b.max_marks) - (a.obtained_marks / a.max_marks);
        return 0;
      });
  }, [examResults, subjectFilter, yearFilter, sortBy]);

  // Overall stats
  const totalExams = examResults.length;
  const avgPercentage = totalExams > 0 
    ? Math.round(examResults.reduce((sum, e) => sum + (e.obtained_marks / e.max_marks) * 100, 0) / totalExams)
    : 0;
  const bestScore = totalExams > 0 
    ? Math.max(...examResults.map(e => Math.round((e.obtained_marks / e.max_marks) * 100)))
    : 0;
  const subjectsCount = availableSubjects.length;

  // Subject-wise breakdown
  const subjectBreakdown = useMemo(() => {
    const breakdown: Record<string, { total: number; obtained: number; count: number; exams: typeof examResults }> = {};
    examResults.forEach(e => {
      const sub = e.subject_name || 'Unknown';
      if (!breakdown[sub]) breakdown[sub] = { total: 0, obtained: 0, count: 0, exams: [] };
      breakdown[sub].total += e.max_marks;
      breakdown[sub].obtained += e.obtained_marks;
      breakdown[sub].count += 1;
      breakdown[sub].exams.push(e);
    });
    return breakdown;
  }, [examResults]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Examination Results</h1>
          <p className="mt-1 text-sm text-slate-600">
            {student.class_name} - Division {student.division} · Roll No. {student.roll_number} · {student.student_code}
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3"><Award className="h-5 w-5 text-red-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Exams</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">{totalExams}</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-100 p-3"><TrendingUp className="h-5 w-5 text-emerald-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Average Score</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-900">{avgPercentage}%</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-3"><Award className="h-5 w-5 text-amber-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Best Score</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-900">{bestScore}%</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3"><BarChart2 className="h-5 w-5 text-blue-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Subjects</div>
              <div className="mt-1 text-2xl font-extrabold text-blue-900">{subjectsCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Performance */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="font-bold text-slate-900">Subject-wise Performance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(subjectBreakdown).map(([subject, data]) => {
            const percentage = Math.round((data.obtained / data.total) * 100);
            return (
              <div key={subject} className="rounded-lg border border-slate-200 p-4 hover:bg-slate-50">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">{subject}</div>
                    <div className="text-xs text-slate-500">{data.count} exam{data.count !== 1 ? 's' : ''}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-slate-900">{percentage}%</div>
                    <div className="text-xs text-slate-500">{data.obtained}/{data.total}</div>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${percentage >= 75 ? 'bg-emerald-500' : percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-700">Filters:</span>
          </div>
          <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
            <option value="ALL">All Subjects</option>
            {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
            <option value="ALL">All Years</option>
            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as 'date' | 'subject' | 'percentage')} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
            <option value="date">Sort by Date (Newest)</option>
            <option value="subject">Sort by Subject</option>
            <option value="percentage">Sort by Score %</option>
          </select>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Exam Name</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredResults.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">No published examination results match the selected filters.</td></tr>
              ) : (
                filteredResults.map((exam) => {
                  const percentage = Math.round((exam.obtained_marks / exam.max_marks) * 100);
                  return (
                    <tr key={exam.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{exam.exam_name}</div>
                        <div className="text-xs text-slate-500">{exam.academic_year}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-bold">{exam.subject_name ?? 'Subject'}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{new Date(exam.exam_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td className="px-4 py-3 font-mono text-sm font-bold text-slate-900">{exam.obtained_marks}/{exam.max_marks}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${percentage >= 75 ? 'bg-emerald-100 text-emerald-700' : percentage >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                          {percentage}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{exam.remarks ?? '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject Detail View */}
      {subjectFilter !== 'ALL' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">{subjectFilter} - Detailed Results</h2>
          <div className="space-y-3">
            {filteredResults.map((exam) => (
              <div key={exam.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">{exam.exam_name}</div>
                    <div className="text-xs text-slate-500">{new Date(exam.exam_date).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-slate-900">{exam.obtained_marks}/{exam.max_marks}</div>
                    <div className="text-sm font-bold text-emerald-700">{Math.round((exam.obtained_marks / exam.max_marks) * 100)}%</div>
                  </div>
                </div>
                {exam.remarks && <div className="mt-2 text-xs text-slate-600 border-t border-slate-200 pt-2">{exam.remarks}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}