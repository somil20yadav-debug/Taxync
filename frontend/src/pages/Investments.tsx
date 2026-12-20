import { useState, useEffect } from 'react';
import { CurveMark, LivingCurve, MiniBars, EASE } from '../components/motion';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Lightbulb,
  Shield,
  Rocket,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function Investments() {
  const reduce = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'sip' | 'swp'>('sip');

  // SIP / Lumpsum State
  const [investmentType, setInvestmentType] = useState<'sip' | 'lump'>('sip');
  const [sipAmount, setSipAmount] = useState<number>(15000);
  const [lumpAmount, setLumpAmount] = useState<number>(500000);
  const [years, setYears] = useState<number>(15);
  const [returnRate, setReturnRate] = useState<number>(12); // Nifty 50 CAGR

  // Cross-Page Dashboard Tax Savings Sync
  const [syncedData, setSyncedData] = useState<{
    annualSavings: number;
    recommendedMonthlySIP: number;
    annualGross: number;
    bestRegime: string;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('taxync_savings_surplus');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [appliedSync, setAppliedSync] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('taxync_savings_surplus');
        if (saved) setSyncedData(JSON.parse(saved));
      } catch { /* ignore */ }
    };

    window.addEventListener('savingsSurplusUpdated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('savingsSurplusUpdated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleApplySyncedSavings = () => {
    if (!syncedData) return;
    setInvestmentType('sip');
    setActiveTab('sip');
    setSipAmount(syncedData.recommendedMonthlySIP);
    setAppliedSync(true);
    setTimeout(() => setAppliedSync(false), 3000);
  };

  // SWP State (Systematic Withdrawal Plan)
  const [initialCorpus, setInitialCorpus] = useState<number>(10000000); // 1 Crore
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState<number>(60000); // 60k/mo
  const [swpGrowthRate, setSwpGrowthRate] = useState<number>(9); // 9% conservative hybrid
  const swpYears = 25; // fixed projection horizon

  // --- SIP Calculations ---
  // Return CAGR hai, isliye effective monthly rate: (1 + CAGR)^(1/12) - 1
  // (CAGR/12 lene se asal saal-bhar return CAGR se zyada ho jata tha).
  // Monthly SIP FV = P * [((1 + i)^n - 1) / i] * (1 + i)  (mahine ki shuruaat mein deposit)
  const monthlyRate = Math.pow(1 + returnRate / 100, 1 / 12) - 1;
  const totalMonths = years * 12;
  
  let totalInvested = 0;
  let futureValue = 0;

  if (investmentType === 'sip') {
    totalInvested = sipAmount * totalMonths;
    if (monthlyRate > 0) {
      futureValue = Math.round(
        sipAmount * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate)
      );
    } else {
      futureValue = totalInvested;
    }
  } else {
    totalInvested = lumpAmount;
    futureValue = Math.round(lumpAmount * Math.pow(1 + returnRate / 100, years));
  }

  const wealthGain = Math.max(0, futureValue - totalInvested);
  const profitPercentage = totalInvested > 0 ? ((wealthGain / totalInvested) * 100).toFixed(0) : '0';

  const inCrores = (futureValue / 10000000).toFixed(2);
  const inLakhs = (futureValue / 100000).toFixed(1);

  // --- SWP Calculations ---
  // Simulate month by month
  let remainingCorpus = initialCorpus;
  let totalWithdrawn = 0;
  // Growth rate bhi CAGR hai — effective monthly rate hi lagega
  const swpMonthlyRate = Math.pow(1 + swpGrowthRate / 100, 1 / 12) - 1;
  let depletedMonth = initialCorpus <= 0 ? 0 : -1;

  for (let m = 1; m <= swpYears * 12 && depletedMonth === -1; m++) {
    const available = remainingCorpus * (1 + swpMonthlyRate);
    // Aakhri mahine mein poora payout nahi, jo corpus bacha hai wahi milega
    const payout = Math.min(monthlyWithdrawal, available);
    totalWithdrawn += payout;
    remainingCorpus = available - payout;

    if (remainingCorpus <= 0) {
      depletedMonth = m;
      remainingCorpus = 0;
    }
  }

  // Corpus tabhi kabhi khatam nahi hoga jab pehle mahine ki growth hi
  // payout ko cover kar le — uske baad corpus badhta hi rehta hai.
  const isCorpusPerpetual = monthlyWithdrawal <= 0 || initialCorpus * swpMonthlyRate >= monthlyWithdrawal;
  const swpYearsLasted = depletedMonth >= 0 ? (depletedMonth / 12).toFixed(1) : `${swpYears}+`;

  // Milestones sirf chune hue horizon ke andar ke — 5 saal chuna hai to
  // 15/25 saal ke card nahi dikhenge. Horizon khud list mein na ho to
  // aakhri card horizon ka hi banta hai.
  const sipValueAt = (months: number) => Math.round(
    monthlyRate > 0
      ? sipAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate)
      : sipAmount * months,
  );
  const milestoneDefs = [
    { years: 5, badge: 'Early Milestone', title: 'Downpayment & Emergency Fund' },
    { years: 15, badge: 'Growth Milestone', title: 'Higher Education / Real Estate' },
    { years: 25, badge: 'Financial Freedom', title: 'Perpetual Retirement Independence' },
  ];
  const milestones = milestoneDefs.filter((m) => m.years <= years);
  if (!milestones.some((m) => m.years === years)) {
    milestones.push({ years, badge: 'Your Horizon', title: `Projected corpus at ${years} years` });
  }
  const milestoneCards = milestones.map((m) => ({
    period: `${m.years} Years`,
    badge: m.badge,
    title: m.title,
    amount: investmentType === 'sip'
      ? sipValueAt(m.years * 12)
      : Math.round(lumpAmount * Math.pow(1 + returnRate / 100, m.years)),
  }));

  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip px-4 pb-10 pt-6 sm:px-8 sm:pt-10">
      {/* Header — khula, bada, zinda (Library/Dashboard wali family) */}
      <motion.header
        initial={{ opacity: 0, y: reduce ? 0 : 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.2 : 0.6, delay: 0.08, ease: EASE }}
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="flex items-end justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D97706]">Investment &amp; Wealth Engine</p>
          <CurveMark className="h-9 w-24 shrink-0 sm:h-11 sm:w-32" />
        </div>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] text-[#1E4D3B] dark:text-[#F5F2EB] sm:text-6xl">
          Wealth, compounding<span className="text-[#D97706]">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-[#B9CFC0]">
          Simulate monthly SIP accumulation or passive income Systematic Withdrawal Plans (SWP).
        </p>
        <LivingCurve className="mt-3 h-16 w-full sm:h-24" />

        {/* Tab Switcher — bindu jaisi gol pill fisalti hai */}
        <div className="mt-5 inline-flex max-w-full items-center gap-1 rounded-full border border-[#E7E2D7] bg-white p-1 text-[13px] font-semibold sm:text-sm shadow-sm dark:border-[#2F5D46] dark:bg-[#173A2B]">
          {([['sip', 'SIP & Lumpsum'], ['swp', 'SWP (Pension / Payout)']] as const).map(([tab, label]) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                aria-pressed={active}
                className={`relative min-w-0 rounded-full px-3 py-2.5 transition-colors sm:px-4 active:scale-95 ${active ? 'text-white' : 'text-slate-500 hover:text-[#1E4D3B] dark:text-[#B9CFC0] dark:hover:text-white'}`}
              >
                {active && (
                  <motion.span
                    layoutId="investments-tab"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1E4D3B] shadow-md dark:bg-[#2F7A5C]"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </motion.header>

      {/* Dynamic Cross-Page Sync Alert from Dashboard */}
      {syncedData && syncedData.annualSavings > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0.2 : 0.95, delay: 0.2, ease: EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="mt-6 min-w-0 rounded-[28px] p-6 bg-gradient-to-r from-[#1E4D3B]/15 via-[#D97706]/15 to-transparent border border-[#1E4D3B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#1E4D3B] text-white shrink-0 shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase text-[#173D2E] dark:text-[#7FC8A4]">
                  Live Taxync Bridge
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-500/30">
                  Save <AnimatedCounter value={syncedData.annualSavings} durationMs={900} /> in {syncedData.bestRegime}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                Invest your ₹{Math.round(syncedData.annualSavings / 12).toLocaleString('en-IN')}/mo tax savings directly into SIP to compound long-term wealth without touching your salary.
              </p>
            </div>
          </div>

          <button
            onClick={handleApplySyncedSavings}
            className="rounded-full px-5 py-3 bg-[#1E4D3B] dark:bg-[#2F7A5C] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-black transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
          >
            {appliedSync ? (
              <>
                <ShieldCheck className="h-4 w-4 text-[#D97706]" />
                <span>Applied ₹{syncedData.recommendedMonthlySIP.toLocaleString('en-IN')}/mo!</span>
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4 text-[#D97706]" />
                <span>Auto-Invest ₹{syncedData.recommendedMonthlySIP.toLocaleString('en-IN')}/mo</span>
              </>
            )}
          </button>
        </motion.div>
      )}

      <AnimatePresence mode="wait" initial={false}>
      {/* TAB 1: SIP & LUMPSUM ACCUMULATION */}
      {activeTab === 'sip' && (
        <motion.div
          key="sip"
          initial={{ opacity: 0, y: reduce ? 0 : 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -14 }}
          transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="mt-6 space-y-6"
        >
          {/* Main Calculator Card */}
          <div className="min-w-0 space-y-6 rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm dark:border-[#2F5D46] dark:bg-[#173A2B] sm:p-8">
            {/* Type Selector (Monthly SIP vs Lumpsum) */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E2D7] dark:border-[#2F5D46]">
              <div className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#E7E2D7] bg-[#FAF8F5] p-1 dark:border-[#2F5D46] dark:bg-[#06120C]">
                {([['sip', 'Monthly SIP'], ['lump', 'One-Time Lumpsum']] as const).map(([type, label]) => {
                  const active = investmentType === type;
                  return (
                    <button
                      key={type}
                      onClick={() => setInvestmentType(type)}
                      aria-pressed={active}
                      className={`relative min-w-0 rounded-full px-4 py-2 text-xs font-bold transition-colors active:scale-95 ${active ? 'text-white' : 'text-slate-600 hover:text-[#1E4D3B] dark:text-[#B9CFC0] dark:hover:text-white'}`}
                    >
                      {active && (
                        <motion.span
                          layoutId="investments-type"
                          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#1E4D3B] shadow-md dark:bg-[#2F7A5C]"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] text-slate-500 dark:text-[#B9CFC0] font-medium hidden sm:inline">
                {investmentType === 'sip' ? 'Disciplined Monthly Wealth' : 'Single Investment Horizon'}
              </span>
            </div>

            {/* Inputs & Hero Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              {/* Left Column: Sliders & Form (7 cols) */}
              <div className="min-w-0 space-y-5 text-xs lg:col-span-7">
                {/* Amount Input with Quick Chips */}
                <div className="space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700 dark:text-[#B9CFC0]">
                      {investmentType === 'sip' ? 'Monthly SIP Amount' : 'One-Time Lumpsum Amount'}
                    </span>
                    <span className="font-mono text-base font-bold text-[#1E4D3B] dark:text-[#F5A524]">
                      <AnimatedCounter value={investmentType === 'sip' ? sipAmount : lumpAmount} durationMs={550} />
                    </span>
                  </div>

                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 font-mono text-slate-400">₹</span>
                    <input
                      type="number"
                      value={investmentType === 'sip' ? sipAmount : lumpAmount}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value));
                        if (investmentType === 'sip') setSipAmount(val);
                        else setLumpAmount(val);
                      }}
                      className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] py-3 pl-8 pr-4 font-mono text-base font-bold text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                    />
                  </div>

                  {/* Quick-Fill Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(investmentType === 'sip' ? [5000, 10000, 15000, 25000, 50000] : [100000, 250000, 500000, 1000000]).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          if (investmentType === 'sip') setSipAmount(chip);
                          else setLumpAmount(chip);
                        }}
                        aria-pressed={(investmentType === 'sip' ? sipAmount : lumpAmount) === chip}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${(investmentType === 'sip' ? sipAmount : lumpAmount) === chip ? 'bg-[#1E4D3B] text-white dark:bg-[#2F7A5C]' : 'border border-[#E7E2D7] bg-white text-slate-600 hover:border-[#1E4D3B]/40 hover:text-[#1E4D3B] dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-[#B9CFC0]'}`}
                      >
                        {chip >= 100000 ? `₹${chip / 100000} Lakh` : `₹${chip.toLocaleString('en-IN')}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Years Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700 dark:text-[#B9CFC0]">Time Horizon</span>
                    <span className="font-mono text-slate-900 dark:text-white font-bold">{years} Years</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    step="1"
                    aria-label="Time horizon in years"
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    style={{
                      background: `linear-gradient(to right, #1E4D3B 0%, #1E4D3B ${((years - 1) / 29) * 100}%, rgba(148, 163, 184, 0.2) ${((years - 1) / 29) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
                    }}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#1E4D3B] transition-all"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>1 yr</span>
                    <span>10 yrs</span>
                    <span>20 yrs</span>
                    <span>30 yrs</span>
                  </div>
                </div>

                {/* CAGR Expected Return Slider + Presets */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700 dark:text-[#B9CFC0]">Expected Annual Return (CAGR)</span>
                    <span className="font-mono text-[#1E4D3B] dark:text-[#F5A524] font-bold">{returnRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="18"
                    step="0.5"
                    aria-label="Expected annual return percent"
                    value={returnRate}
                    onChange={(e) => setReturnRate(Number(e.target.value))}
                    style={{
                      background: `linear-gradient(to right, #D97706 0%, #D97706 ${((returnRate - 6) / 12) * 100}%, rgba(148, 163, 184, 0.2) ${((returnRate - 6) / 12) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
                    }}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#D97706] transition-all"
                  />

                  {/* Asset Class Presets */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      { label: '7.1% (PPF)', rate: 7.1, icon: Shield },
                      { label: '12% (Nifty 50)', rate: 12, icon: TrendingUp },
                      { label: '15% (Active Equity)', rate: 15, icon: Rocket },
                    ].map((p) => {
                      const IconComp = p.icon;
                      return (
                        <button
                          key={p.rate}
                          type="button"
                          onClick={() => setReturnRate(p.rate)}
                          className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                            returnRate === p.rate
                              ? 'bg-[#D97706]/20 text-[#1E4D3B] dark:text-[#F5A524] border border-[#D97706]/40'
                              : 'bg-slate-100 dark:bg-[#06120C] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                          }`}
                        >
                          <IconComp className="h-3 w-3" />
                          <span>{p.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Result Card (5 cols) */}
              <div className="min-w-0 space-y-5 rounded-[28px] border border-[#274435] bg-gradient-to-br from-slate-900 to-[#122A20] p-6 text-white shadow-xl lg:col-span-5">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Projected Maturity Corpus ({years} Yrs)
                  </span>
                  <div className="mt-1 break-words font-mono text-3xl font-black text-[#F5A524] sm:text-4xl">
                    <AnimatedCounter value={futureValue} durationMs={650} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {futureValue >= 10000000 ? `₹${inCrores} Crores` : `₹${inLakhs} Lakhs`} — pure profit of{' '}
                    <AnimatedCounter value={wealthGain} durationMs={650} className="font-bold text-white" /> (+{profitPercentage}%)
                  </p>
                  <LivingCurve className="mt-2 h-14 w-full opacity-80" />
                </div>

                {/* 2-Tone Ratio Bar: Out-of-pocket vs Market Wealth */}
                <div className="space-y-1.5">
                  <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[#D97706]" title="Market Profit">
                    <motion.div
                      className="absolute inset-y-0 left-0 w-full origin-left bg-[#2F7A5C]"
                      initial={false}
                      animate={{ scaleX: Math.min(1, Math.max(0.01, totalInvested / (futureValue || 1))) }}
                      transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
                      style={{ willChange: 'transform' }}
                      title="Total Invested"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="flex min-w-0 items-center gap-1 font-semibold text-[#7FC8A4]">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#2F7A5C]" />
                      Invested: <AnimatedCounter value={totalInvested} durationMs={650} />
                    </span>
                    <span className="flex min-w-0 items-center gap-1 font-semibold text-[#F5A524]">
                      <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                      Profit: <AnimatedCounter value={wealthGain} durationMs={650} />
                    </span>
                  </div>
                </div>

                {/* Capital Gains Tax Tip */}
                <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
                    <span>₹1.25 Lakh/year is tax-free under Sec 112A</span>
                  </span>
                  <Link to="/library" className="shrink-0 font-bold text-[#7FC8A4] hover:underline">
                    View Rules →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Life Milestones Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {milestoneCards.map((m, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: reduce ? 0 : 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '80px' }}
                transition={{ duration: reduce ? 0.2 : 0.6, delay: reduce ? 0 : idx * 0.14, ease: EASE }}
                whileHover={reduce ? undefined : { y: -5 }}
                style={{ willChange: 'transform, opacity' }}
                className="min-w-0 space-y-2 rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#B9CFC0]">{m.period}</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-[#1E4D3B]/15 text-[#173D2E] dark:text-[#7FC8A4]">
                    {m.badge}
                  </span>
                </div>
                <div className="break-words font-serif text-2xl font-semibold text-[#1E4D3B] dark:text-[#F5A524]">
                  ₹{(m.amount >= 10000000 ? (m.amount / 10000000).toFixed(2) + ' Cr' : (m.amount / 100000).toFixed(1) + ' L')}
                </div>
                <p className="text-sm text-slate-500 dark:text-[#B9CFC0]">{m.title}</p>
                <MiniBars tone="#2F7A5C" className="h-8 pt-1" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 2: SWP (SYSTEMATIC WITHDRAWAL PLAN) */}
      {activeTab === 'swp' && (
        <motion.div
          key="swp"
          initial={{ opacity: 0, y: reduce ? 0 : 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -14 }}
          transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="mt-6 min-w-0 space-y-6 rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm dark:border-[#2F5D46] dark:bg-[#173A2B] sm:p-8"
        >
          <div className="space-y-1 pb-4 border-b border-[#E7E2D7] dark:border-[#2F5D46]">
            <h3 className="font-serif text-2xl font-semibold text-slate-900 dark:text-white">
              Systematic Withdrawal Plan (SWP) Simulator
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">
              Simulate regular monthly payouts from your corpus while your remaining balance continues compounding.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Inputs (7 cols) */}
            <div className="min-w-0 space-y-5 text-xs lg:col-span-7">
              {/* Total Corpus */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-700 dark:text-[#B9CFC0]">Total Initial Corpus</span>
                  <span className="font-mono text-[#1E4D3B] dark:text-[#F5A524] font-bold">
                    ₹{(initialCorpus / 10000000).toFixed(2)} Crores
                  </span>
                </div>
                <input
                  type="number"
                  value={initialCorpus}
                  onChange={(e) => setInitialCorpus(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 font-mono text-base font-bold text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                />
              </div>

              {/* Monthly Withdrawal Desired */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-700 dark:text-[#B9CFC0]">Desired Monthly Payout (Pension)</span>
                  <span className="font-mono text-[#173D2E] dark:text-[#7FC8A4] font-bold">
                    ₹{monthlyWithdrawal.toLocaleString('en-IN')}/mo
                  </span>
                </div>
                <input
                  type="number"
                  value={monthlyWithdrawal}
                  onChange={(e) => setMonthlyWithdrawal(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] px-4 py-3 font-mono text-base font-bold text-slate-900 outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-white dark:focus:ring-[#F5A524]/20"
                />
              </div>

              {/* Portfolio Growth Rate Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-700 dark:text-[#B9CFC0]">Conservative Hybrid Growth Rate (CAGR)</span>
                  <span className="font-mono text-slate-900 dark:text-white font-bold">{swpGrowthRate}%</span>
                </div>
                <input
                  type="range"
                  min="6"
                  max="14"
                  step="0.5"
                  aria-label="Conservative hybrid growth rate percent"
                  value={swpGrowthRate}
                  onChange={(e) => setSwpGrowthRate(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #1E4D3B 0%, #1E4D3B ${((swpGrowthRate - 6) / 8) * 100}%, rgba(148, 163, 184, 0.2) ${((swpGrowthRate - 6) / 8) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg accent-[#1E4D3B] transition-all"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>6% (Debt Heavy)</span>
                  <span>9% (Conservative Hybrid)</span>
                  <span>14% (Aggressive)</span>
                </div>
              </div>
            </div>

            {/* SWP Verdict Card (5 cols) */}
            <div className="flex min-w-0 flex-col justify-between space-y-4 rounded-[28px] border border-[#274435] bg-gradient-to-br from-slate-900 to-[#122A20] p-6 text-white shadow-xl lg:col-span-5">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Corpus Longevity Verdict
                </span>
                <div className="mt-1 break-words font-serif text-3xl font-semibold text-[#F5A524]">
                  {isCorpusPerpetual ? 'Never Depletes (Perpetual)' : `Lasts ${swpYearsLasted} Years`}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  {isCorpusPerpetual
                    ? `Monthly growth on your corpus covers the ₹${monthlyWithdrawal.toLocaleString('en-IN')} payout, so the corpus never depletes — it keeps growing.`
                    : depletedMonth >= 0
                      ? `At this withdrawal rate, your corpus supports the monthly payout for ${swpYearsLasted} years before reaching zero (the final payout may be smaller).`
                      : `Your corpus survives the full ${swpYears}-year projection at this withdrawal rate, though it is slowly shrinking.`}
                </p>
              </div>

              <LivingCurve className="h-14 w-full opacity-80" />
              <div className="space-y-2 border-t border-slate-800 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Payouts Received:</span>
                  <AnimatedCounter value={totalWithdrawn} durationMs={650} className="font-mono font-bold text-white" />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Remaining Balance:</span>
                  <AnimatedCounter value={Math.round(remainingCorpus)} durationMs={650} className="font-mono font-bold text-[#F5A524]" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
