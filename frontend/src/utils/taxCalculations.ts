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

/** Mirror of backend generate_suggestions() — advice bhi local, server wait nahi. */
function generateSuggestions(
  f: TaxFormLike, totalDeductions: number, isNewWinner: boolean, savings: number,
): { actionItems: string[]; wealthTips: string[] } {
  const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const actionItems: string[] = [];
  const wealthTips: string[] = [];
  const slabRate = f.income > 1500000 ? 0.312 : f.income > 1000000 ? 0.208 : 0.104;

  if (f.income <= 1200000) {
    actionItems.push(`At ${inr(f.income)} CTC, you qualify for 100% tax rebate under Section 87A (New Regime). You pay ₹0 tax without needing to lock funds in 3-year ELSS or 15-year PPF.`);
    wealthTips.push('Take advantage of the ₹12L New Regime zero-tax window by investing freely in high-growth equity mutual funds without lock-in.');
  } else if (isNewWinner) {
    const gap = Math.max(0, Math.round(savings / slabRate));
    actionItems.push(`New Regime is your clear winner, saving ${inr(savings)}. To make Old Regime break-even, you would need an extra ${inr(gap)} in eligible deductions (HRA rent or Home Loan Section 24b).`);
  } else {
    actionItems.push(`Your extensive deduction claims (${inr(totalDeductions)}) beat the New Regime slabs, securing you an effective ${inr(savings)} tax advantage in Old Regime.`);
  }

  const corpNps = Math.round(f.income * 0.45 * 0.10); // 10% of estimated basic
  actionItems.push(`Corporate NPS (Sec 80CCD(2)): Request your HR to restructure ${inr(corpNps)}/yr into Employer NPS to legally shield ${inr(corpNps * slabRate)} extra tax under both regimes.`);

  if (f.section80C < 150000 && !(f.income <= 1200000 && isNewWinner)) {
    const rem = 150000 - f.section80C;
    actionItems.push(`Section 80C Headroom: Depositing ${inr(rem)} before March 31 shields an additional ${inr(rem * slabRate)} in tax under Old Regime.`);
  }
  if (f.section80D < 25000 && !(f.income <= 1200000 && isNewWinner)) {
    actionItems.push(`Section 80D Health: Claim ${inr(25000 - f.section80D)} unutilized balance (includes up to ₹5,000 for preventive health checkups).`);
  }
  if (savings > 0) {
    const wealth15yr = Math.round((savings / 12) * ((Math.pow(1.01, 180) - 1) / 0.01) * 1.01);
    wealthTips.push(`Direct your ${inr(savings / 12)}/mo tax savings into a Nifty 50 Index SIP. In 15 years @ 12% CAGR, this compounds to ~₹${(wealth15yr / 100000).toFixed(1)} Lakhs in pure wealth.`);
  }
  return { actionItems: actionItems.slice(0, 4), wealthTips };
}

/** Mirror of backend process_tax_calculation() — yahi primary engine hai, instant. */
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
  const { actionItems, wealthTips } = generateSuggestions(f, totalOld, newTax < oldTax, savings);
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
    optimization_suggestions: actionItems,
    optimization_score: Math.min(100, Math.max(0, Math.round((totalOld / target) * 100))),
    used_deductions: Math.round(totalOld),
    target_deductions: Math.round(target),
    investment_suggestions: wealthTips,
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
