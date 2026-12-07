'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock, ArrowRight, BookOpen, Users } from 'lucide-react';
import type { BatchRecord, ClassRecord } from '@/types/database';

interface CoursesDirectoryProps {
  classes: ClassRecord[];
  batches: BatchRecord[];
}

const STREAM_FILTERS = ['All', 'Foundation', 'JEE', 'NEET', 'MHT-CET', 'Target'] as const;

export function CoursesDirectory({ classes, batches }: CoursesDirectoryProps) {
  const [selectedStream, setSelectedStream] = useState<(typeof STREAM_FILTERS)[number]>('All');

  const filteredClasses = useMemo(() => {
    if (selectedStream === 'All') return classes;
    return classes.filter((c) => c.stream === selectedStream);
  }, [classes, selectedStream]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-700">
            Academic Programs 2026–27
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Structured Courses & Batch Schedules
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {STREAM_FILTERS.map((stream) => (
            <button
              key={stream}
              type="button"
              onClick={() => setSelectedStream(stream)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                selectedStream === stream
                  ? 'bg-red-700 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {stream}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClasses.map((cls) => {
          const clsBatches = batches.filter((b) => b.class_id === cls.id);
          return (
            <div
              key={cls.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs hover:border-red-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-md border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    {cls.stream}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{cls.code}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">{cls.name}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {cls.description ?? 'Comprehensive classroom coaching and test series.'}
                </p>

                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-red-700" />
                    Available Batches ({clsBatches.length})
                  </div>
                  {clsBatches.length === 0 ? (
                    <p className="text-xs text-slate-500">Schedule announced at Admissions Office.</p>
                  ) : (
                    clsBatches.map((batch) => (
                      <div
                        key={batch.id}
                        className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold text-slate-800">
                          <span>{batch.name}</span>
                          <span className="inline-flex items-center gap-1 text-slate-500 font-normal">
                            <Users className="h-3 w-3" /> {batch.capacity} seats
                          </span>
                        </div>
                        <div className="mt-0.5 text-slate-600">{batch.schedule}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <BookOpen className="h-3.5 w-3.5 text-red-700" />
                  DPPs & Pattern Tests Included
                </span>
                <Link
                  href="/#admissions"
                  className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800"
                >
                  Apply <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
