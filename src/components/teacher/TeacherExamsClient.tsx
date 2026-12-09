'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Save,
  Search,
  Users,
} from 'lucide-react';

interface AssignmentItem {
  id: string;
  class_id: string;
  batch_id: string;
  subject_id: string;
  class_name?: string;
  batch_name?: string;
  subject_name?: string;
}

interface RosterStudent {
  id: string;
  student_code: string;
  full_name: string;
  batch_id?: string;
}

interface SavedResult {
  student_id: string;
  obtained_marks: number | string;
  max_marks?: number | string;
  remarks: string | null;
}

interface TeacherExamsClientProps {
  mode: 'live' | 'preview';
  assignments: AssignmentItem[];
  previewStudents: RosterStudent[];
}

interface RowState {
  obtained: string;
  remarks: string;
}

export function TeacherExamsClient({ mode, assignments, previewStudents }: TeacherExamsClientProps) {
  const router = useRouter();

  const [selectedClassId, setSelectedClassId] = useState(assignments[0]?.class_id ?? '');
  const [selectedBatchId, setSelectedBatchId] = useState(assignments[0]?.batch_id ?? '');
  const [selectedSubjectId, setSelectedSubjectId] = useState(assignments[0]?.subject_id ?? '');
  const [examName, setExamName] = useState('Unit Test 01');
  const [examDate, setExamDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [maxMarks, setMaxMarks] = useState('100');

  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const classOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assignments) map.set(a.class_id, a.class_name ?? a.class_id);
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [assignments]);

  const batchOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assignments) {
      if (a.class_id === selectedClassId) map.set(a.batch_id, a.batch_name ?? a.batch_id);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [assignments, selectedClassId]);

  const subjectOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assignments) {
      if (a.class_id === selectedClassId && a.batch_id === selectedBatchId) {
        map.set(a.subject_id, a.subject_name ?? a.subject_id);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [assignments, selectedClassId, selectedBatchId]);

  const currentKey = `${selectedBatchId}|${selectedSubjectId}|${examName}|${examDate}`;

  const filteredRoster = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter(
      (student) =>
        student.full_name.toLowerCase().includes(q) ||
        student.student_code.toLowerCase().includes(q)
    );
  }, [roster, search]);

  function handleClassChange(value: string) {
    setSelectedClassId(value);
    const firstBatch = assignments.find((a) => a.class_id === value);
    setSelectedBatchId(firstBatch?.batch_id ?? '');
    setSelectedSubjectId(firstBatch?.subject_id ?? '');
    setRoster([]);
    setRows({});
    setLoadedKey(null);
  }

  function handleBatchChange(value: string) {
    setSelectedBatchId(value);
    const firstSubject = assignments.find(
      (a) => a.class_id === selectedClassId && a.batch_id === value
    );
    setSelectedSubjectId(firstSubject?.subject_id ?? '');
    setRoster([]);
    setRows({});
    setLoadedKey(null);
  }

  async function loadRoster() {
    setError(null);
    setSuccess(null);

    if (!selectedBatchId || !selectedSubjectId || !examName.trim() || !examDate) {
      setError('Select class, batch, subject, examination name, and date first.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'preview') {
        const preview = previewStudents.filter(
          (student) => !student.batch_id || student.batch_id === selectedBatchId
        );
        setRoster(preview.length > 0 ? preview : previewStudents);
        setRows(
          Object.fromEntries(
            (preview.length > 0 ? preview : previewStudents).map((student) => [
              student.id,
              { obtained: '', remarks: '' },
            ])
          )
        );
        setLoadedKey(currentKey);
        setSuccess('Preview roster loaded. Saving marks is disabled until Supabase Cloud is connected.');
        return;
      }

      const params = new URLSearchParams({
        batchId: selectedBatchId,
        subjectId: selectedSubjectId,
        examName: examName.trim(),
        examDate,
      });
      const res = await fetch(`/api/teacher/exams?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Could not load the student roster.');
        return;
      }

      const students = (data.students ?? []) as RosterStudent[];
      const results = (data.results ?? []) as SavedResult[];
      const savedByStudent = new Map(results.map((r) => [r.student_id, r]));

      setRoster(students);
      setRows(
        Object.fromEntries(
          students.map((student) => {
            const saved = savedByStudent.get(student.id);
            return [
              student.id,
              {
                obtained: saved ? String(saved.obtained_marks) : '',
                remarks: saved?.remarks ?? '',
              },
            ];
          })
        )
      );
      if (results.length > 0) {
        const savedMax = results[0]?.max_marks;
        if (savedMax) setMaxMarks(String(savedMax));
      }
      setLoadedKey(currentKey);
      setSuccess(
        results.length > 0
          ? `Loaded ${students.length} students with ${results.length} previously saved result${results.length === 1 ? '' : 's'}.`
          : `Loaded ${students.length} students. No marks saved for this examination yet.`
      );
    } catch {
      setError('Network error while loading the roster.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (mode === 'preview') {
      setError('Saving examination marks requires Supabase Cloud. Configure .env.local first.');
      return;
    }
    if (roster.length === 0 || loadedKey !== currentKey) {
      setError('Load the student roster for the selected examination before saving marks.');
      return;
    }

    const max = Number(maxMarks);
    if (!Number.isFinite(max) || max <= 0) {
      setError('Enter a valid maximum mark greater than zero.');
      return;
    }

    const entries: Array<{ studentId: string; obtainedMarks: string; remarks?: string }> = [];
    for (const student of roster) {
      const row = rows[student.id];
      if (!row || row.obtained.trim() === '') continue;
      const value = Number(row.obtained);
      if (!Number.isFinite(value) || value < 0) {
        setError(`Enter valid marks for ${student.full_name}.`);
        return;
      }
      if (value > max) {
        setError(`Marks for ${student.full_name} cannot exceed the maximum of ${max}.`);
        return;
      }
      entries.push({
        studentId: student.id,
        obtainedMarks: row.obtained.trim(),
        ...(row.remarks.trim() ? { remarks: row.remarks.trim() } : {}),
      });
    }

    if (entries.length === 0) {
      setError('Enter marks for at least one student before saving.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/teacher/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: selectedClassId,
          batchId: selectedBatchId,
          subjectId: selectedSubjectId,
          examName: examName.trim(),
          examDate,
          academicYear: academicYear.trim() || '2026-27',
          maxMarks: max,
          entries,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save examination marks.');
        return;
      }
      setSuccess(data.message || 'Examination marks saved successfully.');
      router.refresh();
    } catch {
      setError('Network error while saving examination marks.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Exam Marks Entry</h1>
        <p className="mt-1 text-sm text-slate-600">
          Record subject-wise marks for your assigned batches and subjects. Published marks appear
          instantly in the Parent Portal for linked children.
        </p>
      </div>

      {mode === 'preview' && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>Preview Mode:</strong> Roster loading is available with sample students, but saving
          marks requires Supabase Cloud. Apply migration{' '}
          <code className="font-mono">0005_parent_portal.sql</code> first.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <ClipboardList className="h-4 w-4 text-red-700" /> Examination Details
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => handleClassChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {classOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Batch</label>
              <select
                value={selectedBatchId}
                onChange={(e) => handleBatchChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {batchOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Subject
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {subjectOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Examination Name
              </label>
              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="e.g. Unit Test 02"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" /> Exam Date
                </span>
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Academic Year
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026-27"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Maximum Marks
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={loadRoster}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
            Load Roster &amp; Saved Marks
          </button>
        </div>

        {roster.length > 0 && loadedKey === currentKey && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
              <div>
                <h2 className="font-bold text-slate-900">Student Marks</h2>
                <p className="text-xs text-slate-500">
                  Leave a student blank to skip saving a mark for them.
                </p>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student..."
                  className="rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-xs w-52"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Obtained / {maxMarks || '—'}</th>
                    <th className="px-4 py-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRoster.map((student) => {
                    const row = rows[student.id] ?? { obtained: '', remarks: '' };
                    return (
                      <tr key={student.id}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">
                          {student.full_name}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                          {student.student_code}
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={row.obtained}
                            onChange={(e) =>
                              setRows((current) => ({
                                ...current,
                                [student.id]: { ...row, obtained: e.target.value },
                              }))
                            }
                            placeholder="—"
                            className="w-24 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="text"
                            value={row.remarks}
                            onChange={(e) =>
                              setRows((current) => ({
                                ...current,
                                [student.id]: { ...row, remarks: e.target.value },
                              }))
                            }
                            placeholder="Optional teacher remark"
                            className="w-full min-w-[180px] rounded-md border border-slate-300 px-2 py-1.5 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-slate-200 bg-slate-50">
              <span className="text-xs text-slate-600">
                {roster.length} student{roster.length === 1 ? '' : 's'} in this batch
              </span>
              <button
                type="submit"
                disabled={saving || mode === 'preview'}
                className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Examination Marks
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
