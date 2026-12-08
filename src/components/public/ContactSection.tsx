'use client';

import React from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle, Navigation, Users, Shield, CheckCircle2 } from 'lucide-react';

const contactInfo = [
  {
    icon: MapPin,
    title: 'Campus Address',
    details: [
      'PRIME LATUR PATTERN CLASSES',
      'Tuition Area, Near Shivaji Chowk',
      'Latur, Maharashtra 413512',
    ],
    link: 'https://maps.google.com/?q=PLPC+Latur+Maharashtra',
    linkText: 'Open in Maps',
  },
  {
    icon: Phone,
    title: 'Admissions Helpline',
    details: [
      '+91 2382-240-000 (Landline)',
      '+91 98220-00000 (Mobile/WhatsApp)',
      'Mon–Sat: 8:00 AM – 7:00 PM',
      'Sun: 10:00 AM – 2:00 PM',
    ],
    link: 'tel:+912382240000',
    linkText: 'Call Now',
  },
  {
    icon: Mail,
    title: 'Email Us',
    details: [
      'admissions@plpc-latur.example',
      'info@plpc-latur.example',
      'support@plpc-latur.example',
      'Response within 24 hours',
    ],
    link: 'mailto:admissions@plpc-latur.example',
    linkText: 'Send Email',
  },
];

const officeHours = [
  { day: 'Monday – Friday', time: '8:00 AM – 7:00 PM' },
  { day: 'Saturday', time: '8:00 AM – 5:00 PM' },
  { day: 'Sunday', time: '10:00 AM – 2:00 PM' },
  { day: 'Public Holidays', time: 'Closed (Emergency: WhatsApp)' },
];

const faqs = [
  {
    q: 'How do I apply for admission?',
    a: 'Visit our Admissions page, fill the online enquiry form, or visit our campus. Our team will guide you through the complete process including batch allocation and fee structure.',
  },
  {
    q: 'What is the Latur Pattern methodology?',
    a: 'It\'s our signature analytical testing system with daily practice problems (DPPs), weekly cumulative OMR/CBT tests, and detailed performance analytics — proven to build speed, accuracy, and conceptual depth.',
  },
  {
    q: 'Are student accounts created automatically?',
    a: 'No. All student accounts are created ONLY after Admin approval of admission applications. Students receive a unique PLPC Student ID (e.g., PLPC-2026-0001) and temporary password, which must be changed on first login.',
  },
  {
    q: 'Can teachers register themselves?',
    a: 'No. Teacher registration is strictly disabled. Only the Admin can create faculty accounts with assigned classes, batches, and subjects. Teachers login using admin-provided credentials.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'Online: Razorpay (UPI, Debit/Credit Cards, Net Banking). Offline: Cash, UPI QR, Bank Transfer (NEFT/RTGS/IMPS), Cheque/DD. All payments are verified and receipted through our digital platform.',
  },
  {
    q: 'Is there a demo/preview of the student portal?',
    a: 'Yes. Visit the Student Login page and click "Inspect Student Dashboard UI (Non-Auth Preview)" to explore the interface without credentials. Requires Supabase connection for live data.',
  },
];

