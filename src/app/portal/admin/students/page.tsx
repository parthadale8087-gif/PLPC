import React, { Suspense } from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { AdminStudentsClient } from '@/components/admin/AdminStudentsClient';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';

async function AdminStudentsContent() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminStudentsClient
      mode={session.mode}
      students={data.students}
      classes={data.classes}
      batches={data.batches}
    />
  );
}

export default function AdminStudentsPage() {
  return (
    <Suspense fallback={<div className="space-y-6 p-6"><div className="h-8 bg-slate-200 rounded w-1/4 animate-pulse" /></div>}>
      <AdminStudentsContent />
    </Suspense>
  );
}