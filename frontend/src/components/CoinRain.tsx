import { motion } from 'framer-motion';
import { playCoinTan } from '../utils/coinSound';

const COINS = [
  { symbol: '$', left: 6, delay: 0.0, size: 42 },
  { symbol: '€', left: 52, delay: 0.5, size: 36 },
  { symbol: '£', left: 96, delay: 1.0, size: 40 },
  { symbol: '¥', left: 140, delay: 0.25, size: 34 },
  { symbol: '$', left: 30, delay: 1.5, size: 32 },
  { symbol: '€', left: 118, delay: 1.9, size: 32 },
];

/**
 * Upar-left kone mein chhote global sikke girte hue — shaant, bheed nahi.
 * Sikke par tap karne se halki "tan" (sirf user gesture par).
 */
export function CoinRain() {
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-10 h-64 w-48 overflow-hidden" aria-hidden="true">
      {COINS.map((coin, i) => (
        <motion.button
          key={i}
          type="button"
          tabIndex={-1}
          onClick={playCoinTan}
          initial={{ y: -52, opacity: 0, rotate: -14 }}
          animate={{ y: 235, opacity: [0, 1, 1, 0], rotate: 18 }}
          transition={{ duration: 4.4, delay: coin.delay, repeat: Infinity, repeatDelay: 1.4, ease: 'easeIn' }}
          className="pointer-events-auto absolute top-0 flex items-center justify-center rounded-full border-2 border-[#D97706]/70 bg-[#F6C453] font-serif font-bold text-[#7C4A03] shadow-md shadow-[#D97706]/30"
          style={{ left: coin.left, width: coin.size, height: coin.size, fontSize: coin.size * 0.55 }}
        >
          {coin.symbol}
        </motion.button>
      ))}
    </div>
  );
}
