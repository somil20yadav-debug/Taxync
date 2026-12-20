import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  X,
  AlertCircle,
} from 'lucide-react';

interface SalaryBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  annualIncome: number;
  annualTax: number;
  regimeName: string;
}

export const SalaryBreakdownModal: React.FC<SalaryBreakdownModalProps> = ({
  isOpen,
  onClose,
  annualIncome,
  annualTax,
  regimeName
}) => {
  const [epfType, setEpfType] = useState<'statutory' | 'actual'>('statutory');

  if (!isOpen) return null;

  const monthlyGross = Math.round(annualIncome / 12);
  const monthlyTax = Math.round(annualTax / 12);
  const monthlyPT = 200; // Assumption only — PT is state-dependent (some states levy none)

  // Basic salary is typically 40% to 50% of gross (assumed 45%)
  const estimatedBasic = Math.round(monthlyGross * 0.45);
  // EPF statutory: 12% of basic, wage ceiling ₹15,000 -> cap ₹1,800 sirf
  // jab basic ceiling par/usse upar ho; basic kam ho to 12% of basic hi.
  const statutoryEPF = estimatedBasic >= 15000 ? 1800 : Math.round(estimatedBasic * 0.12);
  const monthlyEPF = epfType === 'statutory' ? statutoryEPF : Math.round(estimatedBasic * 0.12);

  // Headline in-hand (gross/12 - tax/12) se reconcile: EPF/PT uske baad kat-te hain
  const inHandBeforeEpfPt = monthlyGross - monthlyTax;
  const netInHand = Math.max(0, inHandBeforeEpfPt - monthlyEPF - monthlyPT);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        onClick={onClose}
        className="fixed inset-0 bg-stone-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#FFFCF5] dark:bg-[#173A2B] border border-[#E7E2D7] dark:border-[#2F5D46] rounded-t-3xl sm:rounded-2xl shadow-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#E7E2D7] dark:border-[#2F5D46] flex items-center justify-between bg-stone-50/50 dark:bg-[#06120C]/40">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#D97706]/15 text-[#1E4D3B] dark:text-[#F5A524]">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-stone-900 dark:text-white">
                  Monthly Bank Credit Breakdown
                </h3>
                <p className="text-xs text-stone-500 dark:text-[#B9CFC0]">
                  From Annual CTC to 1st of the month salary credit
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 dark:hover:text-white transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            {/* EPF Preference Selector */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-stone-100/70 dark:bg-[#06120C]/60 border border-[#E7E2D7] dark:border-[#2F5D46]">
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Employee PF (EPF) Scheme:
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setEpfType('statutory')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    epfType === 'statutory'
                      ? 'bg-[#FFFCF5] dark:bg-[#173A2B] text-[#173D2E] dark:text-[#7FC8A4] shadow-xs'
                      : 'text-stone-500 dark:text-[#B9CFC0]'
                  }`}
                >
                  Statutory (₹{statutoryEPF.toLocaleString('en-IN')}/mo)
                </button>
                <button
                  onClick={() => setEpfType('actual')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    epfType === 'actual'
                      ? 'bg-[#FFFCF5] dark:bg-[#173A2B] text-[#173D2E] dark:text-[#7FC8A4] shadow-xs'
                      : 'text-stone-500 dark:text-[#B9CFC0]'
                  }`}
                >
                  12% of Basic
                </button>
              </div>
            </div>

            {/* Waterfall Ledger Breakdown */}
            <div className="space-y-3 font-mono text-xs">
              {/* Gross salary */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 dark:bg-[#06120C]/40">
                <span className="font-sans font-medium text-stone-600 dark:text-[#B9CFC0]">
                  Gross Monthly Salary (₹{(annualIncome / 100000).toFixed(1)} LPA ÷ 12)
                </span>
                <span className="font-bold text-stone-900 dark:text-white">
                  + ₹{monthlyGross.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Tax, then headline in-hand subtotal */}
              <div className="pl-3 border-l-2 border-rose-300 dark:border-rose-800 space-y-2">
                <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
                  <span className="font-sans">
                    Income Tax (annual tax ÷ 12, {regimeName})
                  </span>
                  <span>- ₹{monthlyTax.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 dark:bg-[#06120C]/40">
                <span className="font-sans font-medium text-stone-600 dark:text-[#B9CFC0]">
                  In-Hand Before EPF &amp; PT (headline figure)
                </span>
                <span className="font-bold text-stone-900 dark:text-white">
                  ₹{inHandBeforeEpfPt.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Payroll deductions after the headline figure */}
              <div className="pl-3 border-l-2 border-rose-300 dark:border-rose-800 space-y-2">
                <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
                  <span className="font-sans">
                    Employee PF (12% of est. basic ₹{estimatedBasic.toLocaleString('en-IN')}{epfType === 'statutory' && estimatedBasic >= 15000 ? ', capped at ₹1,800' : ''})
                  </span>
                  <span>- ₹{monthlyEPF.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
                  <span className="font-sans">
                    Professional Tax (PT) — assumed, state-dependent
                  </span>
                  <span>- ₹{monthlyPT.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Net In-Hand Highlight Card */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/15 to-[#D97706]/15 border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-sans font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    Net Take-Home Bank Credit
                  </div>
                  <div className="text-[10px] font-sans text-stone-500 dark:text-[#B9CFC0] mt-0.5">
                    Amount credited to salary account on 1st of month
                  </div>
                </div>
                <div className="text-xl font-black text-emerald-600 dark:text-[#F5A524]">
                  ₹{netInHand.toLocaleString('en-IN')}
                  <span className="text-xs font-normal">/mo</span>
                </div>
              </div>
            </div>

            {/* Explanation Note */}
            <div className="p-3 bg-stone-50 dark:bg-[#06120C]/60 rounded-xl border border-[#E7E2D7] dark:border-[#2F5D46] text-[11px] text-stone-600 dark:text-[#B9CFC0] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-[#1E4D3B] shrink-0 mt-0.5" />
              <span>
                <strong>Why is this less than CTC ÷ 12?</strong> In India, CTC includes employer PF match, gratuity accrual, and variable performance bonuses not paid in monthly payroll.
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
