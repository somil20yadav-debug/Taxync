import React from 'react';
import { Lightbulb, TrendingUp, CheckCircle2 } from 'lucide-react';
import { TaxResult } from '../../api';

interface TaxAdvisorProps {
  taxResult: TaxResult | null;
  hideHeader?: boolean;
}

export const TaxAdvisor: React.FC<TaxAdvisorProps> = ({ taxResult, hideHeader = false }) => {
  if (!taxResult) return null;

  const suggestions = taxResult.optimization_suggestions || taxResult.suggestions || [];
  const investmentTips = taxResult.investment_suggestions || [];

  const content = (
    <div className="space-y-4">
      {!hideHeader && (
        <div className="flex items-center space-x-3 pb-3 border-b border-[#E7E2D7] dark:border-[#2F5D46]">
          <div className="p-2.5 bg-[#1E4D3B]/10 text-[#173D2E] dark:text-[#7FC8A4] rounded-xl">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-stone-900 dark:text-white text-base">Strategic Tax Advisor</h3>
            <p className="text-xs text-stone-500 dark:text-[#B9CFC0]">Actionable steps to legally minimize tax</p>
          </div>
        </div>
      )}

      {/* Actionable Deductions Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            Optimization Roadmap
          </div>
          <div className="grid grid-cols-1 gap-2">
            {suggestions.map((item, idx: number) => {
              const text = typeof item === 'string' ? item : item.description || item.title || '';
              return (
                <div 
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#06120C] border border-[#E7E2D7] dark:border-[#2F5D46] flex items-start gap-2.5 shadow-xs"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#1E4D3B] dark:text-[#F5A524] mt-0.5 shrink-0" />
                  <p className="text-xs text-stone-800 dark:text-stone-200 leading-relaxed font-medium">
                    {text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Wealth Creation Tips */}
      {investmentTips.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[#E7E2D7] dark:border-[#2F5D46]">
          <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-[#1E4D3B] dark:text-[#F5A524]" /> Wealth Creation Strategy
          </div>
          <div className="grid grid-cols-1 gap-2">
            {investmentTips.map((tip: string, idx: number) => (
              <div 
                key={idx}
                className="p-3.5 rounded-xl bg-[#D97706]/5 border border-[#D97706]/20 text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-medium"
              >
                {tip}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (hideHeader) {
    return content;
  }

  return (
    <div className="bg-white dark:bg-[#173A2B] rounded-2xl p-4 sm:p-6 border border-[#E7E2D7] dark:border-[#2F5D46] shadow-sm transition-colors duration-200">
      {content}
    </div>
  );
};
