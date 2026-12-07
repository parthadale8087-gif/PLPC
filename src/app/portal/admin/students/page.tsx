import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminStudentsClient } from '@/components/admin/AdminStudentsClient';

export default async function AdminStudentsPage() {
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
