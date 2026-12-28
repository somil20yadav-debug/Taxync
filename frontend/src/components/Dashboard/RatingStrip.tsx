import { useEffect, useState } from 'react';
import { submitRating } from '../../lib/cloud';

/** Rating card (2026-12-21 lock): result ke 8 second baad shaant se aata hai,
 *  turant nahi — banda pehle verdict padhe. Dashboard jaisa hi rang/aakaar,
 *  na bada na chhota. Ek baar diya ya band kiya to dobara nahi. */
export function RatingStrip() {
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(0);
  useEffect(() => {
    try { if (localStorage.getItem('taxync_rated') === 'yes') return; } catch { /* ignore */ }
    const t = setTimeout(() => setVisible(true), 8000);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  const close = () => {
    try { localStorage.setItem('taxync_rated', 'yes'); } catch { /* ignore */ }
    setVisible(false);
  };
  return (
    <section className="relative flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-3xl border border-[#1E4D3B]/12 bg-white/80 dark:bg-white/5 shadow-[0_14px_40px_rgba(30,77,59,0.10)] px-6 py-4 text-base font-black text-[#1E4D3B] dark:text-[#F5F2EB]">
      <span>How was Taxync?</span>
      <span className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={async () => {
              const ok = await submitRating(n);
              if (ok) close();
              else setVisible(false);
            }}
            className={`text-3xl leading-none transition-transform hover:scale-110 active:scale-90 ${n <= hover ? 'text-[#D97706]' : 'text-[#1E4D3B]/30 dark:text-white/30'}`}
          >
            ★
          </button>
        ))}
      </span>
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="absolute right-3 top-2 text-sm font-black text-[#1E4D3B]/40 hover:text-[#1E4D3B] dark:text-white/40"
      >
        ✕
      </button>
    </section>
  );
}
