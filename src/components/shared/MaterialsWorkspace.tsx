'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  BookOpen,
  Download,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { BatchRecord, ClassRecord, SubjectRecord } from '@/types/database';

interface MaterialItem {
  id: string;
  title: string;
  description: string | null;
  class_id: string;
  batch_id: string | null;
  subject_id: string;
  material_type: string;
  file_name: string;
  file_size_bytes: number;
  created_at: string;
  classes?: { name?: string };
  batches?: { name?: string };
  subjects?: { name?: string };
}

interface AssignmentScope {
  class_id: string;
  batch_id: string;
  subject_id: string;
  class_name?: string;
  batch_name?: string;
  subject_name?: string;
}

interface MaterialsWorkspaceProps {
  role: 'admin' | 'teacher';
  mode: 'live' | 'preview';
  materials: MaterialItem[];
  classes: ClassRecord[];
  batches: BatchRecord[];
  subjects: SubjectRecord[];
  teacherAssignments?: AssignmentScope[];
}

export function MaterialsWorkspace({
  role,
  mode,
  materials,
  classes,
  batches,
  subjects,
  teacherAssignments = [],
}: MaterialsWorkspaceProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [materialType, setMaterialType] = useState('notes');
  const [classId, setClassId] = useState(
    role === 'teacher' ? teacherAssignments[0]?.class_id ?? '' : classes[0]?.id ?? ''
  );
  const [batchId, setBatchId] = useState(
    role === 'teacher' ? teacherAssignments[0]?.batch_id ?? '' : ''
  );
  const [subjectId, setSubjectId] = useState(
    role === 'teacher' ? teacherAssignments[0]?.subject_id ?? '' : subjects[0]?.id ?? ''
  );
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const availableBatches = useMemo(() => {
    if (role === 'teacher') {
      const allowedBatchIds = new Set(teacherAssignments.map((a) => a.batch_id));
      return batches.filter((b) => allowedBatchIds.has(b.id) && (!classId || b.class_id === classId));
    }
    return batches.filter((b) => !classId || b.class_id === classId);
  }, [role, teacherAssignments, batches, classId]);

  const availableSubjects = useMemo(() => {
    if (role === 'teacher') {
      const allowedSubIds = new Set(
        teacherAssignments
          .filter((a) => !batchId || a.batch_id === batchId)
          .map((a) => a.subject_id)
      );
      return subjects.filter((s) => allowedSubIds.has(s.id));
    }
    return subjects;
  }, [role, teacherAssignments, subjects, batchId]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.file_name.toLowerCase().includes(q) ||
        (m.subjects?.name ?? '').toLowerCase().includes(q)
    );
  }, [materials, search]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') {
      setError('Uploading files requires connecting Supabase Cloud Storage in .env.local.');
      return;
    }
    if (!file) {
      setError('Please select a PDF or document file to upload.');
      return;
    }

    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('materialType', materialType);
      formData.append('classId', classId);
      formData.append('batchId', batchId);
      formData.append('subjectId', subjectId);
      formData.append('file', file);

      const res = await fetch('/api/materials', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed.');
        return;
      }

      setSuccess('Study material uploaded and published to students.');
      setTitle('');
      setDescription('');
      setFile(null);
      router.refresh();
    } catch {
      setError('Network error during file upload.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (mode === 'preview') return;
    if (!confirm('Delete this study material permanently?')) return;
    const res = await fetch(`/api/materials?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Study Materials & DPPs</h1>
        <p className="mt-1 text-sm text-slate-600">
          {role === 'admin'
            ? 'Upload, organize, or remove study materials across all classes and batches.'
            : 'Upload PDFs, notes, and DPPs strictly for your assigned batches and subjects.'}
        </p>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 font-bold text-slate-900 text-base">
          <Upload className="h-4 w-4 text-red-700" />
          Upload New Study Material
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Material Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Electrostatics Latur Pattern DPP #08"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Category *
            </label>
            <select
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            >
              <option value="notes">Lecture Notes</option>
              <option value="dpp">Daily Practice Problem (DPP)</option>
              <option value="test_paper">Test Paper & Key</option>
              <option value="reference">Reference Module</option>
              <option value="syllabus">Syllabus / Schedule</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Class / Standard *
            </label>
            <select
              required
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setBatchId('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            >
              {classes
                .filter((c) =>
                  role === 'admin' ? true : teacherAssignments.some((a) => a.class_id === c.id)
                )
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Batch {role === 'teacher' ? '*' : '(Optional for all batches)'}
            </label>
            <select
              required={role === 'teacher'}
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            >
              {role === 'admin' && <option value="">All Batches in Class</option>}
              {availableBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Subject *
            </label>
            <select
              required
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            >
              {availableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Description / Instructions
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional instructions or topics covered"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              PDF / Document File *
            </label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.docx"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-100"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Publish Study Material
          </button>
        </div>
      </form>

      {/* Materials Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-red-700" />
            Published Materials ({filteredMaterials.length})
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, subject, or filename..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs w-64 focus:border-red-700 focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Title & File</th>
                <th className="px-5 py-3">Class / Batch</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                    No study materials found.
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((mat) => (
                  <tr key={mat.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-red-700 shrink-0" />
                        <span>{mat.title}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{mat.file_name}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      <div>{mat.classes?.name ?? classes.find((c) => c.id === mat.class_id)?.name ?? 'Class'}</div>
                      <div className="text-slate-500">
                        {mat.batches?.name ??
                          batches.find((b) => b.id === mat.batch_id)?.name ??
                          'All Batches'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-800">
                      {mat.subjects?.name ??
                        subjects.find((s) => s.id === mat.subject_id)?.name ??
                        'Subject'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-700">
                        {mat.material_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {mode === 'live' ? (
                        <a
                          href={`/api/materials/download?id=${mat.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Download className="h-3.5 w-3.5" /> Download
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Preview only</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(mat.id)}
                        disabled={mode === 'preview'}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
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
