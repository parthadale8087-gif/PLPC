'use client';

import React from 'react';
import { Target, Users, BookOpen, Award, Zap, Shield, CheckCircle2 } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Latur Pattern Methodology',
    description: 'Our signature analytical testing system builds conceptual clarity, speed, and accuracy through structured daily practice and cumulative assessment.',
  },
  {
    icon: Users,
    title: 'Experienced Faculty Team',
    description: '50+ expert educators including IITians, NITians, and medical professionals with decades of competitive exam coaching experience.',
  },
  {
    icon: BookOpen,
    title: 'Comprehensive Study Material',
    description: 'Curated notes, Daily Practice Problems (DPPs), test papers, and reference modules — all aligned with latest exam patterns and syllabi.',
  },
  {
    icon: Award,
    title: 'Proven Track Record',
    description: 'Consistent top ranks in JEE Main, JEE Advanced, NEET-UG, and MHT-CET with 95%+ students securing admissions in premier institutes.',
  },
  {
    icon: Zap,
    title: 'Digital Learning Platform',
    description: 'Integrated student portal with live attendance, fee management, study material access, performance analytics, and instant notifications.',
  },
  {
    icon: Shield,
    title: 'Transparent & Secure',
    description: 'Admin-controlled accounts, verified fee transactions, audit-trailed attendance, and strict data privacy — trusted by thousands of parents.',
  },
];

const stats = [
  { value: '15+', label: 'Years of Excellence', icon: Award },
  { value: '5000+', label: 'Students Mentored', icon: Users },
  { value: '50+', label: 'Expert Faculty', icon: BookOpen },
  { value: '95%+', label: 'Selection Rate', icon: Target },
];

export function AboutPLPC() {
  return (
    <section id="about" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
            <Award className="h-4 w-4" />
            About PRIME LATUR PATTERN CLASSES
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            Building Champions Through{' '}
            <span className="text-red-700">Disciplined Excellence</span>
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Established with a vision to provide world-class competitive coaching in Latur, PLPC has become 
            the trusted name for Foundation, JEE, NEET, and MHT-CET preparation. Our unique Latur Pattern 
            methodology combines rigorous academics with psychological preparation for exam success.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, i) => (
            <div 
              key={stat.label} 
              className="relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs hover:shadow-lg hover:border-red-200 transition-all duration-300"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-12 w-12 rounded-xl bg-red-100 flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-red-700" />
              </div>
              <div className="pt-4 text-center">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">{stat.value}</div>
                <div className="mt-1 text-sm font-medium text-slate-600">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, i) => (
            <div 
              key={feature.title} 
              className="group relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-bl from-red-100/50 to-transparent rounded-tr-2xl rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative h-12 w-12 rounded-xl bg-red-100 flex items-center justify-center mb-4 group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                <feature.icon className="h-6 w-6 text-red-700 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Mission Vision */}
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="relative rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 sm:p-10 text-white overflow-hidden">
            <div 
              className="absolute inset-0 opacity-50" 
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                backgroundSize: '60px 60px',
              }} 
            />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/30 px-3 py-1 text-xs font-bold text-amber-300 mb-4">
                <Target className="h-3.5 w-3.5" />
                Our Mission
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">Empowering Every Aspirant</h3>
              <p className="text-slate-300 leading-relaxed mb-6">
                To provide accessible, high-quality competitive education that transforms potential into achievement. 
                We believe every student deserves the best guidance, resources, and environment to excel.
              </p>
              <ul className="space-y-3">
                {[
                  'Conceptual clarity over rote learning',
                  'Daily practice with immediate feedback',
                  'Personalized attention in every batch',
                  'Mental conditioning for exam temperament',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-200">
                    <CheckCircle2 className="h-5 w-5 text-amber-400 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative rounded-2xl bg-gradient-to-br from-red-700 to-red-900 p-8 sm:p-10 text-white overflow-hidden">
            <div 
              className="absolute inset-0 opacity-50" 
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                backgroundSize: '60px 60px',
              }} 
            />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-3 py-1 text-xs font-bold mb-4">
                <Award className="h-3.5 w-3.5" />
                Our Vision
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">Latur\'s Premier Institute</h3>
              <p className="text-red-100 leading-relaxed mb-6">
                To be the most trusted coaching institute in Maharashtra, recognized for academic integrity, 
                student-centric approach, and consistent production of top-rank holders across all competitive exams.
              </p>
              <ul className="space-y-3">
                {[
                  'Top 100 JEE/NEET ranks annually',
                  'Digital-first transparent education',
                  'Parent-student progress partnership',
                  'Continuous curriculum innovation',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-red-100">
                    <CheckCircle2 className="h-5 w-5 text-amber-300 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}