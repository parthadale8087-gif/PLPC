'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  KeyRound,
  Link2,
  Loader2,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { ParentRecord, StudentRecord } from '@/types/database';

interface ParentLinkRow {
  id?: string;
  student_id: string;
  relationship: string | null;
  students?: {
    id: string;
    student_code: string;
    full_name: string;
    class_id: string;
    batch_id: string;
    is_active: boolean;
  } | null;
}

interface ParentRow extends ParentRecord {
  parent_students?: ParentLinkRow[];
}

interface AdminParentsClientProps {
  mode: 'live' | 'preview';
  parents: ParentRow[];
  students: StudentRecord[];
}

export function AdminParentsClient({ mode, parents, students }: AdminParentsClientProps) {
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [relationship, setRelationship] = useState('Father');
  const [password, setPassword] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [issuedCredentials, setIssuedCredentials] = useState<{
    name: string;
    email: string;
    temporaryPassword: string;
  } | null>(null);

  const [expandedLinksFor, setExpandedLinksFor] = useState<string | null>(null);
  const [linkDraft, setLinkDraft] = useState<string[]>([]);
  const [savingLinks, setSavingLinks] = useState(false);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.full_name.toLowerCase().includes(q) ||
        s.student_code.toLowerCase().includes(q) ||
        (s.class_name ?? '').toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const filteredParents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return parents;
    return parents.filter(
      (p) =>
        p.full_name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
  }, [parents, search]);

  function toggleStudent(id: string) {
    setSelectedStudentIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIssuedCredentials(null);

    if (mode === 'preview') {
      setError('Creating parent accounts requires Supabase Cloud. Configure .env.local first.');
      return;
    }
    if (!fullName.trim() || !mobile.trim() || !email.trim()) {
      setError('Full name, mobile number, and email are required.');
      return;
    }
    if (selectedStudentIds.length === 0) {
      setError('Select at least one student to link with this parent account.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/parents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          mobile,
          email,
          relationship,
          studentIds: selectedStudentIds,
          ...(password ? { password } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create parent account.');
        return;
      }

      if (data.temporaryPassword) {
        setIssuedCredentials({
          name: fullName,
          email: email.toLowerCase(),
          temporaryPassword: data.temporaryPassword,
        });
      }

      setSuccess('Parent account created and linked successfully.');
      setFullName('');
      setMobile('');
      setEmail('');
      setPassword('');
      setSelectedStudentIds([]);
      router.refresh();
    } catch {
      setError('Network error while creating the parent account.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(parent: ParentRow) {
    if (mode === 'preview') return;
    await fetch('/api/admin/parents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentProfileId: parent.profile_id,
        isActive: !parent.is_active,
      }),
    });
    router.refresh();
  }

  async function handleResetPassword(parent: ParentRow) {
    if (mode === 'preview') return;
    const res = await fetch('/api/admin/parents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentProfileId: parent.profile_id, resetPassword: true }),
    });
    const data = await res.json();
    if (res.ok && data.temporaryPassword) {
      setIssuedCredentials({
        name: parent.full_name,
        email: parent.email,
        temporaryPassword: data.temporaryPassword,
      });
    }
  }

  function startEditLinks(parent: ParentRow) {
    setExpandedLinksFor(parent.profile_id);
    setLinkDraft((parent.parent_students ?? []).map((link) => link.student_id));
  }

  async function saveLinks(parent: ParentRow) {
    if (mode === 'preview') return;
    setSavingLinks(true);
    try {
      const res = await fetch('/api/admin/parents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentProfileId: parent.profile_id,
          studentIds: linkDraft,
        }),
      });
      if (res.ok) {
        setExpandedLinksFor(null);
        router.refresh();
      }
    } finally {
      setSavingLinks(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Parents &amp; Child Links</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create parent portal accounts and securely link each parent to their enrolled children.
        </p>
      </div>

      {mode === 'preview' && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>Preview Mode:</strong> Parent account creation, password resets, and child links are
          disabled. Connect Supabase Cloud and apply migration{' '}
          <code className="font-mono">0005_parent_portal.sql</code> to enable live management.
        </div>
      )}

      {issuedCredentials && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs space-y-2">
          <div className="font-bold text-emerald-900 flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            Temporary Password Issued for {issuedCredentials.name}
          </div>
          <div className="text-emerald-900">
            Email: <span className="font-mono font-bold">{issuedCredentials.email}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono font-bold text-slate-900">
            <span>{issuedCredentials.temporaryPassword}</span>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(issuedCredentials.temporaryPassword)}
              className="rounded border border-slate-300 bg-white p-1"
              aria-label="Copy temporary password"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIssuedCredentials(null)}
              className="ml-auto underline text-emerald-800 font-sans"
            >
              Dismiss
            </button>
          </div>
          <p className="text-emerald-800">
            Share this password privately with the parent. They will be asked to change it at first
            login.
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Create parent */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <UserPlus className="h-4 w-4 text-red-700" /> Create New Parent Account
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Parent Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Vikas Patil"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            >
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Guardian">Guardian</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Registered Mobile *
            </label>
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Login Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@email.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Initial Password (optional — a secure temporary password is generated if left blank)
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Link Students *
            </label>
            <span className="text-[11px] text-slate-500">
              {selectedStudentIds.length} selected
            </span>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search student by name, ID, or class..."
              className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-xs"
            />
          </div>
          <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
            {filteredStudents.length === 0 ? (
              <div className="p-4 text-xs text-slate-500">No students found.</div>
            ) : (
              filteredStudents.map((student) => (
                <label
                  key={student.id}
                  className="flex cursor-pointer items-center gap-3 p-2.5 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedStudentIds.includes(student.id)}
                    onChange={() => toggleStudent(student.id)}
                    className="h-4 w-4 rounded border-slate-300 text-red-700 focus:ring-red-700/20"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-900">
                      {student.full_name}
                    </span>
                    <span className="block text-[10px] text-slate-500">
                      {student.student_code} · {student.class_name ?? 'Class'} ·{' '}
                      {student.batch_name ?? 'Batch'}
                    </span>
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || mode === 'preview'}
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          Create Parent Account
        </button>
      </form>

      {/* Parent list */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-4 w-4 text-red-700" /> Existing Parent Accounts ({parents.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or mobile..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs w-60"
          />
        </div>

        {filteredParents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No parent accounts found.
          </div>
        ) : (
          filteredParents.map((parent) => {
            const links = parent.parent_students ?? [];
            return (
              <div
                key={parent.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{parent.full_name}</span>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                          parent.is_active
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-50 text-slate-600'
                        }`}
                      >
                        {parent.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {parent.relationship ?? 'Guardian'}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      {parent.email} · {parent.mobile}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleResetPassword(parent)}
                      disabled={mode === 'preview'}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Reset Password
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditLinks(parent)}
                      disabled={mode === 'preview'}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Link2 className="h-3.5 w-3.5" /> Edit Child Links
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(parent)}
                      disabled={mode === 'preview'}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {parent.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {links.length === 0 ? (
                    <span className="text-[11px] text-amber-700">No child linked yet.</span>
                  ) : (
                    links.map((link) => (
                      <span
                        key={link.student_id}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-700"
                      >
                        {link.students?.full_name ?? 'Student'}
                        <span className="text-slate-400">
                          {link.students?.student_code ?? ''}
                        </span>
                      </span>
                    ))
                  )}
                </div>

                {expandedLinksFor === parent.profile_id && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                      Select linked children
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {students.map((student) => (
                        <label
                          key={student.id}
                          className="flex cursor-pointer items-center gap-2 rounded p-1.5 hover:bg-white"
                        >
                          <input
                            type="checkbox"
                            checked={linkDraft.includes(student.id)}
                            onChange={() =>
                              setLinkDraft((current) =>
                                current.includes(student.id)
                                  ? current.filter((id) => id !== student.id)
                                  : [...current, student.id]
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 text-red-700"
                          />
                          <span className="text-[11px] text-slate-700">
                            {student.full_name} · {student.student_code} ·{' '}
                            {student.class_name ?? 'Class'}
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveLinks(parent)}
                        disabled={savingLinks}
                        className="rounded-md bg-red-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                      >
                        {savingLinks ? 'Saving...' : 'Save Child Links'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedLinksFor(null)}
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
