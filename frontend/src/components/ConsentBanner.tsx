import { useState } from 'react';
import { analyticsConsent, setAnalyticsConsent } from '../lib/cloud';
import { isSupabaseConfigured } from '../lib/supabase';

// Anonymous analytics consent — bina haan ke kuch store nahi hota.
// Keys hi na hon to banner dikhta hi nahi (demo mode saaf rahe).
export function ConsentBanner() {
  const [choice, setChoice] = useState(analyticsConsent());
  if (!isSupabaseConfigured || choice !== null) return null;
  const pick = (yes: boolean) => { setAnalyticsConsent(yes); setChoice(yes ? 'yes' : 'no'); };
  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-[#1E4D3B]/15 bg-[#F5F2EB] p-4 text-sm text-[#1E4D3B] shadow-lg dark:bg-[#0B1F16] dark:text-[#F5F2EB]">
      <p>Help improve Taxync? We store only anonymous usage counts and salary ranges — never your name, email or exact salary.</p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => pick(true)} className="rounded-full bg-[#1E4D3B] px-4 py-2 font-medium text-[#F5F2EB]">Allow</button>
        <button onClick={() => pick(false)} className="rounded-full border border-[#1E4D3B]/30 px-4 py-2 font-medium">No thanks</button>
      </div>
    </div>
  );
}
