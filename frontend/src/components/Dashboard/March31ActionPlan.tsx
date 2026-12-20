import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { TaxFormData, TaxResult } from '../../api';
import { calculateOldRegimeTax, calculateTaxLocally } from '../../utils/taxCalculations';

interface March31ActionPlanProps {
  formData: TaxFormData;
  taxResult: TaxResult | null;
  onUpdateField: (field: keyof TaxFormData, value: number) => void;
  hideHeader?: boolean;
}

export const March31ActionPlan: React.FC<March31ActionPlanProps> = ({
  formData,
  taxResult,
  onUpdateField,
  hideHeader = false
}) => {
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('taxync_march31_tasks');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [isExpanded, setIsExpanded] = useState(true);

  // Calculate days remaining to March 31
  const today = new Date();
  const currentYear = today.getFullYear();
  // Target March 31 of current FY
  const targetYear = today.getMonth() > 2 ? currentYear + 1 : currentYear;
  const deadline = new Date(targetYear, 2, 31, 23, 59, 59); // Month is 0-indexed: 2 = March
  const diffTime = Math.max(0, deadline.getTime() - today.getTime());
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const toggleTask = (taskId: string) => {
    const updated = { ...completedTasks, [taskId]: !completedTasks[taskId] };
    setCompletedTasks(updated);
    try {
      localStorage.setItem('taxync_march31_tasks', JSON.stringify(updated));
    } catch { /* ignore */ }
  };

  const c80Gap = Math.max(0, 150000 - (Number(formData.section80C) || 0));
  const d80Gap = Math.max(0, 25000 - (Number(formData.section80D) || 0));
  const hraClaimed = Number(formData.hra) || 0;

  // Approximate tax slab rate for savings estimates
  const estimatedSlabRate = (formData.income || 0) > 1500000 ? 0.312 : (formData.income || 0) > 1000000 ? 0.208 : 0.104;

  // NPS 80CCD(1B) ka asli fayda: ₹50k extra Old-Regime deduction ke baad
  // jo tax asal mein dena padega, usmein kitni kami aati hai. Best tax
  // pehle se ₹0 ho (ya New Regime phir bhi jeete) to shield ₹0 hi hai.
  const currentResult = taxResult ?? calculateTaxLocally(formData);
  const usedDeductions = currentResult.used_deductions ?? calculateTaxLocally(formData).used_deductions;
  const bestTaxNow = Math.min(currentResult.old_regime_tax, currentResult.new_regime_tax);
  const oldTaxWithNps = calculateOldRegimeTax(formData.income || 0, usedDeductions + 50000);
  const npsShield = Math.max(0, bestTaxNow - Math.min(oldTaxWithNps, currentResult.new_regime_tax));

  const tasks = [
    {
      id: 'task-80c',
      title: 'Maximize Section 80C Investment Ceiling',
      category: 'Deduction',
      isUrgent: c80Gap > 0,
      description: c80Gap > 0 
        ? `You have ₹${c80Gap.toLocaleString()} unutilized headroom. Investing in ELSS (3-yr lock-in) or PPF saves up to ₹${Math.round(c80Gap * estimatedSlabRate).toLocaleString()} in Old Regime tax.`
        : 'Section 80C limit (₹1.50 Lakh) fully utilized. No further deposit required.',
      actionLabel: c80Gap > 0 ? `+ Top-up to ₹1.5L` : undefined,
      onAction: () => onUpdateField('section80C', 150000)
    },
    {
      id: 'task-80d',
      title: 'Health Insurance & Medical Checkup (80D)',
      category: 'Health',
      isUrgent: d80Gap > 0,
      description: d80Gap > 0
        ? `You have ₹${d80Gap.toLocaleString('en-IN')} left to reach the ₹25,000 self/family Section 80D target (senior-citizen parents have a higher limit). Includes up to ₹5,000 for preventive annual health checkups for self & spouse.`
        : 'Section 80D self/family target (₹25,000) claimed.',
      actionLabel: d80Gap > 0 ? `+ Set ₹25k (self/family)` : undefined,
      onAction: () => onUpdateField('section80D', 25000)
    },
    {
      id: 'task-nps',
      title: 'Section 80CCD(1B) Tier-1 NPS Contribution',
      category: 'Retirement',
      isUrgent: npsShield > 0,
      description: npsShield > 0
        ? `Invest up to ₹50,000 exclusively in NPS Tier-1 (over & above Section 80C). At your current numbers it would cut the tax you actually pay by ₹${npsShield.toLocaleString('en-IN')} (Old Regime deduction), while compounding for retirement.`
        : `Invest up to ₹50,000 exclusively in NPS Tier-1 (over & above Section 80C). At your current numbers it saves ₹0 extra tax — ${bestTaxNow === 0 ? 'your best-regime tax is already ₹0' : 'it does not beat your current best regime'} — so treat it purely as retirement investing.`,
      actionLabel: undefined,
      onAction: undefined
    },
    {
      id: 'task-hra',
      title: 'HRA Rent Receipts & Landlord PAN Submission',
      category: 'Payroll',
      isUrgent: hraClaimed > 100000,
      description: hraClaimed > 100000
        ? `HRA exemption claimed is ₹${hraClaimed.toLocaleString('en-IN')}, so rent paid is roughly at least that much (approx.). Rent above ₹1 Lakh/yr makes Landlord's PAN and all 12 monthly rent receipts mandatory before employer cutoff.`
        : 'Submit rent agreement and rent payment receipts to employer HR portal to prevent excess TDS deduction in February/March payroll. If rent paid exceeds ₹1 Lakh/yr, Landlord PAN is mandatory too.',
      actionLabel: undefined,
      onAction: undefined
    },
    {
      id: 'task-harvest',
      title: 'Harvest ₹1.25 Lakh Tax-Free LTCG (Section 112A)',
      category: 'Capital Gains',
      isUrgent: true,
      description: `Budget 2024 offers ₹1,25,000 annual tax exemption on Long Term Capital Gains from equity & equity mutual funds. Sell and repurchase eligible holdings before March 31 to reset acquisition cost tax-free.`,
      actionLabel: undefined,
      onAction: undefined
    }
  ];

  const totalTasks = tasks.length;
  const completedCount = tasks.filter((t) => completedTasks[t.id]).length;
  const progressPercent = Math.round((completedCount / totalTasks) * 100);

  const taskList = (
    <div className="space-y-3 pt-2">
      {/* Mini Progress bar if hideHeader */}
      {hideHeader && (
        <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-[#0D2419] border border-[#E7E2D7] dark:border-[#2F5D46] flex items-center justify-between gap-3 mb-2">
          <div>
            <div className="text-xs font-bold text-stone-900 dark:text-white">
              {completedCount} of {totalTasks} Completed
            </div>
            <div className="text-[10px] text-stone-500 dark:text-[#B9CFC0]">
              {progressPercent}% Tax Readiness
            </div>
          </div>
          <div className="w-24 bg-stone-200 dark:bg-[#2F5D46] rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#1E4D3B] to-[#D97706] h-full transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {tasks.map((task) => {
        const isDone = !!completedTasks[task.id];
        return (
          <div
            key={task.id}
            className={`p-3.5 rounded-xl border transition-all duration-200 ${
              isDone
                ? 'bg-stone-50/60 dark:bg-[#06120C]/40 border-[#E7E2D7] dark:border-[#2F5D46] opacity-75'
                : 'bg-white dark:bg-[#173A2B] border-[#E7E2D7] dark:border-[#2F5D46] shadow-xs'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className={`mt-0.5 p-1 rounded-lg transition-all ${
                  isDone
                    ? 'bg-[#D97706] text-stone-900'
                    : 'text-stone-400 hover:text-stone-600 dark:hover:text-white'
                }`}
                aria-label={isDone ? 'Mark as incomplete' : 'Mark as complete'}
              >
                {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              </button>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`text-xs font-bold ${
                      isDone
                        ? 'line-through text-stone-400 dark:text-[#93AC9B]'
                        : 'text-stone-900 dark:text-white'
                    }`}
                  >
                    {task.title}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-[#06120C] text-stone-500">
                      {task.category}
                    </span>
                    {task.isUrgent && !isDone && (
                      <span className="text-[9px] uppercase tracking-wider font-black px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                        Urgent
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-stone-500 dark:text-[#B9CFC0] leading-relaxed">
                  {task.description}
                </p>

                {task.actionLabel && !isDone && (
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={task.onAction}
                      className="px-2.5 py-1 rounded-lg bg-[#1E4D3B]/10 text-[#173D2E] dark:text-[#7FC8A4] hover:bg-[#1E4D3B]/20 text-[10px] font-bold inline-flex items-center gap-1 transition-all"
                    >
                      <span>{task.actionLabel}</span>
                      <ArrowRight className="h-2.5 w-2.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (hideHeader) {
    return taskList;
  }

  return (
    <div className="bg-white dark:bg-[#173A2B] rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] p-4 sm:p-6 shadow-sm transition-all duration-300">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7E2D7] dark:border-[#2F5D46]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-xs">
            <CalendarClock className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-stone-900 dark:text-white">
                March 31 Tax-Saving Action Plan
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                {daysRemaining} Days Left
              </span>
            </div>
            <p className="text-xs text-stone-500 dark:text-[#B9CFC0] mt-0.5">
              Actionable checklist to eliminate last-minute February & March salary TDS shock
            </p>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-xs font-bold text-stone-900 dark:text-white">
              {completedCount} of {totalTasks} Completed
            </div>
            <div className="text-[10px] text-stone-500 dark:text-[#B9CFC0]">
              {progressPercent}% Tax Readiness
            </div>
          </div>
          <div className="w-16 bg-stone-100 dark:bg-[#1E4A37] rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#1E4D3B] to-[#D97706] h-full transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-xl border border-[#E7E2D7] dark:border-[#2F5D46] text-stone-500 hover:text-stone-900 dark:hover:text-white transition-all ml-1"
            aria-label="Toggle section"
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Task List */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {taskList}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
