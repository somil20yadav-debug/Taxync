import React, { useState } from 'react';
import { Sliders, TrendingUp, Sparkles } from 'lucide-react';
import { TaxResult, TaxFormData } from '../../api';
import { AnimatedCounter } from '../AnimatedCounter';
import { calculateNewRegimeTax, calculateOldRegimeTax, calculateTaxLocally } from '../../utils/taxCalculations';

interface TaxSimulatorProps {
  formData: TaxFormData;
  taxResult: TaxResult | null;
}

export const TaxSimulator: React.FC<TaxSimulatorProps> = ({ formData, taxResult }) => {
  const [hikePercentage, setHikePercentage] = useState(10);
  const [extraInvestment, setExtraInvestment] = useState(50000);

  if (!taxResult || !formData.income) return null;

  const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const usedDeductions = calculateTaxLocally(formData).used_deductions;
  const bestTaxNow = Math.min(taxResult.old_regime_tax, taxResult.new_regime_tax);

  // Hike: nayi salary par dono regime ka asli tax (deductions wahi)
  const projectedIncome = Math.round(formData.income * (1 + hikePercentage / 100));
  const projectedOldTax = calculateOldRegimeTax(projectedIncome, usedDeductions);
  const projectedNewTax = calculateNewRegimeTax(projectedIncome);
  const projectedBestTax = Math.min(projectedOldTax, projectedNewTax);
  const projectedWinner = projectedOldTax === projectedNewTax
    ? 'both equal'
    : projectedNewTax < projectedOldTax ? 'New Regime' : 'Old Regime';
  const monthlyInHandNow = (formData.income - bestTaxNow) / 12;
  const monthlyInHandProjected = (projectedIncome - projectedBestTax) / 12;
  const monthlyInHandChange = Math.round(monthlyInHandProjected - monthlyInHandNow);

  // Extra investment imaandari se: pehle 80C headroom (kul cap ₹1.5L),
  // phir NPS 80CCD(1B) ₹50k tak — dono sirf Old Regime mein kaam karte hain.
  // Usse zyada par koi deduction nahi milta.
  const headroom80C = Math.max(0, 150000 - Math.min(formData.section80C || 0, 150000));
  const to80C = Math.min(extraInvestment, headroom80C);
  const toNps = Math.min(extraInvestment - to80C, 50000);
  const overCaps = extraInvestment - to80C - toNps;
  const extraAllowed = to80C + toNps;
  const oldTaxAfterExtra = calculateOldRegimeTax(formData.income, usedDeductions + extraAllowed);
  const bestTaxAfterExtra = Math.min(oldTaxAfterExtra, taxResult.new_regime_tax);
  const taxSavedWithExtra = Math.max(0, bestTaxNow - bestTaxAfterExtra);
  const extraSavingNote = taxSavedWithExtra > 0
    ? 'Old Regime deduction se asli bachat'
    : extraAllowed === 0
      ? '₹0 — 80C aur NPS dono caps pehle se full hain'
      : '₹0 — itne deduction ke baad bhi Old, New se sasta nahi padta';

  return (
    <div className="bg-white dark:bg-[#173A2B] rounded-2xl p-4 sm:p-6 border border-[#E7E2D7] dark:border-[#2F5D46] shadow-sm space-y-5 transition-colors duration-200">
      <div className="flex items-center space-x-3 pb-3 border-b border-[#E7E2D7] dark:border-[#2F5D46]">
        <div className="p-2.5 bg-[#1E4D3B]/10 text-[#173D2E] dark:text-[#7FC8A4] rounded-xl">
          <Sliders className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <span>'What If?' Tax Projection Simulator</span>
            <span className="px-2 py-0.5 text-[9px] font-bold bg-[#D97706]/15 text-[#1E4D3B] dark:text-[#F5A524] border border-[#D97706]/30 rounded-full flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5" /> Interactive
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">Simulate salary increments and strategic deductions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Salary Hike Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-600 dark:text-[#B9CFC0]">Expected Appraisal: {hikePercentage}%</span>
            <span className="text-[#173D2E] dark:text-[#7FC8A4] font-mono font-bold">
              ₹{projectedIncome.toLocaleString('en-IN')}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={hikePercentage}
            onChange={(e) => setHikePercentage(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, #1E4D3B 0%, #1E4D3B ${(hikePercentage / 50) * 100}%, rgba(148, 163, 184, 0.2) ${(hikePercentage / 50) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#1E4D3B] transition-all"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>0% (Same)</span>
            <span>25% (Hike)</span>
            <span>50% (Promo)</span>
          </div>
        </div>

        {/* Extra Investment Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-600 dark:text-[#B9CFC0]">Additional Investment (NPS/ELSS)</span>
            <span className="text-[#1E4D3B] dark:text-[#F5A524] font-mono font-bold">
              ₹{extraInvestment.toLocaleString('en-IN')}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="200000"
            step="5000"
            value={extraInvestment}
            onChange={(e) => setExtraInvestment(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, #D97706 0%, #D97706 ${(extraInvestment / 200000) * 100}%, rgba(148, 163, 184, 0.2) ${(extraInvestment / 200000) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#D97706] transition-all"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>₹0</span>
            <span>₹1,00,000</span>
            <span>₹2,00,000</span>
          </div>
        </div>
      </div>

      {/* Projection Summary */}
      <div className="p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#06120C] border border-[#E7E2D7] dark:border-[#2F5D46] space-y-2 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <span className="text-slate-500">Projected CTC: </span>
            <span className="font-bold text-slate-900 dark:text-white font-mono">{inr(projectedIncome)}</span>
            <span className="text-slate-400 ml-2 font-mono">(+{inr(projectedIncome - formData.income)})</span>
          </div>
          <div className="font-mono text-slate-600 dark:text-[#B9CFC0]">
            Tax then: <span className="font-bold text-slate-900 dark:text-white">{inr(projectedBestTax)}/yr</span> ({projectedWinner})
            {' · '}In-hand <span className="font-bold text-[#1E4D3B] dark:text-[#F5A524]">{monthlyInHandChange >= 0 ? '+' : '−'}{inr(Math.abs(monthlyInHandChange))}/mo</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-t border-[#E7E2D7] dark:border-[#2F5D46] pt-2">
          <div className="text-slate-500 dark:text-[#B9CFC0]">
            {inr(extraInvestment)} extra → {inr(to80C)} in 80C + {inr(toNps)} in NPS 80CCD(1B)
            {overCaps > 0 && <> · {inr(overCaps)} caps ke upar, no deduction</>}
            <span className="block text-[10px] text-slate-400">Dono sirf Old Regime mein kaam karte hain</span>
          </div>
          <div className="text-[#1E4D3B] dark:text-[#F5A524] font-bold flex items-center gap-1 font-mono">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
            <span>Tax saving: <AnimatedCounter value={taxSavedWithExtra} />/yr</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-400">{extraSavingNote}</p>
      </div>
    </div>
  );
};
