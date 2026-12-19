import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedLogo } from './Logo';

/**
 * 1.8s splash: bada amber bindu pehle, phir bada logo dheere banta hai.
 * Tap par skip. Demo ke liye har load par dikhta hai taaki test ho sake.
 */
export function Splash() {
  const [visible, setVisible] = useState(true);
  const dismiss = () => setVisible(false);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(dismiss, 1800);
    return () => clearTimeout(t);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Skip intro"
          onClick={dismiss}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F5F2EB] dark:bg-[#06120C] cursor-pointer"
        >
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 2.4, 1], opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="mb-7 block h-7 w-7 rounded-full bg-[#D97706] shadow-lg shadow-[#D97706]/40"
          />
          <AnimatedLogo className="text-6xl sm:text-7xl" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
