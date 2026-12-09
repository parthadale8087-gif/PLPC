import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';
import { ParentLoginCard } from '@/components/auth/ParentLoginCard';

export const metadata: Metadata = {
  title: 'Parent Portal Login | PRIME LATUR PATTERN CLASSES (PLPC)',
  description:
    "Securely sign in to the PLPC Parent Portal to track your child's attendance, examination performance, previous test papers, and academic updates.",
};

function ParentLoginContent() {
  return (
    <ParentLoginCard
      supabaseConfigured={isSupabasePublicConfigured()}
      previewAllowed={isPreviewModeAllowed()}
    />
  );
}

export default function ParentLoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading Parent Login...</div>}>
      <ParentLoginContent />
    </Suspense>
  );
}
