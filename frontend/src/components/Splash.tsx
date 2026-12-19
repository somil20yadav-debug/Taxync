import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AnimatedLogo } from './Logo';
import { markSplashDismissed } from './motion';

/**
 * Splash: amber bindu curve kheenchta hai, logo usi curve ke andar banta hai.
 *
 * Smooth handoff ke liye splash ka arc, logo aur headline bilkul login
 * wali jagah aur size par hain (login design chhua nahi gaya). Neeche
 * invisible spacers login ke buttons jitni jagah lete hain, isliye logo
 * ki vertical position dono screens par ek hi rehti hai. Splash sirf
 * opacity crossfade se jaata hai — koi scale nahi, koi jump nahi —
 * aur login ke buttons usi crossfade mein ubharte hain. Tap par skip.
 */
export function Splash() {
  const [visible, setVisible] = useState(true);
  const reduce = useReducedMotion();
  const dismiss = () => {
    markSplashDismissed();
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    // Har beat saans le: arc 0.25s par shuru hokar 2.45s par poori,
    // bindu uske baad spring se baithta hai, phir ek pal ruk kar
    // 2.8s par crossfade. Login ki arc bilkul yahi timing rakhti hai,
    // isliye dono screens har pal ek jaise dikhte hain.
    const t = setTimeout(dismiss, reduce ? 700 : 2800);
    return () => clearTimeout(t);
  }, [visible, reduce]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Skip intro"
          onClick={dismiss}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.25 : 0.9, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#F5F2EB] px-6 py-16 cursor-pointer dark:bg-[#06120C]"
        >
          {/* Arc: login wali exact jagah/size (top 15%/17%, 360x220) */}
          <div className="pointer-events-none absolute left-1/2 top-[15%] z-0 h-[220px] w-[360px] max-w-[94vw] -translate-x-1/2 sm:top-[17%]" aria-hidden="true">
            <svg className="h-full w-full overflow-visible" viewBox="0 0 360 220" fill="none">
              <defs>
                <linearGradient id="taxync-splash-arc" x1="0" y1="0" x2="360" y2="220" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1E4D3B" stopOpacity="0.55" />
                  <stop offset="45%" stopColor="#1E4D3B" stopOpacity="0.95" />
                  <stop offset="78%" stopColor="#2F7A5C" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#2F7A5C" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              <motion.path
                d="M -6 118 C 58 48, 168 8, 246 26 C 322 44, 352 104, 320 156 C 300 188, 258 206, 208 212"
                stroke="url(#taxync-splash-arc)" strokeWidth="3" strokeLinecap="round"
                initial={{ pathLength: reduce ? 1 : 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: reduce ? 0.2 : 2.2, delay: 0.25, ease: 'easeInOut' }}
              />
            </svg>
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={reduce
                ? { delay: 0.1, duration: 0.2 }
                : { delay: 2.3, type: 'spring', stiffness: 200, damping: 15 }}
              className="absolute left-[65.5%] top-[4%] block h-6 w-6 shrink-0 rounded-full bg-[#D97706]"
            />
          </div>

          {/* Login wala hi column: logo text-5xl, headline mt-3, aur
              neeche buttons jitne invisible spacers — position same */}
          <div className="relative z-10 w-full max-w-sm text-center" aria-hidden="true">
            <div className="relative">
              <div className="relative z-10">
                <AnimatedLogo className="text-5xl" />
              </div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0.1 : 1.7, duration: 0.7, ease: 'easeOut' }}
                className="mt-3 font-serif text-base font-medium text-[#1E4D3B]/80 dark:text-[#F5F2EB]/85"
              >
                Your tax, finally clear.
              </motion.p>
            </div>
            <div className="invisible mx-auto mt-16 w-full max-w-xs space-y-2.5">
              <div className="h-11 w-full" />
              <div className="h-11 w-full" />
            </div>
            <div className="invisible mx-auto mt-8 w-full max-w-xs">
              <div className="h-5" />
              <div className="mt-6 h-4" />
            </div>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
