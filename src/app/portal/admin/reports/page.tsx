import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminReportsClient } from '@/components/admin/AdminReportsClient';

export default async function AdminReportsPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminReportsClient
      admissions={data.admissions}
      students={data.students}
      classes={data.classes}
      batches={data.batches}
      studentFees={data.studentFees}
      attendanceRecords={data.attendanceRecords}
    />
  );
}
