import { useState } from 'react';
import { analyticsConsent, setAnalyticsConsent } from '../lib/cloud';
import { isSupabaseConfigured } from '../lib/supabase';

// Anonymous analytics consent — bina haan ke kuch store nahi hota.
// Dashboard khulte hi bada, saaf banner: kya data, kyun, aur kya kabhi nahi.
export function ConsentBanner() {
  const [choice, setChoice] = useState(analyticsConsent());
  if (!isSupabaseConfigured || choice !== null) return null;
  const pick = (yes: boolean) => { setAnalyticsConsent(yes); setChoice(yes ? 'yes' : 'no'); };
  return (
    <div className="fixed bottom-4 left-4 right-4 z-[80] mx-auto max-w-lg rounded-3xl border-2 border-[#1E4D3B]/25 bg-[#F5F2EB] p-5 sm:p-6 shadow-2xl dark:bg-[#0B1F16] dark:border-[#7FC8A4]/30">
      <h2 className="text-lg sm:text-xl font-black text-[#1E4D3B] dark:text-[#F5F2EB]">
        Help Taxync get better?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#1E4D3B]/85 dark:text-[#F5F2EB]/85">
        If you allow, we store only anonymous counts — how many calculations happen,
        salary ranges, and total tax savings found. This helps us improve Taxync's
        efficiency, fix what people actually use, and build the right features.
      </p>
      <p className="mt-2 text-sm font-semibold text-[#1E4D3B] dark:text-[#7FC8A4]">
        Never your name, email, or exact salary. No thanks means nothing is stored.
      </p>
      <div className="mt-4 flex gap-3">
        <button
          onClick={() => pick(true)}
          className="flex-1 rounded-full bg-[#1E4D3B] px-6 py-3.5 text-base font-black text-[#F5F2EB] shadow-lg hover:bg-[#173D2E] transition-colors"
        >
          Allow
        </button>
        <button
          onClick={() => pick(false)}
          className="rounded-full border-2 border-[#1E4D3B]/30 px-6 py-3.5 text-base font-bold text-[#1E4D3B] dark:text-[#F5F2EB] dark:border-[#F5F2EB]/30"
        >
          No thanks
        </button>
      </div>
    </div>
  );
}
