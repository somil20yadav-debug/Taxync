import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { AnimatedLogo } from '../components/Logo';
import { playCoinTan } from '../utils/coinSound';
import { isSplashDismissed } from '../components/motion';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const performLogin = (targetEmail: string, targetPass: string) => {
    setIsLoading(true);
    setError('');
    setTimeout(() => {
      if (targetEmail && targetPass) {
        localStorage.setItem('isLoggedIn', 'true');
        try {
          const existing = localStorage.getItem('taxync_user_profile');
          if (!existing) {
            localStorage.setItem('taxync_user_profile', JSON.stringify({
              name: 'Demo Taxpayer', email: targetEmail,
              filingStatus: 'Salaried Individual', preferredRegime: 'new'
            }));
            window.dispatchEvent(new Event('profileUpdated'));
          }
        } catch (e) {}
        setIsLoading(false);
        try { sessionStorage.setItem('taxync_just_logged_in', '1'); } catch (e) {}
        setShowSuccess(true);
        setTimeout(() => navigate('/'), 1900);
      } else {
        setError('Please enter valid credentials');
        setIsLoading(false);
      }
    }, 600);
  };

  const handleLogin = (e: React.FormEvent) => { e.preventDefault(); performLogin(email, password); };
  const handleOneClickDemo = () => { playCoinTan(); performLogin('demo@taxync.com', 'demo123'); };

  const reduce = useReducedMotion();
  // Buttons splash ke peeche pehle se taiyaar nahi hote: splash jaana
  // shuru hote hi (crossfade ke saath) dheere stagger se ubharte hain.
  // Logout ke baad wapas aane par splash pehle hi ja chuka hota hai,
  // isliye wahan koi intezaar nahi.
  const [introDone, setIntroDone] = useState(isSplashDismissed);
  useEffect(() => {
    if (introDone) return;
    const onDismiss = () => setIntroDone(true);
    window.addEventListener('taxync:splash-dismissed', onDismiss);
    return () => window.removeEventListener('taxync:splash-dismissed', onDismiss);
  }, [introDone]);

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.8, ease: 'easeOut' as const },
  });
  const gatedFadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: {
      delay: introDone && !reduce ? delay : 0,
      duration: reduce ? 0.2 : 0.8,
      ease: 'easeOut' as const,
    },
  });

  return (
    <div className="relative min-h-dvh bg-[#F5F2EB] dark:bg-[#06120C] text-slate-800 dark:text-slate-100 flex items-center justify-center px-6 py-16 overflow-hidden transition-colors duration-500">
      <button onClick={toggleTheme} aria-label="Toggle theme"
        className="absolute top-5 right-5 z-20 p-2.5 rounded-full text-slate-500 dark:text-[#B9CFC0] hover:bg-white/70 dark:hover:bg-[#173A2B]/70 transition-colors active:scale-95">
        {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
      </button>

      {/* Khuli sweeping arc: baayein se aati hai, logo ke upar ghumti hai,
          daayein neeche halki hote hue gayab — band ellipse nahi */}
      <div className="pointer-events-none absolute left-1/2 top-[15%] z-0 h-[220px] w-[360px] max-w-[94vw] -translate-x-1/2 sm:top-[17%]" aria-hidden="true">
        <svg className="h-full w-full overflow-visible" viewBox="0 0 360 220" fill="none">
          <defs>
            <linearGradient id="taxync-arc" x1="0" y1="0" x2="360" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E4D3B" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#1E4D3B" stopOpacity="0.95" />
              <stop offset="78%" stopColor="#2F7A5C" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#2F7A5C" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <motion.path d="M -6 118 C 58 48, 168 8, 246 26 C 322 44, 352 104, 320 156 C 300 188, 258 206, 208 212"
            stroke="url(#taxync-arc)" strokeWidth="3" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.2, delay: 0.25, ease: 'easeInOut' }} />
        </svg>
        <motion.span
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 2.3, type: 'spring', stiffness: 200, damping: 15 }}
          className="absolute left-[65.5%] top-[4%] block h-6 w-6 shrink-0 rounded-full bg-[#D97706]"
        />
      </div>

      <div className="relative z-10 w-full max-w-sm text-center">
        <motion.div {...fadeUp(0)} className="relative">
          <div className="relative z-10">
          <AnimatedLogo className="text-5xl" />
          </div>
          <h1 className="mt-3 font-serif text-base font-medium text-[#1E4D3B]/80 dark:text-[#F5F2EB]/85">
            Your tax, finally clear.
          </h1>
        </motion.div>

        <div className="mx-auto mt-16 w-full max-w-xs space-y-2.5">
          <motion.button {...gatedFadeUp(0.05)} type="button" disabled={isLoading}
            onClick={() => setError('Google login is coming soon — use Try Demo for now.')}
            className="w-full py-3 rounded-full bg-white dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] text-sm font-semibold text-slate-900 dark:text-white shadow-sm hover:shadow transition-shadow active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3">
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.2C3.3 21.2 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.8z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.8c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>
            Continue with Google
          </motion.button>

          <motion.button {...gatedFadeUp(0.3)} type="button" disabled={isLoading} onClick={handleOneClickDemo}
            className="w-full py-3 rounded-full bg-[#1E4D3B] hover:bg-[#173D2E] text-sm font-semibold text-[#F5F2EB] shadow-sm hover:shadow transition-shadow active:scale-[0.98] disabled:opacity-50">
            {isLoading ? 'Opening…' : <>Continue as Demo <ArrowRight className="inline h-4 w-4 ml-1" /></>}
          </motion.button>
        </div>

        <motion.div {...gatedFadeUp(0.55)} className="mx-auto mt-8 w-full max-w-xs">
          {!showEmailForm ? (
            <button type="button" onClick={() => { setShowEmailForm(true); setError(''); }}
              className="text-sm font-medium text-slate-500 dark:text-[#B9CFC0] underline decoration-[#D97706] decoration-2 underline-offset-4 hover:text-[#1E4D3B] dark:hover:text-white transition-colors">
              Log in with email
            </button>
          ) : (
            <motion.form onSubmit={handleLogin}
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.45, ease: 'easeOut' }} className="overflow-hidden text-left space-y-3">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-3.5 text-base bg-white dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] rounded-full text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/30 focus:border-[#1E4D3B] transition-all" />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input type={showPassword ? 'text' : 'password'} value={password}
                  onChange={(e) => setPassword(e.target.value)} required placeholder="Password"
                  className="w-full pl-11 pr-11 py-3.5 text-base bg-white dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] rounded-full text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/30 focus:border-[#1E4D3B] transition-all" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button type="submit" disabled={isLoading}
                className="w-full py-3.5 rounded-full bg-[#1E4D3B] hover:bg-[#173D2E] text-base font-semibold text-[#F5F2EB] flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 transition-all">
                Sign In <ArrowRight className="h-4 w-4" />
              </button>
              <p className="pt-1 text-center text-xs text-slate-500 dark:text-[#B9CFC0]">
                No account yet?{' '}
                <Link to="/signup" className="font-semibold text-[#1E4D3B] dark:text-[#7FC8A4] hover:underline">Create free account</Link>
              </p>
            </motion.form>
          )}
          <p className="mt-6 text-xs text-slate-500 dark:text-[#B9CFC0]">
            New to Taxync?{' '}
            <Link to="/signup" className="font-semibold text-[#1E4D3B] dark:text-[#7FC8A4] underline underline-offset-2">Create account</Link>
          </p>
          {error && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              className="mt-5 text-sm font-medium text-[#B45309] dark:text-[#F5A524]">{error}</motion.p>
          )}
        </motion.div>
      </div>

      <footer className="absolute bottom-6 left-0 right-0 z-10 text-center text-xs text-slate-500 dark:text-[#B9CFC0]">
        Terms &nbsp;·&nbsp; Privacy &nbsp;·&nbsp; Help
      </footer>

      {/* After-login: wahi bindu, wahi curve — bindu bada hota hai,
          login arc dashboard ke tax graph mein badal jati hai */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F2EB] dark:bg-[#06120C] p-4">
            <div className="relative h-[220px] w-[360px] max-w-[94vw] [container-type:size]" aria-hidden="true">
              <svg className="h-full w-full overflow-visible" viewBox="0 0 360 220" fill="none">
                <defs>
                  <linearGradient id="taxync-arc-graph" x1="0" y1="0" x2="360" y2="220" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#1E4D3B" stopOpacity="0.55" />
                    <stop offset="45%" stopColor="#1E4D3B" stopOpacity="0.95" />
                    <stop offset="78%" stopColor="#2F7A5C" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#D97706" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                {/* Graph ki halki grid — curve ke graph bante hi dikhti hai */}
                {[60, 110, 160].map((y) => (
                  <motion.line key={y} x1="24" x2="340" y1={y} y2={y}
                    stroke="#1E4D3B" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 5"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: 0.65, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
                ))}
                <motion.line x1="24" x2="340" y1="196" y2="196"
                  stroke="#1E4D3B" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.65, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
                {/* Chhote bars neeche se uthte hain, graph wali feeling */}
                {[70, 130, 190, 250].map((x, i) => (
                  <motion.rect key={x} x={x} y={196 - (34 + i * 26)} width="26" height={34 + i * 26} rx="5" fill="#1E4D3B" fillOpacity="0.16"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                    transition={{ delay: 0.75 + i * 0.14, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
                ))}
                {/* Login arc -> tax graph curve (ek hi path, morph) */}
                <motion.path
                  initial={{ d: 'M -6 118 C 58 48, 168 8, 246 26 C 322 44, 352 104, 320 156 C 300 188, 258 206, 208 212' }}
                  animate={{ d: 'M 24 188 C 90 178, 140 150, 190 118 C 240 86, 290 58, 336 34 C 344 30, 348 28, 352 27' }}
                  transition={{ delay: 0.2, duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                  stroke="url(#taxync-arc-graph)" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
              {/* Wahi amber bindu: bada hota hai, graph ki choti par ja baithta hai */}
              <motion.span
                initial={{ x: 0, y: 0, scale: 1 }}
                animate={{ x: '25.5cqw', y: '3cqh', scale: [1, 1.55, 1.25] }}
                transition={{ delay: 0.2, duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ left: '65.5%', top: '4%', willChange: 'transform' }} className="absolute block h-6 w-6 shrink-0 rounded-full bg-[#D97706]"
              />
            </div>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.95, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 font-serif text-3xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">
              Taxync<span className="text-[#D97706]">.</span>
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 text-sm text-[#1E4D3B]/70 dark:text-[#F5F2EB]/70">Opening your dashboard…</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
