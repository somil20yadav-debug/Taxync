import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Login -> dashboard transition overlay. Ye App level par rehta hai,
// Login page ke andar nahi — isliye navigate hone par achanak gayab
// nahi hota. Pehle arc graph mein morph hoti hai, phir dashboard
// overlay ke neeche khul jata hai aur overlay crossfade se hat-ta hai.
type Phase = 'hidden' | 'morph' | 'reveal';

export function LoginTransition() {
  const [phase, setPhase] = useState<Phase>('hidden');
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;
  const watchdog = useRef<number | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };

    const onStart = (event: Event) => {
      const detail = (event as CustomEvent<{ handled?: boolean }>).detail;
      if (detail) detail.handled = true;
      if (busy.current) return;
      busy.current = true;
      clearTimers();
      setPhase('morph');

      // Tez timing: overlay poora opaque hote hi (~450ms) dashboard
      // uske neeche mount ho jata hai — heavy render + entrance
      // animations morph ke peeche hi settle ho jaate hain, reveal
      // par koi jank/atak nahi. Kul ~1.7s (pehle ~2.6s tha).
      const navigateMs = reduceRef.current ? 120 : 450;
      const morphMs = reduceRef.current ? 300 : 1150;
      const revealMs = reduceRef.current ? 250 : 550;
      const finish = () => {
        setPhase('hidden');
        busy.current = false;
        if (watchdog.current !== null) {
          window.clearTimeout(watchdog.current);
          watchdog.current = null;
        }
      };
      timers.current.push(window.setTimeout(() => navigateRef.current('/'), navigateMs));
      timers.current.push(window.setTimeout(() => setPhase('reveal'), morphMs));
      timers.current.push(window.setTimeout(finish, morphMs + revealMs));
      // Fail-safe: kuch bhi atke (timer clear, animation rukna,
      // navigate fail) to overlay 2.6s par zabardasti hat jayega
      // aur dashboard khul jayega — reload ki zaroorat nahi.
      if (watchdog.current !== null) window.clearTimeout(watchdog.current);
      watchdog.current = window.setTimeout(() => {
        if (window.location.pathname.startsWith('/login')) navigateRef.current('/');
        finish();
      }, 2600);
    };

    window.addEventListener('taxync:login-transition', onStart);
    return () => {
      window.removeEventListener('taxync:login-transition', onStart);
      clearTimers();
      if (watchdog.current !== null) window.clearTimeout(watchdog.current);
    };
    // Ek hi baar bandho: navigate/reduce badalne par cleanup timers
    // saaf karke overlay ko morph par atka deta tha — wahi asal bug tha.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {phase !== 'hidden' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'reveal' ? 0 : 1, y: phase === 'reveal' ? -26 : 0 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: phase === 'reveal' ? 0.55 : 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#F5F2EB] dark:bg-[#06120C] p-4 ${
            phase === 'reveal' ? 'pointer-events-none' : ''
          }`}
          aria-hidden="true"
          style={{ willChange: 'opacity, transform' }}
        >
          <div className="relative h-[220px] w-[360px] max-w-[94vw] [container-type:size]">
            <svg className="h-full w-full overflow-visible" viewBox="0 0 360 220" fill="none">
              <defs>
                <linearGradient id="taxync-arc-graph" x1="0" y1="0" x2="360" y2="220" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1E4D3B" stopOpacity="0.55" />
                  <stop offset="45%" stopColor="#1E4D3B" stopOpacity="0.95" />
                  <stop offset="78%" stopColor="#2F7A5C" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              {[60, 110, 160].map((y) => (
                <motion.line key={y} x1="24" x2="340" y1={y} y2={y}
                  stroke="#1E4D3B" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 5"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.42, duration: 0.55, ease: [0.22, 1, 0.36, 1] }} />
              ))}
              <motion.line x1="24" x2="340" y1="196" y2="196"
                stroke="#1E4D3B" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.42, duration: 0.55, ease: [0.22, 1, 0.36, 1] }} />
              {[70, 130, 190, 250].map((x, i) => (
                <motion.rect key={x} x={x} y={196 - (34 + i * 26)} width="26" height={34 + i * 26} rx="5" fill="#1E4D3B" fillOpacity="0.16"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                  transition={{ delay: 0.5 + i * 0.09, duration: 0.65, ease: [0.22, 1, 0.36, 1] }} />
              ))}
              {/* Login arc -> tax graph curve (ek hi path, morph) */}
              <motion.path
                initial={{ d: 'M -6 118 C 58 48, 168 8, 246 26 C 322 44, 352 104, 320 156 C 300 188, 258 206, 208 212' }}
                animate={{ d: 'M 24 188 C 90 178, 140 150, 190 118 C 240 86, 290 58, 336 34 C 344 30, 348 28, 352 27' }}
                transition={{ delay: 0.12, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                stroke="url(#taxync-arc-graph)" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            {/* Wahi amber bindu: bada hota hai, graph ki choti par ja baithta hai */}
            <motion.span
              initial={{ x: 0, y: 0, scale: 1 }}
              animate={{ x: '25.5cqw', y: '3cqh', scale: [1, 1.55, 1.25] }}
              transition={{ delay: 0.12, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              style={{ left: '65.5%', top: '4%', willChange: 'transform' }}
              className="absolute block h-6 w-6 shrink-0 rounded-full bg-[#D97706]"
            />
          </div>
          <motion.span aria-hidden="true"
            initial={{ scale: 0.4, opacity: 0.55 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ delay: 0.72, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform, opacity' }}
            className="pointer-events-none absolute left-1/2 top-[38%] -ml-8 -mt-8 block h-16 w-16 rounded-full border-2 border-[#D97706]" />
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 font-serif text-3xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">
            Taxync<span className="text-[#D97706]">.</span>
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 text-sm text-[#1E4D3B]/70 dark:text-[#F5F2EB]/70">Opening your dashboard…</motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
