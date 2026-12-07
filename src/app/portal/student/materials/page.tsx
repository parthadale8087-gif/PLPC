import React from 'react';
import { BookOpen, Download, FileText } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';

export default async function StudentMaterialsPage() {
  const session = await requirePortalSession('student');
  const data = await loadStudentDashboardData(session);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Study Materials & DPPs</h1>
        <p className="mt-1 text-sm text-slate-600">
          Course PDFs, Daily Practice Problems, and test keys assigned to {data.student.class_name} (
          {data.student.batch_name}).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.materials.length === 0 ? (
          <div className="col-span-full rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No study materials have been published for your batch yet.
          </div>
        ) : (
          data.materials.map((mat) => (
            <div
              key={mat.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-red-700">
                    <BookOpen className="h-3 w-3" />
                    {(mat as { subjects?: { name?: string } }).subjects?.name ?? 'Subject'}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-700">
                    {mat.material_type.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="font-bold text-slate-900">{mat.title}</h2>
                {mat.description && <p className="text-xs text-slate-600">{mat.description}</p>}
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{mat.file_name}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {new Date(mat.created_at).toLocaleDateString('en-IN')}
                </span>
                {session.mode === 'live' ? (
                  <a
                    href={`/api/materials/download?id=${mat.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-800"
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </a>
                ) : (
                  <span className="text-xs font-medium text-amber-700">
                    Connect Supabase Storage for file download
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
