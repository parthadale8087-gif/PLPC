'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';

interface ParentLoginCardProps {
  supabaseConfigured: boolean;
  previewAllowed: boolean;
}

const REMEMBERED_IDENTIFIER_KEY = 'plpc_parent_identifier';

export function ParentLoginCard({ supabaseConfigured, previewAllowed }: ParentLoginCardProps) {
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- Restore the remembered login identifier after hydration. */
  useEffect(() => {
    try {
      const remembered = window.localStorage.getItem(REMEMBERED_IDENTIFIER_KEY);
      if (remembered) {
        setIdentifier(remembered);
        setRememberMe(true);
      }
    } catch {
      // localStorage can be unavailable in strict privacy modes; ignore.
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (identifier.trim().length < 3) {
      setError('Enter the registered parent mobile number or email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'parent', identifier: identifier.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Unable to sign in with these credentials.');
        return;
      }

      try {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBERED_IDENTIFIER_KEY, identifier.trim());
        } else {
          window.localStorage.removeItem(REMEMBERED_IDENTIFIER_KEY);
        }
      } catch {
        // Non-critical convenience only.
      }

      setSuccess('Signed in successfully. Opening your parent dashboard...');
      router.push(data.redirectTo || '/portal/parent');
      router.refresh();
    } catch {
      setError('Network error while attempting sign in. Please try again.');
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
        body: JSON.stringify({ role: 'parent' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Parent portal preview is unavailable.');
        return;
      }
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError('Unable to launch the parent portal preview.');
    } finally {
      setPreviewLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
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

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          {/* Brand & illustration panel */}
          <div className="relative bg-gradient-to-br from-slate-950 via-blue-950 to-red-950 text-white p-7 sm:p-10 flex flex-col justify-between overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 15%, rgba(251,191,36,0.55), transparent 38%), radial-gradient(circle at 85% 80%, rgba(185,28,28,0.55), transparent 45%)',
              }}
            />

            <div className="relative space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Users className="h-3.5 w-3.5" />
                Parent Portal
              </span>

              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
                YOUR CHILD&apos;S SUCCESS,
                <br />
                YOUR PEACE OF MIND
              </h1>
              <p className="text-sm font-medium text-slate-200">
                Track Attendance. Monitor Performance. Stay Informed.
              </p>
            </div>

            {/* English-only educational illustration */}
            <div className="relative my-8">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <svg viewBox="0 0 420 210" role="img" aria-label="Parent supporting a child's education" className="w-full h-auto">
                  <defs>
                    <linearGradient id="plpcParentDesk" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.85" />
                    </linearGradient>
                  </defs>
                  <rect x="18" y="24" width="384" height="162" rx="18" fill="rgba(255,255,255,0.06)" />
                  <rect x="40" y="150" width="340" height="14" rx="7" fill="url(#plpcParentDesk)" opacity="0.55" />
                  {/* Parent */}
                  <circle cx="122" cy="82" r="20" fill="#f8fafc" opacity="0.95" />
                  <path d="M92 148c0-22 13-38 30-38s30 16 30 38z" fill="#fca5a5" opacity="0.9" />
                  <path d="M100 126c8 8 36 8 44 0" stroke="#7f1d1d" strokeWidth="3" fill="none" strokeLinecap="round" />
                  {/* Child */}
                  <circle cx="196" cy="102" r="15" fill="#f8fafc" opacity="0.95" />
                  <path d="M173 148c0-17 10-29 23-29s23 12 23 29z" fill="#fcd34d" opacity="0.95" />
                  {/* Book */}
                  <path d="M236 128h54v22h-54z" fill="#f8fafc" opacity="0.92" rx="3" />
                  <path d="M263 128v22" stroke="#b91c1c" strokeWidth="3" />
                  {/* Rising performance chart */}
                  <path d="M300 142l24-18 20 8 26-30" stroke="#6ee7b7" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="370" cy="102" r="7" fill="#6ee7b7" />
                  <path d="M304 158h76" stroke="rgba(248,250,252,0.4)" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            <ul className="relative space-y-3 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CalendarCheck className="h-4 w-4 text-amber-300 shrink-0" />
                Daily and monthly attendance at a glance
              </li>
              <li className="flex items-center gap-2.5">
                <TrendingUp className="h-4 w-4 text-amber-300 shrink-0" />
                Examination marks and academic progress charts
              </li>
              <li className="flex items-center gap-2.5">
                <GraduationCap className="h-4 w-4 text-amber-300 shrink-0" />
                Previous test papers and important updates
              </li>
            </ul>
          </div>

          {/* Form panel */}
          <div className="p-7 sm:p-10 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Welcome to the Parent Portal</h2>
              <p className="mt-1.5 text-sm font-semibold text-red-700">
                Stay Connected With Your Child&apos;s Learning Journey.
              </p>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Access your child&apos;s daily attendance, examination performance, previous paper
                marks, and important academic updates through one secure portal.
              </p>
            </div>

            {!supabaseConfigured && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-2.5">
                <div className="font-bold">Live Parent Authentication Is Not Connected Yet</div>
                <p>
                  Parent sign-in activates once Supabase Cloud keys are added to{' '}
                  <code className="font-mono">.env.local</code> and migration{' '}
                  <code className="font-mono">0005_parent_portal.sql</code> is applied.
                </p>
                {previewAllowed && (
                  <button
                    type="button"
                    onClick={handleEnterPreview}
                    disabled={previewLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer disabled:opacity-60"
                  >
                    {previewLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Preview Parent Dashboard (Sample Data)
                  </button>
                )}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 flex items-start gap-2"
              >
                <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-start gap-2"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="parent-identifier"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5"
                >
                  Parent Mobile Number or Registered Email
                </label>
                <input
                  id="parent-identifier"
                  type="text"
                  inputMode="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. 9890123450 or parent@email.com"
                  autoComplete="username"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="parent-password"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password?role=parent"
                    className="text-xs font-semibold text-red-700 hover:text-red-800"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="parent-password"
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

              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-red-700 focus:ring-red-700/20"
                />
                Remember Me
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Login to Parent Portal
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-start gap-2">
              <Lock className="h-4 w-4 text-slate-700 shrink-0 mt-0.5" />
              <span>
                Parent accounts are created and authorized by the institute administration. Public
                self-registration is disabled. Contact the PLPC office if you need portal access.
              </span>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-600" />
                Secure, role-based access
              </span>
              <div className="flex flex-wrap gap-3 font-semibold">
                <Link href="/login/teacher" className="hover:text-red-700">
                  Faculty Login
                </Link>
                <Link href="/login/admin" className="hover:text-red-700">
                  Admin Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
