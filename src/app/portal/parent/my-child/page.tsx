import React from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  GraduationCap,
  Home,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadParentPortalData, resolveSelectedChild } from '@/lib/data/parent-loaders';
import { ParentChildSwitcher, ParentNoChildNotice } from '@/components/parent/ParentChildSwitcher';

export default async function ParentMyChildPage({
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
        <h1 className="text-2xl font-extrabold text-slate-900">My Child</h1>
        <ParentNoChildNotice />
      </div>
    );
  }

  const initials = child.full_name
    .replace(' (Preview)', '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Child</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enrollment and academic details recorded by the institute.
        </p>
      </div>

      <ParentChildSwitcher students={data.children} selectedId={child.id} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-700 to-amber-600 text-xl font-extrabold text-white">
              {initials || 'PL'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {child.full_name.replace(' (Preview)', '')}
              </h2>
              <div className="text-xs font-semibold text-red-700">{child.student_code}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <GraduationCap className="h-3.5 w-3.5" /> Class / Standard
              </div>
              <div className="mt-1 font-semibold text-slate-900">{child.class_name ?? '—'}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Batch
              </div>
              <div className="mt-1 font-semibold text-slate-900">{child.batch_name ?? '—'}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" /> Academic Year
              </div>
              <div className="mt-1 font-semibold text-slate-900">{child.academic_year}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5" /> Admission Status
              </div>
              <div className="mt-1 font-semibold text-emerald-700">
                {child.is_active ? 'Active' : 'Inactive'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 sm:col-span-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <Home className="h-3.5 w-3.5" /> Residential Address
              </div>
              <div className="mt-1 text-sm text-slate-800">{child.address}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <Phone className="h-3.5 w-3.5" /> Student / Parent Contact
              </div>
              <div className="mt-1 text-sm text-slate-800">
                {child.mobile}
                {child.parent_mobile && child.parent_mobile !== child.mobile
                  ? ` · ${child.parent_mobile}`
                  : ''}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <UserRound className="h-3.5 w-3.5" /> Guardian on Record
              </div>
              <div className="mt-1 text-sm text-slate-800">{child.parent_name}</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Parent Account</h2>
            <div className="text-xs text-slate-600 space-y-2">
              <div>
                <span className="font-semibold text-slate-800">Name:</span>{' '}
                {data.parent.full_name.replace(' (Preview)', '')}
              </div>
              <div>
                <span className="font-semibold text-slate-800">Relationship:</span>{' '}
                {data.parent.relationship ?? 'Guardian'}
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-500" /> {data.parent.mobile}
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-500" /> {data.parent.email}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <ShieldCheck className="h-4 w-4 text-slate-700" /> Privacy &amp; Access
            </div>
            <p>
              This portal only shows information for children linked to your verified parent account.
              You cannot edit attendance or examination records.
            </p>
            <p>
              To correct enrollment details, contact the PLPC office. Changes are made by authorized
              institute staff.
            </p>
          </div>

          <Link
            href={`/portal/parent/profile?child=${child.id}`}
            className="block rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View My Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
