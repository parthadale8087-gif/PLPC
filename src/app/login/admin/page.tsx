import React, { Suspense } from 'react';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';
import { RoleLoginCard } from '@/components/auth/RoleLoginCard';

function AdminLoginContent() {
  return (
    <RoleLoginCard
      role="admin"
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
