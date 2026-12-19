import { motion } from 'framer-motion';
import { playCoinTan } from '../utils/coinSound';

const COINS = [
  { symbol: '$', left: 8, delay: 0.0, size: 26 },
  { symbol: '€', left: 34, delay: 0.35, size: 22 },
  { symbol: '£', left: 58, delay: 0.7, size: 24 },
  { symbol: '¥', left: 82, delay: 0.18, size: 20 },
  { symbol: '$', left: 20, delay: 1.05, size: 18 },
  { symbol: '€', left: 70, delay: 1.3, size: 18 },
];

/**
 * Upar-left kone mein chhote global sikke girte hue — shaant, bheed nahi.
 * Sikke par tap karne se halki "tan" (sirf user gesture par).
 */
export function CoinRain() {
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-10 h-44 w-36 overflow-hidden" aria-hidden="true">
      {COINS.map((coin, i) => (
        <motion.button
          key={i}
          type="button"
          tabIndex={-1}
          onClick={playCoinTan}
          initial={{ y: -36, opacity: 0, rotate: -14 }}
          animate={{ y: 150, opacity: [0, 1, 1, 0], rotate: 18 }}
          transition={{ duration: 2.6, delay: coin.delay, repeat: Infinity, repeatDelay: 2.4, ease: 'easeIn' }}
          className="pointer-events-auto absolute top-0 flex items-center justify-center rounded-full border border-[#D97706]/50 bg-[#F6C453]/90 font-serif font-semibold text-[#7C4A03] shadow-sm"
          style={{ left: coin.left, width: coin.size, height: coin.size, fontSize: coin.size * 0.55 }}
        >
          {coin.symbol}
        </motion.button>
      ))}
    </div>
  );
}
