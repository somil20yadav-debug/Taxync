import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTaxLocally,
  calculateOldRegimeTax,
  calculateNewRegimeTax,
  sanitizeTaxFormData,
  isPlausibleTaxResult,
} from '../src/utils/taxCalculations.ts';

// Sample deductions: income 18L, purana saved standardDeduction 50k
// (engine kanooni 75k lagata hai), 80C 1.5L, HRA 1L, 80D 25k.
const SAMPLE_18L = {
  income: 1800000, standardDeduction: 50000, section80C: 150000,
  hra: 100000, section80D: 25000, homeLoanInterest: 0,
  educationLoan: 0, donations: 0,
};

test('18L sample: New 1,50,800 (75k std ded) and Old 2,65,200', () => {
  const r = calculateTaxLocally(SAMPLE_18L);
  assert.equal(r.new_regime_tax, 150800);
  assert.equal(r.old_regime_tax, 265200);
  assert.equal(r.winner, 'New Regime');
  assert.equal(r.savings, 114400);
});

test('corrupt/huge standardDeduction cannot wipe New tax to 0 at 18L', () => {
  const r = calculateTaxLocally({ ...SAMPLE_18L, standardDeduction: 9999999 });
  assert.ok(r.new_regime_tax > 0, `new tax was ${r.new_regime_tax}`);
  assert.equal(sanitizeTaxFormData({ standardDeduction: 9999999 }).standardDeduction, 75000);
});

test('string/comma/NaN state is sanitised, missing fields default to 0', () => {
  const f = sanitizeTaxFormData({ income: '18,00,000', section80C: '1,50,000', hra: NaN });
  assert.equal(f.income, 1800000);
  assert.equal(f.section80C, 150000);
  assert.equal(f.hra, 0);
  assert.equal(f.section80D, 0);
  assert.deepEqual(sanitizeTaxFormData(null).income, 0);
});

test('implausible both-zero result at 18L is rejected, real one accepted', () => {
  assert.equal(isPlausibleTaxResult({ old_regime_tax: 0, new_regime_tax: 0 }, 1800000), false);
  assert.equal(isPlausibleTaxResult({ old_regime_tax: 265200, new_regime_tax: 150800 }, 1800000), true);
  assert.equal(isPlausibleTaxResult({ old_regime_tax: 0, new_regime_tax: 0 }, 1200000), true);
  assert.equal(isPlausibleTaxResult(null, 1800000), false);
  assert.equal(isPlausibleTaxResult({ old_regime_tax: 'x', new_regime_tax: 0 }, 1800000), false);
});

test('12L zero-tax rebate still works locally', () => {
  const r = calculateTaxLocally({ ...SAMPLE_18L, income: 1200000, section80C: 0, hra: 0, section80D: 0 });
  assert.equal(r.new_regime_tax, 0);
  assert.equal(r.old_regime_tax, 163800);
});

test('surcharge >50L matches backend tax_engine.py (60L HNI case)', () => {
  // Same numbers as backend/tests/test_tax_cases.py::test_hni_surcharge_calculation
  assert.equal(calculateNewRegimeTax(6000000, 75000), 1552980);
  assert.equal(calculateOldRegimeTax(6000000, 50000), 1827540);
  const r = calculateTaxLocally({ income: 6000000 });
  assert.equal(r.new_regime_tax, 1552980);
  assert.equal(r.old_regime_tax, 1827540);
});

test('standardDeduction is statutory 75000 — purana saved 50000 bhi theek ho jata hai', () => {
  assert.equal(sanitizeTaxFormData({ income: 1800000 }).standardDeduction, 75000);
  assert.equal(sanitizeTaxFormData({ income: 1800000, standardDeduction: 50000 }).standardDeduction, 75000);
  assert.equal(sanitizeTaxFormData({ income: 1800000, standardDeduction: 0 }).standardDeduction, 75000);
});

test('12.75L salary pays zero new-regime tax (12L taxable + 87A)', () => {
  assert.equal(calculateTaxLocally({ income: 1275000 }).new_regime_tax, 0);
  assert.equal(calculateNewRegimeTax(1275000, 75000), 0);
});

test('surcharge marginal relief: 50L taxable se 1 rupya upar lakhon ka jump nahi', () => {
  const at = calculateNewRegimeTax(5075000, 75000);
  const above = calculateNewRegimeTax(5075001, 75000);
  assert.ok(above - at <= 10, `${at} -> ${above}`);
  const oldAt = calculateOldRegimeTax(5050000, 50000);
  const oldAbove = calculateOldRegimeTax(5050001, 50000);
  assert.ok(oldAbove - oldAt <= 10, `${oldAt} -> ${oldAbove}`);
});

test('suggestion numbers are exact engine differences, not slab guesses', () => {
  const r = calculateTaxLocally(SAMPLE_18L);
  assert.ok(r.optimization_suggestions.some((s) => s.includes('3,66,651')), r.optimization_suggestions.join(' | '));
  assert.ok(r.optimization_suggestions.some((s) => s.includes('Corporate NPS') && s.includes('16,850')), r.optimization_suggestions.join(' | '));
  const zero = calculateTaxLocally({ income: 1000000 });
  assert.ok(!zero.optimization_suggestions.some((s) => s.includes('shield')), zero.optimization_suggestions.join(' | '));
});

test('local result carries advisor suggestions (no server wait needed)', () => {
  const r = calculateTaxLocally(SAMPLE_18L);
  assert.ok(r.optimization_suggestions.length >= 2);
  assert.ok(r.optimization_suggestions.some((s) => s.includes('Corporate NPS') && s.includes('81,000')));
  assert.ok(r.investment_suggestions.some((s) => s.includes('Nifty 50')));
});

test('advisor advice is personal: loan bhara to usi ki advice', () => {
  const edu = calculateTaxLocally({ income: 1800000, section80C: 150000, educationLoan: 120000 });
  assert.ok(edu.optimization_suggestions.some((s) => s.includes('Education Loan (Sec 80E)')), edu.optimization_suggestions.join(' | '));
  const home = calculateTaxLocally({ income: 2500000, homeLoanInterest: 320000 });
  assert.ok(home.optimization_suggestions.some((s) => s.includes('Home Loan (Sec 24b)') && s.includes('80EEA')), home.optimization_suggestions.join(' | '));
  const plain = calculateTaxLocally({ income: 1800000 });
  assert.ok(!plain.optimization_suggestions.some((s) => s.includes('Education Loan')), plain.optimization_suggestions.join(' | '));
});
