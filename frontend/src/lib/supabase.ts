// Supabase client — keys sirf env se aati hain, code mein koi key nahi.
// Keys na hon to supabase null hai aur app demo mode mein chalta hai, crash nahi.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;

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

