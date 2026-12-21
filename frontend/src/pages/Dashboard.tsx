import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { CurveMark, LivingCurve, MiniBars, ProgressRing } from '../components/motion';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateTax as apiCalculateTax, exportPDF, warmBackend, TaxFormData, TaxResult } from '../api';
import { analyticsConsent, fetchPublicStats, saveScenarioCloud, setAnalyticsConsent, submitRating, trackAnonymous } from '../lib/cloud';
import { calculateOldRegimeTax, calculateTaxLocally, sanitizeTaxFormData } from '../utils/taxCalculations';
import { playCountingSound, playMoneySound } from '../utils/coinSound';
import { CountingOverlay } from '../components/Dashboard/CountingOverlay';
import { TaxForm } from '../components/Dashboard/TaxForm';
import { TaxSummaryCards } from '../components/Dashboard/TaxSummaryCards';
import { TaxAnalytics } from '../components/Dashboard/TaxAnalytics';
import { animateResultBeats } from '../components/Dashboard/gsapMotion';

import { TaxSimulator } from '../components/Dashboard/TaxSimulator';
import { WealthCompoundingCard } from '../components/Dashboard/WealthCompoundingCard';

import { InHandWaterfall, RegimeBattle, SavingsJourney, VerdictShareCard } from '../components/Dashboard/ResultStories';
import { ResultCarousel } from '../components/Dashboard/ResultCarousel';
import {
  ChevronDown,
  Sparkles,
  Check,
  Download,
  Lightbulb,
  CalendarClock,
  ArrowUpRight,
  Compass,
} from 'lucide-react';

// Band rehne wale heavy overlays lazy: scanner ka pdfjs aur onboarding
// dashboard ke pehle render/main bundle mein nahi aate — pehli baar
// khulne par load hote hain, phir mounted rehte hain (exit animation bhi).
const OnboardingWizard = lazy(() => import('../components/OnboardingWizard').then(m => ({ default: m.OnboardingWizard })));
const PayslipScannerDrawer = lazy(() => import('../components/Dashboard/PayslipScannerDrawer').then(m => ({ default: m.PayslipScannerDrawer })));
const TaxInsightsDrawer = lazy(() => import('../components/Dashboard/TaxInsightsDrawer').then(m => ({ default: m.TaxInsightsDrawer })));

const INITIAL_FORM: TaxFormData = {
  income: 1200000,
  standardDeduction: 75000,
  section80C: 150000,
  hra: 100000,
  section80D: 25000,
  homeLoanInterest: 0,
  educationLoan: 0,
  donations: 0,
  section80U: 'none',
  royaltyIncome: 0,
  politicalDonation: 0,
  evLoanInterest: 0,
};

const SCENARIOS = [
  {
    id: 'fresher',
    tag: 'Early Career',
    title: 'Fresh Graduate',
    subtitle: '₹6.5 LPA • 100% Tax Free via Section 87A',
    data: { income: 650000, standardDeduction: 75000, section80C: 50000, hra: 60000, section80D: 10000, homeLoanInterest: 0 },
  },
  {
    id: 'mid',
    tag: 'Growth Phase',
    title: 'Mid-Level Professional',
    subtitle: '₹15 LPA • Balanced HRA & 80C deductions',
    data: { income: 1500000, standardDeduction: 75000, section80C: 150000, hra: 180000, section80D: 25000, homeLoanInterest: 150000 },
  },
  {
    id: 'lead',
    tag: 'High Bracket',
    title: 'Senior Tech Lead',
    subtitle: '₹32 LPA • Aggressive 30% slab optimization',
    data: { income: 3200000, standardDeduction: 75000, section80C: 150000, hra: 300000, section80D: 50000, homeLoanInterest: 200000, donations: 50000 },
  },
  {
    id: 'zero',
    tag: 'Legal Benchmark',
    title: '₹12L Zero-Tax Test',
    subtitle: '₹12 LPA • Demonstrating Section 87A rebate power',
    data: { income: 1200000, standardDeduction: 75000, section80C: 0, hra: 0, section80D: 0, homeLoanInterest: 0 },
  },
];

