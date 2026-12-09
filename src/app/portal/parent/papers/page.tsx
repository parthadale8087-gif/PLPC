import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadParentPortalData, resolveSelectedChild } from '@/lib/data/parent-loaders';
import { ParentChildSwitcher, ParentNoChildNotice } from '@/components/parent/ParentChildSwitcher';
import { ParentPapersClient } from '@/components/parent/ParentPapersClient';

export default async function ParentPapersPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const session = await requirePortalSession('parent');
  const data = await loadParentPortalData(session);
  const params = await searchParams;
  const child = resolveSelectedChild(data.children, params.child);

  if (!child) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Test Papers &amp; Exam History</h1>
        <ParentNoChildNotice />
      </div>
    );
  }

  const childData = data.byChild[child.id];

  return (
    <div className="space-y-6">
      <ParentChildSwitcher students={data.children} selectedId={child.id} />
      <ParentPapersClient
        studentName={child.full_name}
        materials={childData?.materials ?? []}
        results={childData?.exams ?? []}
        mode={session.mode}
      />
    </div>
  );
}
