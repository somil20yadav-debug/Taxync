import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { IndianRupee } from 'lucide-react';

/**
 * ATM drama: Calculate ke baad ~2 sec note ginne ka pal, phir verdict.
 * Counter savings tak ginta hai — result ka pehla jhalak yahi hai.
 */
export const CountingOverlay: React.FC<{ amount: number; label: string; durationMs?: number }> = ({
  amount,
  label,
  durationMs = 2000,
}) => {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(amount * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [amount, durationMs]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1F16]/70 p-4 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={`${label}: counting`}
    >
      <motion.div
        initial={{ scale: 0.92, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#2F5D46] bg-[#123528] text-center shadow-2xl"
      >
        {/* ATM slot */}
        <div className="px-6 pt-6">
          <div className="mx-auto h-2.5 w-44 rounded-full bg-black/60 shadow-inner" />
          {/* Bahar aate note */}
          <div className="relative mx-auto mt-1 h-24 w-44" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                initial={{ y: -56, opacity: 0, rotate: 0 }}
                animate={{ y: 26, opacity: [0, 1, 1, 0], rotate: (i % 2 ? -1 : 1) * (3 + i) }}
                transition={{ duration: 0.55, delay: 0.15 + i * 0.28, repeat: Infinity, repeatDelay: 1.15, ease: 'easeOut' }}
                className="absolute left-1/2 top-0 flex h-14 w-32 -translate-x-1/2 items-center justify-center rounded-md border border-emerald-200/50 bg-gradient-to-br from-emerald-300 to-emerald-500 shadow-lg"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-emerald-700/40 font-serif text-lg font-bold text-emerald-900">
                  ₹
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="mt-1 text-xs font-bold uppercase tracking-[0.22em] text-[#F5A524]">{label}</p>
        <div className="mt-2 flex items-center justify-center gap-1 font-mono text-4xl font-black text-white sm:text-5xl">
          <IndianRupee className="h-8 w-8 text-emerald-300" />
          <span className="tabular-nums">{shown.toLocaleString('en-IN')}</span>
        </div>

        {/* Gintee ki patti */}
        <div className="mx-6 mb-6 mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: durationMs / 1000, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#F5A524]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
