'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X, PhoneCall, MapPin, GraduationCap, Shield, BookOpenCheck } from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Institutional Bar */}
      <div className="bg-slate-950 text-slate-200 text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span>Latur Campus · Maharashtra</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5 text-amber-400" />
              <span>Admissions Helpline: +91 2382-240-000</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
              Admissions Open · Session 2026–27
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-medium">
            <Link href="/login/student" className="hover:text-white transition-colors">
              Student Login
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/login/teacher" className="hover:text-white transition-colors">
              Faculty Login
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/login/admin" className="hover:text-white transition-colors">
              Admin Console
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 py-3">
        <PlpcBrandLogo href="/" />

        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-700">
          <Link href="/#courses" className="hover:text-red-700 transition-colors">
            Courses & Batches
          </Link>
          <Link href="/#methodology" className="hover:text-red-700 transition-colors">
            Latur Pattern
          </Link>
          <Link href="/#announcements" className="hover:text-red-700 transition-colors">
            Notices
          </Link>
          <Link href="/admissions" className="hover:text-red-700 transition-colors">
            Admissions
          </Link>
          <Link href="/#contact" className="hover:text-red-700 transition-colors">
            Contact
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setPortalMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Portal Login
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>

            {portalMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                onMouseLeave={() => setPortalMenuOpen(false)}
              >
                <Link
                  href="/login/student"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-800"
                >
                  <GraduationCap className="h-4 w-4 text-red-700" />
                  <div>
                    <div className="font-semibold">Student Portal</div>
                    <div className="text-[11px] text-slate-500">Attendance, Fees & Notes</div>
                  </div>
                </Link>
                <Link
                  href="/login/teacher"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-800"
                >
                  <BookOpenCheck className="h-4 w-4 text-red-700" />
                  <div>
                    <div className="font-semibold">Teacher Portal</div>
                    <div className="text-[11px] text-slate-500">Assigned Batches & Attendance</div>
                  </div>
                </Link>
                <Link
                  href="/login/admin"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  <Shield className="h-4 w-4 text-slate-800" />
                  <div>
                    <div className="font-semibold">Admin Dashboard</div>
                    <div className="text-[11px] text-slate-500">Admissions, Fees & Accounts</div>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/#admissions"
            className="inline-flex items-center justify-center rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 transition-colors"
          >
            Apply for Admission
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <div className="grid grid-cols-1 gap-2 text-sm font-semibold text-slate-800">
            <Link href="/#courses" onClick={() => setMobileOpen(false)} className="py-2">
              Courses & Batches
            </Link>
            <Link href="/#methodology" onClick={() => setMobileOpen(false)} className="py-2">
              Latur Pattern Methodology
            </Link>
            <Link href="/#announcements" onClick={() => setMobileOpen(false)} className="py-2">
              Notice Board
            </Link>
            <Link href="/admissions" onClick={() => setMobileOpen(false)} className="py-2">
              Student Admission Form
            </Link>
          </div>
          <div className="pt-3 border-t border-slate-200 grid grid-cols-1 gap-2">
            <Link
              href="/login/student"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-900"
            >
              Student Portal Login
            </Link>
            <Link
              href="/login/teacher"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-900"
            >
              Teacher Login
            </Link>
            <Link
              href="/login/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-900"
            >
              Admin Login
            </Link>
            <Link
              href="/#admissions"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-red-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Apply for Admission
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
