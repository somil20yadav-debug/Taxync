// Tax engine — mirror of backend/app/tax_engine.py. Dono ka hisaab ek
// jaisa rehna chahiye (tests dono taraf same numbers assert karte hain).
// FY 2025-26 slabs, Section 87A rebate/marginal relief, surcharge >₹50L
// with marginal relief, 4% cess, Section 288B rounding (nearest ₹10).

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

/** Section 288B: tax nearest ₹10 mein round hota hai. */
function round10(n: number): number {
  return Math.round(n / 10) * 10;
}

function surchargeRate(taxable: number, isNew: boolean): number {
  if (taxable <= 5000000) return 0;
  if (taxable <= 10000000) return 0.10;
  if (taxable <= 20000000) return 0.15;
  if (taxable <= 50000000) return 0.25;
  return isNew ? 0.25 : 0.37; // >₹5cr: New capped 25%, Old 37%
}

/**
 * Base tax + surcharge + 4% cess, surcharge marginal relief ke saath:
 * threshold se just upar tax+surcharge, threshold wale tax + excess
 * income se zyada nahi ho sakta (₹1 extra income par lakhon ka jump nahi).
 */
function withSurchargeAndCess(
  taxable: number, baseTax: number, isNew: boolean, baseAt: (t: number) => number,
): number {
  const rate = surchargeRate(taxable, isNew);
  let total = baseTax * (1 + rate);
  if (rate > 0) {
    const threshold = taxable > 50000000 ? 50000000
      : taxable > 20000000 ? 20000000
      : taxable > 10000000 ? 10000000 : 5000000;
    const cap = baseAt(threshold) * (1 + surchargeRate(threshold, isNew)) + (taxable - threshold);
    total = Math.min(total, cap);
  }
  return round10(total * 1.04);
}

function oldBaseTax(taxable: number): number {
  return slabTax(taxable, [[1000000, 0.30], [500000, 0.20], [250000, 0.05]]);
}

function newBaseTax(taxable: number): number {
  let base = slabTax(taxable, [
    [2400000, 0.30], [2000000, 0.25], [1600000, 0.20],
    [1200000, 0.15], [800000, 0.10], [400000, 0.05],
  ]);
  // 87A marginal relief: base tax excess income se zyada nahi (cess uske baad)
  if (taxable > 1200000) base = Math.min(base, taxable - 1200000);
  return base;
}

/** Old Regime: slabs 0–2.5L 0%, 2.5–5L 5%, 5–10L 20%, 10L+ 30%; 87A rebate ≤₹5L taxable. */
export function calculateOldRegimeTax(income: number, totalDeductions: number): number {
  const taxable = Math.max(0, (income || 0) - (totalDeductions || 0));
  if (taxable <= 500000) return 0;
  return withSurchargeAndCess(taxable, oldBaseTax(taxable), false, oldBaseTax);
}

