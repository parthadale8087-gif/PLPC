import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminTeachersClient } from '@/components/admin/AdminTeachersClient';

export default async function AdminTeachersPage() {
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
