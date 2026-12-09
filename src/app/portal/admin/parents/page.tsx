import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminParentsData } from '@/lib/data/parent-loaders';
import { AdminParentsClient } from '@/components/admin/AdminParentsClient';

export default async function AdminParentsPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminParentsData(session);

  return (
    <AdminParentsClient
      mode={session.mode}
      parents={data.parents}
      students={data.students}
    />
  );
}
