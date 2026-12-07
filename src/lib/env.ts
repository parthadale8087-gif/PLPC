function isConfiguredValue(val: string | undefined, placeholders: string[]): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return !placeholders.some((p) => trimmed.includes(p));
}

export function isSupabasePublicConfigured(): boolean {
  return (
    isConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_URL, ['your-project-ref']) &&
    isConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, ['your-supabase-anon'])
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return (
    isSupabasePublicConfigured() &&
    isConfiguredValue(process.env.SUPABASE_SERVICE_ROLE_KEY, ['your-supabase-service-role'])
  );
}

export function isRazorpayConfigured(): boolean {
  return (
    isConfiguredValue(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, ['your_key_id']) &&
    isConfiguredValue(process.env.RAZORPAY_KEY_SECRET, ['your_razorpay_key_secret'])
  );
}

export function isRazorpayWebhookConfigured(): boolean {
  return isConfiguredValue(process.env.RAZORPAY_WEBHOOK_SECRET, ['your_razorpay_webhook_secret']);
}

export function isPreviewModeAllowed(): boolean {
  // Never run unauthenticated preview fallback when real Supabase credentials are connected
  if (isSupabasePublicConfigured()) return false;
  return process.env.NEXT_PUBLIC_ENABLE_PREVIEW_MODE !== 'false';
}