export const Dashboard: React.FC = () => {
  const [formData, setFormData] = useState<TaxFormData>(() => {
    try {
      const saved = localStorage.getItem('taxync_saved_form');
      // Merge over defaults + sanitise: raw saved state (missing/corrupt
      // fields) previously flowed into the calculation and could zero it.
      if (saved) return { ...INITIAL_FORM, ...sanitizeTaxFormData(JSON.parse(saved)) };
    } catch { /* ignore */ }
    return INITIAL_FORM;
  });
  const [taxResult, setTaxResult] = useState<TaxResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showScenarioMenu, setShowScenarioMenu] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [heroShrink, setHeroShrink] = useState(0);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<'advisor' | 'march31' | null>(null);
  const [showResult, setShowResult] = useState(false);
  // Lazy overlays: pehli baar khulne par mount, phir rehte hain
  const [scannerMounted, setScannerMounted] = useState(false);
  const [insightsMounted, setInsightsMounted] = useState(false);
  const [onboardingMounted, setOnboardingMounted] = useState(false);
  useEffect(() => { if (isScannerOpen) setScannerMounted(true); }, [isScannerOpen]);
  useEffect(() => { if (activeDrawer !== null) setInsightsMounted(true); }, [activeDrawer]);
  useEffect(() => { if (showOnboarding) setOnboardingMounted(true); }, [showOnboarding]);
  // Dashboard settle hone ke baad idle mein chhote overlay chunks taiyaar
  // (scanner ka bada pdfjs nahi — wo sirf khulne par aayega)
  useEffect(() => {
    const t = setTimeout(() => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
      const load = () => {
        import('../components/OnboardingWizard');
        import('../components/Dashboard/TaxInsightsDrawer');
      };
      if (idle) idle(load); else load();
    }, 1600);
    return () => clearTimeout(t);
  }, []);
  const [calcRun, setCalcRun] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  // Login ke turant baad aaye hain to cards stagger se uthenge
  const [justLoggedIn] = useState(() => {
    try { return sessionStorage.getItem('taxync_just_logged_in') === '1'; } catch { return false; }
  });
  useEffect(() => {
    try { sessionStorage.removeItem('taxync_just_logged_in'); } catch { /* ignore */ }
  }, []);

  // Calculate result beats GSAP timeline se (sirf result, baaki framer-motion)
  useEffect(() => {
    if (!showResult || !resultRef.current) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    animateResultBeats(resultRef.current).then((fn) => {
      if (cancelled) fn();
      else cleanup = fn;
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [showResult, calcRun]);

  const openDrawer = (drawer: 'advisor' | 'march31') => {
    setActiveDrawer(drawer);
  };

  const scenarioDropdownRef = useRef<HTMLDivElement>(null);

  // Tour ki yaad account ke hisaab se: nayi id = tour aayega,
  // purani id = kabhi nahi, chahe browser wahi ho. Demo ke liye alag key.
  const onboardingKey = () => {
    try {
      const profile = JSON.parse(localStorage.getItem('taxync_user_profile') || 'null');
      const email = typeof profile?.email === 'string' ? profile.email.trim().toLowerCase() : '';
      return `hasSeenOnboarding:${email || 'demo'}`;
    } catch {
      return 'hasSeenOnboarding:demo';
    }
  };
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(() => {
    try {
      if (localStorage.getItem(onboardingKey()) === 'true') return true;
      // Purani browser-wali yaad sirf Demo ke liye maano; asli account
      // apni pehli baar tour dekhega hi.
      const profile = JSON.parse(localStorage.getItem('taxync_user_profile') || 'null');
      if (!profile?.email && localStorage.getItem('hasSeenOnboarding') === 'true') return true;
      return false;
    } catch {
      return false;
    }
  });

  // Close custom scenario dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (scenarioDropdownRef.current && !scenarioDropdownRef.current.contains(e.target as Node)) {
        setShowScenarioMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Listen for scroll in main container to toggle signature floating HUD
  useEffect(() => {
    const mainEl = document.querySelector('main');
    let frame = 0;
    const handleScroll = (e: Event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const scrollPos = (e.target as HTMLElement | null)?.scrollTop || window.scrollY || 0;
        const next = Math.min(1, scrollPos / 180);
        setHeroShrink((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
      });
    };

    if (mainEl) {
      mainEl.addEventListener('scroll', handleScroll);
      return () => { mainEl.removeEventListener('scroll', handleScroll); if (frame) cancelAnimationFrame(frame); };
    }
  }, []);

  // Form badla to purana result/surplus stale hai — Reports/Investments
  // use 'latest' kehkar na dikhayein, isliye saaf kar do.
  const invalidateStaleResults = () => {
    try {
      localStorage.removeItem('lastTaxCalculation');
      localStorage.removeItem('taxync_savings_surplus');
      window.dispatchEvent(new Event('savingsSurplusUpdated'));
    } catch { /* ignore */ }
  };

  const handleFormChange = (field: keyof TaxFormData, value: number | string) => {
    setSelectedScenarioId(null);
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    try {
      localStorage.setItem('taxync_saved_form', JSON.stringify(updated));
    } catch { /* ignore */ }
    invalidateStaleResults();
    setShowResult(false);
  };

  const [counting, setCounting] = useState<{ amount: number; label: string } | null>(null);
  const [publicStats, setPublicStats] = useState<{ calculations: number; totalSavings: number } | null>(null);
  const [consent, setConsent] = useState(analyticsConsent());
  useEffect(() => { void fetchPublicStats().then(setPublicStats); warmBackend(); }, []);

  const handleCalculate = async () => {
    if (counting) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      // ATM drama: pehle 2 sec gintee, phir verdict pop.
      // Amount local engine se pehle hi pata hai — counter wahi ginta hai.
      const preview = calculateTaxLocally(sanitizeTaxFormData(formData));
      const amount = preview.savings > 0 ? preview.savings : Math.min(preview.old_regime_tax, preview.new_regime_tax);
      const label = preview.savings > 0 ? 'Counting your savings' : 'Counting your tax';
      playCountingSound(2000);
      setCounting({ amount, label });
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setCounting(null);
    }
    playMoneySound(); // cha-ching, verdict ke saath
    warmBackend();
    await runCalculation(formData);
    setCalcRun((n) => n + 1);
    setShowResult(true);
    // Result remount (key=calcRun) ke BAAD scroll karo, warna purani
    // jagah par scroll hokar upar khaali gap reh jata tha (Somil, 2026-12-20).
    // Scroll container window nahi, main#taxync-scroll hai (Layout) —
    // window.scrollTo yahan kuch nahi karta, scrollIntoView hi sahi hai.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }));
  };

  const runCalculation = async (dataToUse = formData) => {
    try {
      setIsCalculating(true);
      const res = await apiCalculateTax(dataToUse);
      setTaxResult(res);
      void saveScenarioCloud(dataToUse, res);
      void trackAnonymous('calculate', dataToUse.income, res.savings);

      // Cross-page Data Sync: Persist savings & surplus for the /investments engine
      try {
        const annualSavings = Math.abs(res.old_regime_tax - res.new_regime_tax);
        const bestRegime = res.new_regime_tax === res.old_regime_tax ? 'Either regime (equal tax)' : res.new_regime_tax < res.old_regime_tax ? 'New Regime' : 'Old Regime';
        const monthlySip = Math.round(annualSavings / 12); // exact — rounded-up SIP savings se zyada na ho
        localStorage.setItem('taxync_savings_surplus', JSON.stringify({
          annualSavings,
          recommendedMonthlySIP: monthlySip,
          annualGross: dataToUse.income,
          bestRegime,
          oldTax: res.old_regime_tax,
          newTax: res.new_regime_tax,
          updatedAt: Date.now()
        }));
        window.dispatchEvent(new Event('savingsSurplusUpdated'));
      } catch { /* ignore */ }
    } catch (err) {
      console.error('Calculation error:', err);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleApplyExtracted = (extracted: Partial<TaxFormData>) => {
    setSelectedScenarioId(null);
    const updated = { ...formData, ...extracted };
    setFormData(updated);
    try {
      localStorage.setItem('taxync_saved_form', JSON.stringify(updated));
    } catch { /* ignore */ }
    invalidateStaleResults();
    setShowResult(false);
  };

  const handleScenarioSelect = (scenario: typeof SCENARIOS[0]) => {
    setSelectedScenarioId(scenario.id);
    setShowScenarioMenu(false);
    const updated = { ...INITIAL_FORM, ...scenario.data };
    setFormData(updated);
    try {
      localStorage.setItem('taxync_saved_form', JSON.stringify(updated));
    } catch { /* ignore */ }
    invalidateStaleResults();
    setShowResult(false);
  };

  const handleReset = () => {
    setSelectedScenarioId(null);
    setFormData(INITIAL_FORM);
    try {
      localStorage.removeItem('taxync_saved_form');
    } catch { /* ignore */ }
    invalidateStaleResults();
    setShowResult(false);
  };

  const handleQuickExport = async () => {
    if (!taxResult) return;
    try {
      setIsExportingPDF(true);
      await exportPDF(formData, taxResult);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  useEffect(() => {

    const handleScannerOpen = () => setIsScannerOpen(true);
    const handleLoadScenario = (e: Event) => {
      const targetId = (e as CustomEvent<string>).detail;
      const found = SCENARIOS.find(s => s.id === targetId);
      if (found) {
        handleScenarioSelect(found);
      }
    };

    window.addEventListener('openPayslipScanner', handleScannerOpen);
    window.addEventListener('loadScenario', handleLoadScenario);
    return () => {
      window.removeEventListener('openPayslipScanner', handleScannerOpen);
      window.removeEventListener('loadScenario', handleLoadScenario);
    };
  }, []);

  useEffect(() => {
    if (!hasSeenOnboarding) {
      // Overlay reveal ke turant baad popup = atakna lagta tha; ab dashboard settle hone ke baad
      const timer = setTimeout(() => setShowOnboarding(true), 1100);
      return () => clearTimeout(timer);
    }
  }, [hasSeenOnboarding]);

  const handleOnboardingComplete = (data: { income?: string }) => {
    if (data.income) {
      const updated = { ...formData, income: Number(data.income) };
      setFormData(updated);
      setShowResult(false);
    }
    setShowOnboarding(false);
    setHasSeenOnboarding(true);
    try { localStorage.setItem(onboardingKey(), 'true'); } catch { /* ignore */ }
  };

  const handleOnboardingSkip = () => {
    setShowOnboarding(false);
    setHasSeenOnboarding(true);
    try { localStorage.setItem(onboardingKey(), 'true'); } catch { /* ignore */ }
  };

  const isNewWinner = taxResult ? taxResult.new_regime_tax < taxResult.old_regime_tax : true;
  const winnerName = isNewWinner ? 'New Regime' : 'Old Regime';
  const savingsAbs = taxResult ? Math.abs(taxResult.old_regime_tax - taxResult.new_regime_tax) : 0;
  const bestTax = taxResult ? Math.min(taxResult.old_regime_tax, taxResult.new_regime_tax) : 0;
  const monthlyInHand = Math.max(0, Math.round((formData.income - bestTax) / 12));
  // March 31 tak asli din (stale number nahi)
  const march31 = (() => { const now = new Date(); const y = now.getFullYear(); const target = new Date(y, 2, 31); if (now > target) target.setFullYear(y + 1); return target; })();
  const daysToMarch31 = Math.max(0, Math.ceil((march31.getTime() - Date.now()) / 86400000));
  const yearFractionLeft = daysToMarch31 / 365;

  return (
    <div className="w-full max-w-full px-3.5 sm:px-8 lg:px-10 py-4 sm:py-6 space-y-6 relative overflow-x-clip">

      {/* 2. Top Header with Custom Animated Scenario Switcher (No OS select) */}
      <motion.div
        initial={{ opacity: 0, y: justLoggedIn ? 36 : 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: justLoggedIn ? 0.85 : 0.95, delay: justLoggedIn ? 0.05 : 0.08, ease: [0.22, 1, 0.36, 1] }}
         style={{ transform: `scale(${1 - heroShrink * 0.09}) translateY(${-heroShrink * 14}px)`, opacity: 1 - heroShrink * 0.45, transformOrigin: 'top center' }}
        className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#173A2B] p-4 sm:p-5 rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#1E4D3B]/10 hover:-translate-y-0.5"
      >
        {/* Title & Badge (Zero clipping, fully padded) */}
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h1 className="font-serif text-[26px] leading-tight sm:text-4xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB] tracking-tight">
              Taxync Dashboard
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-[#D97706]/15 text-[#1E4D3B] dark:text-[#F5A524] border border-[#D97706]/30 rounded-md">
              FY 2025-26
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-[#B9CFC0]">
            Real-time tax regime optimization & take-home analyzer
          </p>
          <CurveMark className="mt-1 h-8 w-24" />
        </div>

        {/* Actions: Custom Animated Scenario Pill & Theme Toggle */}
        <div className="flex w-full sm:w-auto items-center gap-3">
          <button
            type="button"
            onClick={() => setShowOnboarding(true)}
            title="Tour dobara dekho"
            className="shrink-0 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold bg-[#FAF8F5] dark:bg-[#06120C] text-slate-800 dark:text-slate-200 border border-[#E7E2D7] dark:border-[#2F5D46] hover:border-[#1E4D3B] transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
          >
            <Compass className="h-3.5 w-3.5 text-[#173D2E] dark:text-[#7FC8A4]" />
            <span>Tour</span>
          </button>
          {/* Custom Scenario Dropdown Pill */}
          <div className="relative w-full sm:w-auto" ref={scenarioDropdownRef}>
            <button
              type="button"
              onClick={() => setShowScenarioMenu(!showScenarioMenu)}
              className="w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold bg-[#FAF8F5] dark:bg-[#06120C] text-slate-800 dark:text-slate-200 border border-[#E7E2D7] dark:border-[#2F5D46] hover:border-[#1E4D3B] transition-all flex items-center gap-2 active:scale-95 shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#173D2E] dark:text-[#7FC8A4]" />
              <span>
                {selectedScenarioId 
                  ? SCENARIOS.find(s => s.id === selectedScenarioId)?.title 
                  : 'Try a Blueprint'}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transform transition-transform duration-200 ${showScenarioMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Custom Animated Glass Popover Menu */}
            <AnimatePresence>
              {showScenarioMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 sm:left-auto right-0 top-full mt-2 w-full min-w-[260px] sm:w-80 bg-white dark:bg-[#173A2B] rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] shadow-2xl p-1.5 z-50 divide-y divide-slate-100 dark:divide-slate-800/80"
                >
                  <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Select a Tax Profile
                  </div>
                  <div className="space-y-1 pt-1">
                    {SCENARIOS.map((sc) => {
                      const isSelected = selectedScenarioId === sc.id;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => handleScenarioSelect(sc)}
                          className={`w-full p-2.5 rounded-xl text-left transition-all flex items-start justify-between gap-2 ${
                            isSelected 
                              ? 'bg-[#D97706]/10 text-slate-900 dark:text-white border border-[#D97706]/30' 
                              : 'hover:bg-[#FAF8F5] dark:hover:bg-[#0B1F16] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold">{sc.title}</span>
                              <span className="px-1.5 py-0.2 text-[9px] font-semibold rounded bg-slate-100 dark:bg-[#1E4A37] text-slate-500">
                                {sc.tag}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-[#B9CFC0] mt-0.5">
                              {sc.subtitle}
                            </p>
                          </div>
                          {isSelected && <Check className="h-4 w-4 text-[#1E4D3B] dark:text-[#F5A524] shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* 3. Linear Full-Width Narrative Flow: One Section After Another (Zero Side Gaps) */}
      <div className="max-w-5xl mx-auto space-y-5 sm:space-y-7">
        {/* Zinda hero: curve saans leti hai, bindu chalta hai, March 31 ring */}
        <motion.section initial={{opacity:0,y:32}} animate={{opacity:1,y:0}} transition={{duration:justLoggedIn?0.85:1.1,delay:justLoggedIn?0.12:0.16,ease:[0.22,1,0.36,1]}} style={{willChange:'transform, opacity'}}
          className="relative overflow-hidden rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] bg-[#F5F2EB] dark:bg-[#0B1F16] px-4 pt-4 sm:px-6 sm:pt-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#1E4D3B]/10 hover:border-[#D97706]/40">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-serif text-2xl sm:text-4xl font-semibold leading-tight text-[#1E4D3B] dark:text-[#F5F2EB]">Your tax, finally clear<span className="text-[#D97706]">.</span></p>
              {publicStats && publicStats.calculations > 0 && (
                <p className="mt-1 text-xs font-semibold text-[#1E4D3B] dark:text-[#7FC8A4]">
                  {publicStats.calculations.toLocaleString('en-IN')} {publicStats.calculations === 1 ? 'calculation' : 'calculations'} · ₹{Math.round(publicStats.totalSavings).toLocaleString('en-IN')} tax savings found
                </p>
              )}
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-[#B9CFC0]">Income <AnimatedCounter value={formData.income} durationMs={500} className="font-mono font-bold text-[#1E4D3B] dark:text-[#F5A524]" /> — move the slider, watch it morph</p>
            </div>
            <ProgressRing fraction={yearFractionLeft} size={62}>
              <span className="leading-none"><span className="block text-sm font-black font-mono text-[#1E4D3B] dark:text-[#F5A524]">{daysToMarch31}</span><span className="block text-[8px] font-bold uppercase tracking-wide text-slate-400">days to<br/>Mar 31</span></span>
            </ProgressRing>
          </div>
          <LivingCurve className="mt-1 h-20 sm:h-28 w-full" />
        </motion.section>

        {/* Consent: shaant chhoti line, disturb nahi karti.
            Allow ya No — chun liya to gayab (Somil, 2026-12-20). */}
        {consent === null && (
          <section className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-[#1E4D3B]/15 dark:border-[#7FC8A4]/20 bg-white/60 dark:bg-white/5 px-4 py-2 text-xs text-[#1E4D3B]/85 dark:text-[#B9CFC0]">
            <span className="flex-1 min-w-[200px]">
              <span className="font-black text-[#1E4D3B] dark:text-[#7FC8A4]">Help Taxync get better?</span>{' '}
              Anonymous counts only — never name, email or exact salary.
            </span>
            <button type="button" onClick={() => { setAnalyticsConsent(true); setConsent('yes'); }} className="rounded-full bg-[#1E4D3B] px-4 py-1.5 font-black text-[#F5F2EB] hover:bg-[#173D2E] transition-colors">Allow</button>
            <button type="button" onClick={() => { setAnalyticsConsent(false); setConsent('no'); }} className="font-bold underline underline-offset-2">No thanks</button>
          </section>
        )}

        {/* Step 1: Input Parameters & Auto-Scan */}
        <motion.section initial={{opacity:0,y:40}} animate={{opacity:1,y:0}} transition={{duration:justLoggedIn?0.85:1.1,delay:justLoggedIn?0.2:0.24,ease:[0.22,1,0.36,1]}} style={{willChange:'transform, opacity'}}>
          <TaxForm
            formData={formData}
            onChange={handleFormChange}
            onCalculate={handleCalculate}
            onReset={handleReset}
            onOpenScanner={() => setIsScannerOpen(true)}
            isCalculating={isCalculating || counting !== null}
            showAdvanced={showAdvanced}
            setShowAdvanced={setShowAdvanced}
          />
        </motion.section>

        <AnimatePresence>
          {counting && <CountingOverlay amount={counting.amount} label={counting.label} />}
        </AnimatePresence>

        <AnimatePresence>
          {showResult && taxResult && (
            <motion.div
              key={calcRun}
              ref={resultRef}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="space-y-3 scroll-mt-20"
            >
          {/* Verdict banner normal flow mein — scroll ke saath chipkega nahi */}
          <div className="pointer-events-none">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#1E4D3B] to-[#D97706] px-3 py-1 text-white shadow-md shadow-[#1E4D3B]/20">
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="whitespace-nowrap font-serif text-[13px] font-semibold leading-tight sm:text-base">
                    <span className="mr-1.5 align-middle text-[9px] font-black uppercase tracking-widest text-white/80">Verdict</span>
                    {savingsAbs > 0 ? winnerName : 'Equal tax, both regimes'}
                    <span className="ml-2 align-middle text-[11px] font-semibold text-white/85">₹{monthlyInHand.toLocaleString('en-IN')}/mo in hand</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleQuickExport}
                  disabled={isExportingPDF}
                  aria-label={isExportingPDF ? 'Exporting PDF' : 'Download PDF'}
                  title="Download PDF"
                  className="pointer-events-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-md transition-transform active:scale-95 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {(() => {
            // What-if teaser: ₹50k aur lagane par asli bachat (engine se),
            // warna salary-hike wala sawaal. More tab par koi kyun jaye —
            // ye button wahi wajah hai.
            const used = calculateTaxLocally(formData).used_deductions;
            const headroom80C = Math.max(0, 150000 - Math.min(formData.section80C || 0, 150000));
            const extraAllowed = Math.min(50000, headroom80C + 50000);
            const bestNow = Math.min(taxResult.old_regime_tax, taxResult.new_regime_tax);
            const bestAfter = Math.min(calculateOldRegimeTax(formData.income, used + extraAllowed), taxResult.new_regime_tax);
            const extraSaving = Math.max(0, bestNow - bestAfter);
            return (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('taxync:goToSlide', { detail: 6 }))}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D97706]/40 bg-[#D97706]/10 px-4 py-3 text-left transition-all hover:border-[#D97706] active:scale-[0.99] dark:bg-[#D97706]/15"
              >
                <span className="text-sm font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">
                  {extraSaving > 0
                    ? <>What-if: ₹50,000 aur lagao to <span className="font-mono font-black text-[#D97706]">₹{extraSaving.toLocaleString('en-IN')}</span> tax aur bachega</>
                    : <>What-if: salary hike par tax kitna badhega? Slider ghuma ke dekho</>}
                </span>
                <span className="shrink-0 rounded-full bg-[#1E4D3B] px-3 py-1.5 text-xs font-bold text-white">Try karo →</span>
              </button>
            );
          })()}

          <RatingStrip />

          <ResultCarousel
            slides={[
              { id: 'verdict', label: 'Verdict', node: (
                <section data-gsap-beat><TaxSummaryCards taxResult={taxResult} formData={formData} /></section>
              ) },
              { id: 'in-hand', label: 'In-hand', node: (
                <section data-gsap-beat><InHandWaterfall formData={formData} taxResult={taxResult} /></section>
              ) },
              { id: 'battle', label: 'Battle', node: (
                <section data-gsap-beat><RegimeBattle taxResult={taxResult} /></section>
              ) },
              { id: 'graph', label: 'Graph', node: (
                <section data-gsap-beat><TaxAnalytics taxResult={taxResult} formData={formData} /></section>
              ) },
              { id: 'journey', label: 'Journey', node: (
                <section data-gsap-beat><SavingsJourney formData={formData} taxResult={taxResult} /></section>
              ) },
              { id: 'share', label: 'Share', node: (
                <section data-gsap-beat><VerdictShareCard formData={formData} taxResult={taxResult} /></section>
              ) },
              { id: 'more', label: 'Save More', badge: true, node: (
                <div className="space-y-4">
                  <section data-gsap-beat><TaxSimulator formData={formData} taxResult={taxResult} /></section>
                  {/* Step 4: Strategic Optimization & Deadlines (Two Eye-Catching Side-by-Side Hero Cards) */}
                  <section data-gsap-beat className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Card 1: Strategic Tax Advisor */}
                    <motion.div
                      initial={{opacity:0,y:36}} whileInView={{opacity:1,y:0}} viewport={{once:true}} whileHover={{ y: -4 }} whileTap={{scale:0.99}}
                      transition={{ duration: 1.0, ease: [0.22,1,0.36,1] }}
                      onClick={() => openDrawer('advisor')}
                      className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] hover:border-[#1E4D3B]/50 shadow-sm hover:shadow-lg hover:shadow-[#1E4D3B]/10 flex flex-col justify-between gap-4 transition-all cursor-pointer group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-[#1E4D3B]/15 text-[#173D2E] dark:text-[#7FC8A4] group-hover:bg-[#1E4D3B] group-hover:text-white transition-colors">
                              <Lightbulb className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                                Strategic Tax Advisor
                              </h3>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                AI Optimization Roadmap
                              </span>
                            </div>
                          </div>
                          <span className="w-2 h-2 rounded-full bg-[#1E4D3B] animate-pulse" />
                        </div>

                        {/* Personal advice preview: engine ki pehli 3, jo bhara usi par */}
                        <div className="space-y-2 text-xs">
                          {(taxResult.optimization_suggestions?.slice(0, 3) ?? []).map((tip, i) => (
                            <div key={i} className="flex items-start gap-2 text-slate-600 dark:text-[#B9CFC0] leading-relaxed">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#1E4D3B] mt-1.5 shrink-0" />
                              <span>{typeof tip === 'string' ? tip : tip.description || tip.title || ''}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <MiniBars className="h-9" />
                      <div className="pt-3 border-t border-[#E7E2D7] dark:border-[#2F5D46] flex items-center justify-between text-xs font-bold text-[#173D2E] dark:text-[#7FC8A4]">
                        <span>Open Full Strategy</span>
                        <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </motion.div>

                    {/* Card 2: March 31 Action Plan */}
                    <motion.div
                      initial={{opacity:0,y:36}} whileInView={{opacity:1,y:0}} viewport={{once:true}} whileHover={{ y: -4 }} whileTap={{scale:0.99}}
                      transition={{ duration: 1.0, delay: 0.18, ease: [0.22,1,0.36,1] }}
                      onClick={() => openDrawer('march31')}
                      className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] hover:border-[#D97706]/50 shadow-sm hover:shadow-lg hover:shadow-[#D97706]/10 flex flex-col justify-between gap-4 transition-all cursor-pointer group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-[#D97706]/15 text-[#1E4D3B] dark:text-[#F5A524] group-hover:bg-[#D97706] group-hover:text-slate-900 transition-colors">
                              <CalendarClock className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                                March 31 Action Plan
                              </h3>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Statutory Deadlines
                              </span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                            {daysToMarch31} Days Left
                          </span>
                        </div>

                        {/* Statutory Compliance Preview Bullets */}
                        <div className="space-y-2 text-xs">
                          <div className="flex items-start gap-2 text-slate-600 dark:text-[#B9CFC0] leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-1.5 shrink-0" />
                            <span>Section 80C & 80D deduction headroom deployment cutoff</span>
                          </div>
                          <div className="flex items-start gap-2 text-slate-600 dark:text-[#B9CFC0] leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-1.5 shrink-0" />
                            <span>HRA rent receipts & landlord PAN mandatory payroll verification</span>
                          </div>
                          <div className="flex items-start gap-2 text-slate-600 dark:text-[#B9CFC0] leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-1.5 shrink-0" />
                            <span>Harvest up to ₹1.25 Lakh tax-free equity capital gains (Section 112A)</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E7E2D7] dark:border-[#2F5D46] flex items-center justify-between text-xs font-bold text-[#1E4D3B] dark:text-[#F5A524]">
                        <span>Open Compliance Checklist</span>
                        <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </motion.div>
                  </section>
                  <section data-gsap-beat><WealthCompoundingCard annualSavings={taxResult?.savings || 0} /></section>
                </div>
              ) },
            ]}
          />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Slide-Over Dedicated Tax Insights & Planning Drawer */}
      {insightsMounted && (
      <Suspense fallback={null}>
      <TaxInsightsDrawer
        isOpen={activeDrawer !== null}
        onClose={() => setActiveDrawer(null)}
        activeDrawer={activeDrawer}
        formData={formData}
        taxResult={taxResult}
        onUpdateField={(field, val) => handleFormChange(field, val)}
      />
      </Suspense>
      )}

      {/* Slide-Over Payslip Scanner Drawer */}
      {scannerMounted && (
      <Suspense fallback={null}>
      <PayslipScannerDrawer
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onApplyExtracted={handleApplyExtracted}
      />
      </Suspense>
      )}

      {onboardingMounted && (
      <Suspense fallback={null}>
      <OnboardingWizard
        isOpen={showOnboarding}
        onComplete={handleOnboardingComplete}
        onSkip={handleOnboardingSkip}
      />
      </Suspense>
      )}
    </div>
  );
};


/** Rating card (2026-12-21 lock): result ke 8 second baad shaant se aata hai,
 *  turant nahi — banda pehle verdict padhe. Dashboard jaisa hi rang/aakaar,
 *  na bada na chhota. Ek baar diya ya band kiya to dobara nahi. */
function RatingStrip() {
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(0);
  useEffect(() => {
    try { if (localStorage.getItem('taxync_rated') === 'yes') return; } catch { /* ignore */ }
    const t = setTimeout(() => setVisible(true), 8000);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  const close = () => {
    try { localStorage.setItem('taxync_rated', 'yes'); } catch { /* ignore */ }
    setVisible(false);
  };
  return (
    <section className="relative flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-3xl border border-[#1E4D3B]/12 bg-white/80 dark:bg-white/5 shadow-[0_14px_40px_rgba(30,77,59,0.10)] px-6 py-4 text-base font-black text-[#1E4D3B] dark:text-[#F5F2EB]">
      <span>Taxync kaisa laga?</span>
      <span className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={async () => {
              const ok = await submitRating(n);
              if (ok) close();
              else setVisible(false);
            }}
            className={`text-3xl leading-none transition-transform hover:scale-110 active:scale-90 ${n <= hover ? 'text-[#D97706]' : 'text-[#1E4D3B]/30 dark:text-white/30'}`}
          >
            ★
          </button>
        ))}
      </span>
      <button
        type="button"
        aria-label="Band karo"
        onClick={close}
        className="absolute right-3 top-2 text-sm font-black text-[#1E4D3B]/40 hover:text-[#1E4D3B] dark:text-white/40"
      >
        ✕
      </button>
    </section>
  );
}
