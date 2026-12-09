'use client';

import React from 'react';
import { 
  Users, BookOpen, Award, Zap, Shield, Target, 
  BarChart2, Clock, CheckCircle2, Brain, Heart, GraduationCap 
} from 'lucide-react';

const highlights = [
  {
    icon: Users,
    title: 'Experienced Subject Faculty',
    description:
      'A dedicated teaching team across Physics, Chemistry, Mathematics, Biology and English, including M.Sc., M.A., B.Ed. and Ph.D. qualified faculty.',
    stat: 'M.Sc./M.A.',
    statLabel: 'Qualified Teaching Team',
  },
  {
    icon: BookOpen,
    title: 'Digital Board & Concept Teaching',
    description:
      'Digital-board lessons with PPT and animation support help students understand core concepts clearly before moving to problem solving.',
    stat: 'PPT + Animation',
    statLabel: 'Chapter Explanations',
  },
  {
    icon: Target,
    title: 'Regular Test Series',
    description:
      'Regular NEET/JEE-pattern tests and cumulative assessments help students build speed, accuracy and exam temperament.',
    stat: 'Regular',
    statLabel: 'Tests & Assessments',
  },
  {
    icon: BarChart2,
    title: 'Parent Progress Tracking',
    description:
      'A secure parent portal shows attendance, examination marks, previous test papers and subject-wise progress in one place.',
    stat: 'Live',
    statLabel: 'Parent Portal Updates',
  },
  {
    icon: Brain,
    title: 'Personal Attention',
    description:
      'Limited students per batch allow teachers to track individual progress, clear doubts and give personal academic guidance.',
    stat: 'Small',
    statLabel: 'Batch Size',
  },
  {
    icon: Heart,
    title: 'Focused Study Environment',
    description:
      'A calm learning environment with filtered drinking water and separate washroom facilities supports student well-being through the day.',
    stat: 'Safe',
    statLabel: 'Learning Environment',
  },
  {
    icon: Award,
    title: 'Genuine Achievements',
    description:
      'Netizens Foundation students won 531+ medals in various school competitions in 2024-25. 10th Board 2026 top scores include 96.40%.',
    stat: '531+',
    statLabel: 'Medals Won (2024-25)',
  },
  {
    icon: Shield,
    title: 'Transparent Digital Platform',
    description:
      'Admin-controlled parent accounts, verified fee transactions, audit-trailed attendance and strict data privacy.',
    stat: '100%',
    statLabel: 'Admin-Verified Access',
  },
];

const differentiators = [
  { icon: GraduationCap, title: 'Latur Pattern Pedagogy', desc: 'Analytical testing methodology rooted in the Latur Pattern approach to competitive exam preparation' },
  { icon: Clock, title: 'Limited Batch Size', desc: 'Restricted students per batch to ensure personal attention and effective doubt resolution' },
  { icon: Zap, title: 'Integrated Board + Competitive', desc: 'Simultaneous preparation for school/Board exams and NEET, JEE and MHT-CET' },
  { icon: Brain, title: 'Concept-First Approach', desc: 'Digital-board lessons, PPT and animation-supported explanations before problem-solving practice' },
  { icon: Heart, title: 'Parent Communication', desc: 'A secure parent portal keeps families informed about attendance, marks and academic updates' },
  { icon: Shield, title: 'Admin-Controlled Security', desc: 'No public registration — every parent account and child link is verified by the administration' },
];

export function WhyChoosePLPC() {
  return (
    <section id="methodology" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
            <Award className="h-4 w-4" />
            Why Choose PLPC
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            The <span className="text-red-700">PLPC Advantage</span> for Your Success
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Every feature of our institute is designed around one goal — your academic excellence. 
            From faculty selection to digital infrastructure, we leave no stone unturned.
          </p>
        </div>

        {/* Highlights Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {highlights.map((item, i) => (
            <div 
              key={item.title} 
              className="group relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-bl from-red-100/50 to-transparent rounded-tr-2xl rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-start gap-4">
                <div className="relative flex-shrink-0 h-12 w-12 rounded-xl bg-red-100 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                  <item.icon className="h-6 w-6 text-red-700 group-hover:text-white transition-colors duration-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-2">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-red-700 transition-colors">{item.title}</h3>
                    <span className="text-2xl font-extrabold text-red-600">{item.stat}</span>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{item.statLabel}</p>
                  <p className="text-slate-600 leading-relaxed text-sm">{item.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Differentiators */}
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 sm:p-12 text-white relative overflow-hidden mb-16">
          <div 
            className="absolute inset-0 opacity-50" 
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: '60px 60px',
            }} 
          />
          <div className="relative">
            <div className="text-center mb-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/30 px-4 py-1.5 text-sm font-semibold text-amber-300 mb-4">
                <Target className="h-4 w-4" />
                What Makes Us Different
              </span>
              <h3 className="text-3xl sm:text-4xl font-extrabold">Six Pillars of PLPC Excellence</h3>
              <p className="mt-2 text-slate-300 max-w-2xl mx-auto">Not just coaching — a complete ecosystem for your success</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {differentiators.map((item, i) => (
                <div 
                  key={item.title} 
                  className="group relative rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 hover:border-red-500/30 transition-all duration-300"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className={`relative flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center text-amber-400 group-hover:bg-amber-500/20 group-hover:text-white transition-colors duration-300`}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white mb-1">{item.title}</h4>
                      <p className="text-slate-300 text-sm">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Parent/Student Trust */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 rounded-2xl bg-gradient-to-r from-red-700 to-red-900 p-8 sm:p-10 text-white relative overflow-hidden">
            <div 
              className="absolute inset-0 opacity-50" 
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                backgroundSize: '60px 60px',
              }} 
            />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-3 py-1 text-xs font-bold mb-4">
                <Shield className="h-3.5 w-3.5" />
                Parent Portal
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">
                Parents Stay Informed at Every Step
              </h3>
              <p className="text-red-100 leading-relaxed mb-6 max-w-xl">
                The PLPC Parent Portal gives linked parents a secure, read-only view of their child&apos;s
                attendance, examination performance, previous test papers and academic progress — all
                in one place, updated by teachers and administrators.
              </p>
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2 text-red-100">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Admin-created parent accounts
                </div>
                <div className="flex items-center gap-2 text-red-100">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Child-wise, server-verified access
                </div>
                <div className="flex items-center gap-2 text-red-100">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Attendance, marks and test papers
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase text-amber-800 mb-4">
              <Award className="h-3.5 w-3.5" />
              What Parents Can View
            </div>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>Daily and monthly attendance with Present, Absent and Leave statuses.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>Published examination marks, subject-wise results and progress trends.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>Previous test papers and authorized study material.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>Academic updates and notices published by the institute.</span>
              </li>
            </ul>
            <p className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              Parent access is issued only after the institute verifies the student record. Public
              parent self-registration is disabled.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}