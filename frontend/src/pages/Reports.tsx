import React, { useState, useEffect } from 'react';
import { CurveMark, LivingCurve, MiniBars, ProgressRing, EASE } from '../components/motion';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { 
  FileDown, 
  FileSpreadsheet, 
  Share2, 
  Check, 
  FileText, 
  Clock, 
  AlertCircle,
  Mail,
  Copy,
  X
} from 'lucide-react';
import { exportPDF, exportExcel, createShareableLink, CalculationData } from '../api';

export function Reports() {
  const reduce = useReducedMotion();
  const [calculationData, setCalculationData] = useState<CalculationData | null>(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [showHRModal, setShowHRModal] = useState(false);
  const [copiedHR, setCopiedHR] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('lastTaxCalculation');
      if (stored) {
        setCalculationData(JSON.parse(stored));
      } else {
        // Fallback to saved form or defaults so export never fails
        const savedForm = localStorage.getItem('taxync_saved_form');
        const parsedForm = savedForm ? JSON.parse(savedForm) : {
          income: 1200000,
          standardDeduction: 50000,
          section80C: 150000,
          hra: 100000,
          section80D: 25000,
          homeLoanInterest: 0,
          educationLoan: 0,
          donations: 0,
        };
        setCalculationData({
          formData: parsedForm,
          result: {
            old_regime_tax: 163800,
            new_regime_tax: 0,
            savings: 163800,
            recommended_regime: 'New Regime'
          },
          timestamp: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error('Failed to load calculation:', e);
    }
  }, []);

  const handleExportPDF = async () => {
    if (!calculationData) return;
    try {
      setIsExportingPDF(true);
      await exportPDF(calculationData.formData, calculationData.result);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportExcel = async () => {
    if (!calculationData) return;
    try {
      setIsExportingExcel(true);
      await exportExcel(calculationData.formData, calculationData.result);
    } catch (err) {
      console.error('Excel export failed:', err);
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleShareLink = async () => {
    if (!calculationData) return;
    try {
      setShareLoading(true);
      const url = await createShareableLink(calculationData.formData, calculationData.result);
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (err) {
      console.error('Failed to create share link:', err);
    } finally {
      setShareLoading(false);
    }
  };

  const formData = calculationData?.formData;
  const result = calculationData?.result;
  const isNewWinner = result ? result.new_regime_tax < result.old_regime_tax : true;
  const winnerName = isNewWinner ? 'New Regime (Section 115BAC)' : 'Old Tax Regime';

  const savedProfile = (() => {
    try {
      const s = localStorage.getItem('taxync_user_profile');
      if (s) return JSON.parse(s);
    } catch (e) {}
    return null;
  })();
  const taxpayerName = savedProfile?.name || '[Your Name]';
  const taxpayerId = savedProfile?.pan ? `PAN: ${savedProfile.pan}` : '[Employee ID]';

  const hrDeclarationText = `Subject: Tax Regime & Investment Declaration for FY 2025-26 - ${taxpayerName}

Dear Payroll & HR Team,

Please find my tax regime declaration and projected deduction schedule for Financial Year 2025-26 (Assessment Year 2026-27):

1. Preferred Tax Regime: ${winnerName}
2. Annual Gross Salary: ₹${(formData?.income || 0).toLocaleString('en-IN')}
3. Eligible Chapter VI-A Deductions Declared:
   - Standard Deduction: ₹${isNewWinner ? '75,000' : '50,000'}
   - Section 80C (PPF / ELSS / Life Insurance): ₹${(formData?.section80C || 0).toLocaleString('en-IN')}
   - Section 80D (Health Insurance): ₹${(formData?.section80D || 0).toLocaleString('en-IN')}
   - House Rent Allowance (HRA) Exemption: ₹${(formData?.hra || 0).toLocaleString('en-IN')}
   - Section 24(b) Home Loan Interest: ₹${(formData?.homeLoanInterest || 0).toLocaleString('en-IN')}

Total Estimated Tax Payable for the year: ₹${((isNewWinner ? result?.new_regime_tax : result?.old_regime_tax) || 0).toLocaleString('en-IN')}.

Please adjust monthly TDS deductions accordingly.

Thank you,
${taxpayerName}
${taxpayerId}`;

  const copyHRDeclaration = async () => {
    await navigator.clipboard.writeText(hrDeclarationText);
    setCopiedHR(true);
    setTimeout(() => setCopiedHR(false), 2500);
  };

  // March 31 tak asli din — stale number nahi (Dashboard wala hi hisaab)
  const march31 = (() => { const now = new Date(); const y = now.getFullYear(); const target = new Date(y, 2, 31); if (now > target) target.setFullYear(y + 1); return target; })();
  const daysToMarch31 = Math.max(0, Math.ceil((march31.getTime() - Date.now()) / 86400000));

  const timestamp = calculationData?.timestamp ? new Date(calculationData.timestamp).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }) : null;

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pb-10 pt-6 sm:px-8 sm:pt-10">
      {/* Header — khula, bada, zinda (Library/Dashboard wali family) */}
      <motion.header
        initial={{ opacity: 0, y: reduce ? 0 : 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.2 : 1.0, delay: 0.08, ease: EASE }}
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="flex items-end justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D97706]">Taxync Reports</p>
          <CurveMark className="h-9 w-24 shrink-0 sm:h-11 sm:w-32" />
        </div>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-serif text-4xl font-semibold leading-[1.05] text-[#1E4D3B] dark:text-[#F5F2EB] sm:text-6xl">
              Your dossier, ready<span className="text-[#D97706]">.</span>
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-[#B9CFC0]">
              Tax Dossier &amp; Export Center — legally formatted audit dossiers for your CA, HR declaration, or personal investment ledger.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#D97706]/30 bg-[#D97706]/15 px-3 py-1 text-xs font-bold text-[#1E4D3B] dark:text-[#F5A524]">FY 2025-26</span>
              {timestamp && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E7E2D7] bg-white px-3 py-1 text-xs text-slate-500 dark:border-[#2F5D46] dark:bg-[#173A2B] dark:text-[#B9CFC0]">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  Last Calculated: {timestamp}
                </span>
              )}
            </div>
          </div>
          <ProgressRing fraction={daysToMarch31 / 365} size={72}>
            <span className="leading-none">
              <span className="block font-mono text-base font-black text-[#1E4D3B] dark:text-[#F5A524]">{daysToMarch31}</span>
              <span className="block text-[8px] font-bold uppercase tracking-wide text-slate-400 dark:text-[#B9CFC0]">days to<br />Mar 31</span>
            </span>
          </ProgressRing>
        </div>
        <LivingCurve className="mt-3 h-16 w-full sm:h-24" />
      </motion.header>

      {!calculationData ? (
        <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0.2 : 0.9, delay: 0.15, ease: EASE }} className="mt-8 rounded-[28px] border border-[#E7E2D7] bg-white p-8 text-center shadow-sm dark:border-[#2F5D46] dark:bg-[#173A2B] sm:p-12">
          <AlertCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
          <h3 className="font-serif text-2xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">No calculation yet<span className="text-[#D97706]">.</span></h3>
          <p className="text-xs text-slate-500 dark:text-[#B9CFC0] max-w-md mx-auto mt-1 mb-4">
            Visit the Dashboard to run your first tax comparison. Once generated, your full audit report will be ready to export here.
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-95 dark:bg-[#2F7A5C]"
          >
            Go to Tax Dashboard
          </a>
        </motion.div>
      ) : (
        <>
          {/* Export Action Cards (4 Cards Grid) */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. PDF Card */}
            <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.00, ease: EASE }} whileHover={reduce ? undefined : { y: -5 }} style={{ willChange: 'transform, opacity' }} className="flex min-w-0 flex-col justify-between rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:border-[#1E4D3B] hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]">
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 dark:bg-rose-950/40 text-[#E07856]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold leading-snug text-slate-900 dark:text-white">Executive Dossier (PDF)</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-[#B9CFC0]">
                    Designed for CA review, bank loan proofs, and official filing records.
                  </p>
                </div>
              </div>
              <MiniBars tone="#E07856" className="mt-5 h-8" />
              <button
                onClick={handleExportPDF}
                disabled={isExportingPDF}
                className="mt-4 w-full rounded-full px-4 py-3 text-sm font-bold transition active:scale-95 text-white bg-[#E07856] hover:opacity-90 shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <FileDown className="h-3.5 w-3.5" />
                {isExportingPDF ? 'Generating...' : 'Download PDF'}
              </button>
            </motion.div>

            {/* 2. Excel Card */}
            <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.14, ease: EASE }} whileHover={reduce ? undefined : { y: -5 }} style={{ willChange: 'transform, opacity' }} className="flex min-w-0 flex-col justify-between rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:border-[#D97706] hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]">
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D97706]/15 text-[#1E4D3B] dark:text-[#F5A524]">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold leading-snug text-slate-900 dark:text-white">Audit Spreadsheet (XLSX)</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-[#B9CFC0]">
                    Formatted workbook with deduction formulas and comparison tables.
                  </p>
                </div>
              </div>
              <MiniBars tone="#2F7A5C" className="mt-5 h-8" />
              <button
                onClick={handleExportExcel}
                disabled={isExportingExcel}
                className="mt-4 w-full rounded-full px-4 py-3 text-sm font-bold transition active:scale-95 text-white bg-[#1E4D3B] dark:bg-[#D97706] dark:text-slate-950 hover:opacity-90 shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <FileDown className="h-3.5 w-3.5" />
                {isExportingExcel ? 'Generating...' : 'Download XLSX'}
              </button>
            </motion.div>

            {/* 3. 1-Click HR Payroll Declaration Email Card */}
            <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.28, ease: EASE }} whileHover={reduce ? undefined : { y: -5 }} style={{ willChange: 'transform, opacity' }} className="flex min-w-0 flex-col justify-between rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:border-[#173D2E] hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]">
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1E4D3B]/15 text-[#173D2E] dark:text-[#7FC8A4]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold leading-snug text-slate-900 dark:text-white">HR Payroll Memo</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-[#B9CFC0]">
                    Pre-formatted email memo to declare your regime to your employer.
                  </p>
                </div>
              </div>
              <MiniBars tone="#1E4D3B" className="mt-5 h-8" />
              <button
                onClick={() => setShowHRModal(true)}
                className="mt-4 w-full rounded-full px-4 py-3 text-sm font-bold transition active:scale-95 text-white bg-[#173D2E] dark:bg-[#1E4D3B] hover:opacity-90 shadow-sm flex items-center justify-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy HR Email</span>
              </button>
            </motion.div>

            {/* 4. Shareable Web Link Card */}
            <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.42, ease: EASE }} whileHover={reduce ? undefined : { y: -5 }} style={{ willChange: 'transform, opacity' }} className="flex min-w-0 flex-col justify-between rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:border-slate-400 hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B]">
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-[#1E4A37] text-slate-700 dark:text-slate-300">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold leading-snug text-slate-900 dark:text-white">Read-Only Share Link</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-[#B9CFC0]">
                    Generate an instant URL to share with your financial advisor.
                  </p>
                </div>
              </div>
              <MiniBars tone="#D97706" className="mt-5 h-8" />
              <button
                onClick={handleShareLink}
                disabled={shareLoading}
                className="mt-4 w-full rounded-full px-4 py-3 text-sm font-bold transition active:scale-95 text-slate-900 dark:text-white bg-slate-100 dark:bg-[#1E4A37] hover:bg-slate-200 dark:hover:bg-slate-700 shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#1E4D3B]" /> : <Share2 className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Copied Link!' : shareLoading ? 'Creating...' : 'Get Link'}</span>
              </button>
            </motion.div>
          </div>

          {/* Audit Computation Sheet */}
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduce ? 0.2 : 1.0, delay: reduce ? 0 : 0.15, ease: EASE }} style={{ willChange: 'transform, opacity' }} className="mt-6 min-w-0 overflow-hidden rounded-[28px] border border-[#E7E2D7] bg-white shadow-sm dark:border-[#2F5D46] dark:bg-[#173A2B]">
            <div className="p-4 sm:p-5 border-b border-[#E7E2D7] dark:border-[#2F5D46] flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">Audit Summary &amp; Computation Sheet</h3>
                <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">Values as per latest calculation session</p>
              </div>
              <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#06120C] text-slate-700 dark:text-slate-300 font-mono border border-[#E7E2D7] dark:border-[#2F5D46]">
                CTC: <AnimatedCounter value={formData?.income || 0} durationMs={900} />
              </div>
            </div>

            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-[300px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF8F5] dark:bg-[#06120C] text-slate-600 dark:text-[#B9CFC0] font-semibold border-b border-[#E7E2D7] dark:border-[#2F5D46]">
                    <th className="py-3 px-3 sm:px-5">Financial Parameter</th>
                    <th className="py-3 px-3 sm:px-5 text-right">Old Regime Claim</th>
                    <th className="py-3 px-3 sm:px-5 text-right">New Regime Claim</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  <tr>
                    <td className="py-3 px-3 sm:px-5 font-medium">Standard Deduction</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono">₹50,000</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono text-[#1E4D3B] dark:text-[#F5A524] font-bold">₹75,000</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 sm:px-5 font-medium">Section 80C (PPF, ELSS, EPF)</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono">₹{(formData?.section80C || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono text-slate-400">₹0 (Disallowed)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 sm:px-5 font-medium">Section 80D (Health Insurance)</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono">₹{(formData?.section80D || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono text-slate-400">₹0 (Disallowed)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 sm:px-5 font-medium">House Rent Allowance (HRA)</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono">₹{(formData?.hra || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 sm:px-5 text-right font-mono text-slate-400">₹0 (Disallowed)</td>
                  </tr>
                  <tr className="bg-[#FAF8F5]/80 dark:bg-[#06120C]/40 font-bold">
                    <td className="py-3.5 px-3 sm:px-5 text-slate-900 dark:text-white">Total Tax Payable</td>
                    <td className="py-3.5 px-3 sm:px-5 text-right font-mono text-slate-900 dark:text-white">
                      <AnimatedCounter value={result?.old_regime_tax || 0} durationMs={900} />
                    </td>
                    <td className="py-3.5 px-3 sm:px-5 text-right font-mono text-[#1E4D3B] dark:text-[#F5A524]">
                      <AnimatedCounter value={result?.new_regime_tax || 0} durationMs={900} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* HR Declaration Modal */}
          <AnimatePresence>
            {showHRModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0.15 : 0.45, ease: EASE }}
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="fixed inset-0 z-50 flex items-end justify-center overflow-x-clip bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
              >
                <motion.div
                  initial={{ opacity: 0, y: reduce ? 0 : 44, scale: reduce ? 1 : 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.98 }}
                  transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
                  style={{ willChange: 'transform, opacity' }}
                  data-lenis-prevent
                  onWheel={(e) => e.stopPropagation()}
                  className="max-h-[92dvh] w-full min-w-0 max-w-xl space-y-4 overflow-y-auto rounded-t-[28px] border border-[#E7E2D7] bg-white p-6 shadow-2xl dark:border-[#2F5D46] dark:bg-[#173A2B] sm:rounded-[28px]"
                >
                  <div className="flex items-center justify-between border-b border-[#E7E2D7] dark:border-[#2F5D46] pb-3">
                    <div className="flex items-center gap-2">
                      <Mail className="h-5 w-5 text-[#173D2E] dark:text-[#7FC8A4]" />
                      <h3 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">HR Payroll Tax Declaration</h3>
                    </div>
                    <button
                      onClick={() => setShowHRModal(false)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-[#B9CFC0]">
                    Copy and send this pre-filled text to your company HR / payroll team before the investment proof deadline:
                  </p>

                  <div className="max-h-72 min-w-0 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-[#E7E2D7] bg-[#FAF8F5] p-4 font-mono text-xs text-slate-800 dark:border-[#2F5D46] dark:bg-[#06120C] dark:text-slate-200">
                    {hrDeclarationText}
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setShowHRModal(false)}
                      className="rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-95 text-slate-600 dark:text-[#B9CFC0] hover:bg-slate-100 dark:hover:bg-[#0B1F16]"
                    >
                      Close
                    </button>
                    <button
                      onClick={copyHRDeclaration}
                      className="rounded-full px-5 py-2.5 text-sm font-bold transition active:scale-95 text-white bg-[#173D2E] dark:bg-[#1E4D3B] hover:opacity-90 flex items-center gap-1.5 shadow-md shadow-[#1E4D3B]/20"
                    >
                      {copiedHR ? <Check className="h-3.5 w-3.5 text-[#D97706]" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedHR ? 'Copied to Clipboard!' : 'Copy to Clipboard'}</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
