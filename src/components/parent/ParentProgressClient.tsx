'use client';

import React, { useMemo } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { ExamResultRecord } from '@/types/database';
import {
  buildExamTrend,
  buildSubjectBreakdown,
  percentageOf,
  sortResultsNewestFirst,
} from '@/lib/domain/exams';

interface ParentProgressClientProps {
  studentName: string;
  results: ExamResultRecord[];
}

function MiniSparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <span className="text-[10px] text-slate-400">Not enough tests yet</span>;
  }
  const width = 120;
  const height = 32;
  const step = width / (values.length - 1);
  const points = values
    .map((value, index) => `${index * step},${height - (Math.min(100, Math.max(0, value)) / 100) * height}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-8 w-28" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={values[values.length - 1] >= values[0] ? '#047857' : '#b91c1c'}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ParentProgressClient({ studentName, results }: ParentProgressClientProps) {
  const trend = useMemo(() => buildExamTrend(results), [results]);
  const subjectBreakdown = useMemo(() => buildSubjectBreakdown(results), [results]);
  const sorted = useMemo(() => sortResultsNewestFirst(results), [results]);

  const subjectSeries = useMemo(() => {
    const grouped = new Map<string, { name: string; values: number[] }>();
    for (const result of [...results].sort((a, b) => a.exam_date.localeCompare(b.exam_date))) {
      const name = result.subject_name ?? 'Subject';
      const existing = grouped.get(result.subject_id);
      const pct = percentageOf(result.obtained_marks, result.max_marks);
      if (existing) existing.values.push(pct);
      else grouped.set(result.subject_id, { name, values: [pct] });
    }
    return Array.from(grouped.entries()).map(([id, entry]) => ({
      subjectId: id,
      name: entry.name,
      values: entry.values,
      latest: entry.values[entry.values.length - 1],
      previous: entry.values.length > 1 ? entry.values[entry.values.length - 2] : null,
    }));
  }, [results]);

  if (results.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Academic Progress</h1>
          <p className="mt-1 text-sm text-slate-600">
            {studentName.replace(' (Preview)', '')}&apos;s progress over time.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No examination results have been published for this child yet. Progress charts will appear
          automatically after faculty enter marks.
        </div>
      </div>
    );
  }

  const chartWidth = 640;
  const chartHeight = 240;
  const paddingX = 44;
  const paddingY = 26;
  const innerW = chartWidth - paddingX * 2;
  const innerH = chartHeight - paddingY * 2;
  const step = trend.length > 1 ? innerW / (trend.length - 1) : 0;
  const points = trend.map((point, index) => {
    const x = paddingX + index * step;
    const y = paddingY + innerH - (Math.max(0, Math.min(100, point.percentage)) / 100) * innerH;
    return { x, y, point };
  });
  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Academic Progress</h1>
        <p className="mt-1 text-sm text-slate-600">
          {studentName.replace(' (Preview)', '')}&apos;s performance trend across published
          examinations.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Overall Percentage Trend</h2>
          <span className="text-[11px] font-semibold text-slate-500">
            {trend.length} examination{trend.length === 1 ? '' : 's'} plotted
          </span>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label="Line chart of average examination percentage over time"
            className="min-w-[560px] w-full h-auto"
          >
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = paddingY + innerH - (tick / 100) * innerH;
              return (
                <g key={tick}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={chartWidth - paddingX}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text x={8} y={y + 4} fontSize="11" fill="#64748b">
                    {tick}%
                  </text>
                </g>
              );
            })}

            {trend.length > 1 && (
              <polyline
                points={polyline}
                fill="none"
                stroke="#b91c1c"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map(({ x, y, point }) => (
              <g key={`${point.examName}-${point.examDate}`}>
                <circle cx={x} cy={y} r="5" fill="#b91c1c" stroke="#ffffff" strokeWidth="2" />
                <text x={x} y={y - 12} fontSize="11" fontWeight="700" textAnchor="middle" fill="#0f172a">
                  {point.percentage}%
                </text>
                <text x={x} y={chartHeight - 6} fontSize="10" textAnchor="middle" fill="#475569">
                  {new Date(point.examDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Subject-Wise Averages</h2>
          <div className="space-y-3.5">
            {subjectBreakdown.map((sub) => (
              <div key={sub.subjectId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{sub.subjectName}</span>
                  <span className="font-semibold text-slate-700">{sub.percentage}%</span>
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

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Latest vs Previous Test</h2>
          <div className="space-y-3">
            {subjectSeries.map((sub) => {
              const delta = sub.previous === null ? null : Math.round((sub.latest - sub.previous) * 10) / 10;
              return (
                <div
                  key={sub.subjectId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900">{sub.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Latest {sub.latest}%
                      {sub.previous !== null ? ` · Previous ${sub.previous}%` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <MiniSparkline values={sub.values} />
                    {delta !== null && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          delta >= 0
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                      >
                        {delta >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {delta > 0 ? '+' : ''}
                        {delta}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-900">Examination Timeline</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Examination</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    {new Date(row.exam_date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.exam_name}</td>
                  <td className="px-4 py-3 text-slate-700">{row.subject_name ?? 'Subject'}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.obtained_marks}/{row.max_marks}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {percentageOf(row.obtained_marks, row.max_marks)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
