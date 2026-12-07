import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminAdmissionsClient } from '@/components/admin/AdminAdmissionsClient';

export default async function AdminAdmissionsPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminAdmissionsClient
      mode={session.mode}
      admissions={data.admissions}
      classes={data.classes}
      batches={data.batches}
      feeStructures={data.feeStructures}
    />
  );
}
