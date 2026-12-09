import React from 'react';
import { CalendarDays, ExternalLink, Languages, MapPin, Phone, Sparkles } from 'lucide-react';

interface PosterItem {
  src: string;
  alt: string;
  title: string;
  date?: string;
  summary: string;
  points: string[];
  accent: string;
}

const posters: PosterItem[] = [
  {
    src: '/images/uploaded/image1.png',
    alt: 'Official PLPC Netizens Foundation N-SAT scholarship and admission exam poster (Marathi)',
    title: 'N-SAT Scholarship & Admission Exam',
    date: 'Exam date: 13 July 2025, Sunday',
    summary:
      '“Pride of Latur: Netizens Foundation — now in Gevrai.” The poster announces the Netizens Scholarship & Admission Test (N-SAT) with scholarships up to 90%.',
    points: [
      'Std 6th–8th: 8:00 AM to 10:00 AM',
      'Std 9th–10th: 10:15 AM to 12:15 PM',
      '531+ medals won by students in 2024-25 school competitions',
      'Branches: Near Old Bus Stand, Krishna Nagar, and Siddhivinayak Colony, Mote Complex, Gevrai',
    ],
    accent: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  {
    src: '/images/uploaded/image3.png',
    alt: 'Official PLPC Branch 2 NEET JEE CET Board batches poster (Marathi)',
    title: '11th & 12th NEET / JEE-IIT / CET / Board Batches',
    date: 'PLPC Branch 2, Gevrai',
    summary:
      '“11th and 12th NEET/JEE-IIT/CET/Board batches are now available at PLPC Branch 2 with the same dedicated faculty and fee structure.”',
    points: [
      'Netizens Foundation batches for Std 6th to 10th are also available',
      'Digital board lessons with PPT and animation support',
      'Simple, easy-to-understand teaching with personal attention',
      'Limited students per batch; regular NEET/JEE-based tests',
      'Study material, filtered drinking water and separate washrooms',
    ],
    accent: 'border-red-200 bg-red-50 text-red-800',
  },
  {
    src: '/images/uploaded/image4.png',
    alt: 'Official PLPC 11th and 12th NEET IIT-JEE CET admissions poster (Marathi)',
    title: 'What After 10th? Batches Starting 5 June',
    date: 'Admissions open for 10th-to-11th moving students',
    summary:
      '“Guidance to reach the peak of your career.” The poster announces 11th and 12th NEET / IIT-JEE / CET batches starting from 5 June, plus Foundation Plus for Std 6th–10th.',
    points: [
      'Expert faculty and conceptual teaching',
      'Regular test series and personal mentorship',
      'Foundation Plus programme for Std 6th to 10th',
      'Admissions open for 10th-to-11th moving students',
    ],
    accent: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
  {
    src: '/images/uploaded/image5.png',
    alt: 'Official PLPC 10th Board 2026 meritorious students result poster (Marathi)',
    title: '10th Board 2026 Meritorious Students',
    date: 'Result felicitation poster',
    summary:
      '“Heartfelt congratulations to all meritorious students of 10th Board 2026.” The official result poster lists student scores and course details.',
    points: [
      'Highest published scores include 96.40%, 96.40% and 95.80%',
      'Courses listed: Std 11th–12th NEET / IIT-JEE / MHT-CET / Board',
      'Foundation batches for Std 5th–10th, including NCERT-based programmes',
      'Individual names and photographs remain only on the original poster',
    ],
    accent: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  {
    src: '/images/uploaded/image2.png',
    alt: 'Prime School and Junior College Gevrai admissions poster (Marathi)',
    title: 'Prime School & Junior College, Gevrai',
    date: 'Admissions open for Nursery to 12th',
    summary:
      'An admissions poster shared by the institute for Prime School & Junior College, Gevrai: “Secure your child’s bright future today.”',
    points: [
      'Nursery, Jr. K.G., Sr. K.G., 1st to 5th and 8th standard',
      '11th and 12th: Arts, Science and Commerce',
      'UDISE Code: 27274100159',
      'Principal: Prof. Anthony Sir, M.A. (English), B.Ed.',
      'Address: Behind Police Station, Dattaraj Park Road, Savta Nagar, Gevrai, Dist. Beed',
    ],
    accent: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
];

export function OfficialPosters() {
  return (
    <section id="posters" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-semibold text-amber-800 mb-4">
            <Languages className="h-4 w-4" />
            Official Posters &amp; English Summaries
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            Straight From Our <span className="text-red-700">Notice Board</span>
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            These are the institute&apos;s original Marathi posters. Each one is paired with an accurate
            English summary so parents can read the details without losing the original wording.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {posters.map((poster) => (
            <article
              key={poster.src}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-lg transition-shadow"
            >
              <div className="bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={poster.src}
                  alt={poster.alt}
                  loading="lazy"
                  className="w-full h-auto max-h-[520px] object-contain"
                />
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${poster.accent}`}
                  >
                    <Sparkles className="h-3 w-3" />
                    Original Marathi Poster
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">{poster.title}</h3>
                  {poster.date && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {poster.date}
                    </div>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-slate-700">{poster.summary}</p>

                <ul className="space-y-2">
                  {poster.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 flex items-start gap-2">
            <MapPin className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">Main Branch:</strong> Near Old Bus Stand, Krishna
              Nagar, Gevrai · <strong className="text-slate-800">Branch 2:</strong> Siddhivinayak
              Colony, Mote Complex, Gevrai, Dist. Beed.
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 flex items-start gap-2">
            <Phone className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">Admissions:</strong> +91 99217 50166 · +91 99228
              52955 · +91 97634 24165
            </span>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <ExternalLink className="h-3 w-3" />
          English summaries are provided for clarity. If any wording differs, the original Marathi
          poster prevails.
        </p>
      </div>
    </section>
  );
}
