import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AnimatedLogo } from './Logo';

/**
 * Splash: amber bindu curve kheenchta hai, logo usi curve ke andar banta hai.
 * Wahi arc jo login par hai — poora safar ek hi kahani. Tap par skip.
 */
export function Splash() {
  const [visible, setVisible] = useState(true);
  const reduce = useReducedMotion();
  const dismiss = () => setVisible(false);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(dismiss, reduce ? 700 : 1900);
    return () => clearTimeout(t);
  }, [visible, reduce]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Skip intro"
          onClick={dismiss}
          exit={{ opacity: 0, scale: reduce ? 1 : 1.04 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F5F2EB] dark:bg-[#06120C] cursor-pointer"
        >
          <div className="relative h-[220px] w-[360px] max-w-[94vw]" aria-hidden="true">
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
                transition={{ duration: reduce ? 0.2 : 1.2, delay: 0.1, ease: 'easeInOut' }}
              />
            </svg>
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.6, 1], opacity: 1 }}
              transition={{ delay: reduce ? 0 : 0.95, duration: 0.55, ease: 'easeOut' }}
              className="absolute left-[65.5%] top-[4%] block h-6 w-6 shrink-0 rounded-full bg-[#D97706]"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatedLogo className="text-6xl sm:text-7xl" />
            </div>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0.1 : 1.25, duration: 0.5, ease: 'easeOut' }}
            className="mt-1 font-serif text-base text-[#1E4D3B]/80 dark:text-[#F5F2EB]/85"
          >
            Your tax, finally clear.
          </motion.p>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
