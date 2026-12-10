'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MessageCircle, Phone, X, HelpCircle, Zap, GraduationCap } from 'lucide-react';

export function FloatingContact() {
  const [chatOpen, setChatOpen] = useState(false);
  const [enquireOpen, setEnquireOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 300);
      // Hide floating buttons when near footer
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(scrollY < docHeight - 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToEnquiry = () => {
    const enquirySection = document.getElementById('admissions') || document.getElementById('hero-enquiry');
    if (enquirySection) {
      enquirySection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      enquirySection.focus();
    }
    setEnquireOpen(false);
  };

  const openWhatsApp = () => {
    const phone = '919921750166';
    const message = 'Hello PLPC, I would like to enquire about admissions for 2026-27.';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const openCall = () => {
    window.location.href = 'tel:+919921750166';
  };

  if (!visible) return null;

  return (
    <>
      {/* WhatsApp Button - Bottom Left */}
      <button
        onClick={openWhatsApp}
        className={`fixed bottom-6 left-6 z-40 flex items-center gap-3 rounded-2xl bg-green-600 px-4 py-3 shadow-lg hover:bg-green-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${scrolled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
        aria-label="Chat on WhatsApp"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
          <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.454.13-.606.149-.15.298-.3.446-.5.605-.149.149-.1.298-.198.446-.098.15-.051.199-.2.1-.25-.099-1.438-.894-1.744-1.07-.247-.15-2.715-1.33-2.765-2.19-.048-.887.293-1.955.877-2.587.568-.617 1.202-1.034 1.842-1.22.639-.185 1.362-.212 2.09-.195.727.017 1.48.052 2.128.223.905.24 1.865.887 2.47 1.784.605.896.797 1.862.793 1.947-.003.1-.2.172-.402.348-.202.176-.47.48-.548.547-.078.067-.175.1-.3.125-.148.033-.347-.05-.548-.3-.2-.25-.59-.897-.968-1.44-.38-.537-.565-.952-.574-1.013-.01-.066-.12-.047-.173.066-.052.113-.198.34-.318.54-.12.2-.26.404-.293.449-.15.198-.626.757-.968 1.477-.342.72-.378.77-.378 1.268 0 .49.08.95.263 1.248.203.33.48.648.862.97.415.355.845.69 1.15.987.304.297.535.5.693.564.146.058.26.077.402.036.133-.04.297-.158.413-.334.117-.176.197-.44.16-.605-.036-.158-.302-.455-.55-.927-.145-.27-.29-.585-.363-.824-.074-.24-.105-.442-.12-.526-.015-.085-.01-.15.015-.216.025-.066.145-.13.263-.26.118-.13.19-.276.213-.434.023-.158-.032-.338-.172-.52-.14-.18-.5-.558-.96-.916z" />
          </svg>
        </span>
        <span className="hidden sm:block font-semibold text-white text-sm">WhatsApp</span>
      </button>

      {/* Enquire Now Button - Right Side Vertical */}
      <div className="fixed right-6 bottom-24 z-40">
        <button
          onClick={() => setEnquireOpen(!enquireOpen)}
          className="flex items-center gap-2 rounded-l-2xl bg-red-700 px-4 py-3 shadow-lg hover:bg-red-800 hover:shadow-xl hover:-translate-x-1 transition-all duration-300"
          aria-label="Enquire Now"
          aria-expanded={enquireOpen}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <MessageCircle className="h-5 w-5 text-white" />
          </span>
          <span className="font-semibold text-white text-sm whitespace-nowrap">Enquire Now</span>
        </button>

        {enquireOpen && (
          <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 w-56 rounded-xl bg-white border border-slate-200 shadow-xl p-3 animate-fade-in">
            <div className="space-y-2">
              <button
                onClick={scrollToEnquiry}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-700 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center">
                  <MessageCircle className="h-4.5 w-4.5 text-red-700" />
                </div>
                <span>Scroll to Enquiry Form</span>
              </button>
              <button
                onClick={openWhatsApp}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-green-50 hover:text-green-700 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <svg className="h-4.5 w-4.5 text-green-700" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.454.13-.606.149-.15.298-.3.446-.5.605-.149.149-.1.298-.198.446-.098.15-.051.199-.2.1-.25-.099-1.438-.894-1.744-1.07-.247-.15-2.715-1.33-2.765-2.19-.048-.887.293-1.955.877-2.587.568-.617 1.202-1.034 1.842-1.22.639-.185 1.362-.212 2.09-.195.727.017 1.48.052 2.128.223.905.24 1.865.887 2.47 1.784.605.896.797 1.862.793 1.947-.003.1-.2.172-.402.348-.202.176-.47.48-.548.547-.078.067-.175.1-.3.125-.148.033-.347-.05-.548-.3-.2-.25-.59-.897-.968-1.44-.38-.537-.565-.952-.574-1.013-.01-.066-.12-.047-.173.066-.052.113-.198.34-.318.54-.12.2-.26.404-.293.449-.15.198-.626.757-.968 1.477-.342.72-.378.77-.378 1.268 0 .49.08.95.263 1.248.203.33.48.648.862.97.415.355.845.69 1.15.987.304.297.535.5.693.564.146.058.26.077.402.036.133-.04.297-.158.413-.334.117-.176.197-.44.16-.605-.036-.158-.302-.455-.55-.927-.145-.27-.29-.585-.363-.824-.074-.24-.105-.442-.12-.526-.015-.085-.01-.15.015-.216.025-.066.145-.13.263-.26.118-.13.19-.276.213-.434.023-.158-.032-.338-.172-.52-.14-.18-.5-.558-.96-.916z" />
                  </svg>
                </div>
                <span>Chat on WhatsApp</span>
              </button>
              <button
                onClick={openCall}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Phone className="h-4.5 w-4.5 text-blue-700" />
                </div>
                <span>Call Admissions</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Help/Chat Button - Bottom Right */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className={`flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg border border-slate-200 hover:border-red-300 hover:shadow-xl transition-all duration-300 ${scrolled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
          aria-label="Help & Support"
          aria-expanded={chatOpen}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100">
            <HelpCircle className="h-5 w-5 text-red-700" />
          </span>
          <span className="hidden sm:block font-semibold text-slate-800 text-sm">Help</span>
        </button>

        {chatOpen && (
          <div className="absolute bottom-full right-0 mb-3 w-80 rounded-xl bg-white border border-slate-200 shadow-xl p-4 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-slate-900">Need Help?</h4>
              <button
                onClick={() => setChatOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <button
                onClick={openWhatsApp}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-green-50 hover:text-green-700 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <svg className="h-4.5 w-4.5 text-green-700" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.454.13-.606.149-.15.298-.3.446-.5.605-.149.149-.1.298-.198.446-.098.15-.051.199-.2.1-.25-.099-1.438-.894-1.744-1.07-.247-.15-2.715-1.33-2.765-2.19-.048-.887.293-1.955.877-2.587.568-.617 1.202-1.034 1.842-1.22.639-.185 1.362-.212 2.09-.195.727.017 1.48.052 2.128.223.905.24 1.865.887 2.47 1.784.605.896.797 1.862.793 1.947-.003.1-.2.172-.402.348-.202.176-.47.48-.548.547-.078.067-.175.1-.3.125-.148.033-.347-.05-.548-.3-.2-.25-.59-.897-.968-1.44-.38-.537-.565-.952-.574-1.013-.01-.066-.12-.047-.173.066-.052.113-.198.34-.318.54-.12.2-.26.404-.293.449-.15.198-.626.757-.968 1.477-.342.72-.378.77-.378 1.268 0 .49.08.95.263 1.248.203.33.48.648.862.97.415.355.845.69 1.15.987.304.297.535.5.693.564.146.058.26.077.402.036.133-.04.297-.158.413-.334.117-.176.197-.44.16-.605-.036-.158-.302-.455-.55-.927-.145-.27-.29-.585-.363-.824-.074-.24-.105-.442-.12-.526-.015-.085-.01-.15.015-.216.025-.066.145-.13.263-.26.118-.13.19-.276.213-.434.023-.158-.032-.338-.172-.52-.14-.18-.5-.558-.96-.916z" />
                  </svg>
                </div>
                <span>Chat on WhatsApp</span>
              </button>
              <button
                onClick={openCall}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Phone className="h-4.5 w-4.5 text-blue-700" />
                </div>
                <span>Call: +91 99217 50166</span>
              </button>
              <Link
                href="/login/student"
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-red-50 hover:text-red-700 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center">
                  <GraduationCap className="h-4.5 w-4.5 text-red-700" />
                </div>
                <span>Open Student Portal</span>
              </Link>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs text-slate-500 text-center">
                  Call the admissions desk to confirm batch timings
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateX(10px) translateY(-50%); }
          to { opacity: 1; transform: translateX(0) translateY(-50%); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </>
  );
}