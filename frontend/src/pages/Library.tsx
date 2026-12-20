import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CurveMark, LivingCurve, MiniBars, EASE } from '../components/motion';
import {
  Search, ChevronDown, Lightbulb, TrendingUp, PiggyBank, Home,
  HeartPulse, GraduationCap, Wallet
} from 'lucide-react';

interface TaxLawItem {
  id: string;
  section: string;
  title: string;
  category: 'Capital Gains' | 'Investment' | 'Health' | 'Housing' | 'Education' | 'Salary Allowances';
  humanExplanation: string;
  realWorldExample: string;
  maxLimit: string;
  maxTaxSaved: string;
  appliesTo: 'Old Regime Only' | 'Both Regimes' | 'New Regime Only';
}

const TAX_LIBRARY: TaxLawItem[] = [
  // 1. CAPITAL GAINS
  {
    id: '112a',
    section: 'Section 112A',
    title: 'Long-Term Capital Gains (LTCG) on Equity & Mutual Funds',
    category: 'Capital Gains',
    humanExplanation: 'Profits from listed equity shares and equity mutual funds held for more than 12 months. Taxed at 12.5% strictly on gains exceeding ₹1,25,000 per financial year (Budget 2024 revised).',
    realWorldExample: 'Aman sells equity mutual fund units held for 2 years and makes a profit of ₹2,00,000. The first ₹1,25,000 is completely TAX-FREE. The remaining ₹75,000 is taxed at 12.5% = ₹9,375 total tax.',
    maxLimit: '₹1,25,000 Exemption / Year',
    maxTaxSaved: '₹15,625 Tax-Free Benefit',
    appliesTo: 'Both Regimes',
  },
  {
    id: '111a',
    section: 'Section 111A',
    title: 'Short-Term Capital Gains (STCG) on Equity & Stocks',
    category: 'Capital Gains',
    humanExplanation: 'Profits from equity shares or equity funds held for less than 12 months. Taxed at a flat concessional rate of 20% regardless of your personal income tax bracket.',
    realWorldExample: 'Priya buys shares for ₹1,00,000 and sells them after 4 months for ₹1,50,000 (profit of ₹50,000). She pays a flat 20% STCG tax = ₹10,000, even if her salary falls in the 30% tax bracket.',
    maxLimit: 'No Upper Limit',
    maxTaxSaved: '10% vs 30% Slab Rate',
    appliesTo: 'Both Regimes',
  },
  {
    id: 'tlh',
    section: 'Tax-Loss Harvesting',
    title: 'Year-End Capital Gains Offsetting Strategy',
    category: 'Capital Gains',
    humanExplanation: 'Selling loss-making stocks or funds before March 31 to offset against realized capital gains. Short-term losses can offset both STCG and LTCG, reducing total tax liability to zero.',
    realWorldExample: 'Vikram realized ₹1,00,000 in short-term profit. He also has an unrealized loss of ₹60,000 in another stock. By booking that loss before March 31, his taxable net gain drops to ₹40,000, saving ₹12,000 in tax.',
    maxLimit: 'Carry forward up to 8 years',
    maxTaxSaved: 'Dynamic Tax Deduction',
    appliesTo: 'Both Regimes',
  },
  {
    id: '50aa',
    section: 'Section 50AA',
    title: 'Debt Mutual Funds & Fixed Deposits Taxation',
    category: 'Capital Gains',
    humanExplanation: 'Specified mutual funds having less than 35% in domestic equities are treated as short-term capital gains and taxed at your applicable personal income tax slab rate.',
    realWorldExample: 'Karan earns ₹15 LPA (in 20% slab) and makes ₹50,000 profit from a Liquid Debt Fund. That ₹50,000 is added directly to his annual taxable income and taxed at his slab rate.',
    maxLimit: 'Taxed at Slab Rate',
    maxTaxSaved: 'Indexed under pre-2023',
    appliesTo: 'Both Regimes',
  },
  {
    id: '54f',
    section: 'Section 54F',
    title: 'Capital Gains Exemption on Long-Term Asset Sale',
    category: 'Capital Gains',
    humanExplanation: 'Exemption from LTCG tax on sale of any capital asset (land, commercial property, shares, gold) if net sale proceeds are reinvested into purchasing or constructing a residential house.',
    realWorldExample: 'Ananya sells ancestral land and realizes ₹50 Lakhs LTCG. By purchasing a residential apartment within 2 years, her entire ₹50 Lakhs capital gain is 100% tax-free under Section 54F.',
    maxLimit: 'Capped at ₹10 Crores (Budget 2023)',
    maxTaxSaved: '100% Capital Gains Relief',
    appliesTo: 'Both Regimes',
  },
  {
    id: '54ec',
    section: 'Section 54EC',
    title: 'Capital Gains Tax-Saving Bonds (NHAI / REC / PFC)',
    category: 'Capital Gains',
    humanExplanation: 'Exemption on long-term capital gains arising from the sale of land or building if invested within 6 months into notified government infrastructure bonds having a 5-year lock-in.',
    realWorldExample: 'Ramesh sells a commercial plot with ₹40 Lakhs long-term capital gain. He invests ₹40 Lakhs into NHAI 54EC bonds within 6 months, avoiding ₹5 Lakhs in capital gains tax.',
    maxLimit: '₹50,00,000 per financial year',
    maxTaxSaved: 'Up to ₹6,25,000 (at 12.5%)',
    appliesTo: 'Both Regimes',
  },

  // 2. INVESTMENT & RETIREMENT
  {
    id: '80c',
    section: 'Section 80C',
    title: 'Life Insurance, PPF, ELSS, EPF, Home Loan Principal',
    category: 'Investment',
    humanExplanation: 'The most widely used tax shelter. Invest in Public Provident Fund, Equity Linked Saving Schemes (ELSS), EPF, or term life insurance to directly reduce gross taxable income.',
    realWorldExample: 'Rohan earns ₹15 LPA under Old Regime. He deposits ₹1.5L across PPF and ELSS. His taxable income reduces from ₹15L to ₹13.5L, directly saving ₹46,800 in cash taxes.',
    maxLimit: '₹1,50,000 per year',
    maxTaxSaved: 'Up to ₹46,800',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80ccd1b',
    section: 'Section 80CCD(1B)',
    title: 'National Pension System (NPS) Tier-1 Additional Relief',
    category: 'Investment',
    humanExplanation: 'An exclusive ₹50,000 deduction strictly OVER AND ABOVE the ₹1.5L Section 80C ceiling for investing in the government NPS retirement pension fund.',
    realWorldExample: 'Sneha maxes out 80C with ₹1.5L, and additionally contributes ₹50,000 to NPS Tier-1. In the 30% tax bracket, this extra deposit saves her an additional ₹15,600 in tax.',
    maxLimit: '₹50,000 per year',
    maxTaxSaved: 'Up to ₹15,600',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80ccd2',
    section: 'Section 80CCD(2)',
    title: 'Employer Contribution to Corporate NPS (Available in Both Regimes!)',
    category: 'Investment',
    humanExplanation: 'Contribution by your employer to your NPS account (up to 14% of basic salary for government, 10% for private companies). Crucially, this deduction is ALLOWED IN BOTH OLD AND NEW REGIMES!',
    realWorldExample: 'Aditya asks his company to restructure ₹1,00,000 of his CTC into Corporate NPS. In the New Regime, this ₹1,00,000 is deducted from taxable salary, saving him ₹20,000+ in tax.',
    maxLimit: 'Up to 14% of Basic Salary',
    maxTaxSaved: 'Up to ₹93,600 (30% slab)',
    appliesTo: 'Both Regimes',
  },
  {
    id: '87a',
    section: 'Section 87A',
    title: 'Full Tax Rebate for Salaried Individuals (FY 2025-26)',
    category: 'Investment',
    humanExplanation: 'Under the New Regime (FY 2025-26), anyone earning a taxable income up to ₹12,00,000 pays ZERO tax thanks to the enhanced ₹60,000 Section 87A rebate.',
    realWorldExample: 'Raj earns ₹12,00,000 CTC. With the ₹75,000 standard deduction, his taxable income is ₹11.25L. The calculated slab tax is ₹52,500. Section 87A gives a ₹52,500 credit, making final tax ₹0!',
    maxLimit: '₹12,00,000 Tax-Free Base',
    maxTaxSaved: '100% Tax Waiver (₹60,000)',
    appliesTo: 'Both Regimes',
  },
  {
    id: '80tta_ttb',
    section: 'Section 80TTA / 80TTB',
    title: 'Savings Account & Senior Citizen Bank Deposit Interest',
    category: 'Investment',
    humanExplanation: 'Deduction on interest earned from savings bank accounts (up to ₹10,000 under 80TTA for individuals). For senior citizens, Section 80TTB allows up to ₹50,000 interest from savings AND fixed deposits.',
    realWorldExample: 'Suresh earns ₹8,500 interest from his SBI savings account. Under Section 80TTA, the entire ₹8,500 is completely tax-free.',
    maxLimit: '₹10,000 (General) / ₹50,000 (Seniors)',
    maxTaxSaved: 'Up to ₹15,600',
    appliesTo: 'Old Regime Only',
  },

  // 3. HOUSING & PROPERTY
  {
    id: '10_13a',
    section: 'Section 10(13A)',
    title: 'House Rent Allowance (HRA) Exemption',
    category: 'Housing',
    humanExplanation: 'Exemption on actual rent paid if living in rented accommodation. Calculated as the least of: actual HRA received, 50% basic salary (metro) or 40% (non-metro), or rent paid minus 10% basic.',
    realWorldExample: 'Deepak earns basic salary ₹60,000/mo and pays ₹25,000/mo rent in Bengaluru (Metro). His eligible HRA exemption calculates to ₹19,000/mo (₹2,28,000/year tax-free).',
    maxLimit: 'Least of 3 Legal Limits',
    maxTaxSaved: 'Up to ₹1,00,000+',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '24b',
    section: 'Section 24(b)',
    title: 'Home Loan Interest on Self-Occupied House',
    category: 'Housing',
    humanExplanation: 'Deduction for interest portion repaid on a housing loan taken to purchase or construct a self-occupied residential property.',
    realWorldExample: 'Sunil pays ₹2.4 Lakhs in interest towards his housing loan this financial year. Under Section 24(b), he deducts the statutory maximum of ₹2,00,000, saving ₹62,400 in tax.',
    maxLimit: '₹2,00,000 per year',
    maxTaxSaved: 'Up to ₹62,400',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80eea',
    section: 'Section 80EEA',
    title: 'First-Time Homebuyer Affordable Housing Interest',
    category: 'Housing',
    humanExplanation: 'Additional deduction of up to ₹1,50,000 on home loan interest strictly over and above the ₹2,00,000 limit of Section 24(b) for first-time buyers of affordable housing (stamp value up to ₹45L).',
    realWorldExample: 'Gaurav bought his first flat and pays ₹3,20,000 interest. He claims ₹2,00,000 under Section 24(b) and the remaining ₹1,20,000 under Section 80EEA, claiming ₹3.2L total deduction!',
    maxLimit: '₹1,50,000 additional relief',
    maxTaxSaved: 'Up to ₹46,800',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80gg',
    section: 'Section 80GG',
    title: 'Rent Paid Deduction when HRA is NOT Provided',
    category: 'Housing',
    humanExplanation: 'Designed for freelancers, self-employed consultants, or employees who do NOT receive House Rent Allowance from their employer but pay rent for their residence.',
    realWorldExample: 'Divya is a freelance designer paying ₹18,000/month rent. Her clients do not provide HRA. Under Section 80GG, she claims up to ₹5,000/month (₹60,000/year) as a tax deduction.',
    maxLimit: '₹60,000 per year (₹5,000/mo)',
    maxTaxSaved: 'Up to ₹18,720',
    appliesTo: 'Old Regime Only',
  },

  // 4. HEALTH & FAMILY
  {
    id: '80d',
    section: 'Section 80D',
    title: 'Health Insurance Premiums & Preventive Health Checkups',
    category: 'Health',
    humanExplanation: 'Premiums paid for Mediclaim for self, spouse, and kids (up to ₹25,000) plus parents (up to ₹50,000 if senior citizens). Includes ₹5,000 for annual health checkups.',
    realWorldExample: 'Amit pays ₹22,000 health insurance for his family and ₹45,000 for his senior citizen father. He claims ₹67,000 under Section 80D, saving ₹20,904 in tax.',
    maxLimit: '₹25,000 to ₹1,00,000',
    maxTaxSaved: 'Up to ₹31,200',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80dd',
    section: 'Section 80DD',
    title: 'Maintenance & Medical Treatment of Disabled Dependent',
    category: 'Health',
    humanExplanation: 'Fixed deduction for expenses incurred on medical treatment, training, rehabilitation, or specialized insurance for a dependent family member with a disability.',
    realWorldExample: 'Manish supports his sibling who has an 80% severe disability certificate. He claims a flat statutory deduction of ₹1,25,000 without submitting individual hospital bills.',
    maxLimit: '₹75,000 (Standard) / ₹1,25,000 (Severe)',
    maxTaxSaved: 'Up to ₹39,000',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80ddb',
    section: 'Section 80DDB',
    title: 'Medical Treatment for Specified Critical Illnesses',
    category: 'Health',
    humanExplanation: 'Deduction for actual medical expenses incurred for treatment of specified diseases (Cancer, Chronic Renal Failure, Parkinson’s, Neurological diseases) for self or dependents.',
    realWorldExample: 'Nitin spends ₹1,40,000 on chemotherapy for his senior citizen mother. Under Section 80DDB, he claims the maximum allowable deduction of ₹1,00,000, saving ₹31,200 in tax.',
    maxLimit: '₹40,000 (General) / ₹1,00,000 (Seniors)',
    maxTaxSaved: 'Up to ₹31,200',
    appliesTo: 'Old Regime Only',
  },

  // 5. EDUCATION & GREEN
  {
    id: '80e',
    section: 'Section 80E',
    title: 'Higher Education Loan Interest Deduction',
    category: 'Education',
    humanExplanation: '100% tax deduction on the full interest repaid on an education loan for higher studies (India or abroad) for self, spouse, or children for up to 8 consecutive financial years.',
    realWorldExample: 'Meera took an education loan for her Masters abroad. This year she paid ₹1,20,000 in interest. The entire ₹1,20,000 is 100% tax-deductible with no upper cap!',
    maxLimit: 'No Upper Ceiling (100% Interest)',
    maxTaxSaved: '100% of Interest Paid',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '80eeb',
    section: 'Section 80EEB',
    title: 'Electric Vehicle (EV) Loan Interest Deduction',
    category: 'Education',
    humanExplanation: 'Tax deduction on interest paid on a loan taken to purchase an electric four-wheeler or two-wheeler for personal use, incentivizing green mobility.',
    realWorldExample: 'Kunal takes a car loan to purchase a Tata Nexon EV. He pays ₹85,000 in interest during the financial year. Under Section 80EEB, he deducts the full ₹85,000 from his taxable income.',
    maxLimit: '₹1,50,000 per financial year',
    maxTaxSaved: 'Up to ₹46,800',
    appliesTo: 'Old Regime Only',
  },

  // 6. SALARY ALLOWANCES & EXEMPTIONS
  {
    id: '16_ia',
    section: 'Section 16(ia)',
    title: 'Standard Deduction for Salaried Employees',
    category: 'Salary Allowances',
    humanExplanation: 'Automatic statutory deduction available to all salaried taxpayers without requiring any investment proof, bills, or rent receipts. Enhanced to ₹75,000 in Budget 2024 for New Regime.',
    realWorldExample: 'An employee earning ₹10 LPA under New Regime automatically has their taxable salary reduced to ₹9,25,000 without submitting a single document to HR.',
    maxLimit: '₹75,000 (New) / ₹50,000 (Old)',
    maxTaxSaved: 'Flat Tax Base Reduction',
    appliesTo: 'Both Regimes',
  },
  {
    id: '10_10',
    section: 'Section 10(10)',
    title: 'Gratuity Exemption on Retirement or Resignation',
    category: 'Salary Allowances',
    humanExplanation: 'Gratuity received by an employee on retirement, resignation, or superannuation after completing 5 continuous years of service is completely exempt from tax up to ₹20 Lakhs.',
    realWorldExample: 'After 12 years of corporate service, Tarun resigns and receives ₹14 Lakhs gratuity from his employer. Under Section 10(10), the entire ₹14 Lakhs is 100% tax-free.',
    maxLimit: '₹20,00,000 Lifetime Limit',
    maxTaxSaved: 'Up to ₹6,24,000',
    appliesTo: 'Both Regimes',
  },
  {
    id: '80g',
    section: 'Section 80G',
    title: 'Donations to Charitable Relief Funds & NGOs',
    category: 'Salary Allowances',
    humanExplanation: 'Tax deduction on donations made to approved charitable trusts, PM National Relief Fund, or scientific research organizations. Eligible for 50% or 100% deduction.',
    realWorldExample: 'Pooja donates ₹50,000 via online banking to the Prime Minister’s National Relief Fund. Under Section 80G (100% category), she claims the entire ₹50,000 as a deduction.',
    maxLimit: 'Up to 10% of Adjusted Gross Income',
    maxTaxSaved: 'Up to ₹15,600',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '115bac',
    section: 'Section 115BAC',
    title: 'New Tax Regime — The Default Regime',
    category: 'Salary Allowances',
    humanExplanation: 'Since FY 2023-24 the New Regime is the default: lower slab rates, ₹75,000 standard deduction and Section 87A rebate up to ₹12L taxable income, but most deductions (80C, HRA, 80D) are not available. Employer NPS 80CCD(2) still works. You can opt out to Old Regime if deductions beat it.',
    realWorldExample: 'Meera earns ₹15L with no investments. New Regime tax is ₹97,500. In Old Regime with only standard deduction she would pay ₹2,57,400 — the default regime saves her ₹1,59,900.',
    maxLimit: 'Slabs from ₹4L, 30% above ₹24L',
    maxTaxSaved: 'Depends on income',
    appliesTo: 'New Regime Only',
  },
  {
    id: '80u',
    section: 'Section 80U',
    title: 'Disability Deduction for Self',
    category: 'Health',
    humanExplanation: 'A resident individual with a certified disability gets a flat deduction: ₹75,000 for disability (40%+) and ₹1,25,000 for severe disability (80%+). No bills needed, just the medical certificate.',
    realWorldExample: 'Rohan has a certified 60% disability and earns ₹14L. He claims flat ₹75,000 under 80U in Old Regime, saving up to ₹23,400 in tax.',
    maxLimit: '₹75,000 / ₹1,25,000 (severe)',
    maxTaxSaved: 'Up to ₹39,000',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '10-5-lta',
    section: 'Section 10(5)',
    title: 'Leave Travel Allowance (LTA) Exemption',
    category: 'Salary Allowances',
    humanExplanation: 'LTA from your employer is tax-free for travel within India — 2 journeys in a block of 4 calendar years. Only the fare counts (economy air / AC rail), not hotels or food, and you must actually travel and submit tickets.',
    realWorldExample: 'Priya gets ₹40,000 LTA and flies Delhi–Goa with family for ₹36,000. The ₹36,000 fare is exempt under 10(5); the balance ₹4,000 is taxed as salary.',
    maxLimit: 'Actual fare, 2 journeys / 4 years',
    maxTaxSaved: 'Up to 31.2% of fare',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '10-10aa',
    section: 'Section 10(10AA)',
    title: 'Leave Encashment Exemption',
    category: 'Salary Allowances',
    humanExplanation: 'Encashing unused leave at retirement or resignation is partly tax-free for non-government employees: the least of actual amount received, 10 months average salary, leave credit value, and the ₹25,00,000 lifetime cap.',
    realWorldExample: 'After 20 years, Verma receives ₹18L leave encashment. It is within the ₹25L cap and other limits, so the full ₹18L is exempt.',
    maxLimit: '₹25,00,000 lifetime cap',
    maxTaxSaved: 'Up to ₹7,80,000',
    appliesTo: 'Both Regimes',
  },
  {
    id: '44ada',
    section: 'Section 44ADA',
    title: 'Presumptive Taxation for Professionals & Freelancers',
    category: 'Investment',
    humanExplanation: 'Freelancers and notified professionals (IT, consultants, doctors, lawyers) with receipts up to ₹75L (cash receipts under 5%) can declare just 50% of receipts as profit — no books, no expense bills. Tax applies only on that half.',
    realWorldExample: 'Freelance designer Arjun bills ₹30L in a year. Under 44ADA his taxable profit is ₹15L, and New Regime tax is about ₹1,09,200 instead of tax on the full ₹30L.',
    maxLimit: 'Receipts up to ₹75L',
    maxTaxSaved: 'Tax on half the receipts',
    appliesTo: 'Both Regimes',
  },
  {
    id: '56-2-x',
    section: 'Section 56(2)(x)',
    title: 'Tax on Gifts Received',
    category: 'Investment',
    humanExplanation: 'Money or property received as gift above ₹50,000 in a year is taxed as income — except from relatives, on marriage, under a will, or from specified trusts. The ₹50,000 limit is for the whole year combined, not per gift.',
    realWorldExample: 'Kavita receives ₹80,000 from a friend (not a relative). The full ₹80,000 is added to her income. The same amount from her father would be fully exempt.',
    maxLimit: '₹50,000/year tax-free',
    maxTaxSaved: 'Relative gifts fully exempt',
    appliesTo: 'Both Regimes',
  },
  {
    id: '54',
    section: 'Section 54',
    title: 'Reinvest House Sale Gains in Another House',
    category: 'Capital Gains',
    humanExplanation: 'Long-term capital gain from selling a residential house is exempt if you buy/build another residential house in India within the time limit. Deduction is capped at ₹10 crore; if the gain is up to ₹2 crore, you can once in a lifetime buy two houses.',
    realWorldExample: 'Sharma sells his flat with ₹60L long-term gain and buys another flat for ₹90L within 2 years. The full ₹60L gain is exempt under Section 54.',
    maxLimit: '₹10 crore deduction cap',
    maxTaxSaved: 'Up to 12.5% of gain',
    appliesTo: 'Both Regimes',
  },
  {
    id: '80qqb',
    section: 'Section 80QQB',
    title: 'Royalty Income of Authors',
    category: 'Education',
    humanExplanation: 'Resident authors earning royalty from books (literary, artistic or scientific) can deduct up to ₹3,00,000 of royalty income. Lump-sum consideration for copyright assignment also qualifies within the same cap.',
    realWorldExample: 'Novelist Isha earns ₹4,50,000 in book royalties. She deducts ₹3,00,000 under 80QQB and pays tax only on the remaining ₹1,50,000 of royalty.',
    maxLimit: '₹3,00,000',
    maxTaxSaved: 'Up to ₹93,600',
    appliesTo: 'Old Regime Only',
  },
  {
    id: '234c',
    section: 'Section 234B / 234C',
    title: 'Advance Tax Interest — Pay in Instalments',
    category: 'Investment',
    humanExplanation: 'If your tax liability is ₹10,000 or more and TDS does not cover it, advance tax is due in instalments: 15% by 15 June, 45% by 15 Sept, 75% by 15 Dec, 100% by 15 March. Shortfall attracts 1% per month interest under 234C (and 234B after the year ends).',
    realWorldExample: 'Freelancer Nikhil owes ₹2,00,000 tax with no TDS. Paying it all in March instead of instalments costs him roughly ₹12,000 extra in 234C interest.',
    maxLimit: 'Instalments 15/45/75/100%',
    maxTaxSaved: 'Avoid 1%/month interest',
    appliesTo: 'Both Regimes',
  },
];

