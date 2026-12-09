import React from 'react';
import Link from 'next/link';
import { Baby, CheckCircle2, Users } from 'lucide-react';
import type { StudentRecord } from '@/types/database';

interface ParentChildSwitcherProps {
  students: StudentRecord[];
  selectedId: string;
}

export function ParentChildSwitcher({ students, selectedId }: ParentChildSwitcherProps) {
  if (students.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Users className="h-4 w-4 text-red-700" />
          Viewing Child
        </div>
        <span className="text-[11px] text-slate-500">
          {students.length} linked {students.length === 1 ? 'child' : 'children'}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {students.map((child) => {
          const active = child.id === selectedId;
          return (
            <Link
              key={child.id}
              href={`?child=${child.id}`}
              aria-current={active ? 'true' : undefined}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                active
                  ? 'border-red-300 bg-red-50 text-red-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50/60'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  active ? 'bg-red-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {active ? <CheckCircle2 className="h-4 w-4" /> : <Baby className="h-4 w-4" />}
              </span>
              <span>
                <span className="block">{child.full_name.replace(' (Preview)', '')}</span>
                <span className="block text-[10px] font-medium text-slate-500">
                  {child.student_code} · {child.class_name ?? 'Class'}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function ParentNoChildNotice() {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
      <div className="font-bold">No child account is linked to this parent login yet.</div>
      <p className="mt-1 text-xs leading-relaxed">
        Parent accounts can only view a student after the institute administration links the parent
        account to that student. Please contact the PLPC office to complete the link, then sign in
        again.
      </p>
    </div>
  );
}