export function ContactSection() {
  return (
    <section id="contact" className="py-20 lg:py-28 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
            <MessageCircle className="h-4 w-4" />
            Contact & Visit Us
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            Get in Touch with{' '}
            <span className="text-red-700">PLPC</span>
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Have questions about admissions, courses, or our methodology? Our admissions team is here to help. 
            Visit our campus, call us, or send a message — we\'ll respond within 24 hours.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {contactInfo.map((item, i) => (
            <div 
              key={item.title} 
              className="group relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-bl from-red-100/50 to-transparent rounded-tr-2xl rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 h-12 w-12 rounded-xl bg-red-100 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                  <item.icon className="h-6 w-6 text-red-700 group-hover:text-white transition-colors duration-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">{item.title}</h3>
                  <ul className="space-y-2 text-slate-600 text-sm">
                    {item.details.map((detail, di) => (
                      <li key={di} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={item.link}
                    target={item.link.startsWith('http') ? '_blank' : undefined}
                    rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-red-700 hover:text-red-800 transition-colors"
                  >
                    {item.linkText}
                    <Send className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Office Hours & FAQs */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {/* Office Hours */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-red-700" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Office Hours</h3>
            </div>
            <div className="space-y-3">
              {officeHours.map((hour, i) => (
                <div 
                  key={hour.day} 
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <span className="font-medium text-slate-900">{hour.day}</span>
                  <span className="text-slate-600">{hour.time}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 rounded-lg bg-amber-50 border border-amber-200">
              <p className="text-sm text-amber-900 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Admissions office open on all working days. For urgent queries outside hours, use WhatsApp.
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-red-700" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <a
                href="/admissions"
                className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-100 hover:bg-red-100 hover:border-red-200 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-red-600 flex items-center justify-center">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Admission Enquiry</div>
                  <div className="text-xs text-slate-500">Fill online form</div>
                </div>
              </a>
              <a
                href="https://wa.me/912382240000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-100 hover:bg-green-100 hover:border-green-200 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-green-600 flex items-center justify-center">
                  <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.454.13-.606.149-.15.298-.3.446-.5.605-.149.149-.1.298-.198.446-.098.15-.051.199-.2.1-.25-.099-1.438-.894-1.744-1.07-.247-.15-2.715-1.33-2.765-2.19-.048-.887.293-1.955.877-2.587.568-.617 1.202-1.034 1.842-1.22.639-.185 1.362-.212 2.09-.195.727.017 1.48.052 2.128.223.905.24 1.865.887 2.47 1.784.605.896.797 1.862.793 1.947-.003.1-.2.172-.402.348-.202.176-.47.48-.548.547-.078.067-.175.1-.3.125-.148.033-.347-.05-.548-.3-.2-.25-.59-.897-.968-1.44-.38-.537-.565-.952-.574-1.013-.01-.066-.12-.047-.173.066-.052.113-.198.34-.318.54-.12.2-.26.404-.293.449-.15.198-.626.757-.968 1.477-.342.72-.378.77-.378 1.268 0 .49.08.95.263 1.248.203.33.48.648.862.97.415.355.845.69 1.15.987.304.297.535.5.693.564.146.058.26.077.402.036.133-.04.297-.158.413-.334.117-.176.197-.44.16-.605-.036-.158-.302-.455-.55-.927-.145-.27-.29-.585-.363-.824-.074-.24-.105-.442-.12-.526-.015-.085-.01-.15.015-.216.025-.066.145-.13.263-.26.118-.13.19-.276.213-.434.023-.158-.032-.338-.172-.52-.14-.18-.5-.558-.96-.916z" />
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">WhatsApp Chat</div>
                  <div className="text-xs text-slate-500">Instant support</div>
                </div>
              </a>
              <a
                href="/login/student"
                className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-slate-600 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Student Login</div>
                  <div className="text-xs text-slate-500">Access portal</div>
                </div>
              </a>
              <a
                href="https://maps.google.com/?q=PLPC+Latur+Maharashtra"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100 hover:bg-blue-100 hover:border-blue-200 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Navigation className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Get Directions</div>
                  <div className="text-xs text-slate-500">Google Maps</div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
              <Shield className="h-4 w-4" />
              Frequently Asked Questions
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Common Queries Answered</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {faqs.map((faq, i) => (
              <details 
                key={faq.q} 
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-red-200 hover:shadow-lg transition-all duration-300"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <summary className="flex items-start gap-3 cursor-pointer list-none">
                  <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                    <Shield className="h-4 w-4 text-red-700 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <span className="font-semibold text-slate-900 mt-0.5">{faq.q}</span>
                </summary>
                <div className="mt-4 pt-4 border-t border-slate-100 text-slate-600 leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden">
          <div className="aspect-video relative">
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
              <div className="text-center text-slate-500">
                <MapPin className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                <p className="text-lg font-medium text-slate-600">PLPC Campus Location</p>
                <p className="text-sm mt-1">Tuition Area, Near Shivaji Chowk, Latur, Maharashtra 413512</p>
                <a
                  href="https://maps.google.com/?q=PLPC+Latur+Maharashtra"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-4 text-red-700 font-semibold hover:text-red-800"
                >
                  Open in Google Maps
                  <Navigation className="h-4 w-4" />
                </a>
              </div>
            </div>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.123456789!2d76.5678!3d18.4123!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c1234567890%3A0xabcdef123456789!2sPrime%20Latur%20Pattern%20Classes!5e0!3m2!1sen!2sin!4v1234567890"
              className="absolute inset-0 w-full h-full border-0 opacity-0 pointer-events-none"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}