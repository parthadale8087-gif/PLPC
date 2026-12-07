import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';
import { StudentProfileClient } from '@/components/student/StudentProfileClient';

export default async function StudentProfilePage() {
  const session = await requirePortalSession('student');
  const data = await loadStudentDashboardData(session);

  return <StudentProfileClient mode={session.mode} student={data.student} />;
}
