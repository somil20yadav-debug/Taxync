import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Shared motion language: one dot, one curve. 0.6–1.2s, spring, stagger. */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING = { type: 'spring', stiffness: 170, damping: 26, mass: 0.9 } as const;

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
          transition={{ duration: reduce ? 0 : 1.45, delay, ease: EASE }}
        />
      </svg>
      <motion.span
        initial={{ scale: reduce ? 1 : 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: reduce ? 0 : delay + 1.05, ...SPRING }}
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
      initial={{ opacity: 0, y: reduce ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: reduce ? 0.2 : 1.0, delay, ease: EASE }}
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
      initial={{ opacity: 0, y: reduce ? 0 : 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -12, transition: { duration: reduce ? 0.15 : 0.5, ease: EASE } }}
      transition={{ duration: reduce ? 0.15 : 0.95, ease: EASE }}
      style={{ willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  );
}

/** Zinda tax curve: halki saans, bindu curve par dheere chalta hai. Sirf transform/opacity. */
export function LivingCurve({ className = 'h-24 w-full' }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={`relative overflow-hidden [container-type:size] ${className}`} aria-hidden="true">
      <motion.svg
        className="h-full w-full"
        viewBox="0 0 360 120"
        fill="none"
        preserveAspectRatio="none"
        animate={reduce ? undefined : { scaleY: [1, 1.035, 1] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '50% 100%', willChange: 'transform' }}
      >
        <defs>
          <linearGradient id="taxync-living-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[30, 60, 90].map((y) => (
          <line key={y} x1="0" x2="360" y1={y} y2={y} stroke="#1E4D3B" strokeOpacity="0.1" strokeDasharray="3 5" />
        ))}
        <motion.path
          d="M 4 104 L 120 104 C 180 100, 230 74, 282 44 C 312 27, 338 16, 356 10 L 356 120 L 4 120 Z"
          fill="url(#taxync-living-fill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
        />
        <motion.path
          d="M 4 104 L 120 104 C 180 100, 230 74, 282 44 C 312 27, 338 16, 356 10"
          stroke="#1E4D3B" strokeWidth="3" strokeLinecap="round"
          className="dark:stroke-[#7FC8A4]"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduce ? 0 : 1.6, ease: EASE }}
        />
      </motion.svg>
      <motion.span
        className="absolute left-0 top-0 block h-3.5 w-3.5 rounded-full border-2 border-[#F5F2EB] bg-[#D97706]"
        initial={{ x: '33cqw', y: '80cqh', opacity: 0 }}
        animate={reduce
          ? { x: '76cqw', y: '30cqh', opacity: 1 }
          : { x: ['33cqw', '55cqw', '76cqw', '92cqw', '76cqw', '55cqw', '33cqw'], y: ['80cqh', '66cqh', '30cqh', '7cqh', '30cqh', '66cqh', '80cqh'], opacity: 1 }}
        transition={reduce
          ? { duration: 0.3 }
          : { duration: 9, repeat: Infinity, ease: 'easeInOut', times: [0, 0.22, 0.42, 0.55, 0.68, 0.85, 1], opacity: { duration: 0.5, delay: 0.4 } }}
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}

/** March 31 progress ring — saal ka kitna hissa bacha. */
export function ProgressRing({ fraction, size = 64, children }: { fraction: number; size?: number; children?: ReactNode }) {
  const reduce = useReducedMotion();
  const r = 26;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, fraction));
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#1E4D3B" strokeOpacity="0.14" strokeWidth="6" />
        <motion.circle
          cx="32" cy="32" r={r} fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - clamped) : c }}
          whileInView={{ strokeDashoffset: c * (1 - clamped) }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: reduce ? 0 : 1.5, ease: EASE }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-center">{children}</span>
    </span>
  );
}

/** Card ke andar chhota zinda graph — stagger bars. */
export function MiniBars({ tone = '#1E4D3B', className = 'h-10' }: { tone?: string; className?: string }) {
  const reduce = useReducedMotion();
  const heights = [0.35, 0.5, 0.42, 0.68, 0.6, 0.85, 1];
  return (
    <span className={`flex items-end gap-1.5 ${className}`} aria-hidden="true">
      {heights.map((h, i) => (
        <motion.span
          key={i}
          className="w-2 rounded-t-md"
          style={{ height: `${h * 100}%`, backgroundColor: i === heights.length - 1 ? '#D97706' : tone, opacity: 0.35 + h * 0.6, transformOrigin: '50% 100%', willChange: 'transform' }}
          initial={{ scaleY: reduce ? 1 : 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: reduce ? 0 : 0.9, delay: i * 0.09, ease: EASE }}
        />
      ))}
    </span>
  );
}
