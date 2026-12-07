import React, { Suspense } from 'react';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';
import { RoleLoginCard } from '@/components/auth/RoleLoginCard';

function StudentLoginContent() {
  return (
    <RoleLoginCard
      role="student"
      supabaseConfigured={isSupabasePublicConfigured()}
      previewAllowed={isPreviewModeAllowed()}
    />
  );
}

export default function StudentLoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading Student Login...</div>}>
      <StudentLoginContent />
    </Suspense>
  );
}
