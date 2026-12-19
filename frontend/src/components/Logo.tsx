import { motion } from 'framer-motion';

/** Taxync wordmark: serif, capital T, amber dot at the end. */
export function Logo({ className = 'text-2xl', dotClassName = '' }: { className?: string; dotClassName?: string }) {
  return (
    <span className={`font-serif font-semibold tracking-tight text-[#1E4D3B] dark:text-[#F5F2EB] ${className}`}>
      Taxync<span className={`text-[#D97706] ${dotClassName}`}>.</span>
    </span>
  );
}

/** Logo whose letters fade in around the amber dot (splash / login hero). */
export function AnimatedLogo({ className = 'text-5xl sm:text-6xl' }: { className?: string }) {
  const letters = 'Taxync'.split('');
  return (
    <span className={`relative inline-flex font-serif font-semibold tracking-tight text-[#1E4D3B] dark:text-[#F5F2EB] ${className}`} aria-label="Taxync">
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 + i * 0.055, duration: 0.32, ease: 'easeOut' }}
        >
          {ch}
        </motion.span>
      ))}
      <motion.span
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.55, type: 'spring', stiffness: 420, damping: 14 }}
        className="text-[#D97706]"
      >
        .
      </motion.span>
    </span>
  );
}
