'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck, UserCheck, Users, Smartphone, Laptop, Monitor, CheckCircle2, XCircle, Key, ChevronDown, ChevronUp } from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import { MOCK_ADMINS } from '@/lib/mock-data/mock-portal-data';

interface AdminLoginCardProps {
  supabaseConfigured: boolean;
  previewAllowed: boolean;
}

const ADMIN_SLOTS = [
  { id: 'admin-1', label: 'Primary Owner Admin', code: 'PLPC-ADM-001', description: 'Full administrative access - Institute Owner' },
  { id: 'admin-2', label: 'Secondary Owner Admin', code: 'PLPC-ADM-002', description: 'Full administrative access - Co-Owner' },
];

export function AdminLoginCard({ supabaseConfigured, previewAllowed }: AdminLoginCardProps) {
  const router = useRouter();
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDevices, setShowDevices] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);

  // Demo credentials for each admin slot
  const adminCredentials = {
    'admin-1': { email: 'admin1@plpc.in', password: 'Plpc@Admin2026' },
    'admin-2': { email: 'admin2@plpc.in', password: 'Plpc@Admin2026' },
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const slot = ADMIN_SLOTS[selectedSlot];
      const creds = adminCredentials[slot.id as keyof typeof adminCredentials];
      
      // Auto-fill if using demo credentials
      const loginIdentifier = identifier || creds.email;
      const loginPassword = password || creds.password;

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'admin', identifier: loginIdentifier, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }

      router.push(data.redirectTo || '/portal/admin');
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
      const slot = ADMIN_SLOTS[selectedSlot];
      const res = await fetch('/api/preview/enter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'admin' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Preview mode unavailable.');
        return;
      }
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError('Unable to launch admin dashboard preview.');
    } finally {
      setPreviewLoading(false);
    }
  }

  function fillDemoCredentials() {
    const creds = adminCredentials[ADMIN_SLOTS[selectedSlot].id as keyof typeof adminCredentials];
    setIdentifier(creds.email);
    setPassword(creds.password);
  }

  const currentAdmin = MOCK_ADMINS[selectedSlot];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between">
          <PlpcBrandLogo href="/" compact />
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-700">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to PLPC Home
          </Link>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Left Column - Admin Info & Slots */}
          <div className="lg:col-span-5 bg-slate-950 text-white p-7 sm:p-8 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Authority Console</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight">Institute Admin Login</h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Restricted access for authorized administrators only. 
                Two designated admin accounts with device-level authorization.
              </p>

              {/* Admin Slots Selection */}
              <div className="space-y-3">
                <h3 className="font-semibold text-amber-300 text-sm">Administrator Account Slots</h3>
                {ADMIN_SLOTS.map((slot, idx) => (
                  <button
                    key={slot.id}
                    onClick={() => { setSelectedSlot(idx); fillDemoCredentials(); }}
                    className={`w-full rounded-xl p-4 text-left transition-all ${
                      selectedSlot === idx
                        ? 'bg-red-600/20 border-2 border-red-500'
                        : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedSlot === idx ? 'bg-red-500' : 'bg-slate-700'}`}>
                          {idx === 0 ? <Users className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-semibold">{slot.label}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{slot.code}</div>
                        </div>
                      </div>
                      {selectedSlot === idx && (
                        <CheckCircle2 className="h-5 w-5 text-red-400" />
                      )}
                    </div>
                    <div className="mt-2 text-xs text-slate-400">{slot.description}</div>
                  </button>
                ))}
              </div>

              {/* Current Admin Info */}
              <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-4 space-y-2">
                <div className="font-semibold text-amber-300 flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  Selected Admin: {currentAdmin.full_name}
                </div>
                <div className="text-xs text-slate-300 space-y-1">
                  <div><span className="font-medium text-slate-200">Admin Code:</span> {currentAdmin.admin_code}</div>
                  <div><span className="font-medium text-slate-200">Email:</span> {currentAdmin.email}</div>
                  <div><span className="font-medium text-slate-200">Mobile:</span> {currentAdmin.mobile}</div>
                  <div><span className="font-medium text-slate-200">Last Login:</span> {currentAdmin.last_login ?? 'Never'}</div>
                </div>
              </div>

              {/* Device Management */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-amber-300 text-sm flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    Authorized Devices (Max 2)
                  </h3>
                  <button
                    onClick={() => setShowDevices(!showDevices)}
                    className="text-xs font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1"
                  >
                    {showDevices ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    {showDevices ? 'Hide' : 'Manage'}
                  </button>
                </div>

                {showDevices && (
                  <div className="space-y-2">
                    {currentAdmin.authorized_devices.length > 0 ? (
                      currentAdmin.authorized_devices.map((device, idx) => (
                        <div key={device} className="rounded-lg border border-slate-700 bg-slate-900/50 p-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center">
                              {idx === 0 ? <Laptop className="h-4 w-4 text-slate-400" /> : <Monitor className="h-4 w-4 text-slate-400" />}
                            </div>
                            <div>
                              <div className="font-medium text-sm">Device {idx + 1}</div>
                              <div className="text-[11px] text-slate-400">Last active: {currentAdmin.last_login ?? 'Unknown'}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-400">Active</span>
                            <button className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1">
                              <XCircle className="h-3.5 w-3.5" /> Revoke
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-lg border-2 border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
                        <div className="text-slate-400 mb-2">No devices authorized yet</div>
                        <p className="text-[11px] text-slate-500 mb-3">Devices are automatically authorized on first successful login</p>
                        <button className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline">Add Device Manually</button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Links */}
              <div className="flex flex-wrap gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800">
                <Link href="/login/parent" className="hover:text-white">Parent Login →</Link>
                <Link href="/login/teacher" className="hover:text-white">Teacher Login →</Link>
                <Link href="/login/student" className="hover:text-white">Student Login →</Link>
              </div>
            </div>

            {/* Credentials Help */}
            {showCredentials && (
              <div className="rounded-xl border border-amber-300 bg-amber-500/10 p-4 text-xs space-y-2">
                <div className="font-bold text-amber-900 flex items-center gap-2">
                  <Key className="h-3.5 w-3.5" />
                  Demo Credentials (Auto-filled on slot selection)
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-700 bg-amber-50 rounded-lg p-2">
                  <div><span className="font-semibold">Admin 1:</span> admin1@plpc.in / Plpc@Admin2026</div>
                  <div><span className="font-semibold">Admin 2:</span> admin2@plpc.in / Plpc@Admin2026</div>
                </div>
                <button onClick={() => setShowCredentials(false)} className="text-amber-700 underline">Hide</button>
              </div>
            )}
          </div>

          {/* Right Column - Login Form */}
          <div className="lg:col-span-7 p-7 sm:p-9 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Sign in to Admin Console</h2>
              <p className="mt-1 text-xs text-slate-500">Enter your official PLPC admin credentials below.</p>
            </div>

            {!supabaseConfigured && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-2.5">
                <div className="font-bold">Supabase Cloud Not Connected Yet</div>
                <p>Live authentication activates once you add your Supabase Cloud keys to <code className="font-mono">.env.local</code>.</p>
                {previewAllowed && (
                  <button type="button" onClick={handleEnterPreview} disabled={previewLoading} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer">
                    {previewLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Inspect Admin Dashboard UI (Non-Auth Preview)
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
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">Admin Email Address</label>
                <input
                  type="email"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="admin@plpc-institute.in"
                  autoComplete="username"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700">Password</label>
                  <Link href="/forgot-password?role=admin" className="text-xs font-semibold text-red-700 hover:text-red-800">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-700/15"
                  />
                  <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800 cursor-pointer">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={showCredentials} onChange={e => setShowCredentials(e.target.checked)} className="rounded border-slate-300 text-red-700 focus:ring-red-500" />
                  Show demo credentials
                </label>
                <button type="button" onClick={fillDemoCredentials} className="text-xs font-semibold text-red-700 hover:text-red-800">Use Demo Credentials</button>
              </div>

              <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Login to Admin Console
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200 text-xs text-slate-600">
              <p className="font-medium text-slate-700">Security Notice:</p>
              <ul className="mt-2 space-y-1 list-disc list-inside text-slate-600">
                <li>Maximum 2 authorized devices per admin account</li>
                <li>All admin actions are logged and auditable</li>
                <li>Fee adjustments and attendance edits require verification</li>
                <li>Device access can be revoked from this screen</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}