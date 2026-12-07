import React from 'react';
import { requirePortalSession } from '@/lib/auth/session';
import { loadStudentDashboardData } from '@/lib/data/portal-loaders';
import { isRazorpayConfigured } from '@/lib/env';
import { StudentFeesClient } from '@/components/student/StudentFeesClient';

export default async function StudentFeesPage() {
  const session = await requirePortalSession('student');
  const data = await loadStudentDashboardData(session);

  return (
    <StudentFeesClient
      mode={session.mode}
      razorpayConfigured={isRazorpayConfigured()}
      student={data.student}
      fee={data.fee}
      installments={data.installments}
      transactions={data.transactions}
    />
  );
}
