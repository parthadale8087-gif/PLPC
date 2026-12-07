import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminFeesClient } from '@/components/admin/AdminFeesClient';

export default async function AdminFeesPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminFeesClient
      mode={session.mode}
      classes={data.classes}
      batches={data.batches}
      feeStructures={data.feeStructures}
      studentFees={data.studentFees}
      transactions={data.transactions}
      auditLogs={data.feeAuditLogs}
    />
  );
}
