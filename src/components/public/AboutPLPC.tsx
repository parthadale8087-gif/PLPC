'use client';

import React from 'react';
import { Target, Users, BookOpen, Award, Zap, Shield, CheckCircle2 } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Latur Pattern Methodology',
    description:
      'Our analytical testing approach builds conceptual clarity, speed, and accuracy through structured practice and cumulative assessment.',
  },
  {
    icon: Users,
    title: 'Experienced Subject Faculty',
    description:
      'A dedicated teaching team across Physics, Chemistry, Mathematics, Biology and English, including M.Sc., M.A., B.Ed. and Ph.D. qualified faculty.',
  },
  {
    icon: BookOpen,
    title: 'Comprehensive Study Material',
    description:
      'Chapter-wise notes, study material, digital-board lessons, PPT and animation-supported explanations aligned with Board and competitive exam syllabi.',
  },
  {
    icon: Award,
    title: 'Board + Competitive Preparation',
    description:
      'Integrated preparation for school/Board exams and NEET, JEE, MHT-CET and Foundation programmes for Std 5th to 12th.',
  },
  {
    icon: Zap,
    title: 'Digital Learning Platform',
    description:
      'Integrated parent portal with live attendance, examination marks, previous test papers, progress analytics, and instant academic updates.',
  },
  {
    icon: Shield,
    title: 'Transparent & Secure',
    description:
      'Admin-controlled accounts, verified fee transactions, audit-trailed attendance, and strict data privacy for every linked parent.',
  },
];

const stats = [
  { value: '13', label: 'Glorious Years', icon: Award },
  { value: '531+', label: 'Medals Won (2024-25)', icon: Users },
  { value: '90%', label: 'Up to N-SAT Scholarship', icon: BookOpen },
  { value: '2', label: 'Campus Branches in Gevrai', icon: Target },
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
            For 13 glorious years, PLPC has supported students in Gevrai and nearby communities with
            disciplined Foundation, JEE, NEET, MHT-CET and Board preparation. Our Latur Pattern
            methodology combines rigorous academics with personal attention and exam-focused practice.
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
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">Our Vision</h3>
              <p className="text-red-100 leading-relaxed mb-6">
                To be a trusted coaching institute in Gevrai and the surrounding region, recognised for
                academic integrity, student-centric teaching and transparent communication with parents.
              </p>
              <ul className="space-y-3">
                {[
                  'Concept-first teaching from Std 5th to 12th',
                  'Digital board, PPT and animation support',
                  'Regular tests and revision cycles',
                  'Admin-verified parent progress tracking',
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