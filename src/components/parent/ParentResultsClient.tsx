'use client';

import React, { useMemo, useState } from 'react';
import { BarChart3, Filter, TrendingDown, TrendingUp } from 'lucide-react';
import { StatCard } from '@/components/portal/StatCard';
import type { ExamResultRecord, SubjectRecord } from '@/types/database';
import {
  buildExamTrend,
  buildSubjectBreakdown,
  computeExamSummary,
  percentageOf,
  sortResultsNewestFirst,
} from '@/lib/domain/exams';

interface ParentResultsClientProps {
  studentName: string;
  results: ExamResultRecord[];
  subjects: SubjectRecord[];
}

export function ParentResultsClient({ studentName, results, subjects }: ParentResultsClientProps) {
  const [examFilter, setExamFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');

  const examOptions = useMemo(
    () => Array.from(new Set(results.map((r) => r.exam_name))).sort(),
    [results]
  );
  const yearOptions = useMemo(
    () => Array.from(new Set(results.map((r) => r.academic_year))).sort().reverse(),
    [results]
  );

  const filtered = useMemo(
    () =>
      results.filter(
        (r) =>
          (examFilter === 'ALL' || r.exam_name === examFilter) &&
          (subjectFilter === 'ALL' || r.subject_id === subjectFilter) &&
          (yearFilter === 'ALL' || r.academic_year === yearFilter)
      ),
    [results, examFilter, subjectFilter, yearFilter]
  );

  const summary = useMemo(() => computeExamSummary(filtered), [filtered]);
  const trend = useMemo(() => buildExamTrend(filtered), [filtered]);
  const subjectBreakdown = useMemo(() => buildSubjectBreakdown(filtered), [filtered]);
  const sortedRows = useMemo(() => sortResultsNewestFirst(filtered), [filtered]);

  const hasFilters =
    examFilter !== 'ALL' || subjectFilter !== 'ALL' || yearFilter !== 'ALL';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Examination Performance</h1>
          <p className="mt-1 text-sm text-slate-600">
            Subject-wise marks recorded by faculty for {studentName.replace(' (Preview)', '')}.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
          {filtered.length} paper{filtered.length === 1 ? '' : 's'} shown
        </span>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Filter className="h-3.5 w-3.5" /> Filters
          </span>
          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value)}
            aria-label="Filter by examination"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
          >
            <option value="ALL">All Examinations</option>
            {examOptions.map((exam) => (
              <option key={exam} value={exam}>
                {exam}
              </option>
            ))}
          </select>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
          >
            <option value="ALL">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter by academic year"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
          >
            <option value="ALL">All Academic Years</option>
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setExamFilter('ALL');
                setSubjectFilter('ALL');
                setYearFilter('ALL');
              }}
              className="text-xs font-semibold text-red-700 hover:text-red-800"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No examination marks match the selected filters. Marks appear here only after faculty
          publish them for this child&apos;s batch.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Latest Examination"
              value={summary.latestExamPercentage === null ? '—' : `${summary.latestExamPercentage}%`}
              hint={summary.latestExamName ?? 'Not available'}
              accent="default"
              icon={<BarChart3 className="h-4 w-4" />}
            />
            <StatCard
              label="Average Performance"
              value={`${summary.averagePercentage}%`}
              hint={`Across ${summary.totalPapers} recorded paper${summary.totalPapers === 1 ? '' : 's'}`}
              accent="emerald"
            />
            <StatCard
              label="Best Score"
              value={`${summary.bestPercentage}%`}
              hint="Highest single-paper percentage"
              accent="amber"
            />
            <StatCard
              label="Change vs Previous Test"
              value={
                summary.improvement === null
                  ? '—'
                  : `${summary.improvement > 0 ? '+' : ''}${summary.improvement}%`
              }
              hint={
                summary.improvement === null
                  ? 'Need at least two comparable tests'
                  : summary.improvement >= 0
                  ? 'Improvement compared with the previous examination'
                  : 'Decline compared with the previous examination'
              }
              accent={summary.improvement === null ? 'default' : summary.improvement >= 0 ? 'emerald' : 'red'}
              icon={
                summary.improvement === null ? undefined : summary.improvement >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-emerald-700" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-700" />
                )
              }
            />
          </div>

          {/* Performance chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Performance Trend</h2>
              <p className="text-xs text-slate-500">
                Average percentage per examination. Values are calculated from actual recorded
                marks only.
              </p>
            </div>

            <div className="flex items-end gap-3 overflow-x-auto pb-2 min-h-[210px]">
              {trend.map((point) => (
                <div key={`${point.examName}-${point.examDate}`} className="flex-1 min-w-[86px] flex flex-col items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{point.percentage}%</span>
                  <div className="h-40 w-full flex items-end">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-red-700 to-amber-500"
                      style={{ height: `${Math.max(4, Math.min(100, point.percentage))}%` }}
                      title={`${point.examName}: ${point.obtainedTotal}/${point.maxTotal} (${point.percentage}%)`}
                    />
                  </div>
                  <div className="text-center leading-tight">
                    <div className="text-[10px] font-semibold text-slate-700 line-clamp-2">
                      {point.examName}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(point.examDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subject breakdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Subject-Wise Progress</h2>
            <div className="space-y-3.5">
              {subjectBreakdown.map((sub) => (
                <div key={sub.subjectId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{sub.subjectName}</span>
                    <span className="font-semibold text-slate-700">
                      {sub.obtained}/{sub.max} · {sub.percentage}% ({sub.papers} paper
                      {sub.papers === 1 ? '' : 's'})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sub.percentage >= 75
                          ? 'bg-emerald-600'
                          : sub.percentage >= 40
                          ? 'bg-amber-500'
                          : 'bg-red-600'
                      }`}
                      style={{ width: `${Math.min(100, sub.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed records */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">Examination Records</h2>
              <p className="text-xs text-slate-500">
                Newest first. Percentage is calculated automatically from the entered maximum marks.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Examination</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Max</th>
                    <th className="px-4 py-3">Obtained</th>
                    <th className="px-4 py-3">Percentage</th>
                    <th className="px-4 py-3">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedRows.map((row) => {
                    const pct = percentageOf(row.obtained_marks, row.max_marks);
                    return (
                      <tr key={row.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">{row.exam_name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">
                          {new Date(row.exam_date).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{row.subject_name ?? 'Subject'}</td>
                        <td className="px-4 py-3 text-slate-700">{row.max_marks}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">{row.obtained_marks}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              pct >= 75
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : pct >= 40
                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                          >
                            {pct}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{row.remarks || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
