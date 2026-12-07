import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';
import { StudentAttendanceClient } from '@/components/student/StudentAttendanceClient';

export default async function StudentAttendancePage() {
  const session = await requirePortalSession('student');
  const data = await loadStudentDashboardData(session);

  return <StudentAttendanceClient items={data.attendance} />;
}
