// Tax engine — mirror of backend/app/tax_engine.py. Dono ka hisaab ek
// jaisa rehna chahiye (tests dono taraf same numbers assert karte hain).
// FY 2025-26 slabs, Section 87A rebate/marginal relief, surcharge >₹50L,
// 4% cess, nearest rupee round.

export const MAX_STANDARD_DEDUCTION = 75000;

function slabTax(taxable: number, slabs: [number, number][]): number {
  let tax = 0;
  let rem = taxable;
  for (const [threshold, rate] of slabs) {
    if (rem > threshold) {
      tax += (rem - threshold) * rate;
      rem = threshold;
    }
  }
  return tax;
}

function surcharge(taxable: number, baseTax: number, isNew: boolean): number {
  if (taxable <= 5000000 || baseTax <= 0) return 0;
  if (taxable <= 10000000) return baseTax * 0.10;
  if (taxable <= 20000000) return baseTax * 0.15;
  if (taxable <= 50000000) return baseTax * 0.25;
  return baseTax * (isNew ? 0.25 : 0.37); // >₹5cr: New capped 25%, Old 37%
}

/** Old Regime: slabs 0–2.5L 0%, 2.5–5L 5%, 5–10L 20%, 10L+ 30%; 87A rebate ≤₹5L taxable. */
export function calculateOldRegimeTax(income: number, totalDeductions: number): number {
  const taxable = Math.max(0, (income || 0) - (totalDeductions || 0));
  if (taxable <= 500000) return 0;
  const base = slabTax(taxable, [[1000000, 0.30], [500000, 0.20], [250000, 0.05]]);
  return Math.round((base + surcharge(taxable, base, false)) * 1.04);
}

/** New Regime: slabs 0–4L 0%, phir 5/10/15/20/25/30% har ₹4L par; 87A rebate ≤₹12L taxable + marginal relief. */
export function calculateNewRegimeTax(income: number, standardDeduction: number = MAX_STANDARD_DEDUCTION): number {
  const taxable = Math.max(0, (income || 0) - (standardDeduction || 0));
  if (taxable <= 1200000) return 0;
  let base = slabTax(taxable, [
    [2400000, 0.30], [2000000, 0.25], [1600000, 0.20],
    [1200000, 0.15], [800000, 0.10], [400000, 0.05],
  ]);
  base = Math.min(base, taxable - 1200000); // 87A marginal relief
  return Math.round((base + surcharge(taxable, base, true)) * 1.04);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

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

function toAmount(value: unknown): number {
  if (typeof value === 'string') value = value.replace(/[₹,\s]/g, '');
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Raw/partial form ko safe numbers mein badlo, kabhi throw nahi.
 * Saved state corrupt ho to missing fields calculation zero na kar dein —
 * standardDeduction missing ho to backend default ₹75,000, zyada ho to cap.
 */
export function sanitizeTaxFormData(raw: unknown): TaxFormLike {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    income: toAmount(r.income),
    standardDeduction: r.standardDeduction == null || r.standardDeduction === ''
      ? MAX_STANDARD_DEDUCTION
      : Math.min(toAmount(r.standardDeduction), MAX_STANDARD_DEDUCTION),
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

/** Mirror of backend process_tax_calculation(). API down ho to ye chalta hai. */
export function calculateTaxLocally(rawForm: unknown): LocalTaxResult {
  const f = sanitizeTaxFormData(rawForm);
  const advanced =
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
    advanced_deductions: advanced,
  };
  const totalOld = Object.values(oldDeductions).reduce((a, b) => a + b, 0);
  const oldTax = calculateOldRegimeTax(f.income, totalOld);
  const newTax = calculateNewRegimeTax(f.income, f.standardDeduction);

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
 * Impossible API result roko (₹0/₹0-at-₹18L bug): 87A limit ke upar
 * New Regime tax zero ho hi nahi sakta, aur dono tax finite ≥0 hon.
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
