import React, { Suspense } from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { PortalShell } from '@/components/portal/PortalShell';

async function TeacherLayoutInner({ children }: { children: React.ReactNode }) {
  const session = await requirePortalSession('teacher');

  return (
    <PortalShell
      role="teacher"
      mode={session.mode}
      fullName={session.profile.full_name}
      identifierBadge={session.teacher?.teacher_code ?? 'TEACHER'}
      subLabel={session.teacher?.qualification ?? session.profile.email}
    >
      {children}
    </PortalShell>
  );
}

export default function TeacherPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading Teacher Portal...
        </div>
      }
    >
      <TeacherLayoutInner>{children}</TeacherLayoutInner>
    </Suspense>
  );
}
