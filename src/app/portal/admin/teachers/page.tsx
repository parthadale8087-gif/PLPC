import React, { Suspense } from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { AdminTeachersClient } from '@/components/admin/AdminTeachersClient';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';

async function AdminTeachersContent() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminTeachersClient
      mode={session.mode}
      teachers={data.teachers}
      classes={data.classes}
      batches={data.batches}
      subjects={data.subjects}
    />
  );
}

export default function AdminTeachersPage() {
  return (
    <Suspense fallback={<div className="space-y-6 p-6"><div className="h-8 bg-slate-200 rounded w-1/4 animate-pulse" /></div>}>
      <AdminTeachersContent />
    </Suspense>
  );
}