import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Shared motion language: one dot, one curve. 0.6–1.2s, spring, stagger. */
export const EASE = [0.16, 1, 0.3, 1] as const;
export const SPRING = { type: 'spring', stiffness: 260, damping: 22 } as const;

/**
 * Splash gate: login ke buttons splash ke peeche chhupkar pehle se
 * taiyaar nahi hote — splash jaana shuru hote hi dheere stagger se
 * ubharte hain. Module state hai, isliye logout ke baad login par
 * wapas aane par buttons bina intezaar dikhte hain.
 */
let splashDismissed = false;
export function isSplashDismissed() {
  return splashDismissed;
}
export function markSplashDismissed() {
  if (splashDismissed) return;
  splashDismissed = true;
  window.dispatchEvent(new Event('taxync:splash-dismissed'));
}

/** Login arc ka chhota roop — har page header mein wahi curve, wahi bindu. */
export function CurveMark({ className = 'h-10 w-28', delay = 0.15 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className={`relative inline-block ${className}`} aria-hidden="true">
      <svg className="h-full w-full overflow-visible" viewBox="0 0 360 220" fill="none">
        <defs>
          <linearGradient id="taxync-curve-mark" x1="0" y1="0" x2="360" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E4D3B" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#1E4D3B" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#2F7A5C" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <motion.path
          d="M -6 118 C 58 48, 168 8, 246 26 C 322 44, 352 104, 320 156 C 300 188, 258 206, 208 212"
          stroke="url(#taxync-curve-mark)" strokeWidth="7" strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 1.1, delay, ease: 'easeInOut' }}
        />
      </svg>
      <motion.span
        initial={{ scale: reduce ? 1 : 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: reduce ? 0 : delay + 0.8, ...SPRING }}
        className="absolute left-[65.5%] top-[2%] block h-2.5 w-2.5 rounded-full bg-[#D97706]"
      />
    </span>
  );
}

/** Scroll par naram reveal — har section ek-ek karke uthta hai. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: reduce ? 0.2 : 0.75, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Page badalte hi curve wali feeling: halka uthaan + fade. */
export function PageShell({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -14 }}
      transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