const CATEGORIES = ['All', 'Capital Gains', 'Investment', 'Housing', 'Health', 'Education', 'Salary Allowances'];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Capital Gains': <TrendingUp className="h-4 w-4" />,
  'Investment': <PiggyBank className="h-4 w-4" />,
  'Housing': <Home className="h-4 w-4" />,
  'Health': <HeartPulse className="h-4 w-4" />,
  'Education': <GraduationCap className="h-4 w-4" />,
  'Salary Allowances': <Wallet className="h-4 w-4" />,
};

export function Library() {
  const reduce = useReducedMotion();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredLaws = TAX_LIBRARY.filter((law) => {
    const matchesCategory = selectedCategory === 'All' || law.category === selectedCategory;
    const q = search.toLowerCase();
    const matchesSearch =
      law.section.toLowerCase().includes(q) ||
      law.title.toLowerCase().includes(q) ||
      law.humanExplanation.toLowerCase().includes(q) ||
      law.realWorldExample.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip px-4 pb-10 pt-6 sm:px-8 sm:pt-10">
      {/* Header — khula, bada, saaf */}
      <motion.header
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-end justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D97706]">Taxync Library</p>
          <CurveMark className="h-9 w-24 shrink-0 sm:h-11 sm:w-32" />
        </div>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] text-[#1E4D3B] dark:text-[#F5F2EB] sm:text-6xl">
          Tax, understood<span className="text-[#D97706]">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-[#B9CFC0]">
          Every section in plain language — the limit, what you save, and a real example.
        </p>
        <LivingCurve className="mt-3 h-16 w-full sm:h-24" />

        {/* Bada search */}
        <motion.div transition={{ duration: 0.45, ease: EASE }} className="relative mt-5" style={{ transformOrigin: "50% 50%" }}>
          <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#1E4D3B] dark:text-[#7FC8A4]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search — 80C, HRA, NPS, 112A…"
            className="w-full rounded-full border border-[#E7E2D7] bg-white py-4 pl-14 pr-5 text-base font-medium text-slate-900 shadow-sm outline-none transition focus:border-[#1E4D3B] focus:ring-4 focus:ring-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B] dark:text-white dark:placeholder:text-[#B9CFC0]/60"
          />
        </motion.div>

        {/* Category chips — ek line, scrollable */}
        <div className="-mx-4 mt-5 flex max-w-[100vw] gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:max-w-full sm:flex-wrap sm:px-0">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const count = cat === 'All' ? TAX_LIBRARY.length : TAX_LIBRARY.filter((l) => l.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className={`relative shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors active:scale-95 ${
                  active
                    ? 'text-white'
                    : 'border border-[#E7E2D7] bg-white text-slate-600 hover:border-[#1E4D3B]/40 dark:border-[#2F5D46] dark:bg-[#173A2B] dark:text-[#B9CFC0]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="library-chip"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1E4D3B] shadow-md dark:bg-[#2F7A5C]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {CATEGORY_ICONS[cat]}
                  {cat}
                  <span className={`text-[11px] font-bold ${active ? 'text-[#F5A524]' : 'text-[#D97706]'}`}>{count}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-slate-500 dark:text-[#B9CFC0]">
          <strong className="text-[#1E4D3B] dark:text-[#F5A524]">{filteredLaws.length}</strong>{' '}
          {filteredLaws.length === 1 ? 'section' : 'sections'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ' across every category'}
          {search.trim() ? ` matching “${search.trim()}”` : ''}
        </p>
      </motion.header>

      {/* Cards — phone 1 column, stagger scroll par */}
      {filteredLaws.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mt-14 text-center"
        >
          <CurveMark className="mx-auto h-12 w-36" />
          <p className="mt-2 font-serif text-2xl text-[#1E4D3B] dark:text-[#F5F2EB]">Nothing found<span className="text-[#D97706]">.</span></p>
          <p className="mt-2 text-sm text-slate-500 dark:text-[#B9CFC0]">Try another term, like 80C or HRA.</p>
          <button
            type="button"
            onClick={() => { setSearch(''); setSelectedCategory('All'); }}
            className="mt-5 rounded-full bg-[#1E4D3B] px-5 py-2.5 text-sm font-bold text-white transition active:scale-95 dark:bg-[#2F7A5C]"
          >
            Show every section
          </button>
        </motion.div>
      ) : (
        <motion.div layout={!reduce} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredLaws.map((item, i) => {
            const isExpanded = expandedId === item.id;
            return (
              <motion.article
                key={item.id}
                layout={!reduce}
                initial={{ opacity: 0, y: reduce ? 0 : 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '80px' }}
                transition={{ duration: reduce ? 0.2 : 0.6, delay: reduce ? 0 : (i % 2) * 0.16, ease: EASE }}
                whileHover={reduce ? undefined : { y: -5 }}
                className="flex min-w-0 flex-col rounded-[28px] border border-[#E7E2D7] bg-white p-6 shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#1E4D3B]/10 dark:border-[#2F5D46] dark:bg-[#173A2B] sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#D97706]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1E4D3B]/10 text-[#1E4D3B] dark:bg-[#7FC8A4]/15 dark:text-[#7FC8A4]">
                      {CATEGORY_ICONS[item.category]}
                    </span>
                    <span className="truncate">{item.section}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    item.appliesTo === 'Both Regimes'
                      ? 'bg-[#D97706]/15 text-[#92400E] dark:text-[#F5A524]'
                      : 'bg-[#1E4D3B]/10 text-[#1E4D3B] dark:text-[#7FC8A4]'
                  }`}>
                    {item.appliesTo}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-[22px] font-semibold leading-snug text-slate-900 dark:text-white sm:text-2xl">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-[#B9CFC0]">
                  {item.humanExplanation}
                </p>

                <div className="mt-5 flex items-end justify-between gap-4">
                  <MiniBars tone="#2F7A5C" className="h-9" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-[#B9CFC0]/70">{item.category}</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-[#FAF8F5] p-4 dark:bg-[#06120C]">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Limit</div>
                    <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{item.maxLimit}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">Max saving</div>
                    <div className="mt-1 text-sm font-bold text-[#1E4D3B] dark:text-[#F5A524]">{item.maxTaxSaved}</div>
                  </div>
                </div>

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="mt-5 inline-flex items-center gap-2 self-start rounded-full border border-[#1E4D3B]/25 px-4 py-2.5 text-sm font-bold text-[#1E4D3B] transition active:scale-95 dark:border-[#7FC8A4]/40 dark:text-[#7FC8A4]"
                >
                  <Lightbulb className="h-4 w-4 text-[#D97706]" />
                  {isExpanded ? 'Hide example' : 'See a real example'}
                  <ChevronDown className={`h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key="example"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4">
                        <p className="rounded-2xl border-l-4 border-[#D97706] bg-[#D97706]/5 p-4 text-sm leading-7 text-slate-700 dark:text-slate-200">
                          {item.realWorldExample}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
