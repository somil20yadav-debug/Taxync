// Supabase client — keys sirf env se aati hain, code mein koi key nahi.
// Keys na hon to supabase null hai aur app demo mode mein chalta hai, crash nahi.
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;

/**
 * Real (Google) session ko app ke local login flag se sync karo.
 * Demo/email login bhi yahi flag use karta hai, isliye ProtectedRoute
 * ek hi jagah se faisla leta hai. Session ho to true.
 */
export function rememberSupabaseSession(session: Session | null): boolean {
  if (!session) return false;
  try {
    localStorage.setItem('isLoggedIn', 'true');
    const email = session.user.email ?? '';
    const meta = session.user.user_metadata ?? {};
    const name = (meta.full_name as string) || (meta.name as string) || '';
    const saved = localStorage.getItem('taxync_user_profile');
    const profile = saved ? JSON.parse(saved) : null;
    // Demo profile ya dusre account ki profile ho to asli naam/email lagao;
    // apni edit ki hui profile (wahi email) ko chhedo mat.
    if (email && (!profile || profile.email !== email)) {
      localStorage.setItem('taxync_user_profile', JSON.stringify({
        ...(profile ?? {}),
        name: name || profile?.name || 'Taxpayer',
        email,
      }));
      window.dispatchEvent(new Event('profileUpdated'));
    }
  } catch { /* storage band ho to bhi session valid hai */ }
  return true;
}

/** Google 1-tap login. Keys na hon to false return, caller demo message dikhaye. */
export async function signInWithGoogle(): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  return !error;
}

/** Supabase session clear karo. Keys na hon ya fail ho to chup-chaap aage badho. */
export async function signOutSupabase(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch { /* ignore */ }
}
