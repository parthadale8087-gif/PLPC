import React from 'react';
import Link from 'next/link';
import { KeyRound, Mail, Phone, ShieldCheck, Users } from 'lucide-react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadParentPortalData } from '@/lib/data/parent-loaders';

export default async function ParentProfilePage() {
  const session = await requirePortalSession('parent');
  const data = await loadParentPortalData(session);
  const parent = data.parent;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Your parent account and the children currently linked to it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <h2 className="font-bold text-slate-900">Parent Account Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Full Name
                </div>
                <div className="mt-1 font-semibold text-slate-900">
                  {parent.full_name.replace(' (Preview)', '')}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Relationship
                </div>
                <div className="mt-1 font-semibold text-slate-900">
                  {parent.relationship ?? 'Guardian'}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Registered Mobile
                </div>
                <div className="mt-1 inline-flex items-center gap-1.5 font-semibold text-slate-900">
                  <Phone className="h-3.5 w-3.5 text-slate-500" /> {parent.mobile}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Registered Email
                </div>
                <div className="mt-1 inline-flex items-center gap-1.5 font-semibold text-slate-900 break-all">
                  <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" /> {parent.email}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Account Status
                </div>
                <div className="mt-1 font-semibold text-emerald-700">
                  {parent.is_active ? 'Active' : 'Inactive'}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Linked Children
                </div>
                <div className="mt-1 font-semibold text-slate-900">{data.children.length}</div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-slate-700 shrink-0 mt-0.5" />
              <span>
                Profile changes, account activation, and child links are managed by the institute
                administration. Contact the PLPC office to update your registered mobile or email.
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="font-bold text-slate-900">Linked Children</h2>
            {data.children.length === 0 ? (
              <p className="text-xs text-slate-500">No child linked yet.</p>
            ) : (
              <div className="space-y-3">
                {data.children.map((child) => (
                  <div
                    key={child.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {child.full_name.replace(' (Preview)', '')}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {child.student_code} · {child.class_name ?? 'Class'} ·{' '}
                        {child.batch_name ?? 'Batch'}
                      </div>
                    </div>
                    <Link
                      href={`/portal/parent/my-child?child=${child.id}`}
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View Child
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <KeyRound className="h-4 w-4 text-red-700" /> Account Security
            </div>
            <p className="text-xs text-slate-600">
              Update your password regularly and never share your parent portal credentials.
            </p>
            <Link
              href="/portal/parent/change-password"
              className="block rounded-lg bg-red-700 px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-red-800"
            >
              Change Password
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Users className="h-4 w-4 text-red-700" /> Need Another Child Linked?
            </div>
            <p className="text-xs text-slate-600">
              If a sibling is enrolled at PLPC but does not appear here, contact the institute
              office. Only authorized staff can create parent-student links.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
