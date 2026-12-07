import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadTeacherDashboardData } from '@/lib/data/portal-loaders';
import { TeacherAttendanceClient } from '@/components/teacher/TeacherAttendanceClient';

export default async function TeacherAttendancePage() {
  const session = await requirePortalSession('teacher');
  const data = await loadTeacherDashboardData(session);

  return (
    <TeacherAttendanceClient
      mode={session.mode}
      assignments={data.assignments}
      previewStudents={data.students}
    />
  );
}
