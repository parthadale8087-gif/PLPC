import React, { Suspense } from 'react';
import Link from 'next/link';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { loadPublicCatalog } from '@/lib/data/public-catalog';
import { isSupabasePublicConfigured } from '@/lib/env';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { CoursesDirectory } from '@/components/public/CoursesDirectory';
import { AdmissionForm } from '@/components/public/AdmissionForm';

async function HomeDynamicContent() {
  const catalog = await loadPublicCatalog();
  const supabaseConfigured = isSupabasePublicConfigured();

  return (
    <>
      {catalog.mode === 'preview' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900">
          <strong>Setup Notice:</strong> Showing initial PLPC catalog preview. Connect your Supabase
          Cloud keys in <code className="font-mono">.env.local</code> to enable live cloud
          admissions, portal logins, attendance, and Razorpay payments.
        </div>
      )}

      {/* Hero Section */}
      <section className="relative bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900">
                <Award className="h-4 w-4 text-amber-700" />
                <span>Latur Pattern Academic System · Session 2026–27 Admissions Open</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.15]">
                Disciplined Coaching for{' '}
                <span className="text-red-700">Foundation, JEE, NEET & MHT-CET</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                PRIME LATUR PATTERN CLASSES (PLPC) combines rigorous classroom instruction, Daily
                Practice Problems (DPPs), cumulative testing, verified attendance transparency, and
                secure digital fee management in one unified institutional platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="#admissions"
                  className="inline-flex items-center justify-center rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-800 transition-colors"
                >
                  Apply for Student Admission
                </Link>
                <Link
                  href="/login/student"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  Student Portal Login
                </Link>
                <Link
                  href="#courses"
                  className="inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-red-700 hover:text-red-800"
                >
                  Explore Batches →
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
                <div>
                  <div className="text-xl font-extrabold text-slate-900">10+ Tracks</div>
                  <div className="text-xs text-slate-600">8th to 12th & Repeaters</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900">Weekly</div>
                  <div className="text-xs text-slate-600">Latur Pattern OMR/CBT Tests</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900">100% Live</div>
                  <div className="text-xs text-slate-600">Attendance & Fee Ledger</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900">Verified</div>
                  <div className="text-xs text-slate-600">Admin-Approved Accounts</div>
                </div>
              </div>
            </div>

            {/* Structured Institutional Overview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-red-700">
                      PLPC Digital Ecosystem
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                      Role-Separated Institute Portals
                    </h2>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-red-700" />
                </div>

                <div className="space-y-3">
                  <Link
                    href="/login/student"
                    className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-red-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-red-700" />
                        Student Portal
                      </span>
                      <span className="text-xs font-semibold text-red-700">Login →</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Access study PDFs, daily attendance calendar, Razorpay fee payments & receipts.
                    </p>
                  </Link>

                  <Link
                    href="/login/teacher"
                    className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-red-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-red-700" />
                        Teacher / Faculty Portal
                      </span>
                      <span className="text-xs font-semibold text-red-700">Login →</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Take batch attendance with audit trails, upload study material & post notices.
                    </p>
                  </Link>

                  <Link
                    href="/login/admin"
                    className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-slate-900" />
                        Admin Management Console
                      </span>
                      <span className="text-xs font-semibold text-slate-800">Login →</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Approve admissions, issue PLPC IDs, manage faculty, fees, and export reports.
                    </p>
                  </Link>
                </div>

                <div className="rounded-lg bg-white border border-amber-200 px-3.5 py-2.5 text-xs text-slate-700">
                  <span className="font-bold text-amber-800">Security Notice:</span> No public teacher
                  signup. Student portals activate only after Admin admission verification.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses & Batches Directory */}
      <section id="courses" className="bg-slate-50 py-16 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CoursesDirectory classes={catalog.classes} batches={catalog.batches} />
        </div>
      </section>

      {/* Latur Pattern Methodology */}
      <section id="methodology" className="bg-white py-16 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-red-700">
              Academic Discipline
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              The PLPC Latur Pattern Advantage
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Built around structured daily rigor, measurable attendance accountability, and
              complete financial transparency for parents.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: BookOpen,
                title: 'Curated Study Materials',
                desc: 'Batch-specific PDF notes, DPPs, and previous paper compendiums uploaded directly by assigned faculty.',
              },
              {
                icon: CalendarCheck,
                title: 'Session-Wise Attendance',
                desc: 'Every class session logged by faculty with duplicate prevention, calendar view, and audit tracking.',
              },
              {
                icon: CreditCard,
                title: 'Verified Online & Offline Fees',
                desc: 'Installment tracking, Razorpay UPI/Card/NetBanking checkout, server signature verification & PDF receipts.',
              },
              {
                icon: FileSpreadsheet,
                title: 'Controlled Academic Governance',
                desc: 'Strict Admin-only account provisioning ensures only verified students and faculty access internal data.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-700 mb-4">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public Notice Board */}
      <section id="announcements" className="bg-slate-50 py-14 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-red-700">
                Institute Notice Board
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Official Announcements & Circulars
              </h2>
            </div>
            <Bell className="h-6 w-6 text-amber-600" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {catalog.announcements.length === 0 ? (
              <div className="col-span-full rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                No public announcements posted yet.
              </div>
            ) : (
              catalog.announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        ann.priority === 'urgent'
                          ? 'bg-red-100 text-red-800'
                          : ann.priority === 'important'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ann.priority}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(ann.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{ann.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{ann.content}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Public Student Admission Application Section */}
      <section id="admissions" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-red-700">
                Admissions 2026–27
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Online Student Admission Application
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Complete this form to apply for admission to PRIME LATUR PATTERN CLASSES (PLPC).
                Every application is verified by the Admin Office before batch allocation and fee
                structure assignment.
              </p>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3 text-xs text-slate-700">
                <div className="font-bold text-slate-900 text-sm">How Account Activation Works</div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>1. Submit student & guardian details online.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>2. Admin reviews application, assigns batch & fee structure.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    3. System generates unique Student ID (e.g.{' '}
                    <span className="font-mono font-semibold">PLPC-2026-0001</span>) & temporary
                    password.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>4. Student sets a personal password on first login.</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                <AdmissionForm
                  classes={catalog.classes}
                  batches={catalog.batches}
                  supabaseConfigured={supabaseConfigured}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
              Loading PRIME LATUR PATTERN CLASSES platform...
            </div>
          }
        >
          <HomeDynamicContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
