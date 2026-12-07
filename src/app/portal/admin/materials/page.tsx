import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { MaterialsWorkspace } from '@/components/shared/MaterialsWorkspace';

export default async function AdminMaterialsPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <MaterialsWorkspace
      role="admin"
      mode={session.mode}
      materials={data.materials}
      classes={data.classes}
      batches={data.batches}
      subjects={data.subjects}
    />
  );
}
