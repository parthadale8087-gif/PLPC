import React, { Suspense } from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { PortalShell } from '@/components/portal/PortalShell';

async function StudentLayoutInner({ children }: { children: React.ReactNode }) {
  const session = await requirePortalSession('student', { allowMustChangePassword: true });

  return (
    <PortalShell
      role="student"
      mode={session.mode}
      fullName={session.profile.full_name}
      identifierBadge={session.student?.student_code ?? 'STUDENT'}
      subLabel={
        session.student?.class_name
          ? `${session.student.class_name} · ${session.student.batch_name ?? ''}`
          : session.profile.email
      }
    >
      {children}
    </PortalShell>
  );
}

export default function StudentPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading Student Portal...
        </div>
      }
    >
      <StudentLayoutInner>{children}</StudentLayoutInner>
    </Suspense>
  );
}
