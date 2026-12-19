export interface TaxInput {
  income: number;
  deductions: number;
}

export interface TaxResult {
  oldRegimeTax: number;
  newRegimeTax: number;
  savings: number;
  oldRegimeBreakdown: {
    taxableIncome: number;
    tax: number;
    effectiveRate: number;
  };
  newRegimeBreakdown: {
    taxableIncome: number;
    tax: number;
    effectiveRate: number;
  };
}

export function calculateTax(input: TaxInput): TaxResult {
  const { income, deductions } = input;
  
  // Old Regime: allow standard deduction + 80C/80D/etc. via aggregated deductions
  const oldRegimeTax = calculateOldRegimeTax(income, deductions);
  
  // New Regime: standard deduction only (₹50,000 by default)
  const newRegimeTax = calculateNewRegimeTax(income, 50000);
  
  const savings = oldRegimeTax - newRegimeTax;
  
  return {
    oldRegimeTax,
    newRegimeTax,
    savings,
    oldRegimeBreakdown: {
      taxableIncome: Math.max(0, income - deductions),
      tax: oldRegimeTax,
      effectiveRate: income > 0 ? (oldRegimeTax / income) * 100 : 0
    },
    newRegimeBreakdown: {
      taxableIncome: Math.max(0, income - 50000),
      tax: newRegimeTax,
      effectiveRate: income > 0 ? (newRegimeTax / income) * 100 : 0
    }
  };
}

/**
 * Old Regime (FY 2025-26) with deductions
 * - Standard deduction: ₹50,000 for salaried
 * - Slabs: 0–2.5L: 0%, 2.5–5L: 5%, 5–10L: 20%, 10L+: 30%
 * - Section 87A rebate: 100% tax rebate if taxable <= ₹5,00,000
 * - Applies 4% cess at the end and rounds to nearest integer
 */
export function calculateOldRegimeTax(income: number, totalDeductions: number): number {
  const taxableIncome = Math.max(0, (income || 0) - (totalDeductions || 0));
  if (taxableIncome <= 500000) return 0;
  const tax = computeOldRegimeSlabTax(taxableIncome);
  return Math.round(tax * 1.04);
}

/**
 * New Regime (FY 2025-26) with standard deduction
 * - Standard deduction: ₹75,000
 * - Slabs: 0-4L: Nil, 4-8L: 5%, 8-12L: 10%, 12-16L: 15%, 16-20L: 20%, 20-24L: 25%, >24L: 30%
 * - Sec 87A rebate: Tax free up to ₹12,00,000 taxable income
 * - Marginal relief: Capped if income slightly exceeds ₹12,00,000
 * - Applies 4% cess at the end and rounds to nearest integer
 */
export function calculateNewRegimeTax(income: number, standardDeduction: number = 75000): number {
  const taxableIncome = Math.max(0, (income || 0) - (standardDeduction || 0));
  if (taxableIncome <= 1200000) return 0;
  let tax = computeNewRegimeSlabTax(taxableIncome);
  
  // Section 87A Marginal Relief
  const excess = taxableIncome - 1200000;
  if (tax > excess) {
    tax = excess;
  }
  
  return Math.round(tax * 1.04);
}

// Internal helpers: slab-wise computation without cess/rounding
function computeOldRegimeSlabTax(taxableIncome: number): number {
  if (taxableIncome <= 250000) return 0;
  if (taxableIncome <= 500000) return (taxableIncome - 250000) * 0.05;
  if (taxableIncome <= 1000000) return 12500 + (taxableIncome - 500000) * 0.20;
  return 112500 + (taxableIncome - 1000000) * 0.30;
}

function computeNewRegimeSlabTax(taxableIncome: number): number {
  const slabs = [
    { threshold: 2400000, rate: 0.30 },
    { threshold: 2000000, rate: 0.25 },
    { threshold: 1600000, rate: 0.20 },
    { threshold: 1200000, rate: 0.15 },
    { threshold: 800000, rate: 0.10 },
    { threshold: 400000, rate: 0.05 },
  ];
  let tax = 0;
  let rem = taxableIncome;
  for (const s of slabs) {
    if (rem > s.threshold) {
      tax += (rem - s.threshold) * s.rate;
      rem = s.threshold;
    }
  }
  return tax;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}
// ---------------------------------------------------------------------------
// Local fallback engine + input sanitising (bug fix: both regimes showing ₹0
// at ₹18L). Root causes found in the state flow:
//  1. calculateTax() in api.ts had NO fallback — if the API was unreachable
//     (e.g. production SPA rewrite answering /api/* with index.html) the
//     result never updated / stayed at a stale zero state.
//  2. Saved form state from localStorage was used raw, unmerged and
//     unsanitised — missing/corrupt fields (undefined, NaN, strings, or an
//     absurd standardDeduction) flowed straight into the request. The
//     backend also accepted any standard_deduction, so a huge value wiped
//     New Regime tax to ₹0 at any income.
// Fix: sanitise + clamp every numeric field, cap standard deduction at the
// statutory ₹75,000, validate the API response, and fall back to this local
// engine (mirrors backend/app/tax_engine.py) whenever the API fails or
// returns an implausible result.
// ---------------------------------------------------------------------------

export interface TaxFormLike {
  income: number;
  standardDeduction: number;
  section80C: number;
  hra: number;
  section80D: number;
  homeLoanInterest: number;
  educationLoan: number;
  donations: number;
  section80U?: string;
  royaltyIncome?: number;
  politicalDonation?: number;
  evLoanInterest?: number;
}

