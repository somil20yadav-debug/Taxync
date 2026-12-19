// Saved scenarios + anonymous analytics (consent ke saath hi).
// Keys/login na ho to sab chup-chaap no-op — demo mode kabhi crash nahi.
import { supabase } from './supabase';

const CONSENT_KEY = 'taxync_analytics_consent';

export function analyticsConsent(): 'yes' | 'no' | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'yes' || v === 'no' ? v : null;
  } catch { return null; }
}

export function setAnalyticsConsent(yes: boolean) {
  try { localStorage.setItem(CONSENT_KEY, yes ? 'yes' : 'no'); } catch { /* ignore */ }
}

/** Salary range bucket — asli rakam kabhi nahi jaati. */
function salaryBucket(income: number): string {
  const lakh = income / 100000;
  if (lakh < 10) return '<10L';
  if (lakh < 15) return '10-15L';
  if (lakh < 25) return '15-25L';
  if (lakh < 50) return '25-50L';
  return '50L+';
}

/** Anonymous event: sirf consent 'yes' par, koi pehchan nahi. */
export async function trackAnonymous(event: string, income?: number) {
  if (!supabase || analyticsConsent() !== 'yes') return;
  try {
    await supabase.from('analytics_events').insert({
      event,
      salary_bucket: income ? salaryBucket(income) : null,
    });
  } catch { /* analytics kabhi app nahi rokega */ }
}

/** Calculate par scenario cloud mein save — sirf Google login wale user ke liye. */
export async function saveScenarioCloud(form: unknown, result: unknown) {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from('saved_scenarios').insert({
      user_id: data.user.id,
      form,
      result,
    });
  } catch { /* ignore */ }
}

export async function listScenariosCloud() {
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from('saved_scenarios')
      .select('id, form, result, created_at')
      .order('created_at', { ascending: false })
      .limit(20);
    return data ?? [];
  } catch { return []; }
}
