import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadAdminDashboardData } from '@/lib/data/portal-loaders';
import { AnnouncementsWorkspace } from '@/components/shared/AnnouncementsWorkspace';

export default async function AdminAnnouncementsPage() {
  const session = await requirePortalSession('admin');
  const data = await loadAdminDashboardData(session);

  return (
    <AnnouncementsWorkspace
      role="admin"
      mode={session.mode}
      announcements={data.announcements}
      classes={data.classes}
      batches={data.batches}
    />
  );
}
