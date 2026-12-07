'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, User } from 'lucide-react';
import type { StudentRecord } from '@/types/database';

interface StudentProfileClientProps {
  mode: 'live' | 'preview';
  student: StudentRecord;
}

export function StudentProfileClient({ mode, student }: StudentProfileClientProps) {
  const router = useRouter();
  const [mobile, setMobile] = useState(student.mobile);
  const [parentMobile, setParentMobile] = useState(student.parent_mobile);
  const [address, setAddress] = useState(student.address);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') {
      setProfileErr('Profile updates require Supabase Cloud connection.');
      return;
    }
    setProfileErr(null);
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, parentMobile, address }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileErr(data.error || 'Could not update contact info.');
        return;
      }
      setProfileMsg('Contact details updated.');
      router.refresh();
    } catch {
      setProfileErr('Network error.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') {
      setPwdErr('Password change requires live Supabase Auth.');
      return;
    }
    setPwdErr(null);
    setPwdMsg(null);
    setSavingPwd(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdErr(data.error || 'Failed to update password.');
        return;
      }
      setPwdMsg('Password changed successfully.');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setPwdErr('Network error.');
    } finally {
      setSavingPwd(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Student Profile & Security</h1>
        <p className="mt-1 text-sm text-slate-600">
          View your enrolled batch details, update contact information, or change your portal
          password.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <User className="h-4 w-4 text-red-700" />
            Academic & Contact Information
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs">
            <div>
              <div className="text-slate-500">Student ID</div>
              <div className="font-mono font-bold text-slate-900">{student.student_code}</div>
            </div>
            <div>
              <div className="text-slate-500">Full Name</div>
              <div className="font-bold text-slate-900">{student.full_name}</div>
            </div>
            <div>
              <div className="text-slate-500">Class / Standard</div>
              <div className="font-semibold text-slate-800">{student.class_name ?? 'Assigned'}</div>
            </div>
            <div>
              <div className="text-slate-500">Batch</div>
              <div className="font-semibold text-slate-800">{student.batch_name ?? 'Assigned'}</div>
            </div>
          </div>

          {profileMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {profileErr}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Student Mobile
            </label>
            <input
              type="tel"
              maxLength={10}
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Parent / Guardian Mobile
            </label>
            <input
              type="tel"
              maxLength={10}
              required
              value={parentMobile}
              onChange={(e) => setParentMobile(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Address
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Contact Details
          </button>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-red-700" />
            Update Portal Password
          </div>

          {pwdMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> {pwdMsg}
            </div>
          )}
          {pwdErr && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {pwdErr}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute inset-y-0 right-0 px-3 text-slate-500"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Confirm New Password
            </label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
          >
            {savingPwd && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
