import React, { Suspense } from 'react';
import { loadPublicCatalog } from '@/lib/data/public-catalog';
import { isSupabasePublicConfigured } from '@/lib/env';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { AdmissionForm } from '@/components/public/AdmissionForm';

async function AdmissionsPageContent() {
  const catalog = await loadPublicCatalog();
  const supabaseConfigured = isSupabasePublicConfigured();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-red-700">
          PRIME LATUR PATTERN CLASSES (PLPC)
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Student Admission Application (2026–27)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Submit your application below. Admin approval is mandatory before Student ID generation
          and portal access.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <AdmissionForm
          classes={catalog.classes}
          batches={catalog.batches}
          supabaseConfigured={supabaseConfigured}
        />
      </div>
    </div>
  );
}

export default function AdmissionsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-500">
              Loading admission form...
            </div>
          }
        >
          <AdmissionsPageContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
