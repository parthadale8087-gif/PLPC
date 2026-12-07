import React, { Suspense } from 'react';
import { isPreviewModeAllowed, isSupabasePublicConfigured } from '@/lib/env';
import { RoleLoginCard } from '@/components/auth/RoleLoginCard';

function TeacherLoginContent() {
  return (
    <RoleLoginCard
      role="teacher"
      supabaseConfigured={isSupabasePublicConfigured()}
      previewAllowed={isPreviewModeAllowed()}
    />
  );
}

export default function TeacherLoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading Faculty Login...</div>}>
      <TeacherLoginContent />
    </Suspense>
  );
}
