import React, { Suspense } from 'react';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';
import { AdminLoginCard } from '@/components/auth/AdminLoginCard';

function AdminLoginContent() {
  return (
    <AdminLoginCard
      supabaseConfigured={isSupabasePublicConfigured()}
      previewAllowed={isPreviewModeAllowed()}
    />
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading Admin Login...</div>}>
      <AdminLoginContent />
    </Suspense>
  );
}