/** New Regime: slabs 0–4L 0%, phir 5/10/15/20/25/30% har ₹4L par; 87A rebate ≤₹12L taxable + marginal relief. */
export function calculateNewRegimeTax(income: number, standardDeduction: number = MAX_STANDARD_DEDUCTION): number {
  const taxable = Math.max(0, (income || 0) - (standardDeduction || 0));
  if (taxable <= 1200000) return 0;
  return withSurchargeAndCess(taxable, newBaseTax(taxable), true, newBaseTax);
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
 * Standard deduction user input nahi hai — New Regime mein kanooni
 * ₹75,000 fix hai. Purane saved form mein ₹50,000 pada ho to yahi
 * use theek kar deta hai (warna har user ka new tax zyada dikhta tha).
 */
export function sanitizeTaxFormData(raw: unknown): TaxFormLike {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    income: toAmount(r.income),
    standardDeduction: MAX_STANDARD_DEDUCTION,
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

/** Mirror of backend generate_suggestions() — advice bhi local, server wait nahi.
 * Shield/gap numbers guess nahi: engine se asal tax difference nikalta hai. */
function generateSuggestions(
  f: TaxFormLike, totalDeductions: number, oldTax: number, newTax: number,
): { actionItems: string[]; wealthTips: string[] } {
  const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const actionItems: string[] = [];
  const wealthTips: string[] = [];
  if (f.income <= 0) return { actionItems, wealthTips };
  const savings = Math.abs(oldTax - newTax);
  const bestTax = Math.min(oldTax, newTax);

  if (f.income - MAX_STANDARD_DEDUCTION <= 1200000) {
    actionItems.push(`At ${inr(f.income)} salary, you qualify for 100% tax rebate under Section 87A (New Regime). You pay ₹0 tax without needing to lock funds in 3-year ELSS or 15-year PPF.`);
    wealthTips.push('Take advantage of the ₹12.75L New Regime zero-tax window (₹12L taxable + ₹75,000 standard deduction) by investing freely in high-growth equity mutual funds without lock-in.');
  } else if (newTax < oldTax) {
    // Break-even: kitni extra deduction par Old tax New ke barabar hoga — binary search, slab crossing samet
    let lo = 0;
    let hi = f.income;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (calculateOldRegimeTax(f.income, totalDeductions + mid) <= newTax) hi = mid;
      else lo = mid + 1;
    }
    actionItems.push(`New Regime is your clear winner, saving ${inr(savings)}. To make Old Regime break-even, you would need an extra ${inr(lo)} in eligible deductions (HRA exemption or Home Loan Section 24b).`);
  } else if (oldTax < newTax) {
    actionItems.push(`Your eligible deduction claims (${inr(totalDeductions)}) beat the New Regime slabs, securing you an effective ${inr(savings)} tax advantage in Old Regime.`);
  } else {
    actionItems.push('Both regimes give exactly the same tax. New Regime needs no deduction proofs, so it is the simpler pick.');
  }

  // Personal advice: jo bhara, usi par baat. Shield = us deduction ke
  // bina Old tax kitna zyada hota, engine se exact.
  const shieldOf = (amount: number) =>
    amount > 0 ? oldTax - calculateOldRegimeTax(f.income, Math.max(0, totalDeductions - amount)) : 0;
  if (f.educationLoan > 0) {
    actionItems.push(`Education Loan (Sec 80E): Your ${inr(f.educationLoan)} interest has no cap and shields ${inr(shieldOf(f.educationLoan))} in Old Regime. Claimable for up to 8 years from when repayment starts — keep the bank interest certificate.`);
  }
  if (f.homeLoanInterest > 0) {
    const capped = Math.min(f.homeLoanInterest, 200000);
    actionItems.push(f.homeLoanInterest > 200000
      ? `Home Loan (Sec 24b): Interest is capped at ₹2,00,000 for a self-occupied house — ${inr(f.homeLoanInterest - 200000)} of yours gets no deduction. If this is your first affordable home, check the extra ₹1,50,000 under Sec 80EEA.`
      : `Home Loan (Sec 24b): Your ${inr(capped)} interest shields ${inr(shieldOf(capped))} in Old Regime. Principal repayment separately counts inside 80C.`);
  }
  if (f.hra > 0) {
    actionItems.push(`HRA (Sec 10(13A)): Your ${inr(Math.min(f.hra, f.income * 0.5))} exemption shields ${inr(shieldOf(Math.min(f.hra, f.income * 0.5)))} in Old Regime. Keep rent receipts and landlord PAN if rent crosses ₹1L a year.`);
  }
  if (f.donations > 0) {
    actionItems.push(`Donations (Sec 80G): ${inr(Math.min(f.donations, f.income))} claimed as eligible amount. Cash donations above ₹2,000 get no deduction — pay by UPI/bank and keep the 80G receipt.`);
  }
  if ((f.evLoanInterest || 0) > 0) {
    actionItems.push(`EV Loan (Sec 80EEB): ${inr(Math.min(f.evLoanInterest || 0, 150000))} interest claimed (cap ₹1,50,000). Only loans sanctioned between Apr 2019 and Mar 2023 qualify.`);
  }
  if (f.section80C >= 150000 && newTax > 0) {
    const npsShield80ccd = oldTax - calculateOldRegimeTax(f.income, totalDeductions + 50000);
    if (npsShield80ccd > 0) {
      actionItems.push(`80C is full — NPS (Sec 80CCD(1B)) gives an extra ₹50,000 deduction over it, shielding ${inr(npsShield80ccd)} in Old Regime.`);
    }
  }

  // Corporate NPS 80CCD(2): dono regime mein deduction. Basic = 45% CTC assumption, 10% of basic
  // (Old limit; New mein 14% tak ja sakta hai). Shield = asal best-tax difference.
  const corpNps = Math.round(f.income * 0.45 * 0.10);
  const npsShield = bestTax - Math.min(
    calculateOldRegimeTax(f.income, totalDeductions + corpNps),
    calculateNewRegimeTax(f.income - corpNps, MAX_STANDARD_DEDUCTION),
  );
  if (npsShield > 0) {
    actionItems.push(`Corporate NPS (Sec 80CCD(2)): Request your HR to restructure ${inr(corpNps)}/yr into Employer NPS (assuming basic = 45% of CTC) to shield ${inr(npsShield)} extra tax.`);
  }

  if (f.section80C < 150000 && newTax > 0) {
    const rem = 150000 - f.section80C;
    const shield = oldTax - calculateOldRegimeTax(f.income, totalDeductions + rem);
    if (shield > 0) {
      actionItems.push(`Section 80C Headroom: Depositing ${inr(rem)} before March 31 shields an additional ${inr(shield)} in tax under Old Regime.`);
    }
  }
  if (f.section80D < 25000 && newTax > 0) {
    actionItems.push(`Section 80D Health: Claim ${inr(25000 - f.section80D)} unutilized self/family balance (includes up to ₹5,000 for preventive health checkups).`);
  }
  if (savings > 0) {
    // 12% CAGR ka asal monthly rate — 1%/month 12.68% effective hota hai
    const monthlyRate = Math.pow(1.12, 1 / 12) - 1;
    const wealth15yr = Math.round((savings / 12) * ((Math.pow(1 + monthlyRate, 180) - 1) / monthlyRate) * (1 + monthlyRate));
    wealthTips.push(`Direct your ${inr(savings / 12)}/mo tax savings into a Nifty 50 Index SIP. In 15 years @ 12% CAGR, this compounds to ~₹${(wealth15yr / 100000).toFixed(1)} Lakhs in pure wealth.`);
  }
  return { actionItems: actionItems.slice(0, 6), wealthTips };
}

/** Mirror of backend process_tax_calculation() — yahi primary engine hai, instant. */
export function calculateTaxLocally(rawForm: unknown): LocalTaxResult {
  const f = sanitizeTaxFormData(rawForm);
  const advanced =
    (f.section80U === 'severe' ? 125000 : f.section80U === 'standard' ? 75000 : 0) +
    Math.min(f.royaltyIncome || 0, 300000, f.income) +
    Math.min(f.politicalDonation || 0, f.income) +
    Math.min(f.evLoanInterest || 0, 150000);
  const oldDeductions: Record<string, number> = {
    standard_deduction: 50000,
    section80C: Math.min(f.section80C, 150000),
    section80D: Math.min(f.section80D, 100000),
    hra: Math.min(f.hra, f.income * 0.5),
    home_loan_interest: Math.min(f.homeLoanInterest, 200000),
    edu_loan_interest: f.educationLoan,
    donations: Math.min(f.donations, f.income),
    advanced_deductions: advanced,
  };
  const totalOld = Object.values(oldDeductions).reduce((a, b) => a + b, 0);
  const oldTax = calculateOldRegimeTax(f.income, totalOld);
  const newTax = calculateNewRegimeTax(f.income, f.standardDeduction);

  const winner = newTax < oldTax ? 'New Regime' : oldTax < newTax ? 'Old Regime' : 'Tie';
  const savings = Math.abs(oldTax - newTax);
  const { actionItems, wealthTips } = generateSuggestions(f, totalOld, oldTax, newTax);
  // Target = caps ka yog: 80C 1.5L + 80D 1L + home loan 2L + std ded 50k + HRA hissa
  const target = 150000 + 100000 + 200000 + 50000 + Math.min(f.income * 0.4, 250000);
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
    optimization_score: f.income > 0
      ? Math.min(100, Math.max(0, Math.round((totalOld / target) * 100)))
      : 0,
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
