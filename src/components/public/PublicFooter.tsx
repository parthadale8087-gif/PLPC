'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlpcBrandLogo } from '@/components/brand/PlpcBrandLogo';
import { Lock, MapPin, Phone, Mail, Globe, ArrowRight, Shield, Award, GraduationCap, Users } from 'lucide-react';

export function PublicFooter() {
  const [year, setYear] = useState(2026);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const footerLinks = {
    quickLinks: [
      { label: 'Home', href: '/' },
      { label: 'About PLPC', href: '/#about' },
      { label: 'Courses & Batches', href: '/#courses' },
      { label: 'Latur Pattern', href: '/#methodology' },
      { label: 'Results', href: '/#results' },
      { label: 'Notices', href: '/#announcements' },
      { label: 'Admissions', href: '/admissions' },
      { label: 'Contact', href: '/#contact' },
    ],
    courses: [
      { label: 'Foundation (8th-10th)', href: '/#courses?stream=Foundation' },
      { label: 'JEE Main + Advanced', href: '/#courses?stream=JEE' },
      { label: 'NEET-UG Medical', href: '/#courses?stream=NEET' },
      { label: 'MHT-CET Engineering', href: '/#courses?stream=MHT-CET' },
      { label: 'Repeater / Target Batch', href: '/#courses?stream=Target' },
    ],
    portals: [
      { label: 'Student Portal Login', href: '/login/student', icon: GraduationCap },
      { label: 'Faculty / Teacher Login', href: '/login/teacher', icon: Users },
      { label: 'Admin Management Console', href: '/login/admin', icon: Shield },
      { label: 'Online Admission Form', href: '/admissions', icon: Award },
    ],
    contact: [
      { icon: MapPin, text: 'Tuition Area, Near Shivaji Chowk, Latur, Maharashtra 413512' },
      { icon: Phone, text: '+91 2382-240-000', link: 'tel:+912382240000' },
      { icon: Phone, text: '+91 98220-00000 (WhatsApp)', link: 'https://wa.me/912382240000' },
      { icon: Mail, text: 'admissions@plpc-latur.example', link: 'mailto:admissions@plpc-latur.example' },
      { icon: Mail, text: 'support@plpc-latur.example', link: 'mailto:support@plpc-latur.example' },
    ],
  };

  const socialLinks = [
    { icon: Globe, href: 'https://facebook.com/plpclatur', label: 'Facebook' },
    { icon: Globe, href: 'https://twitter.com/plpclatur', label: 'Twitter' },
    { icon: Globe, href: 'https://instagram.com/plpclatur', label: 'Instagram' },
    { icon: Globe, href: 'https://youtube.com/plpclatur', label: 'YouTube' },
  ];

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

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:border-red-500 hover:bg-red-900/30 hover:text-red-400 transition-all duration-300"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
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