export const MAX_STANDARD_DEDUCTION = 75000;

function toAmount(value: unknown): number {
  if (typeof value === 'string') value = value.replace(/[₹,\s]/g, '');
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Coerce any raw/partial form object into safe numbers. Never throws. */
export function sanitizeTaxFormData(raw: unknown): TaxFormLike {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    income: toAmount(r.income),
    standardDeduction: Math.min(toAmount(r.standardDeduction), MAX_STANDARD_DEDUCTION),
    section80C: toAmount(r.section80C),
    hra: toAmount(r.hra),
    section80D: toAmount(r.section80D),
    homeLoanInterest: toAmount(r.homeLoanInterest),
    educationLoan: toAmount(r.educationLoan),
    donations: toAmount(r.donations),
    section80U: typeof r.section80U === 'string' ? r.section80U : 'none',
    royaltyIncome: toAmount(r.royaltyIncome),
    politicalDonation: toAmount(r.politicalDonation),
    evLoanInterest: toAmount(r.evLoanInterest),
  };
}

function surcharge(taxable: number, baseTax: number, isNew: boolean): number {
  if (taxable <= 5000000 || baseTax <= 0) return 0;
  if (taxable <= 10000000) return baseTax * 0.10;
  if (taxable <= 20000000) return baseTax * 0.15;
  if (taxable <= 50000000) return baseTax * 0.25;
  return baseTax * (isNew ? 0.25 : 0.37);
}

export interface LocalTaxResult {
  old_regime_tax: number;
  new_regime_tax: number;
  savings: number;
  winner: string;
  regime_comparison: string;
  optimization_suggestions: string[];
  optimization_score: number;
  used_deductions: number;
  target_deductions: number;
  investment_suggestions: string[];
  deductions_breakdown: Record<string, number>;
  computed_locally: boolean;
}

/** Mirror of backend process_tax_calculation(). Used when the API is down. */
export function calculateTaxLocally(rawForm: unknown): LocalTaxResult {
  const f = sanitizeTaxFormData(rawForm);
  const adv =
    (f.section80U === 'severe' ? 125000 : f.section80U === 'standard' ? 75000 : 0) +
    Math.min(f.royaltyIncome || 0, 300000) +
    Math.min(f.politicalDonation || 0, f.income) +
    Math.min(f.evLoanInterest || 0, 150000);
  const oldDeductions: Record<string, number> = {
    standard_deduction: 50000,
    section80C: Math.min(f.section80C, 150000),
    section80D: Math.min(f.section80D, 100000),
    hra: Math.min(f.hra, f.income * 0.5),
    home_loan_interest: Math.min(f.homeLoanInterest, 200000),
    edu_loan_interest: f.educationLoan,
    donations: f.donations,
    advanced_deductions: adv,
  };
  const totalOld = Object.values(oldDeductions).reduce((a, b) => a + b, 0);

  // Old regime (with surcharge, like backend)
  const oldTaxable = Math.max(0, f.income - totalOld);
  let oldTax = 0;
  if (oldTaxable > 500000) {
    const base = computeOldRegimeSlabTax(oldTaxable);
    oldTax = Math.round((base + surcharge(oldTaxable, base, false)) * 1.04);
  }
  // New regime (with surcharge, like backend)
  const newTaxable = Math.max(0, f.income - f.standardDeduction);
  let newTax = 0;
  if (newTaxable > 1200000) {
    let base = computeNewRegimeSlabTax(newTaxable);
    const excess = newTaxable - 1200000;
    if (base > excess) base = excess; // 87A marginal relief
    newTax = Math.round((base + surcharge(newTaxable, base, true)) * 1.04);
  }

  const winner = newTax < oldTax ? 'New Regime' : oldTax < newTax ? 'Old Regime' : 'Tie';
  const savings = Math.abs(oldTax - newTax);
  const target = 150000 + 75000 + 200000 + 50000 + Math.min(f.income * 0.4, 250000);
  return {
    old_regime_tax: oldTax,
    new_regime_tax: newTax,
    savings,
    winner,
    regime_comparison:
      winner === 'Tie'
        ? 'Both regimes result in the exact same tax liability.'
        : `${winner} saves ₹${savings.toLocaleString('en-IN')} compared to the other regime.`,
    optimization_suggestions: [],
    optimization_score: Math.min(100, Math.max(0, Math.round((totalOld / target) * 100))),
    used_deductions: Math.round(totalOld),
    target_deductions: Math.round(target),
    investment_suggestions: [],
    deductions_breakdown: oldDeductions,
    computed_locally: true,
  };
}

/**
 * Guard against impossible API results (the ₹0/₹0-at-₹18L bug): above the
 * 87A limit (₹12L taxable + ₹75k standard deduction) New Regime tax can
 * never be zero, and both taxes must be finite, non-negative numbers.
 */
export function isPlausibleTaxResult(result: unknown, income: number): boolean {
  if (!result || typeof result !== 'object') return false;
  const r = result as Record<string, unknown>;
  const oldTax = Number(r.old_regime_tax);
  const newTax = Number(r.new_regime_tax);
  if (!Number.isFinite(oldTax) || !Number.isFinite(newTax) || oldTax < 0 || newTax < 0) return false;
  if (income - MAX_STANDARD_DEDUCTION > 1200000 && newTax === 0) return false;
  return true;
}
