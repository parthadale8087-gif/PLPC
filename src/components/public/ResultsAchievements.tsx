'use client';

import React from 'react';
import Link from 'next/link';
import { Award, ArrowRight, Medal, Star, Trophy } from 'lucide-react';

const keyStats = [
  {
    icon: Trophy,
    value: '13',
    label: 'Glorious Years',
    hint: 'As featured on the official PLPC poster',
    color: 'bg-red-600',
  },
  {
    icon: Medal,
    value: '531+',
    label: 'Medals Won',
    hint: 'School competitions, 2024-25',
    color: 'bg-amber-500',
  },
  {
    icon: Star,
    value: '96.40%',
    label: 'Top 10th Board 2026 Score',
    hint: 'As published on the official result poster',
    color: 'bg-emerald-600',
  },
  {
    icon: Award,
    value: '90%',
    label: 'Up to N-SAT Scholarship',
    hint: 'Netizens Scholarship & Admission Test',
    color: 'bg-blue-600',
  },
];

const boardTopScores = ['96.40%', '96.40%', '95.80%', '94.40%', '93.20%', '92.80%'];

const highlights = [
  {
    title: '531+ Medals in 2024-25',
    description:
      'Students of Netizens Foundation won 531+ medals across various school-level competitions in the 2024-25 academic year.',
  },
  {
    title: '10th Board 2026 Meritorious Results',
    description:
      'The official PLPC result poster lists multiple students above 90%, with the highest score at 96.40%.',
  },
  {
    title: 'N-SAT Scholarship Exam',
    description:
      'Students can earn up to 90% scholarship through the Netizens Scholarship & Admission Test (N-SAT).',
  },
  {
    title: '13 Glorious Years',
    description:
      'PLPC has completed 13 years of academic service to students and families in Gevrai and nearby areas.',
  },
];

export function ResultsAchievements() {
  return (
    <section id="results" className="py-20 lg:py-28 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
            <Trophy className="h-4 w-4" />
            Results &amp; Achievements
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            Genuine <span className="text-red-700">Achievements</span>
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Every figure below is taken from official PLPC and Netizens Foundation posters. We do not
            publish invented ranks, selections or percentages.
          </p>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {keyStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-lg hover:border-red-200 transition-all duration-300"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${stat.color}`}
              >
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900">
                {stat.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-700">{stat.label}</div>
              <div className="mt-1 text-xs text-slate-500">{stat.hint}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {/* Board scores */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-700">
              <Star className="h-4 w-4" />
              10th Board 2026 — Top Published Scores
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Highest percentages listed on the official result poster. Student names and photographs
              are intentionally not republished here.
            </p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {boardTopScores.map((score, index) => (
                <div
                  key={`${score}-${index}`}
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-4 text-center"
                >
                  <div className="text-xl font-extrabold text-amber-900">{score}</div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                    Top Score
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-slate-500">
              Source: official PLPC 10th Board 2026 result poster. Scores are shown exactly as
              published.
            </p>
          </div>

          {/* Highlight cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Poster link */}
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">View the original posters</h3>
            <p className="mt-1 text-sm text-slate-700">
              The official Marathi posters are shown with English summaries so families can verify
              every published claim.
            </p>
          </div>
          <Link
            href="/#posters"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800 transition-colors"
          >
            See Official Posters
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
