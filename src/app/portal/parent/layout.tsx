import React, { Suspense } from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { PortalShell } from '@/components/portal/PortalShell';

async function ParentLayoutInner({ children }: { children: React.ReactNode }) {
  const session = await requirePortalSession('parent', { allowMustChangePassword: true });

  const childCount = session.children.length;

  return (
    <PortalShell
      role="parent"
      mode={session.mode}
      fullName={session.profile.full_name}
      identifierBadge="PARENT"
      subLabel={
        childCount === 0
          ? 'No child linked yet'
          : childCount === 1
          ? `1 linked child · ${session.children[0].full_name}`
          : `${childCount} linked children`
      }
    >
      {children}
    </PortalShell>
  );
}

export default function ParentPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading Parent Portal...
        </div>
      }
    >
      <ParentLayoutInner>{children}</ParentLayoutInner>
    </Suspense>
  );
}
