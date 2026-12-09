import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadParentPortalData, resolveSelectedChild } from '@/lib/data/parent-loaders';
import { ParentChildSwitcher, ParentNoChildNotice } from '@/components/parent/ParentChildSwitcher';
import { StudentAttendanceClient } from '@/components/student/StudentAttendanceClient';

export default async function ParentAttendancePage({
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
        <h1 className="text-2xl font-extrabold text-slate-900">Daily Attendance</h1>
        <ParentNoChildNotice />
      </div>
    );
  }

  const childData = data.byChild[child.id];

  return (
    <div className="space-y-6">
      <ParentChildSwitcher students={data.children} selectedId={child.id} />
      <StudentAttendanceClient
        items={childData?.attendance ?? []}
        heading={`Daily Attendance — ${child.full_name.replace(' (Preview)', '')}`}
        description={`${child.class_name ?? 'Class'} · ${child.batch_name ?? 'Batch'} · ${child.student_code}. Attendance is read-only and reflects faculty-recorded sessions.`}
      />
    </div>
  );
}
