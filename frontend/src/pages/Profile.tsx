import React, { useState } from 'react';
import { CurveMark, LivingCurve, MiniBars, EASE } from '../components/motion';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  UserCircle, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  ShieldCheck, 
  Save, 
  Check,
  CreditCard,
  Building,
  RotateCcw,
  LogOut,
  Sparkles,
  City
} from 'lucide-react';

export function Profile() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('taxync_user_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      name: '',
      email: '',
      phone: '',
      location: 'Bengaluru, India',
      cityType: 'metro', // 'metro' or 'non-metro'
      pan: '',
      employmentType: 'Salaried IT Professional',
      seniorCitizen: false,
      taxRegimePreference: 'New Regime (FY 2025-26)',
      assessmentYear: 'AY 2026-27',
    };
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('taxync_user_profile', JSON.stringify(profile));
    window.dispatchEvent(new Event('profileUpdated'));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSignOut = () => {
    localStorage.removeItem('isLoggedIn');
    try { sessionStorage.removeItem('taxync_splash_seen'); } catch {}
    navigate('/login');
  };

  const handleClearData = () => {
    if (confirm('Clear all locally saved tax calculations, custom profile, and reset blueprints?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const displayName = profile.name.trim() || 'Taxpayer';

  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip px-4 pb-10 pt-6 sm:px-8 sm:pt-10">
      {/* Header — khula, bada, zinda (Library/Dashboard wali family) */}
      <motion.header
        initial={{ opacity: 0, y: reduce ? 0 : 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.2 : 1.0, delay: 0.08, ease: EASE }}
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="flex items-end justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D97706]">Taxync Profile</p>
          <CurveMark className="h-9 w-24 shrink-0 sm:h-11 sm:w-32" />
        </div>
        <div className="mt-3 flex min-w-0 items-start gap-4">
          <motion.div
            initial={{ scale: reduce ? 1 : 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 170, damping: 20, delay: 0.25 }}
            className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-gradient-to-tr from-[#1E4D3B] to-[#2F7A5C] font-serif text-3xl font-semibold text-[#F5F2EB] shadow-lg shadow-[#1E4D3B]/20 sm:h-20 sm:w-20"
          >
            {displayName.charAt(0).toUpperCase()}
            <motion.span
              initial={{ scale: reduce ? 1 : 0 }}
              animate={{ scale: 1 }}
              transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 320, damping: 18, delay: 0.7 }}
              className="absolute -bottom-1 -right-1 block h-4 w-4 rounded-full border-2 border-[#F5F2EB] bg-[#D97706] dark:border-[#06120C]"
              aria-hidden="true"
            />
          </motion.div>
          <div className="min-w-0">
            <h1 className="break-words font-serif text-4xl font-semibold leading-[1.05] text-[#1E4D3B] dark:text-[#F5F2EB] sm:text-6xl">
              {displayName}<span className="text-[#D97706]">.</span>
            </h1>
            <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-[#B9CFC0]">
              {profile.employmentType} • {profile.location} ({profile.cityType === 'metro' ? 'Metro HRA 50%' : 'Non-Metro HRA 40%'})
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#D97706]/30 bg-[#D97706]/15 px-3 py-1 text-xs font-bold text-[#1E4D3B] dark:text-[#F5A524]">Verified Taxpayer</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E7E2D7] bg-white px-3 py-1 text-xs font-semibold text-[#1E4D3B] dark:border-[#2F5D46] dark:bg-[#173A2B] dark:text-[#F5A524]">
                <span className="h-2 w-2 rounded-full bg-[#D97706] animate-pulse" />
                Local Device Encrypted
              </span>
            </div>
          </div>
        </div>
        <LivingCurve className="mt-3 h-16 w-full sm:h-24" />
      </motion.header>

      {/* Profile Form Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Left Column: Taxpayer Profile Settings (2 cols) */}
        <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.1, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0 rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm dark:border-[#2F5D46] dark:bg-[#173A2B] sm:p-8 md:col-span-2">
          <h2 className="mb-5 flex items-center gap-2 font-serif text-2xl font-semibold text-slate-900 dark:text-white">
            <UserCircle className="h-5 w-5 text-[#173D2E] dark:text-[#7FC8A4]" />
            <span>Taxpayer Filing Profile</span>
          </h2>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: reduce ? 0.2 : 0.85, delay: reduce ? 0 : 0.08, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#B9CFC0]">Full Legal Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: reduce ? 0.2 : 0.85, delay: reduce ? 0 : 0.17, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#B9CFC0]">Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  placeholder="e.g. rahul.sharma@example.com"
                  className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: reduce ? 0.2 : 0.85, delay: reduce ? 0 : 0.26, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#B9CFC0]">Phone Number</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 font-mono text-sm text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: reduce ? 0.2 : 0.85, delay: reduce ? 0 : 0.35, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#B9CFC0]">Permanent Account Number (PAN)</label>
                <input
                  type="text"
                  value={profile.pan}
                  maxLength={10}
                  onChange={(e) => setProfile({ ...profile, pan: e.target.value.toUpperCase() })}
                  placeholder="e.g. ABCDE1234F"
                  className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 font-mono text-sm font-bold uppercase tracking-wider text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: reduce ? 0.2 : 0.85, delay: reduce ? 0 : 0.44, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#B9CFC0]">City / HRA Jurisdiction</label>
                <select
                  value={profile.cityType}
                  onChange={(e) => setProfile({ ...profile, cityType: e.target.value })}
                  className="w-full min-w-0 rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                >
                  <option value="metro">Metro (Delhi, Mumbai, Kolkata, Chennai) - 50% Basic</option>
                  <option value="non-metro">Non-Metro (All Other Cities) - 40% Basic</option>
                </select>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: reduce ? 0.2 : 0.85, delay: reduce ? 0 : 0.53, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="min-w-0">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#B9CFC0]">Employment Category</label>
                <select
                  value={profile.employmentType}
                  onChange={(e) => setProfile({ ...profile, employmentType: e.target.value })}
                  className="w-full min-w-0 rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                >
                  <option value="Salaried IT Professional">Salaried IT / Tech Professional</option>
                  <option value="Content Creator / YouTuber / Influencer">Content Creator / YouTuber / Influencer</option>
                  <option value="Startup Founder / Early Employee (ESOPs)">Startup Founder / Early Employee (ESOPs)</option>
                  <option value="Freelancer / Remote Global Contractor (44ADA)">Freelancer / Remote Global Contractor (44ADA)</option>
                  <option value="Stock Trader / F&O Market Investor">Stock Trader / F&O Market Investor</option>
                  <option value="Medical / Legal / CA Professional">Medical / Legal / CA Professional</option>
                  <option value="Business Owner / MSME (44AD)">Business Owner / MSME (44AD)</option>
                  <option value="Non-Resident Indian (NRI)">Non-Resident Indian (NRI Expat)</option>
                </select>
              </motion.div>
            </div>

            <div className="pt-3 flex items-center justify-end">
              <motion.button
                type="submit"
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="flex items-center gap-1.5 rounded-full bg-[#1E4D3B] px-6 py-3 text-sm font-bold text-white shadow-sm shadow-[#1E4D3B]/20 transition hover:bg-[#173D2E] dark:bg-[#2F7A5C]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={savedSuccess ? 'saved' : 'save'}
                    initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                    transition={{ duration: reduce ? 0.1 : 0.35, ease: EASE }}
                    className="flex items-center gap-1.5"
                  >
                    {savedSuccess ? <Check className="h-4 w-4 text-[#F5A524]" /> : <Save className="h-4 w-4" />}
                    <span>{savedSuccess ? 'Profile Saved Locally!' : 'Save Profile'}</span>
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </div>
          </form>
        </motion.div>

        {/* Right Column: Storage & Security Controls */}
        <div className="min-w-0 space-y-5">
          {/* Security & Compliance Card */}
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.24, ease: EASE }} whileHover={reduce ? undefined : { y: -5 }} style={{ willChange: 'transform, opacity' }} className="min-w-0 space-y-2 rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]">
            <div className="flex items-center gap-2 font-serif text-xl font-semibold text-[#1E4D3B] dark:text-[#F5A524]">
              <ShieldCheck className="h-5 w-5" />
              <span>Zero-Storage Privacy</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#B9CFC0] leading-relaxed">
              Taxync operates on an on-device privacy architecture. Your salary slips, PAN, and deduction claims remain solely inside your browser cache.
            </p>
            <MiniBars tone="#2F7A5C" className="h-8 pt-1" />
          </motion.div>

          {/* Local Data Reset */}
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.38, ease: EASE }} whileHover={reduce ? undefined : { y: -5 }} style={{ willChange: 'transform, opacity' }} className="min-w-0 space-y-3 rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]">
            <h3 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">Session &amp; Cache</h3>
            <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">
              Clear saved tax calculations, reset blueprints, or erase local session memory.
            </p>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1E4D3B] px-4 py-3 text-sm font-bold text-[#F5F2EB] transition hover:bg-[#173D2E] active:scale-95 dark:bg-[#2F7A5C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              onClick={handleClearData}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-rose-300 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50 active:scale-95 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Local Data</span>
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
