import { setAnalyticsConsent } from '../../lib/cloud';

/** Consent: shaant chhoti line, disturb nahi karti.
 *  Allow ya No — chun liya to gayab (Somil, 2026-12-20).
 *  Bina Allow kuch server par nahi jata. */
export function ConsentPill({ onChoice }: { onChoice: (choice: 'yes' | 'no') => void }) {
  return (
    <section className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-[#1E4D3B]/15 dark:border-[#7FC8A4]/20 bg-white/60 dark:bg-white/5 px-4 py-2 text-xs text-[#1E4D3B]/85 dark:text-[#B9CFC0]">
      <span className="flex-1 min-w-[200px]">
        <span className="font-black text-[#1E4D3B] dark:text-[#7FC8A4]">Help Taxync get better?</span>{' '}
        Anonymous counts only — never name, email or exact salary.
      </span>
      <button type="button" onClick={() => { setAnalyticsConsent(true); onChoice('yes'); }} className="rounded-full bg-[#1E4D3B] px-4 py-1.5 font-black text-[#F5F2EB] hover:bg-[#173D2E] transition-colors">Allow</button>
      <button type="button" onClick={() => { setAnalyticsConsent(false); onChoice('no'); }} className="font-bold underline underline-offset-2">No thanks</button>
    </section>
  );
}
