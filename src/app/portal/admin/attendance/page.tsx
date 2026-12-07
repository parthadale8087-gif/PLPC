import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AdminAttendanceClient } from '@/components/admin/AdminAttendanceClient';

export default async function AdminAttendancePage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AdminAttendanceClient
      mode={session.mode}
      classes={data.classes}
      batches={data.batches}
      students={data.students}
      sessions={data.attendanceSessions}
      records={data.attendanceRecords}
      audits={data.attendanceAudits}
    />
  );
}
