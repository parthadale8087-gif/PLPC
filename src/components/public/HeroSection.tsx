'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Shield, Users, Award, BookOpen, Menu, X, ChevronRight } from 'lucide-react';
import type { ClassRecord, BatchRecord } from '@/types/database';

interface HeroSectionProps {
  classes: ClassRecord[];
  batches: BatchRecord[];
  supabaseConfigured: boolean;
}

const COURSE_OPTIONS = [
  { value: 'Foundation', label: 'Foundation (8th-10th)' },
  { value: 'JEE', label: 'JEE (Main + Advanced)' },
  { value: 'NEET', label: 'NEET-UG Medical' },
  { value: 'MHT-CET', label: 'MHT-CET Engineering' },
  { value: 'Target', label: 'Repeater / Target Batch' },
];

const CLASS_OPTIONS = [
  { value: '8', label: '8th Standard' },
  { value: '9', label: '9th Standard' },
  { value: '10', label: '10th Standard' },
  { value: '11', label: '11th Standard' },
  { value: '12', label: '12th Standard' },
  { value: 'repeater', label: 'Repeater / Dropper' },
];

const SESSION_OPTIONS = [
  { value: '2026-27', label: '2026–27' },
  { value: '2027-28', label: '2027–28' },
];

const CITIES = [
  'Latur', 'Osmanabad', 'Beed', 'Nanded', 'Parbhani', 'Hingoli', 
  'Aurangabad', 'Jalna', 'Ahmednagar', 'Solapur', 'Pune', 'Mumbai', 'Other'
];

