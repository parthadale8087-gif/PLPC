'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, School } from 'lucide-react';
import type { BatchRecord, ClassRecord, SubjectRecord } from '@/types/database';

interface AdminAcademicsClientProps {
  mode: 'live' | 'preview';
  classes: ClassRecord[];
  batches: BatchRecord[];
  subjects: SubjectRecord[];
}

export function AdminAcademicsClient({
  mode,
  classes,
  batches,
  subjects,
}: AdminAcademicsClientProps) {
  const router = useRouter();
  const [clsName, setClsName] = useState('');
  const [clsCode, setClsCode] = useState('');
  const [clsStream, setClsStream] = useState<'Foundation' | 'JEE' | 'NEET' | 'MHT-CET' | 'Target'>('JEE');

  const [batchClassId, setBatchClassId] = useState(classes[0]?.id ?? '');
  const [batchName, setBatchName] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [batchSchedule, setBatchSchedule] = useState('Mon–Sat · 07:00 AM – 11:30 AM');

  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submitAcademic(payload: Record<string, unknown>, onReset: () => void) {
    if (mode === 'preview') {
      setError('Creating classes/batches/subjects requires Supabase Cloud connection.');
      return;
    }
    setError(null);
    const res = await fetch('/api/admin/academics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not create academic record.');
      return;
    }
    onReset();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Classes, Batches & Subjects Setup
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure PLPC academic tracks, batch schedules, and subjects.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Class */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAcademic(
              { entity: 'class', name: clsName, code: clsCode, stream: clsStream },
              () => {
                setClsName('');
                setClsCode('');
              }
            );
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <School className="h-4 w-4 text-red-700" /> Add Class ({classes.length})
          </div>
          <input
            type="text"
            required
            value={clsName}
            onChange={(e) => setClsName(e.target.value)}
            placeholder="Class Name (e.g. 12th NEET Rankers)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={clsCode}
              onChange={(e) => setClsCode(e.target.value.toUpperCase())}
              placeholder="Code (12-RNK)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
            <select
              value={clsStream}
              onChange={(e) => setClsStream(e.target.value as typeof clsStream)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="Foundation">Foundation</option>
              <option value="JEE">JEE</option>
              <option value="NEET">NEET</option>
              <option value="MHT-CET">MHT-CET</option>
              <option value="Target">Target</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Class
          </button>
        </form>

        {/* Add Batch */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAcademic(
              {
                entity: 'batch',
                classId: batchClassId,
                name: batchName,
                code: batchCode,
                schedule: batchSchedule,
              },
              () => {
                setBatchName('');
                setBatchCode('');
              }
            );
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div className="font-bold text-slate-900">Add Batch ({batches.length})</div>
          <select
            value={batchClassId}
            onChange={(e) => setBatchClassId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="Batch Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
              placeholder="Code (11-EVE)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <input
            type="text"
            required
            value={batchSchedule}
            onChange={(e) => setBatchSchedule(e.target.value)}
            placeholder="Schedule"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Batch
          </button>
        </form>

        {/* Add Subject */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAcademic({ entity: 'subject', name: subName, code: subCode }, () => {
              setSubName('');
              setSubCode('');
            });
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div className="font-bold text-slate-900">Add Subject ({subjects.length})</div>
          <input
            type="text"
            required
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            placeholder="Subject Name (e.g. Organic Chemistry)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={subCode}
            onChange={(e) => setSubCode(e.target.value.toUpperCase())}
            placeholder="Code (OCHM)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Subject
          </button>
        </form>
      </div>

      {/* Directory List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="font-bold text-slate-900">Active Classes & Batches</div>
          <div className="space-y-2 text-xs">
            {classes.map((cls) => (
              <div key={cls.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{cls.name}</span>
                  <span className="font-mono text-red-700">{cls.code}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {batches
                    .filter((b) => b.class_id === cls.id)
                    .map((b) => (
                      <span
                        key={b.id}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                      >
                        {b.name} ({b.schedule})
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="font-bold text-slate-900">Active Subjects</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {subjects.map((s) => (
              <div
                key={s.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 flex justify-between"
              >
                <span className="font-semibold text-slate-900">{s.name}</span>
                <span className="font-mono text-slate-500">{s.code}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
