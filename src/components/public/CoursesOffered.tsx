'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Users, Target, Award, Zap } from 'lucide-react';
import type { ClassRecord, BatchRecord } from '@/types/database';

interface CoursesOfferedProps {
  classes: ClassRecord[];
  batches: BatchRecord[];
}

const COURSE_CATEGORIES = [
  {
    stream: 'Foundation',
    label: 'Foundation Courses (Std 5th–10th)',
    description:
      'NCERT-based foundation teaching for school students, with concept clarity, regular tests and personal attention.',
    icon: BookOpen,
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    features: [
      'NCERT-based school syllabus',
      'Digital board, PPT & animation support',
      'Regular tests and revision',
      'Foundation Plus for Std 6th–10th',
    ],
  },
  {
    stream: 'JEE',
    label: '11th & 12th IIT-JEE',
    description:
      'Integrated 11th and 12th preparation for IIT-JEE with Board-aligned teaching and regular JEE-pattern practice.',
    icon: Target,
    color: 'from-orange-500 to-red-600',
    bgColor: 'bg-orange-50 border-orange-200',
    iconBg: 'bg-orange-100 text-orange-700',
    features: [
      'Physics, Chemistry & Mathematics',
      'JEE-level problem practice',
      'Regular JEE-pattern tests',
      'Limited students per batch',
    ],
  },
  {
    stream: 'NEET',
    label: '11th & 12th NEET',
    description:
      'NEET-focused teaching in Biology, Physics and Chemistry with NCERT-based preparation and regular tests.',
    icon: Award,
    color: 'from-green-500 to-emerald-600',
    bgColor: 'bg-green-50 border-green-200',
    iconBg: 'bg-green-100 text-green-700',
    features: [
      'Biology, Physics & Chemistry',
      'NCERT-based preparation',
      'Regular NEET-pattern tests',
      'Personal doubt clearing',
    ],
  },
  {
    stream: 'MHT-CET',
    label: '11th & 12th MHT-CET',
    description:
      'Maharashtra Board + MHT-CET preparation for engineering and pharmacy admissions, taught alongside 11th–12th studies.',
    icon: Zap,
    color: 'from-blue-500 to-indigo-600',
    bgColor: 'bg-blue-50 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-700',
    features: [
      'Board + CET integrated syllabus',
      'Chapter-wise and full tests',
      'Speed and accuracy practice',
      'Simple, easy-to-understand teaching',
    ],
  },
  {
    stream: 'Board',
    label: '11th & 12th Board',
    description:
      'Board-focused classroom teaching for 11th and 12th students, with study material and regular assessment.',
    icon: Users,
    color: 'from-purple-500 to-violet-600',
    bgColor: 'bg-purple-50 border-purple-200',
    iconBg: 'bg-purple-100 text-purple-700',
    features: [
      'Science stream support (PCM/PCB)',
      'Board exam answer writing',
      'Regular tests and revision',
      'Study material included',
    ],
  },
];

export function CoursesOffered({ classes, batches }: CoursesOfferedProps) {
  return (
    <section id="courses" className="py-20 lg:py-28 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
            <BookOpen className="h-4 w-4" />
            Academic Programs 2026–27
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            Structured Courses for Every{' '}
            <span className="text-red-700">Aspiration</span>
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Choose from our comprehensive programs designed for Foundation, Engineering, Medical, and State-level competitive exams. 
            Each course follows the proven Latur Pattern methodology with batch-specific customization.
          </p>
        </div>

        {/* Course Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {COURSE_CATEGORIES.map((course) => {
            const courseClasses = classes.filter(c => c.stream === course.stream);
            const courseBatches = batches.filter(b => 
              courseClasses.some(cc => cc.id === b.class_id) && b.is_active
            );
            return (
              <Link
                key={course.stream}
                href={`/#courses?stream=${course.stream}`}
                className={`group relative rounded-2xl border p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${course.bgColor}`}
              >
                <div className="absolute top-0 right-0 h-48 w-48 bg-gradient-to-bl from-transparent to-current/10 rounded-tr-2xl rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ backgroundColor: course.color.split(' to ')[0] }} />
                
                <div className="relative flex items-start gap-4">
                  <div className={`relative flex-shrink-0 h-14 w-14 rounded-xl flex items-center justify-center ${course.iconBg} group-hover:bg-red-600 group-hover:text-white transition-colors duration-300`}>
                    <course.icon className="h-7 w-7" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-red-700 transition-colors">{course.label}</h3>
                    <p className="mt-2 text-slate-600 leading-relaxed">{course.description}</p>
                    
                    {/* Features */}
                    <ul className="mt-5 space-y-2">
                      {course.features.map((feature, fi) => (
                        <li key={fi} className="flex items-center gap-2 text-sm text-slate-700 group-hover:text-slate-900 transition-colors">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {/* Batch Info */}
                    {courseBatches.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-current/20">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                          <Users className="h-4 w-4" />
                          <span>Available Batches: {courseBatches.length}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {courseBatches.slice(0, 3).map((batch) => (
                            <span key={batch.id} className="px-2.5 py-1 rounded bg-white/70 border border-current/30 text-xs font-medium text-slate-700">
                              {batch.name}
                            </span>
                          ))}
                          {courseBatches.length > 3 && (
                            <span className="px-2.5 py-1 rounded bg-slate-100 text-xs font-medium text-slate-500">
                              +{courseBatches.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${course.iconBg} group-hover:bg-red-600 group-hover:text-white transition-colors duration-300`}>
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/admissions"
            className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-8 py-4 text-lg font-semibold text-white hover:bg-red-800 hover:shadow-lg hover:shadow-red-600/30 transition-all shadow-sm"
          >
            Apply for Admission Now
            <ArrowRight className="h-5 w-5" />
          </Link>
          <p className="mt-4 text-sm text-slate-500">
            Or <Link href="/#contact" className="text-red-700 hover:text-red-800 underline">Contact Admissions Office</Link> for personalized counseling
          </p>
        </div>
      </div>
    </section>
  );
}