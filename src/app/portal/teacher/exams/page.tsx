import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadTeacherDashboardData } from '@/lib/data/portal-loaders';
import { TeacherExamsClient } from '@/components/teacher/TeacherExamsClient';

export default async function TeacherExamsPage() {
  const session = await requirePortalSession('teacher');
  const data = await loadTeacherDashboardData(session);

  return (
    <TeacherExamsClient
      mode={session.mode}
      assignments={data.assignments}
      previewStudents={data.students}
    />
  );
}
