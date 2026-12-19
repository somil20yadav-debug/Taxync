import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  Sun, 
  Moon,
  Zap,
  } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { AnimatedLogo } from '../components/Logo';
import { CoinRain } from '../components/CoinRain';
import { playCoinTan } from '../utils/coinSound';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
        // Ensure user profile has proper structure
        try {
          const existing = localStorage.getItem('taxync_user_profile');
          if (!existing) {
            localStorage.setItem(
              'taxync_user_profile',
              JSON.stringify({
                name: 'Demo Taxpayer',
                email: targetEmail,
                filingStatus: 'Salaried Individual',
                preferredRegime: 'new'
              })
            );
            window.dispatchEvent(new Event('profileUpdated'));
          }
        } catch (e) {}

        setIsLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setError('Please enter valid credentials');
        setIsLoading(false);
      }
    }, 800);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  const handleOneClickDemo = () => {
    setEmail('demo@taxync.com');
    setPassword('demo123');
    performLogin('demo@taxync.com', 'demo123');
  };

  return (
    <div className="relative min-h-screen bg-[#F5F2EB] dark:bg-[#06120C] text-slate-800 dark:text-slate-100 flex items-center justify-center p-4 sm:p-6 overflow-hidden transition-colors duration-300">
      {/* Sikke sirf login page par — andar ke pages par nahi */}
      <CoinRain />
      {/* Halka dot grid, koi glow nahi */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#1E4D3B_1px,transparent_1px)] [background-size:26px_26px] opacity-10 dark:opacity-15" />

      {/* Top Bar Actions: Home Link & Theme Toggle */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2 z-20">
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2.5 rounded-xl bg-white/80 dark:bg-[#173A2B]/80 backdrop-blur-md border border-[#E7E2D7] dark:border-[#2F5D46] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm active:scale-95"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
        </button>
      </div>

      <div className="relative w-full max-w-md z-10 my-8">
        {/* Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <AnimatedLogo />
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">
            Your tax, finally clear.
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-500 dark:text-[#B9CFC0] max-w-xs mx-auto">
            Old vs New regime, decided in seconds — FY 2025–26 ready.
          </p>

          {/* Micro Feature Pills */}
          <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
            <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-[#173A2B]/70 border border-[#E7E2D7] dark:border-[#2F5D46] text-slate-600 dark:text-[#B9CFC0] shadow-xs">
              <ShieldCheck className="h-3 w-3 text-[#D97706]" /> Section 87A: ₹12L Zero-Tax
            </span>
            <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-[#173A2B]/70 border border-[#E7E2D7] dark:border-[#2F5D46] text-slate-600 dark:text-[#B9CFC0] shadow-xs">
              <TrendingUp className="h-3 w-3 text-[#1E4D3B]" /> SIP & SWP Lab
            </span>
          </div>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="bg-white/90 dark:bg-[#173A2B]/90 backdrop-blur-xl rounded-3xl shadow-xl border border-[#E7E2D7] dark:border-[#2F5D46] p-5 sm:p-8"
        >
          {/* Quick Demo Login Action */}
          <div className="mb-6">
            <button
              type="button"
              onClick={() => setError('Google login jald aa raha hai — abhi Try Demo se andar jao.')}
              disabled={isLoading}
              className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-[#1E4D3B]/15 via-[#D97706]/15 to-[#1E4D3B]/15 hover:from-[#1E4D3B]/25 hover:to-[#D97706]/25 border border-[#1E4D3B]/30 text-slate-900 dark:text-white font-bold text-base flex items-center justify-center gap-2 transition-all shadow-xs active:scale-[0.98] group"
            >
              <Zap className="h-4 w-4 text-[#173D2E] dark:text-[#7FC8A4] group-hover:scale-110 transition-transform" />
              <span>Continue with Google</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#D97706]/15 text-[#B45309] dark:text-[#F5A524]">
                Soon
              </span>
            </button>
            <button
              type="button"
              onClick={() => { playCoinTan(); handleOneClickDemo(); }}
              disabled={isLoading}
              className="mt-4 w-full py-2 text-center text-base font-bold text-[#1E4D3B] dark:text-[#F5F2EB] underline decoration-[#D97706] decoration-2 underline-offset-4 hover:opacity-80 transition-opacity disabled:opacity-50"
            >
              Try Demo — bina login ke dekho
            </button>
            <div className="relative my-5 flex items-center justify-center">
              <div className="border-t border-[#E7E2D7] dark:border-[#2F5D46] w-full" />
              <span className="bg-white dark:bg-[#173A2B] px-3 text-[10px] uppercase font-bold text-slate-400 absolute">
                or sign in with email
              </span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-4 text-base bg-slate-50/70 dark:bg-[#06120C]/70 border border-[#E7E2D7] dark:border-[#2F5D46] rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/30 focus:border-[#1E4D3B] transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('demo@taxync.com');
                    setPassword('demo123');
                  }}
                  className="text-[11px] font-semibold text-[#173D2E] dark:text-[#7FC8A4] hover:underline"
                >
                  Fill demo credentials
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-4 text-base bg-slate-50/70 dark:bg-[#06120C]/70 border border-[#E7E2D7] dark:border-[#2F5D46] rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/30 focus:border-[#1E4D3B] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-medium"
              >
                {error}
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full mt-2 bg-gradient-to-r from-[#1E4D3B] to-[#173D2E] hover:from-[#173D2E] hover:to-[#0F2E22] text-white font-bold py-4 px-4 rounded-xl shadow-lg shadow-[#1E4D3B]/20 transition-all flex items-center justify-center gap-2 text-base disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center pt-4 border-t border-[#E7E2D7] dark:border-[#2F5D46]">
            <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">
              Don't have an account?{' '}
              <Link to="/signup" className="text-[#173D2E] dark:text-[#7FC8A4] hover:underline font-bold">
                Create free account
              </Link>
            </p>
          </div>
        </motion.div>

        {/* Bottom Trust & Compliance Note */}
        <div className="text-center mt-6 text-[11px] text-slate-400 dark:text-[#93AC9B] flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1E4D3B] dark:text-[#F5A524]" />
          <span>Client-side private calculation • Zero salary data transmitted externally</span>
        </div>
      </div>

      {/* Login ke baad: amber bindu gol reveal + kone mein sikke */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 50% 50%)' }}
            animate={{ clipPath: 'circle(150% at 50% 50%)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1E4D3B] p-4"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: [0, 2.6, 1] }}
              transition={{ duration: 1.0, ease: 'easeOut' }}
              className="mb-6 block h-7 w-7 rounded-full bg-[#D97706]"
            />
            <p className="font-serif text-5xl font-semibold text-[#F5F2EB]">
              Taxync<span className="text-[#D97706]">.</span>
            </p>
            <p className="mt-3 text-base text-[#F5F2EB]/85">Dashboard khul raha hai…</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
