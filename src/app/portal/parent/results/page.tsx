import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadParentPortalData, resolveSelectedChild } from '@/lib/data/parent-loaders';
import { ParentChildSwitcher, ParentNoChildNotice } from '@/components/parent/ParentChildSwitcher';
import { ParentResultsClient } from '@/components/parent/ParentResultsClient';

export default async function ParentResultsPage({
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
        <h1 className="text-2xl font-extrabold text-slate-900">Examination Performance</h1>
        <ParentNoChildNotice />
      </div>
    );
  }

  const childData = data.byChild[child.id];

  return (
    <div className="space-y-6">
      <ParentChildSwitcher students={data.children} selectedId={child.id} />
      <ParentResultsClient
        studentName={child.full_name}
        results={childData?.exams ?? []}
        subjects={data.subjects}
      />
    </div>
  );
}
