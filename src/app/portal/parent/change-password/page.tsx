import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { ParentChangePassword } from '@/components/parent/ParentChangePassword';

export default async function ParentChangePasswordPage() {
  const session = await requirePortalSession('parent', { allowMustChangePassword: true });

  return <ParentChangePassword mode={session.mode} />;
}
