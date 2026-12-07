export interface CredentialDispatchResult {
  emailSent: boolean;
  smsSent: boolean;
  summary: string;
}

export async function dispatchAccountCredentials(params: {
  recipientName: string;
  email: string;
  mobile: string;
  accountType: 'student' | 'teacher';
  loginId: string;
  tempPassword: string;
  loginUrl: string;
}): Promise<CredentialDispatchResult> {
  let emailSent = false;
  let smsSent = false;
  const notes: string[] = [];

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.NOTIFICATION_FROM_EMAIL;

  if (resendApiKey && fromEmail) {
    try {
      const roleTitle = params.accountType === 'student' ? 'Student Portal' : 'Teacher Portal';
      const idLabel = params.accountType === 'student' ? 'Student ID' : 'Teacher ID';

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.email],
          subject: `PLPC ${roleTitle} Account Credentials (${params.loginId})`,
          text: [
            `Dear ${params.recipientName},`,
            '',
            `Your PRIME LATUR PATTERN CLASSES (PLPC) ${roleTitle} account is now active.`,
            `${idLabel}: ${params.loginId}`,
            `Temporary Password: ${params.tempPassword}`,
            `Login URL: ${params.loginUrl}`,
            '',
            params.accountType === 'student'
              ? 'For security, you will be required to change this temporary password on your first login.'
              : 'Please keep your faculty login credentials confidential.',
            '',
            'Regards,',
            'PRIME LATUR PATTERN CLASSES (PLPC) Administration',
          ].join('\n'),
        }),
      });

      if (response.ok) {
        emailSent = true;
        notes.push('Email dispatched');
      } else {
        notes.push(`Email delivery failed (${response.status})`);
      }
    } catch {
      notes.push('Email provider unreachable');
    }
  } else {
    notes.push('Email provider not configured (share credentials securely offline)');
  }

  const smsWebhookUrl = process.env.SMS_WEBHOOK_URL;
  const smsWebhookToken = process.env.SMS_WEBHOOK_TOKEN;

  if (smsWebhookUrl) {
    try {
      const res = await fetch(smsWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(smsWebhookToken ? { Authorization: `Bearer ${smsWebhookToken}` } : {}),
        },
        body: JSON.stringify({
          mobile: params.mobile,
          message: `PLPC ${params.accountType.toUpperCase()} Login ID: ${params.loginId} | Temp Password: ${params.tempPassword} | Portal: ${params.loginUrl}`,
        }),
      });

      if (res.ok) {
        smsSent = true;
        notes.push('SMS dispatched');
      } else {
        notes.push(`SMS delivery failed (${res.status})`);
      }
    } catch {
      notes.push('SMS gateway unreachable');
    }
  }

  return {
    emailSent,
    smsSent,
    summary: notes.join(' · '),
  };
}
