'use client';

import React from 'react';
import Link from 'next/link';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import { Lock, MapPin, Phone, ArrowRight, Shield, Award, GraduationCap, Users } from 'lucide-react';

export function PublicFooter() {
  const year = new Date().getFullYear();

  const footerLinks = {
    quickLinks: [
      { label: 'Home', href: '/' },
      { label: 'About PLPC', href: '/#about' },
      { label: 'Courses & Batches', href: '/#courses' },
      { label: 'Latur Pattern', href: '/#methodology' },
      { label: 'Results', href: '/#results' },
      { label: 'Official Posters', href: '/#posters' },
      { label: 'Notices', href: '/#announcements' },
      { label: 'Admissions', href: '/admissions' },
      { label: 'Contact', href: '/#contact' },
    ],
    courses: [
      { label: 'Foundation (Std 5th–10th)', href: '/#courses?stream=Foundation' },
      { label: 'IIT-JEE (11th & 12th)', href: '/#courses?stream=JEE' },
      { label: 'NEET (11th & 12th)', href: '/#courses?stream=NEET' },
      { label: 'MHT-CET (11th & 12th)', href: '/#courses?stream=MHT-CET' },
      { label: 'Board (11th & 12th)', href: '/#courses?stream=Board' },
    ],
    portals: [
      { label: 'Student Portal Login', href: '/login/student', icon: GraduationCap },
      { label: 'Faculty / Teacher Login', href: '/login/teacher', icon: Users },
      { label: 'Admin Management Console', href: '/login/admin', icon: Shield },
      { label: 'Online Admission Form', href: '/admissions', icon: Award },
    ],
    contact: [
      {
        icon: MapPin,
        text: 'Main Branch: Near Old Bus Stand, Krishna Nagar, Gevrai, Dist. Beed',
      },
      {
        icon: MapPin,
        text: 'Branch 2: Siddhivinayak Colony, Mote Complex, Gevrai',
      },
      { icon: Phone, text: '+91 99217 50166', link: 'tel:+919921750166' },
      { icon: Phone, text: '+91 99228 52955', link: 'tel:+919922852955' },
      { icon: Phone, text: '+91 97634 24165', link: 'tel:+919763424165' },
    ],
  };

  return (
    <footer id="contact" className="bg-slate-950 text-slate-300 border-t border-slate-800" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-1 md:col-span-2 space-y-6">
            <PlpcBrandLogo href="/" darkSurface />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Structured academic discipline, Latur Pattern daily practice, and transparent 
              student-parent progress tracking for Foundation, JEE, NEET-UG & MHT-CET.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs text-amber-300">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Strict Admin-Controlled Accounts · Verified Fees</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Quick Links</h4>
            <ul className="space-y-3">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white hover:text-red-400 transition-colors flex items-center gap-2"
                  >
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-red-400 transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Courses */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Academic Programs</h4>
            <ul className="space-y-3">
              {footerLinks.courses.map((course) => (
                <li key={course.label}>
                  <Link
                    href={course.href}
                    className="text-sm text-slate-400 hover:text-white hover:text-red-400 transition-colors flex items-center gap-2"
                  >
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-red-400 transition-colors" />
                    {course.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Institute Portals</h4>
            <ul className="space-y-3">
              {footerLinks.portals.map((portal) => (
                <li key={portal.label}>
                  <Link
                    href={portal.href}
                    className="flex items-center gap-2.5 text-sm text-slate-400 hover:text-white hover:text-red-400 transition-colors"
                  >
                    <portal.icon className="h-4 w-4 text-slate-500 group-hover:text-red-400 transition-colors" />
                    {portal.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Contact Us</h4>
            <ul className="space-y-4">
              {footerLinks.contact.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-0.5 h-4 w-4 text-red-500">
                    <item.icon className="h-4 w-4" />
                  </span>
                  {item.link ? (
                    <a
                      href={item.link}
                      target={item.link.startsWith('http') ? '_blank' : undefined}
                      rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="text-sm text-slate-400 hover:text-white hover:text-red-400 transition-colors"
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span className="text-sm text-slate-400">{item.text}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4 text-xs text-slate-500">
              <p>© {year} PRIME LATUR PATTERN CLASSES (PLPC). All rights reserved.</p>
              <div className="flex items-center gap-4">
                <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                <span className="text-slate-700">|</span>
                <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                <span className="text-slate-700">|</span>
                <Link href="/refund" className="hover:text-white transition-colors">Refund Policy</Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-red-500" />
                <span>Admin-Verified Accounts</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-amber-500" />
                <span>Latur Pattern Excellence</span>
              </span>
              <span className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-green-500" />
                <span>Student-First Approach</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}