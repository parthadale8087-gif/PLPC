import React from 'react';
import Link from 'next/link';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import { Lock, MapPin, Phone, Mail } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer id="contact" className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <PlpcBrandLogo href="/" darkSurface />
            <p className="text-sm text-slate-400 leading-relaxed">
              Structured academic discipline, Latur Pattern daily practice, and transparent
              student-parent progress tracking for Foundation, JEE, NEET-UG & MHT-CET.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs text-amber-300">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Strict Admin-Controlled Accounts · Verified Fees</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Academic Programs
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/#courses" className="hover:text-white transition-colors">
                  8th–10th Foundation (Olympiad / NTSE)
                </Link>
              </li>
              <li>
                <Link href="/#courses" className="hover:text-white transition-colors">
                  11th & 12th JEE (Main + Advanced)
                </Link>
              </li>
              <li>
                <Link href="/#courses" className="hover:text-white transition-colors">
                  11th & 12th NEET-UG Medical
                </Link>
              </li>
              <li>
                <Link href="/#courses" className="hover:text-white transition-colors">
                  11th & 12th MHT-CET & Repeater Batches
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Institute Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/admissions" className="hover:text-white transition-colors">
                  Online Student Admission Form
                </Link>
              </li>
              <li>
                <Link href="/login/student" className="hover:text-white transition-colors">
                  Student Portal Login (PLPC ID)
                </Link>
              </li>
              <li>
                <Link href="/login/teacher" className="hover:text-white transition-colors">
                  Faculty / Teacher Login
                </Link>
              </li>
              <li>
                <Link href="/login/admin" className="hover:text-white transition-colors">
                  Admin Management Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Campus & Admissions Office
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span>Tuition Area, Near Shivaji Chowk, Latur, Maharashtra 413512</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-red-500 shrink-0" />
                <span>+91 2382-240-000 (Mon–Sat, 8 AM – 7 PM)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-red-500 shrink-0" />
                <span>admissions@plpc-latur.example</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} PRIME LATUR PATTERN CLASSES (PLPC). All rights reserved.
          </p>
          <p>
            Security Policy: No public teacher signup · Student IDs issued strictly after Admin
            approval.
          </p>
        </div>
      </div>
    </footer>
  );
}
