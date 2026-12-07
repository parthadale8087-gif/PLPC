import React from 'react';
import { Bell } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';

export default async function StudentAnnouncementsPage() {
  const session = await requirePortalSession('student');
  const data = await loadStudentDashboardData(session);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Announcements & Circulars</h1>
        <p className="mt-1 text-sm text-slate-600">
          Official institute notices and batch updates from PLPC Administration and Faculty.
        </p>
      </div>

      <div className="space-y-3">
        {data.announcements.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No announcements available right now.
          </div>
        ) : (
          data.announcements.map((ann) => (
            <article
              key={ann.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    ann.priority === 'urgent'
                      ? 'bg-red-100 text-red-800'
                      : ann.priority === 'important'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Bell className="h-3 w-3" />
                  {ann.priority}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(ann.created_at).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <h2 className="font-bold text-slate-900">{ann.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{ann.content}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
