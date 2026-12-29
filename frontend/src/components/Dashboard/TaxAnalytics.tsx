import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, PieChart as PieIcon, LineChart as LineIcon, Lightbulb } from 'lucide-react';
import { TaxResult, TaxFormData } from '../../api';
import { animateTaxCurve } from './motion';
import { calculateNewRegimeTax, calculateOldRegimeTax, calculateTaxLocally } from '../../utils/taxCalculations';

interface TaxAnalyticsProps {
  taxResult: TaxResult | null;
  formData: TaxFormData;
}

export const TaxAnalytics: React.FC<TaxAnalyticsProps> = ({ taxResult, formData }) => {
  const [activeTab, setActiveTab] = useState<'bars' | 'donut' | 'curve'>('bars');
  const [timeframe, setTimeframe] = useState<'annual' | 'monthly'>('annual');
  const curveRef = useRef<HTMLDivElement>(null);

  // Tax curve GSAP ScrollTrigger scrub se draw hoti hai
  useEffect(() => {
    if (activeTab !== 'curve' || !curveRef.current) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    animateTaxCurve(curveRef.current).then((fn) => {
      if (cancelled) fn();
      else cleanup = fn;
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [activeTab]);

  if (!taxResult) return null;

  const divisor = timeframe === 'monthly' ? 12 : 1;
  // Winner/savings hamesha annual numbers se — monthly rounding tie ko
  // jeet mein nahi badal sakti
  const annualOldTax = taxResult.old_regime_tax;
  const annualNewTax = taxResult.new_regime_tax;
  const oldTax = Math.round(annualOldTax / divisor);
  const newTax = Math.round(annualNewTax / divisor);
  const maxTax = Math.max(annualOldTax, annualNewTax, 1);

  const isTie = annualOldTax === annualNewTax;
  const isOldWinner = annualOldTax < annualNewTax;
  const isNewWinner = annualNewTax < annualOldTax;
  const savings = Math.round(Math.abs(annualOldTax - annualNewTax) / divisor);

  // Zero tax par sirf patli si nishani (2%), 12% ki jhoothi unchai nahi
  const barPct = (tax: number) => Math.max(2, Math.round((tax / maxTax) * 100));
  const oldHeightPct = barPct(annualOldTax);
  const newHeightPct = barPct(annualNewTax);

  // Asli capped deductions (engine se) — donut % annual/monthly ek jaisa
  const usedDeductions = calculateTaxLocally(formData).used_deductions;
  const totalDeductions = usedDeductions / divisor;
  const deductionShare = Math.min(1, usedDeductions / (formData.income || 1));

  // Net taxable base jeetne wale regime ka; tie par dono
  const newBase = Math.max(0, formData.income - 75000);
  const oldBase = Math.max(0, formData.income - usedDeductions);
  const taxableBaseLabel = isTie
    ? `₹${Math.round(newBase / divisor).toLocaleString('en-IN')} (New) · ₹${Math.round(oldBase / divisor).toLocaleString('en-IN')} (Old)`
    : `₹${Math.round((isNewWinner ? newBase : oldBase) / divisor).toLocaleString('en-IN')}`;
  const taxPayable = Math.round(Math.min(annualOldTax, annualNewTax) / divisor);

  // Break-even: is income par Old tax = New tax ke liye kul deductions
  // kitne chahiye — binary search, koi hardcoded 3.75L/4.25L nahi
  const breakEvenDeductions = (() => {
    if (calculateOldRegimeTax(formData.income, 0) <= annualNewTax) return 0;
    let lo = 0;
    let hi = formData.income;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (calculateOldRegimeTax(formData.income, mid) <= annualNewTax) hi = mid;
      else lo = mid;
    }
    return Math.ceil(hi);
  })();
  const extraDeductionsNeeded = Math.max(0, breakEvenDeductions - usedDeductions);
  const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const breakEvenText = isTie
    ? `Break-Even: both regimes equal at ~${inr(breakEvenDeductions)} total deductions — you are right there`
    : isOldWinner
      ? `Break-Even Point: ~${inr(breakEvenDeductions)} total deductions balances both regimes — you are already ${inr(usedDeductions - breakEvenDeductions)} past it`
      : `Break-Even Point: ~${inr(breakEvenDeductions)} total deductions balances both regimes — ${inr(extraDeductionsNeeded)} more than your current ${inr(usedDeductions)}`;

  // Tax curve asli engine se: ₹4L–₹32L, Old mein tumhare deductions fixed
  const CURVE_MIN = 400000;
  const CURVE_MAX = 3200000;
  const curvePoints = Array.from({ length: 57 }, (_, i) => CURVE_MIN + i * 50000);
  const curveMaxTax = Math.max(
    calculateNewRegimeTax(CURVE_MAX),
    calculateOldRegimeTax(CURVE_MAX, usedDeductions),
    1,
  );
  const curvePath = (taxAt: (income: number) => number) => curvePoints
    .map((inc, i) => {
      const x = ((inc - CURVE_MIN) / (CURVE_MAX - CURVE_MIN)) * 500;
      const y = 150 - (taxAt(inc) / curveMaxTax) * 140;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  const oldCurveD = curvePath((inc) => calculateOldRegimeTax(inc, usedDeductions));
  const newCurveD = curvePath((inc) => calculateNewRegimeTax(inc));
  // ₹12.75L salary = ₹12L taxable + ₹75k standard deduction (87A zero-tax kinara)
  const zeroTaxX = ((1275000 - CURVE_MIN) / (CURVE_MAX - CURVE_MIN)) * 500;
  const clampedIncome = Math.min(CURVE_MAX, Math.max(CURVE_MIN, formData.income || 1200000));
  const scrubberPct = ((clampedIncome - CURVE_MIN) / (CURVE_MAX - CURVE_MIN)) * 100;
  const scrubberNewTaxY = 150 - (calculateNewRegimeTax(clampedIncome) / curveMaxTax) * 140;

  return (
    <div className="bg-white dark:bg-[#173A2B] rounded-2xl p-4 sm:p-6 border border-[#E7E2D7] dark:border-[#2F5D46] shadow-sm transition-colors duration-300">
      {/* Header with 3 Graph Tabs & Timeframe */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[#E7E2D7] dark:border-[#2F5D46] gap-3">
        {/* Graph Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#06120C] p-1 rounded-xl text-xs">
          <button
            onClick={() => setActiveTab('bars')}
            className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'bars'
                ? 'bg-white dark:bg-[#173A2B] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Comparison</span>
          </button>
          <button
            onClick={() => setActiveTab('donut')}
            className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'donut'
                ? 'bg-white dark:bg-[#173A2B] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PieIcon className="h-3.5 w-3.5" />
            <span>Deductions</span>
          </button>
          <button
            onClick={() => setActiveTab('curve')}
            className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'curve'
                ? 'bg-white dark:bg-[#173A2B] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LineIcon className="h-3.5 w-3.5" />
            <span>Tax Curve</span>
          </button>
        </div>

        {/* Timeframe Toggle */}
        <div className="bg-slate-100 dark:bg-[#06120C] p-1 rounded-xl flex text-xs self-start sm:self-auto">
          <button
            onClick={() => setTimeframe('annual')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              timeframe === 'annual' 
                ? 'bg-white dark:bg-[#173A2B] shadow-sm text-slate-900 dark:text-white' 
                : 'text-slate-500'
            }`}
          >
            Annual
          </button>
          <button
            onClick={() => setTimeframe('monthly')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              timeframe === 'monthly' 
                ? 'bg-white dark:bg-[#173A2B] shadow-sm text-slate-900 dark:text-white' 
                : 'text-slate-500'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Tab 1: Bars with Value Labels, Savings between Bars & Winner Mint Glow */}
      {activeTab === 'bars' && (
        <div className="pt-2">
          {/* Break-even indicator */}
          <div className="text-center mb-2">
            <span className="inline-block max-w-full text-center leading-snug text-[11px] font-medium text-slate-500 dark:text-[#B9CFC0] bg-[#FAF8F5] dark:bg-[#06120C] px-3 py-1.5 rounded-2xl sm:rounded-full border border-[#E7E2D7] dark:border-[#2F5D46]">
              {breakEvenText}
            </span>
          </div>

          <div className="h-56 sm:h-60 flex items-stretch justify-center gap-4 sm:gap-16 px-2 sm:px-4 relative">
            {/* Old Regime Bar */}
            <div className="flex flex-col items-center flex-1 max-w-[110px] h-full">
              {/* Value label above bar */}
              <span className="h-5 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 mb-2 whitespace-nowrap">
                ₹{oldTax.toLocaleString('en-IN')}
              </span>

              <div className="flex w-full flex-1 items-end">
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 1.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: `${oldHeightPct}%`, transformOrigin: '50% 100%', willChange: 'transform' }}
                className={`w-full rounded-t-xl ${
                  isOldWinner
                    ? 'bg-[#D97706] shadow-[0_0_20px_rgba(45,212,191,0.45)]'
                    : 'bg-[#E07856]'
                }`}
              />
              </div>

              <div className="mt-3 h-10 text-center">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Old Regime</span>
                {isOldWinner && (
                  <span className="mt-1 inline-block rounded-full bg-[#1E4D3B] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-[#F5F2EB] dark:bg-[#F5A524] dark:text-[#1E4D3B]">Winner</span>
                )}
                {isTie && (
                  <span className="text-[10px] font-black text-slate-500 dark:text-[#B9CFC0] uppercase">TIE</span>
                )}
              </div>
            </div>

            {/* Savings shown between bars */}
            <div className="flex flex-col items-center justify-center self-center">
              <div className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-[#06120C] border border-[#E7E2D7] dark:border-[#2F5D46] text-center shadow-sm">
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Difference</span>
                <span className="text-xs font-mono font-black text-[#1E4D3B] dark:text-[#F5A524]">
                  ₹{savings.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* New Regime Bar */}
            <div className="flex flex-col items-center flex-1 max-w-[110px] h-full">
              {/* Value label above bar */}
              <span className="h-5 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 mb-2 whitespace-nowrap">
                ₹{newTax.toLocaleString('en-IN')}
              </span>

              <div className="flex w-full flex-1 items-end">
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 1.45, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: `${newHeightPct}%`, transformOrigin: '50% 100%', willChange: 'transform' }}
                className={`w-full rounded-t-xl ${
                  isNewWinner
                    ? 'bg-[#D97706] shadow-[0_0_20px_rgba(45,212,191,0.45)]'
                    : 'bg-[#E07856]'
                }`}
              />
              </div>

              <div className="mt-3 h-10 text-center">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">New Regime</span>
                {isNewWinner && (
                  <span className="mt-1 inline-block rounded-full bg-[#1E4D3B] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-[#F5F2EB] dark:bg-[#F5A524] dark:text-[#1E4D3B]">Winner</span>
                )}
                {isTie && (
                  <span className="text-[10px] font-black text-slate-500 dark:text-[#B9CFC0] uppercase">TIE</span>
                )}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 pt-3 border-t border-[#E7E2D7] dark:border-[#2F5D46] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-slate-500 dark:text-[#B9CFC0]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] shadow-sm shadow-[#D97706]" />
              <span>Lower Tax Winner (Mint)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E07856]" />
              <span>Higher Tax Liability (Rose)</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive SVG Donut Draw-On */}
      {activeTab === 'donut' && (
        <div className="py-4 flex flex-col sm:flex-row items-center justify-around gap-6">
          <div className="relative w-40 h-40 sm:w-44 sm:h-44 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background ring */}
              <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-[#06120C]" />
              {/* Deductions Slice */}
              <motion.circle
                cx="50"
                cy="50"
                r="38"
                stroke="currentColor"
                className="text-[#D97706] dark:text-[#F5A524]"
                strokeWidth="12"
                strokeDasharray="238.7"
                initial={{ strokeDashoffset: 238.7 }}
                animate={{ strokeDashoffset: 238.7 * (1 - deductionShare) }}
                transition={{ duration: 1.5, delay: 0.15, ease: [0.22,1,0.36,1] }}
                fill="transparent"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Deductions</span>
              <span className="text-sm font-black font-mono text-slate-900 dark:text-white">
                ₹{Math.round(totalDeductions).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#D97706]" />
              <span className="text-slate-600 dark:text-[#B9CFC0]">Total Deductions Claimed:</span>
              <span className="font-bold font-mono text-slate-900 dark:text-white">₹{Math.round(totalDeductions).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#1E4D3B]" />
              <span className="text-slate-600 dark:text-[#B9CFC0]">Net Taxable Base{isTie ? '' : isNewWinner ? ' (New)' : ' (Old)'}:</span>
              <span className="font-bold font-mono text-slate-900 dark:text-white">{taxableBaseLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#E07856]" />
              <span className="text-slate-600 dark:text-[#B9CFC0]">Final Optimal Tax:</span>
              <span className="font-bold font-mono text-slate-900 dark:text-white">₹{taxPayable.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Interactive SVG Micro-Curves with Scrubber Needle */}
      {activeTab === 'curve' && (
        <div className="py-2 text-xs space-y-4">
          {/* Caption upar poora dikhe — carousel clipping se bahar rakha */}
          <p className="pt-1 text-[11px] font-semibold text-slate-500 dark:text-[#B9CFC0]">
            Tax at every salary, real engine <span className="font-normal text-slate-400">(₹4L – ₹32L, your deductions held fixed for Old)</span>
          </p>
          <div className="flex items-center justify-between gap-2 whitespace-nowrap text-[11px]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <span className="aspect-square w-2.5 h-2.5 shrink-0 rounded-full bg-[#D97706]" /> New Regime
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <span className="aspect-square w-2.5 h-2.5 shrink-0 rounded-full bg-[#1E4D3B]" /> Old Regime
              </span>
            </div>
          </div>

          {/* SVG Canvas */}
          <div ref={curveRef} className="relative w-full h-56 bg-[#FAF8F5] dark:bg-[#06120C] rounded-2xl p-4 border border-[#E7E2D7] dark:border-[#2F5D46] overflow-hidden group">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 160" preserveAspectRatio="none">
              <defs>
                <linearGradient id="mintGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="violetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E4D3B" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#1E4D3B" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="currentColor" strokeDasharray="3 3" className="text-slate-200 dark:text-[#2F5D46]" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="currentColor" strokeDasharray="3 3" className="text-slate-200 dark:text-[#2F5D46]" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="currentColor" strokeDasharray="3 3" className="text-slate-200 dark:text-[#2F5D46]" />

              {/* Old Regime Curve — engine se, tumhare deductions par */}
              <path
                data-gsap-curve
                id="oldCurvePath" d={oldCurveD}
                fill="none"
                stroke="currentColor"
                className="text-[#1E4D3B] dark:text-[#7FC8A4]"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* New Regime Curve — ₹12.75L salary tak flat zero (87A + ₹75k std) */}
              <path
                data-gsap-curve
                id="newCurvePath" d={newCurveD}
                fill="none"
                stroke="currentColor"
                className="text-[#D97706] dark:text-[#F5A524]"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* ₹12.75L salary zero-tax kinara (axis par sahi jagah) */}
              <line x1={zeroTaxX} y1="10" x2={zeroTaxX} y2="150" stroke="#F5A524" strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />

              {/* Current Income Scrubber Indicator */}
              <line x1={(scrubberPct / 100) * 500} y1="0" x2={(scrubberPct / 100) * 500} y2="155" stroke="#FFFFFF" strokeWidth="2" className="drop-shadow-md" />
            </svg>

            {/* Gol bindu HTML se — SVG stretch se ande nahi bante */}
            <div className="pointer-events-none absolute inset-4">
              <span data-gsap-dot className="absolute aspect-square h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#D97706] opacity-0 shadow" style={{ left: '0%', top: '93.75%' }} />
              <span className="absolute aspect-square h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#D97706] shadow" style={{ left: `${scrubberPct}%`, top: `${(scrubberNewTaxY / 160) * 100}%` }} />
            </div>

            {/* Income Labels Along Bottom */}
            <div className="absolute bottom-1 left-4 right-4 h-3 text-[9px] font-mono text-slate-400 pointer-events-none">
              <span className="absolute left-0">₹4L</span>
              <span className="absolute -translate-x-1/2 whitespace-nowrap text-[#1E4D3B] dark:text-[#F5A524] font-bold" style={{ left: `${(zeroTaxX / 500) * 100}%` }}>₹12.75L (87A Zero-Tax)</span>
              <span className="absolute -translate-x-1/2" style={{ left: `${((2000000 - CURVE_MIN) / (CURVE_MAX - CURVE_MIN)) * 100}%` }}>₹20L</span>
              <span className="absolute right-0">₹32L</span>
            </div>

            {/* Dynamic Floating Callout */}
            <div className="absolute top-3 right-4 bg-white/90 dark:bg-[#173A2B]/90 backdrop-blur-md p-2 rounded-xl border border-[#E7E2D7] dark:border-[#2F5D46] shadow-md text-[11px] pointer-events-none">
              <span className="text-slate-500 dark:text-[#B9CFC0] block text-[9px] uppercase font-bold">Current CTC Position</span>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                ₹{formData.income.toLocaleString('en-IN')}
                <span className="ml-1.5 text-[10px] text-[#1E4D3B] dark:text-[#F5A524]">
                  ({isTie ? 'Both regimes equal' : isNewWinner ? 'New Regime Wins' : 'Old Regime Wins'})
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#06120C] border border-[#E7E2D7] dark:border-[#2F5D46] flex items-center justify-between text-[11px]">
            <span className="text-slate-600 dark:text-[#B9CFC0] flex items-center gap-1.5 flex-wrap">
              <Lightbulb className="h-3.5 w-3.5 text-[#1E4D3B] shrink-0" />
              <span><strong>Key Takeaway:</strong> New Regime stays at <strong>₹0 tax</strong> up to ₹12.75L salary (₹12L taxable + ₹75k standard deduction). {isTie
                  ? <>At your {inr(formData.income)} CTC both regimes cost exactly the same.</>
                  : isOldWinner
                    ? <>At your {inr(formData.income)} CTC, Old already wins — break-even was ~{inr(breakEvenDeductions)} total deductions.</>
                    : <>At your {inr(formData.income)} CTC, Old matches New only at ~{inr(breakEvenDeductions)} total deductions — {inr(extraDeductionsNeeded)} more than you claim now.</>}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