export function HeroSection({ classes, batches, supabaseConfigured }: HeroSectionProps) {
  const [session, setSession] = useState('2026-27');
  const [course, setCourse] = useState('');
  const [classStandard, setClassStandard] = useState('');
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const openImageModal = () => {
    setImageModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeImageModal = () => {
    setImageModalOpen(false);
    document.body.style.overflow = '';
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!session) errors.session = 'Please select academic session';
    if (!course) errors.course = 'Please select a course';
    if (!classStandard) errors.classStandard = 'Please select class/standard';
    if (!studentName.trim()) errors.studentName = 'Student name is required';
    if (!parentName.trim()) errors.parentName = 'Parent name is required';
    if (!mobile.trim()) errors.mobile = 'Mobile number is required';
    else if (!/^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ''))) errors.mobile = 'Enter valid 10-digit mobile number';
    if (!email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter valid email address';
    if (!city) errors.city = 'Please select your city';
    if (!consent) errors.consent = 'You must agree to the privacy policy';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!validateForm()) return;
    setSubmitting(true);

    try {
      // Map course/class to actual class/batch IDs for backend
      const selectedClass = classes.find(c => c.stream === course);
      const matchingBatches = selectedClass 
        ? batches.filter(b => b.class_id === selectedClass.id && b.is_active)
        : [];
      const selectedBatch = matchingBatches[0];

      const response = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentFullName: studentName,
          dateOfBirth: '2010-01-01', // Will be collected in detailed form
          mobile: mobile.replace(/\D/g, ''),
          parentName,
          parentMobile: mobile.replace(/\D/g, ''),
          email,
          address: city,
          classId: selectedClass?.id ?? classes[0]?.id ?? '',
          preferredBatchId: selectedBatch?.id ?? batches[0]?.id ?? '',
          academicYear: session,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Could not submit enquiry. Please try again.');
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setSuccess(true);
      setStudentName('');
      setParentName('');
      setMobile('');
      setEmail('');
      setCourse('');
      setClassStandard('');
      setCity('');
      setConsent(false);
    } catch {
      if (!supabaseConfigured) {
        setError('Backend not configured. Please connect Supabase in .env.local to submit enquiries.');
      } else {
        setError('Network error. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden" aria-labelledby="hero-heading">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" 
             style={{ backgroundImage: 'url("/images/hero-bg-optimized.png")' }} />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-slate-900/70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(185,28,28,0.15)_0%,transparent_60%)]" />
      </div>

      {/* Hamburger Menu Button - Top Right */}
      <button
        onClick={openImageModal}
        className="absolute top-6 right-6 z-30 flex flex-col items-center justify-center gap-5 w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 hover:border-white/30 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/50"
        aria-label="View campus gallery"
        aria-expanded={imageModalOpen}
      >
        <span className="relative w-5 h-0.5 bg-white rounded transition-all duration-300" />
        <span className="relative w-5 h-0.5 bg-white rounded transition-all duration-300" />
        <span className="relative w-5 h-0.5 bg-white rounded transition-all duration-300" />
      </button>

      {/* Floating Particles */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="absolute rounded-full bg-red-600/20 animate-float"
            style={{
              width: `${20 + i * 15}px`,
              height: `${20 + i * 15}px`,
              left: `${10 + i * 18}%`,
              top: `${15 + i * 12}%`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${6 + i * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-20 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Side - Welcome Content */}
          <div className="lg:col-span-7 space-y-8 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-sm font-semibold text-amber-300">
              <Award className="h-4 w-4" />
              <span>Admissions Open 2026–27 · Latur Pattern Excellence</span>
            </div>

            <h1 id="hero-heading" className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              Welcome to{' '}
              <span className="bg-gradient-to-r from-white via-amber-200 to-white bg-clip-text text-transparent">
                PRIME LATUR PATTERN CLASSES
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-200/90 max-w-2xl leading-relaxed">
              Your Destination for Foundation, JEE, NEET & MHT-CET Excellence
            </p>

            <div className="text-base text-slate-300/80 max-w-xl leading-relaxed space-y-3">
              <p>
                With over a decade of academic excellence, PLPC combines the legendary <strong>Latur Pattern</strong> methodology 
                with modern digital learning tools. Our structured approach ensures every student builds strong fundamentals, 
                develops problem-solving speed, and achieves their target ranks.
              </p>
              <p>
                Experience disciplined coaching with daily practice problems (DPPs), weekly cumulative tests, 
                verified attendance tracking, and transparent fee management — all in one integrated platform.
              </p>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">10+</div>
                <div className="text-xs text-slate-400">Academic Tracks</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">5000+</div>
                <div className="text-xs text-slate-400">Students Mentored</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">50+</div>
                <div className="text-xs text-slate-400">Expert Faculty</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">95%+</div>
                <div className="text-xs text-slate-400">Success Rate</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/#courses"
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-7 py-3.5 text-base font-semibold text-white hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/30 transition-all shadow-sm"
              >
                Explore Our Courses
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/#about"
                className="inline-flex items-center gap-2 rounded-lg border-2 border-white/30 bg-white/5 px-7 py-3.5 text-base font-semibold text-white hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm"
              >
                Know About PLPC
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-300/70">
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-amber-400" />
                Admin-Verified Accounts
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-amber-400" />
                100% Live Attendance
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-400" />
                Latur Pattern Tests
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-amber-400" />
                Digital Study Materials
              </span>
            </div>
          </div>

          {/* Right Side - Admission Enquiry Form */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border border-white/20 overflow-hidden animate-fade-up delay-100">
              {/* Form Header */}
              <div className="relative px-6 py-6 bg-gradient-to-r from-red-700 to-red-800">
                <div 
                  className="absolute inset-0 opacity-50" 
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '60px 60px',
                  }} 
                />
                <h2 className="relative text-xl sm:text-2xl font-extrabold text-white">Admission Enquiry 2026–27</h2>
                <p className="relative mt-1 text-slate-100/80 text-sm">Take the first step towards your academic success</p>
              </div>

              {/* Success State */}
              {success ? (
                <div className="p-6 sm:p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Enquiry Submitted Successfully!</h3>
                  <p className="mt-2 text-slate-600">Our admissions team will contact you within 24 hours.</p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="mt-6 inline-flex items-center gap-2 text-red-700 font-semibold hover:text-red-800"
                  >
                    Submit Another Enquiry
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
                  {!supabaseConfigured && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
                      <span className="flex-shrink-0 mt-0.5">⚠</span>
                      <span>
                        <strong>Preview Mode:</strong> Backend not connected. Configure Supabase in <code className="font-mono">.env.local</code> for real submissions.
                      </span>
                    </div>
                  )}

                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
                      <span className="flex-shrink-0">✕</span>
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {/* Academic Session */}
                    <div>
                      <label htmlFor="session" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Academic Session <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="session"
                        required
                        value={session}
                        onChange={(e) => setSession(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15"
                      >
                        {SESSION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      {fieldErrors.session && <p className="mt-1 text-xs text-red-600">{fieldErrors.session}</p>}
                    </div>

                    {/* Course */}
                    <div>
                      <label htmlFor="course" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Select Course <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="course"
                        required
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15"
                      >
                        <option value="">Choose Course</option>
                        {COURSE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      {fieldErrors.course && <p className="mt-1 text-xs text-red-600">{fieldErrors.course}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Class/Standard */}
                    <div>
                      <label htmlFor="classStandard" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Class / Standard <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="classStandard"
                        required
                        value={classStandard}
                        onChange={(e) => setClassStandard(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15"
                      >
                        <option value="">Choose Class</option>
                        {CLASS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      {fieldErrors.classStandard && <p className="mt-1 text-xs text-red-600">{fieldErrors.classStandard}</p>}
                    </div>

                    {/* City */}
                    <div>
                      <label htmlFor="city" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        City <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="city"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15"
                      >
                        <option value="">Select City</option>
                        {CITIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      {fieldErrors.city && <p className="mt-1 text-xs text-red-600">{fieldErrors.city}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Student Name */}
                    <div>
                      <label htmlFor="studentName" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Student Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="studentName"
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Full name of student"
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15 ${
                          fieldErrors.studentName ? 'border-red-400 bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {fieldErrors.studentName && <p className="mt-1 text-xs text-red-600">{fieldErrors.studentName}</p>}
                    </div>

                    {/* Parent Name */}
                    <div>
                      <label htmlFor="parentName" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Parent / Guardian Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="parentName"
                        type="text"
                        required
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        placeholder="Father / Mother / Guardian"
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15 ${
                          fieldErrors.parentName ? 'border-red-400 bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {fieldErrors.parentName && <p className="mt-1 text-xs text-red-600">{fieldErrors.parentName}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Mobile */}
                    <div>
                      <label htmlFor="mobile" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="mobile"
                        type="tel"
                        required
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit mobile"
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15 ${
                          fieldErrors.mobile ? 'border-red-400 bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {fieldErrors.mobile && <p className="mt-1 text-xs text-red-600">{fieldErrors.mobile}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                        Email Address <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@example.com"
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15 ${
                          fieldErrors.email ? 'border-red-400 bg-red-50' : 'border-slate-300'
                        }`}
                      />
                      {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
                    </div>
                  </div>

                  {/* Consent */}
                  <div className="flex items-start gap-3">
                    <input
                      id="consent"
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-2 focus:ring-red-600/20 focus:ring-offset-2 cursor-pointer"
                      aria-describedby="consent-error"
                    />
                    <label htmlFor="consent" className="text-xs text-slate-600 leading-relaxed">
                      I agree to the <a href="/privacy" className="text-red-700 hover:text-red-800 underline">Privacy Policy</a> and consent to be contacted by PLPC for admission-related communications via phone, email, or WhatsApp.
                    </label>
                  </div>
                  {fieldErrors.consent && <p id="consent-error" className="text-xs text-red-600 ml-7">{fieldErrors.consent}</p>}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-6 py-3.5 text-base font-semibold text-white hover:bg-red-800 hover:shadow-lg hover:shadow-red-600/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                  >
                    {submitting ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Enquiry
                        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>

                  <p className="text-center text-[11px] text-slate-500">
                    By submitting, you authorize PLPC to contact you. Your data is secure and never shared with third parties.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Modal - Campus Gallery */}
      {imageModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm animate-fade-in"
          onClick={closeImageModal}
          role="dialog"
          aria-modal="true"
          aria-label="Campus gallery view"
        >
          <button
            onClick={closeImageModal}
            className="absolute top-6 right-6 z-60 flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label="Close gallery"
          >
            <X className="h-6 w-6" />
          </button>
          
          <div className="relative max-w-[90vw] max-h-[90vh] p-4">
            <img
              src="/images/hero-mobile-optimized.png"
              alt="PLPC Campus Gallery - Latur Pattern Classes"
              className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 text-center text-white/60 text-sm font-medium">
              PLPC Campus · Latur, Maharashtra
            </p>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-up {
          animation: fade-up 0.8s ease-out forwards;
        }
        .animate-fade-up.delay-100 {
          animation-delay: 0.1s;
          opacity: 0;
          animation-fill-mode: forwards;
        }
        .animate-float {
          animation: float ease-in-out infinite;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </section>
  );
}