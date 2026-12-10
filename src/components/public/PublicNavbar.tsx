'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X, Phone, MapPin, Shield, BookOpenCheck, ArrowRight, Users, GraduationCap } from 'lucide-react';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [aboutMenuOpen, setAboutMenuOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Home', href: '/' },
    { 
      label: 'About Us', 
      href: '/#about',
      dropdown: [
        { label: 'About PLPC', href: '/#about' },
        { label: 'Why Choose PLPC', href: '/#methodology' },
        { label: 'Results & Achievements', href: '/#results' },
        { label: 'Official Posters', href: '/#posters' },
      ]
    },
    { 
      label: 'Courses & Batches', 
      href: '/#courses',
      dropdown: [
        { label: 'Foundation (Std 5th–10th)', href: '/#courses?stream=Foundation' },
        { label: 'IIT-JEE (11th & 12th)', href: '/#courses?stream=JEE' },
        { label: 'NEET (11th & 12th)', href: '/#courses?stream=NEET' },
        { label: 'MHT-CET (11th & 12th)', href: '/#courses?stream=MHT-CET' },
        { label: 'Board (11th & 12th)', href: '/#courses?stream=Board' },
      ]
    },
    { label: 'Latur Pattern', href: '/#methodology' },
    { label: 'Results', href: '/#results' },
    { label: 'Notices', href: '/#announcements' },
    { label: 'Admissions', href: '/admissions' },
    { label: 'Contact', href: '/#contact' },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'shadow-md bg-white/95 backdrop-blur-sm' : 'bg-white shadow-xs'}`}>
      {/* Top Bar */}
      <div className="bg-slate-950 text-slate-200 text-xs hidden md:block">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span>Gevrai Campus, Dist. Beed</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              <span>Admissions: +91 99217 50166</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
              Admissions Open · Session 2026–27
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-medium">
            <Link href="/login/student" className="hover:text-white transition-colors flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5" />
              Student Login
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/login/teacher" className="hover:text-white transition-colors flex items-center gap-1.5">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Faculty Login
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/login/admin" className="hover:text-white transition-colors flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" />
              Admin Console
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 lg:h-18 gap-4">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <PlpcBrandLogo href="/" />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:gap-1">
            {navItems.map((item) => (
              <div 
                key={item.label} 
                className="relative"
                onMouseEnter={() => {
                  if (item.label === 'About Us') setAboutMenuOpen(true);
                  if (item.label === 'Courses & Batches') setCoursesMenuOpen(true);
                }}
                onMouseLeave={() => {
                  if (item.label === 'About Us') setAboutMenuOpen(false);
                  if (item.label === 'Courses & Batches') setCoursesMenuOpen(false);
                }}
              >
                <Link
                  href={item.href}
                  className="flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-700 hover:text-red-700 transition-colors rounded-lg"
                >
                  {item.label}
                  {item.dropdown && (
                    <ChevronDown className="h-4 w-4 text-slate-500 transition-transform" />
                  )}
                </Link>

                {/* About Us Dropdown */}
                {item.label === 'About Us' && aboutMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg animate-fade-in">
                    {item.dropdown!.map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Courses Dropdown */}
                {item.label === 'Courses & Batches' && coursesMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white py-2 shadow-lg animate-fade-in">
                    {item.dropdown!.map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="hidden lg:flex lg:items-center lg:gap-3">
            {/* Portal Login Dropdown */}
            <div className="relative" onMouseEnter={() => setPortalMenuOpen(true)} onMouseLeave={() => setPortalMenuOpen(false)}>
              <button
                type="button"
                onClick={() => setPortalMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-red-300 transition-colors cursor-pointer"
              >
                Portal Login
                <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${portalMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {portalMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-lg animate-fade-in">
                  <Link
                    href="/login/student"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-800 transition-colors"
                  >
                    <div className="h-9 w-9 rounded-lg bg-red-100 flex items-center justify-center">
                      <GraduationCap className="h-4.5 w-4.5 text-red-700" />
                    </div>
                    <div>
                      <div className="font-semibold">Student Portal</div>
                      <div className="text-[11px] text-slate-500">
                        Attendance, Materials, Fees &amp; Payments
                      </div>
                    </div>
                  </Link>
                  <Link
                    href="/login/teacher"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-800 transition-colors"
                  >
                    <div className="h-9 w-9 rounded-lg bg-red-100 flex items-center justify-center">
                      <BookOpenCheck className="h-4.5 w-4.5 text-red-700" />
                    </div>
                    <div>
                      <div className="font-semibold">Faculty Portal</div>
                      <div className="text-[11px] text-slate-500">Assigned Batches, Attendance & Materials</div>
                    </div>
                  </Link>
                  <Link
                    href="/login/admin"
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-800 hover:bg-slate-100 transition-colors"
                  >
                    <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center">
                      <Shield className="h-4.5 w-4.5 text-slate-800" />
                    </div>
                    <div>
                      <div className="font-semibold">Admin Console</div>
                      <div className="text-[11px] text-slate-500">Admissions, Fees, Accounts & Reports</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Apply for Admission Button */}
            <Link
              href="/admissions"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 hover:shadow-lg transition-all shadow-sm"
            >
              <ArrowRight className="h-4 w-4" />
              Apply for Admission
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pb-6 animate-slide-down">
            <div className="pt-4 space-y-1">
              {navItems.map((item) => (
                <div key={item.label}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 px-2 text-sm font-semibold text-slate-800 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    {item.label}
                  </Link>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="rounded-lg border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-900">
                Portal Access
              </div>
              <Link
                href="/login/student"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-900 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors"
              >
                Student Portal Login
              </Link>
              <Link
                href="/login/teacher"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-900 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors"
              >
                Faculty Login
              </Link>
              <Link
                href="/login/admin"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-900 hover:bg-slate-50 hover:border-slate-400 transition-colors"
              >
                Admin Login
              </Link>
              <Link
                href="/admissions"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg bg-red-700 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-red-800 transition-colors"
              >
                Apply for Admission
              </Link>
            </div>
          </div>
        )}
      </nav>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out forwards;
        }
      `}</style>
    </header>
  );
}