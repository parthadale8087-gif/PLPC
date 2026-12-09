'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Baby,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  School,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import type { UserRole } from '@/types/database';

interface NavItem {
  label: string;
  href: string;
  iconName: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  admissions: UserPlus,
  teachers: UserCheck,
  parents: Users,
  students: GraduationCap,
  fees: CreditCard,
  attendance: CalendarCheck,
  materials: BookOpen,
  announcements: Bell,
  academics: School,
  reports: FileSpreadsheet,
  password: KeyRound,
  security: ShieldCheck,
  child: Baby,
  results: ClipboardList,
  papers: FileText,
  progress: TrendingUp,
  updates: Megaphone,
  profile: UserCheck,
};

export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  admin: [
    { label: 'Overview', href: '/portal/admin', iconName: 'dashboard' },
    { label: 'Pending Admissions', href: '/portal/admin/admissions', iconName: 'admissions' },
    { label: 'Teachers & Assignments', href: '/portal/admin/teachers', iconName: 'teachers' },
    { label: 'Parents & Child Links', href: '/portal/admin/parents', iconName: 'parents' },
    { label: 'Students Directory', href: '/portal/admin/students', iconName: 'students' },
    { label: 'Fees & Transactions', href: '/portal/admin/fees', iconName: 'fees' },
    { label: 'Attendance & Audits', href: '/portal/admin/attendance', iconName: 'attendance' },
    { label: 'Classes, Batches & Subjects', href: '/portal/admin/academics', iconName: 'academics' },
    { label: 'Study Materials', href: '/portal/admin/materials', iconName: 'materials' },
    { label: 'Announcements', href: '/portal/admin/announcements', iconName: 'announcements' },
    { label: 'Reports & Exports', href: '/portal/admin/reports', iconName: 'reports' },
  ],
  teacher: [
    { label: 'Faculty Overview', href: '/portal/teacher', iconName: 'dashboard' },
    { label: 'Mark Attendance', href: '/portal/teacher/attendance', iconName: 'attendance' },
    { label: 'Exam Marks Entry', href: '/portal/teacher/exams', iconName: 'results' },
    { label: 'Study Materials & Papers', href: '/portal/teacher/materials', iconName: 'materials' },
    { label: 'Announcements', href: '/portal/teacher/announcements', iconName: 'announcements' },
  ],
  student: [
    { label: 'Student Dashboard', href: '/portal/student', iconName: 'dashboard' },
    { label: 'Fees & Online Payment', href: '/portal/student/fees', iconName: 'fees' },
    { label: 'My Attendance', href: '/portal/student/attendance', iconName: 'attendance' },
    { label: 'Study Materials', href: '/portal/student/materials', iconName: 'materials' },
    { label: 'Announcements', href: '/portal/student/announcements', iconName: 'announcements' },
    { label: 'Profile & Password', href: '/portal/student/profile', iconName: 'password' },
  ],
  parent: [
    { label: 'Dashboard', href: '/portal/parent', iconName: 'dashboard' },
    { label: 'My Child', href: '/portal/parent/my-child', iconName: 'child' },
    { label: 'Daily Attendance', href: '/portal/parent/attendance', iconName: 'attendance' },
    { label: 'Examination Results', href: '/portal/parent/results', iconName: 'results' },
    { label: 'Previous Test Papers', href: '/portal/parent/papers', iconName: 'papers' },
    { label: 'Academic Progress', href: '/portal/parent/progress', iconName: 'progress' },
    { label: 'Important Updates', href: '/portal/parent/updates', iconName: 'updates' },
    { label: 'My Profile', href: '/portal/parent/profile', iconName: 'profile' },
    { label: 'Change Password', href: '/portal/parent/change-password', iconName: 'password' },
  ],
};

interface PortalShellProps {
  role: UserRole;
  mode: 'live' | 'preview';
  fullName: string;
  identifierBadge: string;
  subLabel?: string;
  children: React.ReactNode;
}

export function PortalShell({
  role,
  mode,
  fullName,
  identifierBadge,
  subLabel,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navItems = ROLE_NAV_ITEMS[role];

  async function handleLogout() {
    setSigningOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(`/login/${role}`);
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <PlpcBrandLogo href="/" compact />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role Identity Block */}
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-red-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {role} Portal
          </span>
          <span className="font-mono text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            {identifierBadge}
          </span>
        </div>
        <div className="mt-2 font-bold text-sm text-slate-900 truncate">{fullName}</div>
        {subLabel && <div className="text-xs text-slate-500 truncate">{subLabel}</div>}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.iconName] ?? LayoutDashboard;
          const active =
            item.href === `/portal/${role}`
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-red-50 text-red-800 border border-red-200/80'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-red-700' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="p-3 border-t border-slate-200">
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? 'Signing Out...' : 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Preview Warning Banner (Strictly non-auth mode) */}
        {mode === 'preview' && (
          <div className="no-print bg-amber-50 border-b border-amber-300 px-4 sm:px-6 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
              <span>
                <strong>Non-Persistent UI Preview Mode:</strong> Displaying sample UI layout because
                Supabase Cloud keys are not configured in <code className="font-mono">.env.local</code>.
                Real accounts, database writes, and Razorpay payments are disabled until connected.
              </span>
            </div>
            <Link
              href={`/login/${role}`}
              onClick={async (e) => {
                e.preventDefault();
                await handleLogout();
              }}
              className="font-bold underline text-amber-900"
            >
              Exit Preview
            </Link>
          </div>
        )}

        {/* Mobile Header Bar */}
        <header className="no-print lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700"
            aria-label="Open Navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            PLPC {role} Portal
          </span>
          <span className="font-mono text-xs font-semibold text-red-700">{identifierBadge}</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
