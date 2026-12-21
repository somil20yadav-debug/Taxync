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
export async function trackAnonymous(event: string, income?: number, savings?: number) {
  if (!supabase || analyticsConsent() !== 'yes') return;
  try {
    await supabase.from('analytics_events').insert({
      event,
      salary_bucket: income ? salaryBucket(income) : null,
      // Sirf bachat ki rakam (resume/social-proof kul jod ke liye), pehchan nahi
      savings_amount: savings ? Math.round(savings) : null,
    });
  } catch { /* analytics kabhi app nahi rokega */ }
}

/** Public kul number: kitni calculation, kul kitni bachat. Naam kabhi nahi. */
export async function fetchPublicStats(): Promise<{ calculations: number; totalSavings: number } | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('get_public_stats');
    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    return {
      calculations: Number(row?.calculations ?? 0),
      totalSavings: Number(row?.total_savings ?? 0),
    };
  } catch {
    return null;
  }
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


/** Rating: banda khud star dabata hai, wahi uski marzi hai. Naam nahi jata. */
export async function submitRating(stars: number): Promise<boolean> {
  if (!supabase || stars < 1 || stars > 5) return false;
  try {
    const { error } = await supabase.from('ratings').insert({ stars });
    return !error;
  } catch { return false; }
}

/** Public rating average + ginti. */
export async function fetchRatingStats(): Promise<{ average: number; count: number } | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('get_rating_stats');
    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    return { average: Number(row?.average ?? 0), count: Number(row?.count ?? 0) };
  } catch { return null; }
}
