'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import type { ExamResultRecord, StudyMaterialRecord } from '@/types/database';
import { percentageOf, sortResultsNewestFirst } from '@/lib/domain/exams';

interface ParentPapersClientProps {
  studentName: string;
  materials: StudyMaterialRecord[];
  results: ExamResultRecord[];
  mode: 'live' | 'preview';
}

export function ParentPapersClient({
  studentName,
  materials,
  results,
  mode,
}: ParentPapersClientProps) {
  const [search, setSearch] = useState('');

  const papers = useMemo(
    () => materials.filter((m) => m.material_type === 'test_paper' && m.is_published),
    [materials]
  );

  const filteredPapers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return papers;
    return papers.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.file_name.toLowerCase().includes(q) ||
        (m as { subjects?: { name?: string } }).subjects?.name?.toLowerCase().includes(q)
    );
  }, [papers, search]);

  const sortedResults = useMemo(() => sortResultsNewestFirst(results), [results]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Test Papers &amp; Exam History</h1>
          <p className="mt-1 text-sm text-slate-600">
            Previous question papers and recorded tests for {studentName.replace(' (Preview)', '')}.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
          {papers.length} paper{papers.length === 1 ? '' : 's'} available
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Previous Question Papers</h2>
            <p className="text-xs text-slate-500">
              Only papers authorized for your child&apos;s class and batch are shown.
            </p>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search paper or subject..."
              className="rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-2 text-xs w-56"
            />
          </div>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
            No question papers have been uploaded for this child&apos;s batch yet. Faculty uploads
            appear here as soon as they are published.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPapers.map((paper) => (
              <div
                key={paper.id}
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                  <FileText className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-slate-900">{paper.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {(paper as { subjects?: { name?: string } }).subjects?.name ?? 'Subject'} ·{' '}
                    {(paper.file_size_bytes / 1024 / 1024).toFixed(2)} MB
                  </div>
                  {paper.description && (
                    <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">{paper.description}</p>
                  )}
                </div>
                {mode === 'live' ? (
                  <a
                    href={`/api/materials/download?id=${paper.id}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </a>
                ) : (
                  <span className="shrink-0 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800">
                    Preview
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-900">Test &amp; Examination History</h2>
          <p className="text-xs text-slate-500">
            Every published subject-wise test recorded for this child, newest first.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Test Name</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Max Marks</th>
                <th className="px-4 py-3">Obtained</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedResults.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-xs text-slate-500">
                    No test history recorded yet.
                  </td>
                </tr>
              ) : (
                sortedResults.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{row.exam_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {new Date(row.exam_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.subject_name ?? 'Subject'}</td>
                    <td className="px-4 py-3 text-slate-700">{row.max_marks}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{row.obtained_marks}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {percentageOf(row.obtained_marks, row.max_marks)}%
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{row.remarks || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
