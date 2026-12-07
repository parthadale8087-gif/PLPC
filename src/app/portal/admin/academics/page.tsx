import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminAcademicsClient } from '@/components/admin/AdminAcademicsClient';

export default async function AdminAcademicsPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminAcademicsClient
      mode={session.mode}
      classes={data.classes}
      batches={data.batches}
      subjects={data.subjects}
    />
  );
}
