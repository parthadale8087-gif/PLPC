'use client';

import React from 'react';
import { 
  Users, BookOpen, Award, Zap, Shield, Target, 
  BarChart2, Clock, CheckCircle2, Brain, Heart, GraduationCap 
} from 'lucide-react';

const highlights = [
  {
    icon: Users,
    title: 'Expert Faculty Team',
    description: '50+ highly qualified educators including IITians, NITians, and medical professionals with 10-20 years of competitive coaching experience.',
    stat: '15:1',
    statLabel: 'Student-Faculty Ratio',
  },
  {
    icon: BookOpen,
    title: 'Daily Practice Problems (DPPs)',
    description: 'Curated daily problem sets for every subject ensuring consistent practice, concept reinforcement, and speed building aligned with exam patterns.',
    stat: '200+',
    statLabel: 'DPPs per Subject/Year',
  },
  {
    icon: Target,
    title: 'Latur Pattern Test Series',
    description: 'Weekly cumulative OMR/CBT tests mirroring actual exam conditions. Detailed performance analysis with rank prediction and improvement tracking.',
    stat: '50+',
    statLabel: 'Tests per Academic Year',
  },
  {
    icon: BarChart2,
    title: 'Performance Analytics',
    description: 'Real-time dashboard with subject-wise analytics, weak area identification, peer comparison, and personalized improvement recommendations.',
    stat: 'Live',
    statLabel: 'Progress Tracking',
  },
  {
    icon: Brain,
    title: 'Mental Conditioning',
    description: 'Regular motivation sessions, stress management workshops, exam temperament training, and psychological counseling for peak performance.',
    stat: 'Monthly',
    statLabel: 'Conditioning Sessions',
  },
  {
    icon: Heart,
    title: 'Personal Academic Support',
    description: 'Doubt clearing sessions, one-on-one mentoring, parent-teacher meetings, and customized study plans for every student\'s unique needs.',
    stat: '24/7',
    statLabel: 'Doubt Support Portal',
  },
  {
    icon: Award,
    title: 'Proven Results',
    description: 'Consistent top 100 ranks in JEE Advanced, NEET-UG, and MHT-CET. 95%+ students secure admissions in IITs, NITs, AIIMS, and top medical/engineering colleges.',
    stat: '95%+',
    statLabel: 'Selection Rate',
  },
  {
    icon: Shield,
    title: 'Transparent Digital Platform',
    description: 'Integrated portal with live attendance, verified fee transactions, study material access, instant notifications, and complete audit trails.',
    stat: '100%',
    statLabel: 'Digital Transparency',
  },
];

const differentiators = [
  { icon: GraduationCap, title: 'Latur Pattern Pedagogy', desc: 'Unique analytical testing methodology developed over decades in Latur region' },
  { icon: Clock, title: 'Optimal Batch Size', desc: 'Maximum 60 students per batch ensuring personal attention and effective doubt resolution' },
  { icon: Zap, title: 'Integrated Board + Competitive', desc: 'Simultaneous preparation for Board exams and competitive entrance tests' },
  { icon: Brain, title: 'Concept-First Approach', desc: 'Deep conceptual understanding before problem-solving — no rote memorization' },
  { icon: Heart, title: 'Student Well-being Focus', desc: 'Regular health checkups, stress management, and balanced schedule preventing burnout' },
  { icon: Shield, title: 'Admin-Controlled Security', desc: 'No public registration — all accounts verified and activated by administration only' },
];

export function WhyChoosePLPC() {
  return (
    <section id="why-choose" className="py-20 lg:py-28 bg-white">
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
                Trusted by Families
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">Parents Trust PLPC for Their Children\'s Future</h3>
              <p className="text-red-100 leading-relaxed mb-6 max-w-xl">
                "The transparency of the digital platform — live attendance, fee receipts, test results — gives us complete peace of mind. 
                Our daughter\'s progress is visible every single day."
              </p>
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2 text-red-100">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  2000+ Active Parent Accounts
                </div>
                <div className="flex items-center gap-2 text-red-100">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  98% Parent Satisfaction
                </div>
                <div className="flex items-center gap-2 text-red-100">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Real-time Progress Access
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase text-amber-800 mb-4">
              <Award className="h-3.5 w-3.5" />
              Parent Testimonial
            </div>
            <blockquote className="text-slate-700 leading-relaxed italic mb-6">
              "PLPC\'s Latur Pattern methodology transformed my son\'s approach from memorization to understanding. 
              The daily DPPs, weekly tests, and faculty mentorship got him a top 500 rank in JEE Advanced. 
              The portal keeps us informed every step of the way."
            </blockquote>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-red-700" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Mr. Sanjay Deshmukh</div>
                <div className="text-xs text-slate-500">Parent of Aarav (JEE Adv. AIR 487)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}