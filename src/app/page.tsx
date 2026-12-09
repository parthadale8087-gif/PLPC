import React, { Suspense } from 'react';
import { loadPublicCatalog } from '@/lib/data/public-catalog';
import { isSupabasePublicConfigured } from '@/lib/env';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { HeroSection } from '@/components/public/HeroSection';
import { AboutPLPC } from '@/components/public/AboutPLPC';
import { CoursesOffered } from '@/components/public/CoursesOffered';
import { WhyChoosePLPC } from '@/components/public/WhyChoosePLPC';
import { ResultsAchievements } from '@/components/public/ResultsAchievements';
import { OfficialPosters } from '@/components/public/OfficialPosters';
import { NoticesAnnouncements } from '@/components/public/NoticesAnnouncements';
import { ContactSection } from '@/components/public/ContactSection';
import { FloatingContact } from '@/components/public/FloatingContact';

async function HomeDynamicContent() {
  const catalog = await loadPublicCatalog();
  const supabaseConfigured = isSupabasePublicConfigured();

  return (
    <>
      {catalog.mode === 'preview' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900">
          <strong>Setup Notice:</strong> Showing initial PLPC catalog preview. Connect your Supabase
          Cloud keys in <code className="font-mono">.env.local</code> to enable live cloud
          admissions, portal logins, attendance, and Razorpay payments.
        </div>
      )}

      {/* Hero Section with Admission Enquiry Form */}
      <HeroSection
        classes={catalog.classes}
        batches={catalog.batches}
        supabaseConfigured={supabaseConfigured}
      />

      {/* Floating Contact Buttons */}
      <FloatingContact />

      {/* About PLPC */}
      <AboutPLPC />

      {/* Courses We Offer */}
      <CoursesOffered
        classes={catalog.classes}
        batches={catalog.batches}
      />

      {/* Why Choose PLPC */}
      <WhyChoosePLPC />

      {/* Results & Achievements */}
      <ResultsAchievements />

      {/* Official Posters & English Summaries */}
      <OfficialPosters />

      {/* Notices & Announcements */}
      <NoticesAnnouncements
        announcements={catalog.announcements}
      />

      {/* Contact Section */}
      <ContactSection />

      {/* Footer */}
      <PublicFooter />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[70vh] flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-red-100 animate-pulse">
                  <svg className="h-6 w-6 text-red-700 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
                <p className="text-sm text-slate-500">Loading PRIME LATUR PATTERN CLASSES platform...</p>
              </div>
            </div>
          }
        >
          <HomeDynamicContent />
        </Suspense>
      </main>
    </div>
  );
}