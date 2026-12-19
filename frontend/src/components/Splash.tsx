import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedLogo } from './Logo';

/**
 * 0.8s splash: amber bindu pehle, phir logo uske chaaron or banta hai.
 * Tap par skip, sirf pehli baar (sessionStorage).
 */
export function Splash() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem('taxync_splash_seen') !== 'true';
    } catch {
      return true;
    }
  });

  const dismiss = () => {
    try {
      sessionStorage.setItem('taxync_splash_seen', 'true');
    } catch {}
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(dismiss, 800);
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
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F5F2EB] dark:bg-[#0B1F16] cursor-pointer"
        >
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.6, 1], opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="mb-5 block h-4 w-4 rounded-full bg-[#D97706]"
          />
          <AnimatedLogo />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
