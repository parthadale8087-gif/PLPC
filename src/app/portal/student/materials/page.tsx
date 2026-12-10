'use client';

import React, { useState, useMemo } from 'react';
import { BookOpen, Download, FileText, Filter, Search, FileType } from 'lucide-react';
import { useMockStudentSession } from '@/lib/auth/client-session';
import { MOCK_STUDENTS } from '@/lib/mock-data/mock-portal-data';

// Mock study materials data
const MOCK_STUDY_MATERIALS = [
  { id: 'mat-1', title: 'Algebra Worksheet 1', description: 'Practice problems for algebra basics', class_id: 'class-8', batch_id: 'batch-8a', subject_id: 'sub-math', material_type: 'dpp', file_name: 'algebra-worksheet-1.pdf', file_size_bytes: 102400, mime_type: 'application/pdf', uploaded_by: 'tch-1', is_published: true, created_at: '2026-12-01', subject_name: 'Mathematics' },
  { id: 'mat-2', title: 'Physics Notes - Motion', description: 'Chapter notes on laws of motion', class_id: 'class-8', batch_id: 'batch-8a', subject_id: 'sub-science', material_type: 'notes', file_name: 'physics-motion-notes.pdf', file_size_bytes: 204800, mime_type: 'application/pdf', uploaded_by: 'tch-2', is_published: true, created_at: '2026-12-03', subject_name: 'Science' },
  { id: 'mat-3', title: 'Unit Test 1 - Algebra', description: 'Previous test paper for practice', class_id: 'class-8', batch_id: 'batch-8a', subject_id: 'sub-math', material_type: 'test_paper', file_name: 'unit-test-1-algebra.pdf', file_size_bytes: 153600, mime_type: 'application/pdf', uploaded_by: 'tch-1', is_published: true, created_at: '2026-11-15', subject_name: 'Mathematics' },
  { id: 'mat-4', title: 'English Grammar Workbook', description: 'Tenses and sentence structure exercises', class_id: 'class-8', batch_id: 'batch-8a', subject_id: 'sub-english', material_type: 'dpp', file_name: 'english-grammar-workbook.pdf', file_size_bytes: 307200, mime_type: 'application/pdf', uploaded_by: 'tch-3', is_published: true, created_at: '2026-12-05', subject_name: 'English' },
  { id: 'mat-5', title: 'Chemistry Notes - Atoms & Molecules', description: 'Detailed notes with diagrams', class_id: 'class-8', batch_id: 'batch-8a', subject_id: 'sub-science', material_type: 'notes', file_name: 'chemistry-atoms-molecules.pdf', file_size_bytes: 256000, mime_type: 'application/pdf', uploaded_by: 'tch-2', is_published: true, created_at: '2026-12-08', subject_name: 'Science' },
];

export default function StudentMaterialsPage() {
  const { session, student } = useMockStudentSession();
  
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Filter materials for student's class and batch
  const availableMaterials = useMemo(() => {
    return MOCK_STUDY_MATERIALS.filter(m => 
      m.is_published && 
      m.class_id === student.class_id && 
      (m.batch_id === null || m.batch_id === student.batch_id)
    );
  }, [student]);

  const availableSubjects = useMemo(() => {
    const subs = new Set(availableMaterials.map(m => m.subject_name).filter(Boolean));
    return Array.from(subs);
  }, [availableMaterials]);

  const availableTypes = useMemo(() => {
    const types = new Set(availableMaterials.map(m => m.material_type));
    return Array.from(types);
  }, [availableMaterials]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return availableMaterials.filter(m => {
      const matchesSearch = !q || m.title.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q);
      const matchesSubject = subjectFilter === 'ALL' || m.subject_name === subjectFilter;
      const matchesType = typeFilter === 'ALL' || m.material_type === typeFilter;
      return matchesSearch && matchesSubject && matchesType;
    });
  }, [availableMaterials, search, subjectFilter, typeFilter]);

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getTypeIcon(type: string) {
    switch (type) {
      case 'notes': return <FileText className="h-4 w-4 text-blue-600" />;
      case 'dpp': return <BookOpen className="h-4 w-4 text-green-600" />;
      case 'test_paper': return <FileType className="h-4 w-4 text-red-600" />;
      case 'reference': return <BookOpen className="h-4 w-4 text-purple-600" />;
      case 'syllabus': return <FileText className="h-4 w-4 text-amber-600" />;
      default: return <FileText className="h-4 w-4 text-slate-600" />;
    }
  }

  function getTypeLabel(type: string) {
    const labels: Record<string, string> = {
      notes: 'Notes',
      dpp: 'DPP',
      test_paper: 'Test Paper',
      reference: 'Reference',
      syllabus: 'Syllabus',
    };
    return labels[type] || type;
  }

  function getTypeColor(type: string) {
    const colors: Record<string, string> = {
      notes: 'bg-blue-100 text-blue-700 border-blue-200',
      dpp: 'bg-green-100 text-green-700 border-green-200',
      test_paper: 'bg-red-100 text-red-700 border-red-200',
      reference: 'bg-purple-100 text-purple-700 border-purple-200',
      syllabus: 'bg-amber-100 text-amber-700 border-amber-200',
    };
    return colors[type] || 'bg-slate-100 text-slate-700 border-slate-200';
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Study Materials</h1>
          <p className="mt-1 text-sm text-slate-600">
            {student.class_name} - Division {student.division} · {student.batch_name}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3"><FileText className="h-5 w-5 text-blue-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Materials</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">{availableMaterials.length}</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3"><BookOpen className="h-5 w-5 text-green-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">DPPs Available</div>
              <div className="mt-1 text-2xl font-extrabold text-green-700">{availableMaterials.filter(m => m.material_type === 'dpp').length}</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3"><FileType className="h-5 w-5 text-red-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Test Papers</div>
              <div className="mt-1 text-2xl font-extrabold text-red-700">{availableMaterials.filter(m => m.material_type === 'test_paper').length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <Search className="absolute text-slate-400 left-3 top-1/2 -translate-y-1/2 h-4 w-4" />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title, description..."
              className="w-full rounded-lg border border-slate-300 pl-10 pr-3 py-2 text-sm"
            />
          </div>
          <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs min-w-[150px]">
            <option value="ALL">All Subjects</option>
            {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs min-w-[130px]">
            <option value="ALL">All Types</option>
            {availableTypes.map(t => <option key={t} value={t}>{getTypeLabel(t)}</option>)}
          </select>
        </div>
        <div className="text-xs text-slate-500">
          Showing {filteredMaterials.length} of {availableMaterials.length} materials
        </div>
      </div>

      {/* Materials List */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Uploaded</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMaterials.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">No study materials match the selected filters.</td></tr>
              ) : (
                filteredMaterials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">{getTypeIcon(m.material_type)}</div>
                        <div>
                          <div className="font-semibold text-slate-900 text-sm">{m.title}</div>
                          <div className="text-xs text-slate-500 line-clamp-1">{m.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-bold">{m.subject_name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${getTypeColor(m.material_type)}`}>
                        {getTypeIcon(m.material_type)}
                        {getTypeLabel(m.material_type)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{formatFileSize(m.file_size_bytes)}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(m.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800">
                        <Download className="h-3.5 w-3.5" /> Download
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