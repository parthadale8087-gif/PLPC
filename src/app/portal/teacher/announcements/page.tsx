import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadTeacherDashboardData } from '@/lib/data/portal-loaders';
import { AnnouncementsWorkspace } from '@/components/shared/AnnouncementsWorkspace';

export default async function TeacherAnnouncementsPage() {
  const session = await requirePortalSession('teacher');
  const data = await loadTeacherDashboardData(session);
  const teacherBatchIds = Array.from(new Set(data.assignments.map((a) => a.batch_id)));

  return (
    <AnnouncementsWorkspace
      role="teacher"
      mode={session.mode}
      announcements={data.announcements}
      classes={data.classes}
      batches={data.batches}
      teacherBatchIds={teacherBatchIds}
    />
  );
}
