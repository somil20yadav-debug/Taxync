import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Share2, Check, Trophy, Wallet, Flag } from 'lucide-react';
import type { TaxFormData, TaxResult } from '../../api';
import { calculateTaxLocally } from '../../utils/taxCalculations';
import { AnimatedCounter } from '../AnimatedCounter';
import { CurveMark, EASE } from '../motion';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const card = 'overflow-hidden rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] bg-white dark:bg-[#173A2B] p-4 sm:p-6 shadow-sm';
const head = 'font-serif text-2xl sm:text-3xl font-semibold leading-tight text-[#1E4D3B] dark:text-[#F5F2EB]';
const sub = 'mt-1 text-xs sm:text-sm text-slate-500 dark:text-[#B9CFC0]';

function useBeat() {
  const reduce = useReducedMotion();
  return {
    initial: { opacity: 0, y: reduce ? 0 : 32 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-40px' },
    transition: { duration: reduce ? 0.2 : 1.0, ease: EASE },
    style: { willChange: 'transform, opacity' } as React.CSSProperties,
  };
}

/** 7 — In-hand waterfall: gross salary se tax katkar haath mein kitna. Asli number hi. */
export const InHandWaterfall: React.FC<{ formData: TaxFormData; taxResult: TaxResult }> = ({ formData, taxResult }) => {
  const reduce = useReducedMotion();
  const beat = useBeat();
  const gross = Math.max(0, formData.income || 0);
  const bestTax = Math.min(taxResult.old_regime_tax, taxResult.new_regime_tax);
  const tie = taxResult.old_regime_tax === taxResult.new_regime_tax;
  const winner = tie ? null : taxResult.new_regime_tax < taxResult.old_regime_tax ? 'New Regime' : 'Old Regime';
  const inHand = Math.max(0, gross - bestTax);
  const monthly = Math.round(inHand / 12);
  const max = Math.max(gross, 1);
  const steps = [
    { label: 'Gross salary', value: gross, note: 'per year', tone: '#1E4D3B', h: gross / max },
    { label: tie ? 'Tax (both regimes)' : `Tax (${winner})`, value: -bestTax, note: bestTax === 0 ? 'zero tax' : 'per year', tone: '#D97706', h: Math.max(bestTax / max, 0.02) },
    { label: 'In your hand', value: inHand, note: `${inr(monthly)} / month`, tone: '#2F7A5C', h: inHand / max },
  ];
  return (
    <motion.section {...beat} className={card} aria-label="In-hand salary waterfall">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#D97706]">In-hand waterfall</p>
      <h3 className={head}>What actually reaches you<span className="text-[#D97706]">.</span></h3>
      <p className={sub}>Gross salary, minus the winning regime tax, equals your take-home.</p>
      <div className="mt-5 grid grid-cols-3 items-end gap-2 sm:gap-4">
        {steps.map((s, i) => (
          <div key={s.label} className="min-w-0 text-center">
            <div className="font-mono text-sm sm:text-xl font-black text-[#1E4D3B] dark:text-[#F5F2EB]">
              {s.value < 0 ? '−' : ''}<AnimatedCounter value={Math.abs(s.value)} durationMs={1400} delayMs={i * 220} />
            </div>
            <div className="text-[10px] sm:text-xs font-semibold text-slate-400">{s.note}</div>
            <div className="mx-auto mt-2 flex h-32 sm:h-40 w-full max-w-[110px] items-end overflow-hidden rounded-t-xl bg-[#F5F2EB] dark:bg-[#0B1F16]">
              <motion.div
                className="w-full rounded-t-xl"
                style={{ height: `${Math.max(s.h * 100, 2)}%`, backgroundColor: s.tone, transformOrigin: '50% 100%', willChange: 'transform' }}
                initial={{ scaleY: reduce ? 1 : 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: reduce ? 0 : 1.15, delay: i * 0.24, ease: EASE }}
              />
            </div>
            <div className="mt-2 truncate text-[11px] sm:text-xs font-bold text-slate-600 dark:text-[#B9CFC0]">{s.label}</div>
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-[#B9CFC0]">
        <Wallet className="h-4 w-4 shrink-0 text-[#D97706]" />
        That is <strong className="text-[#1E4D3B] dark:text-[#F5A524]">{inr(monthly)} every month</strong> in hand{tie ? ' — both regimes charge the same tax.' : ` on the ${winner}.`}
      </p>
    </motion.section>
  );
};

/** 3 — Regime battle: Old vs New bar aamne-saamne, jeetne wala saaf. */
export const RegimeBattle: React.FC<{ taxResult: TaxResult }> = ({ taxResult }) => {
  const reduce = useReducedMotion();
  const beat = useBeat();
  const oldTax = taxResult.old_regime_tax;
  const newTax = taxResult.new_regime_tax;
  const max = Math.max(oldTax, newTax, 1);
  const tie = oldTax === newTax;
  const winner = newTax < oldTax ? 'New' : oldTax < newTax ? 'Old' : null;
  const sides = [
    { name: 'Old Regime', tax: oldTax, tone: '#8A6D3B', origin: '100% 50%', align: 'text-right' },
    { name: 'New Regime', tax: newTax, tone: '#1E4D3B', origin: '0% 50%', align: 'text-left' },
  ];
  return (
    <motion.section {...beat} className={card} aria-label="Old versus New regime battle">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#D97706]">Regime battle</p>
      <h3 className={head}>Old versus New, face to face<span className="text-[#D97706]">.</span></h3>
      <p className={sub}>{tie ? 'A dead heat — both regimes charge the same tax.' : `Lower bar wins. You save ${inr(Math.abs(oldTax - newTax))} with the ${winner} Regime.`}</p>
      <div className="mt-6 space-y-5">
        {sides.map((s, i) => {
          const isWinner = winner !== null && s.name.startsWith(winner);
          return (
            <div key={s.name}>
              <div className={`flex items-center gap-2 ${i === 0 ? 'flex-row-reverse' : ''}`}>
                <span className="text-xs sm:text-sm font-black text-[#1E4D3B] dark:text-[#F5F2EB]">{s.name}</span>
                {isWinner && (
                  <motion.span
                    initial={{ scale: reduce ? 1 : 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: reduce ? 0 : 1.15, type: 'spring', stiffness: 170, damping: 20 }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#D97706] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white"
                  >
                    <Trophy className="h-3 w-3" /> Winner
                  </motion.span>
                )}
                <span className={`font-mono text-sm sm:text-base font-black ${i === 0 ? 'mr-auto' : 'ml-auto'} text-slate-700 dark:text-[#F5A524]`}>
                  <AnimatedCounter value={s.tax} durationMs={1400} delayMs={i * 200} />
                </span>
              </div>
              <div className={`mt-2 flex h-7 sm:h-9 overflow-hidden rounded-full bg-[#F5F2EB] dark:bg-[#0B1F16] ${i === 0 ? 'justify-end' : 'justify-start'}`}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max((s.tax / max) * 100, 2)}%`, backgroundColor: isWinner ? '#D97706' : s.tone, transformOrigin: s.origin, willChange: 'transform' }}
                  initial={{ scaleX: reduce ? 1 : 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: reduce ? 0 : 1.35, delay: i * 0.28, ease: EASE }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
};

/** 1 — Bachat safar: milestone map, bindu curve par chalta hai. Sab asli number. */
export const SavingsJourney: React.FC<{ formData: TaxFormData; taxResult: TaxResult }> = ({ formData, taxResult }) => {
  const reduce = useReducedMotion();
  const beat = useBeat();
  const savings = Math.abs(taxResult.old_regime_tax - taxResult.new_regime_tax);
  const tie = taxResult.old_regime_tax === taxResult.new_regime_tax;
  const winner = tie ? 'Both regimes' : taxResult.new_regime_tax < taxResult.old_regime_tax ? 'New Regime' : 'Old Regime';
  // Engine ka capped, poora number (std deduction samet) — raw jod caps tod deta tha
  const deductions = taxResult.used_deductions ?? calculateTaxLocally(formData).used_deductions;
  const now = new Date();
  const target = new Date(now.getFullYear(), 2, 31);
  if (now > target) target.setFullYear(now.getFullYear() + 1);
  const days = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000));
  const stops = [
    { label: 'Salary', value: inr(formData.income || 0), x: 6, y: 78 },
    { label: 'Deductions claimed', value: inr(deductions), x: 30, y: 58 },
    { label: winner, value: tie ? 'same tax' : 'best regime', x: 54, y: 40 },
    { label: 'You save', value: inr(savings), x: 76, y: 24 },
    { label: 'March 31', value: `${days} days left`, x: 93, y: 12 },
  ];
  return (
    <motion.section {...beat} className={card} aria-label="Savings journey">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#D97706]">Savings journey</p>
      <h3 className={head}>Your road to March 31<span className="text-[#D97706]">.</span></h3>
      <p className={sub}>Every stop is your own number — salary, deductions, verdict, savings.</p>
      <div className="relative mt-4 h-44 sm:h-52 overflow-hidden rounded-2xl bg-[#F5F2EB] dark:bg-[#0B1F16]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <motion.path
            d="M 6 78 C 18 66, 22 62, 30 58 C 40 52, 46 46, 54 40 C 64 33, 70 28, 76 24 C 84 18, 89 15, 93 12"
            fill="none" stroke="#1E4D3B" strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke"
            className="dark:stroke-[#7FC8A4]"
            initial={{ pathLength: reduce ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: reduce ? 0 : 1.9, ease: EASE }}
          />
        </svg>
        {stops.map((s, i) => (
          <motion.div
            key={s.label}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: `${s.x}%`, top: `${s.y}%`, willChange: 'transform, opacity' }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: reduce ? 0 : 0.35 + i * 0.36, type: 'spring', stiffness: 170, damping: 20 }}
          >
            <span className={`mx-auto block rounded-full border-2 border-[#F5F2EB] dark:border-[#0B1F16] ${i === stops.length - 1 ? 'h-4 w-4 bg-[#D97706]' : 'h-3 w-3 bg-[#1E4D3B] dark:bg-[#7FC8A4]'}`} />
            <span className="mt-1 block whitespace-nowrap text-[9px] sm:text-[11px] font-black text-[#1E4D3B] dark:text-[#F5F2EB]">{s.label}</span>
            <span className="block whitespace-nowrap text-[9px] sm:text-[11px] font-semibold text-slate-500 dark:text-[#B9CFC0]">{s.value}</span>
          </motion.div>
        ))}
        <Flag className="absolute right-2 top-2 h-4 w-4 text-[#D97706]" aria-hidden="true" />
      </div>
    </motion.section>
  );
};

/** 8 — Verdict share card: sundar card, asli number, share/copy. */
export const VerdictShareCard: React.FC<{ formData: TaxFormData; taxResult: TaxResult }> = ({ formData, taxResult }) => {
  const beat = useBeat();
  const [copied, setCopied] = useState(false);
  const savings = Math.abs(taxResult.old_regime_tax - taxResult.new_regime_tax);
  const tie = taxResult.old_regime_tax === taxResult.new_regime_tax;
  const winner = tie ? null : taxResult.new_regime_tax < taxResult.old_regime_tax ? 'New Regime' : 'Old Regime';
  const bestTax = Math.min(taxResult.old_regime_tax, taxResult.new_regime_tax);
  const monthly = Math.round(Math.max(0, (formData.income || 0) - bestTax) / 12);
  const text = tie
    ? `My Taxync verdict: both regimes charge the same tax. I take home ${inr(monthly)} a month. Your tax, finally clear.`
    : `My Taxync verdict: ${winner} wins. I save ${inr(savings)} a year and take home ${inr(monthly)} a month. Your tax, finally clear.`;
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: 'Taxync verdict', text }); return; }
      throw new Error('no share');
    } catch {
      try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* clipboard band hai to chup */ }
    }
  };
  return (
    <motion.section {...beat} className={card} aria-label="Share your verdict">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#D97706]">Share the verdict</p>
      <h3 className={head}>Take this card with you<span className="text-[#D97706]">.</span></h3>
      <div className="relative mt-5 overflow-hidden rounded-2xl bg-[#1E4D3B] p-5 sm:p-7 text-[#F5F2EB]">
        <div className="flex items-start justify-between gap-3">
          <span className="font-serif text-2xl font-semibold">Taxync<span className="text-[#D97706]">.</span></span>
          <CurveMark className="h-8 w-20 opacity-80" />
        </div>
        <p className="mt-4 font-serif text-3xl sm:text-4xl font-semibold leading-tight">
          {savings > 0 ? <>I save <span className="text-[#F5A524]">{inr(savings)}</span> a year</> : 'Both regimes, one tax'}
        </p>
        <p className="mt-2 text-sm text-[#B9CFC0]">{tie ? 'Equal tax either way' : `${winner} wins`} · {inr(monthly)} in hand every month</p>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-widest text-[#B9CFC0]">Your tax, finally clear.</p>
      </div>
      <button
        type="button"
        onClick={share}
        className="mt-4 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#D97706] px-6 py-3 text-sm font-black text-white transition-transform duration-300 hover:scale-[1.02] active:scale-95"
      >
        {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
        {copied ? 'Copied — paste it anywhere' : 'Share my verdict'}
      </button>
    </motion.section>
  );
};
