import React, { useState } from 'react';

import { Coins } from 'lucide-react';

interface WealthCompoundingCardProps {
  annualSavings: number;
}

export const WealthCompoundingCard: React.FC<WealthCompoundingCardProps> = ({ annualSavings }) => {
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(12); // 12% Nifty 50 historical average

  if (!annualSavings || annualSavings <= 0) return null;

  // Baaki jagah wala hi assumption: har mahine ki shuruaat mein
  // annualSavings/12 ka SIP, CAGR se effective monthly rate.
  const monthlyDeposit = annualSavings / 12;
  const monthlyRate = Math.pow(1 + rate / 100, 1 / 12) - 1;
  const months = years * 12;
  const futureWealth = Math.round(monthlyRate > 0
    ? monthlyDeposit * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate)
    : monthlyDeposit * months);
  const totalInvested = Math.round(monthlyDeposit * months);
  const wealthGain = futureWealth - totalInvested;

  const inCrores = (futureWealth / 10000000).toFixed(2);
  const inLakhs = (futureWealth / 100000).toFixed(1);

  return (
    <div className="bg-white dark:bg-[#173A2B] rounded-2xl p-4 sm:p-6 border border-[#E7E2D7] dark:border-[#2F5D46] shadow-sm space-y-5 transition-colors duration-300">
      <div className="flex items-center space-x-3 pb-3 border-b border-[#E7E2D7] dark:border-[#2F5D46]">
        <div className="p-2.5 bg-[#D97706]/15 text-[#1E4D3B] dark:text-[#F5A524] rounded-xl">
          <Coins className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <span>The Silent Wealth Gap</span>
            <span className="px-2 py-0.5 text-[9px] font-bold bg-[#1E4D3B]/15 text-[#173D2E] dark:text-[#7FC8A4] rounded-full">
              Opportunity Cost
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">
            What happens if you invest your annual tax savings instead of losing it?
          </p>
        </div>
      </div>

      {/* Hero Compounded Value Display */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-[#122A20] text-white border border-[#274435] shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Compounded Wealth ({years} Years @ {rate}% CAGR)
          </span>
          <div className="text-3xl sm:text-4xl font-black font-mono text-[#D97706] mt-0.5">
            {futureWealth >= 10000000 ? `₹${inCrores} Crores` : `₹${inLakhs} Lakhs`}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Investing ₹{Math.round(monthlyDeposit).toLocaleString('en-IN')} at the start of every month (₹{annualSavings.toLocaleString('en-IN')}/year of tax savings) creates <span className="text-white font-semibold">₹{(wealthGain).toLocaleString('en-IN')} in pure profit</span>, assuming {rate}% CAGR — returns are not guaranteed.
          </p>
        </div>

        <div className="text-right sm:border-l sm:border-slate-800 sm:pl-5 shrink-0">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Invested</span>
          <span className="text-sm font-bold font-mono text-white">₹{totalInvested.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
        {/* Years Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between font-semibold">
            <span className="text-slate-600 dark:text-[#B9CFC0]">Time Horizon</span>
            <span className="font-mono text-[#173D2E] dark:text-[#7FC8A4] font-bold">{years} Years</span>
          </div>
          <input
            type="range"
            min="1"
            max="30"
            step="1"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, #1E4D3B 0%, #1E4D3B ${((years - 1) / 29) * 100}%, rgba(148, 163, 184, 0.2) ${((years - 1) / 29) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#1E4D3B] transition-all"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>1 yr</span>
            <span>15 yrs</span>
            <span>30 yrs</span>
          </div>
        </div>

        {/* Expected CAGR Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between font-semibold">
            <span className="text-slate-600 dark:text-[#B9CFC0]">Expected Annual Return (CAGR)</span>
            <span className="font-mono text-[#1E4D3B] dark:text-[#F5A524] font-bold">{rate}% (CAGR)</span>
          </div>
          <input
            type="range"
            min="6"
            max="18"
            step="0.5"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, #D97706 0%, #D97706 ${((rate - 6) / 12) * 100}%, rgba(148, 163, 184, 0.2) ${((rate - 6) / 12) * 100}%, rgba(148, 163, 184, 0.2) 100%)`
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#D97706] transition-all"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>6% (FD/PPF)</span>
            <span>12% (Nifty Index)</span>
            <span>18% (Mid/Small Cap)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
