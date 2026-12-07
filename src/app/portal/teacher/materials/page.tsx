import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadTeacherDashboardData } from '@/lib/data/portal-loaders';
import { MaterialsWorkspace } from '@/components/shared/MaterialsWorkspace';

export default async function TeacherMaterialsPage() {
  const session = await requirePortalSession('teacher');
  const data = await loadTeacherDashboardData(session);

  return (
    <MaterialsWorkspace
      role="teacher"
      mode={session.mode}
      materials={data.materials}
      classes={data.classes}
      batches={data.batches}
      subjects={data.subjects}
      teacherAssignments={data.assignments}
    />
  );
}
