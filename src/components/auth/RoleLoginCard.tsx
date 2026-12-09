'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import type { UserRole } from '@/types/database';

interface RoleLoginCardProps {
  role: UserRole;
  supabaseConfigured: boolean;
  previewAllowed: boolean;
}

const ROLE_UI: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    idLabel: string;
    idPlaceholder: string;
    idType: 'text' | 'email';
    securityNote: string;
    badgeText: string;
    accentClass: string;
  }
> = {
  student: {
    title: 'Student Portal Login',
    subtitle: 'Access study materials, attendance calendar, fee summary, and online payments.',
    idLabel: 'Student ID',
    idPlaceholder: 'e.g. PLPC-2026-0001',
    idType: 'text',
    securityNote:
      'Student credentials are issued strictly after Admin admission approval. First-time users must update their temporary password.',
    badgeText: 'Student Portal · PLPC ID Required',
    accentClass: 'bg-red-700 hover:bg-red-800',
  },
  parent: {
    title: 'Parent Portal Login',
    subtitle:
      "Stay connected with your child's daily attendance, examination performance, previous test papers, and academic updates.",
    idLabel: 'Registered Mobile Number or Email',
    idPlaceholder: 'e.g. 9890123450 or parent@email.com',
    idType: 'text',
    securityNote:
      'Parent accounts are created and authorized by the institute administration. Public self-registration is disabled.',
    badgeText: 'Parent Portal · Secure Child Access',
    accentClass: 'bg-red-700 hover:bg-red-800',
  },
  teacher: {
    title: 'Faculty / Teacher Login',
    subtitle: 'Manage assigned classes, take batch attendance, and upload study materials.',
    idLabel: 'Teacher ID',
    idPlaceholder: 'e.g. PLPC-T-001',
    idType: 'text',
    securityNote:
      'Only accounts created and activated by the PLPC Admin can sign in. Public teacher registration is disabled.',
    badgeText: 'Faculty Portal · Admin-Provisioned',
    accentClass: 'bg-red-700 hover:bg-red-800',
  },
  admin: {
    title: 'Institute Admin Console',
    subtitle: 'Manage pending admissions, student & teacher accounts, fees, attendance, and reports.',
    idLabel: 'Admin Email Address',
    idPlaceholder: 'admin@plpc-institute.in',
    idType: 'email',
    securityNote:
      'Protected administrative console. All fee adjustments and attendance edits are logged.',
    badgeText: 'Admin Authority Console',
    accentClass: 'bg-slate-900 hover:bg-slate-800',
  },
};

export function RoleLoginCard({
  role,
  supabaseConfigured,
  previewAllowed,
}: RoleLoginCardProps) {
  const router = useRouter();
  const cfg = ROLE_UI[role];

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, identifier, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }

      router.push(data.redirectTo || `/portal/${role}`);
      router.refresh();
    } catch {
      setError('Network error while attempting sign in.');
    } finally {
      setLoading(false);
    }
  }

  async function handleEnterPreview() {
    setError(null);
    setPreviewLoading(true);
    try {
      const res = await fetch('/api/preview/enter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Preview mode unavailable.');
        return;
      }
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError('Unable to launch UI preview.');
    } finally {
      setPreviewLoading(false);
    }
  }

  const RoleIcon =
    role === 'parent'
      ? Users
      : role === 'student'
      ? GraduationCap
      : role === 'teacher'
      ? UserCheck
      : ShieldCheck;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between">
          <PlpcBrandLogo href="/" compact />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to PLPC Home
          </Link>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Left Institutional Info Column */}
          <div className="lg:col-span-5 bg-slate-950 text-white p-7 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-300">
                <RoleIcon className="h-3.5 w-3.5" />
                <span>{cfg.badgeText}</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight">{cfg.title}</h1>
              <p className="text-sm text-slate-300 leading-relaxed">{cfg.subtitle}</p>
            </div>

            <div className="mt-8 space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-xs text-slate-300 leading-relaxed">
                <div className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" />
                  Account Access Policy
                </div>
                {cfg.securityNote}
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800">
                {role !== 'parent' && (
                  <Link href="/login/parent" className="hover:text-white">
                    Parent Login →
                  </Link>
                )}
                {role !== 'teacher' && (
                  <Link href="/login/teacher" className="hover:text-white">
                    Teacher Login →
                  </Link>
                )}
                {role !== 'admin' && (
                  <Link href="/login/admin" className="hover:text-white">
                    Admin Login →
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-7 sm:p-9 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Sign in to Continue</h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter your official PLPC credentials below.
              </p>
            </div>

            {!supabaseConfigured && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-2.5">
                <div className="font-bold">Supabase Cloud Not Connected Yet</div>
                <p>
                  Live authentication activates once you add your Supabase Cloud keys to{' '}
                  <code className="font-mono">.env.local</code>.
                </p>
                {previewAllowed && (
                  <button
                    type="button"
                    onClick={handleEnterPreview}
                    disabled={previewLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer"
                  >
                    {previewLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Inspect {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard UI (Non-Auth Preview)
                  </button>
                )}
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
                  {cfg.idLabel}
                </label>
                <input
                  type={cfg.idType}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={cfg.idPlaceholder}
                  autoComplete="username"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Password
                  </label>
                  <Link
                    href={`/forgot-password?role=${role}`}
                    className="text-xs font-semibold text-red-700 hover:text-red-800"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer ${cfg.accentClass}`}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Login to {role.charAt(0).toUpperCase() + role.slice(1)} Portal
              </button>
            </form>

            {role === 'student' && (
              <div className="pt-4 border-t border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                <span>New student seeking admission?</span>
                <Link href="/admissions" className="font-bold text-red-700 hover:text-red-800">
                  Submit Admission Application →
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
