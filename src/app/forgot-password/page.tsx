'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import type { UserRole } from '@/types/database';

function ForgotPasswordForm() {
  const params = useSearchParams();
  const initialRole = (params.get('role') as UserRole) || 'parent';

  const [role, setRole] = useState<UserRole>(
    ['teacher', 'admin', 'parent'].includes(initialRole) ? initialRole : 'parent'
  );
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not process reset request.');
        return;
      }
      setSuccessMsg(data.message);
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Reset Portal Password</h1>
        <p className="mt-1 text-xs text-slate-600">
          Enter your registered parent mobile/email, Teacher ID, or Admin Email to receive a secure
          password reset link.
        </p>
      </div>

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            Portal Account Type
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none"
          >
            <option value="parent">Parent (Registered Mobile or Email)</option>
            <option value="teacher">Teacher / Faculty (Teacher ID)</option>
            <option value="admin">Admin (Admin Email)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
            {role === 'parent'
              ? 'Registered Mobile or Email'
              : role === 'teacher'
              ? 'Teacher ID'
              : 'Admin Email'}
          </label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={
              role === 'parent'
                ? '9890123450 or parent@email.com'
                : role === 'teacher'
                ? 'PLPC-T-001'
                : 'admin@plpc-institute.in'
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Send Reset Link
        </button>
      </form>

      <div className="pt-2 border-t border-slate-200 text-xs">
        <Link
          href={`/login/${role}`}
          className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-red-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {role} login
        </Link>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto max-w-5xl">
          <PlpcBrandLogo href="/" compact />
        </div>
      </div>
      <main className="flex-1 flex items-center justify-center p-4">
        <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
          <ForgotPasswordForm />
        </Suspense>
      </main>
    </div>
  );
}
