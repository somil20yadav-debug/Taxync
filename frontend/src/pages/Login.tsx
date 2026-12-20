import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { AnimatedLogo } from '../components/Logo';
import { playCoinTan } from '../utils/coinSound';
import { isSplashDismissed } from '../components/motion';
import { rememberSupabaseSession, signInWithGoogle, supabase } from '../lib/supabase';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Google session pehle se zinda ho to login page par atko mat —
  // seedha dashboard. (Sign-out session band kar deta hai, tab yahan rukega.)
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    const goDashboard = (session: Parameters<typeof rememberSupabaseSession>[0]) => {
      if (alive && rememberSupabaseSession(session)) navigate('/', { replace: true });
    };
    supabase.auth.getSession().then(({ data }) => goDashboard(data.session)).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => goDashboard(session));
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [navigate]);

  const performLogin = (targetEmail: string, targetPass: string) => {
    setError('');
    if (!targetEmail || !targetPass) {
      setError('Please enter valid credentials');
      return;
    }
    setIsLoading(true);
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
    try { sessionStorage.setItem('taxync_just_logged_in', '1'); } catch (e) {}
    // Transition overlay App level par hai: click karte hi chalta hai,
    // dashboard uske neeche khulta hai, phir crossfade se hat-ta hai.
    // Koi intezaar nahi, koi achanak cut nahi.
    const detail = { handled: false };
    window.dispatchEvent(new CustomEvent('taxync:login-transition', { detail }));
    if (!detail.handled) navigate('/');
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
            onClick={async () => { const ok = await signInWithGoogle(); if (!ok) setError('Google login is coming soon — use Try Demo for now.'); }}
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

    </div>
  );
}
