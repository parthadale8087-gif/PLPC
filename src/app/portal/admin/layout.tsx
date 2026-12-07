import React, { Suspense } from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { PortalShell } from '@/components/portal/PortalShell';

async function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const session = await requirePortalSession('admin');

  return (
    <PortalShell
      role="admin"
      mode={session.mode}
      fullName={session.profile.full_name}
      identifierBadge="ADMIN"
      subLabel={session.profile.email}
    >
      {children}
    </PortalShell>
  );
}

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading Admin Console...
        </div>
      }
    >
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
