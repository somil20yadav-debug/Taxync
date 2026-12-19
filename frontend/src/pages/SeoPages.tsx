import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  calculateNewRegimeTax,
  calculateOldRegimeTax,
  formatCurrency,
} from '../utils/taxCalculations';

// ---------------------------------------------------------------------------
// Public SEO pages (English): salary-slab guides, deduction guides, FAQ.
// All tax figures are computed live from the same engine the calculator
// uses, with statutory FY 2025-26 standard deductions (New ₹75,000 /
// Old ₹50,000), so the numbers cannot drift from the code. Assumptions are
// stated on every page; nothing here is personalised tax advice.
// Meta title/description/canonical + FAQ JSON-LD are set per route.
// ---------------------------------------------------------------------------

const SITE = 'https://taxync.vercel.app';

interface Faq { q: string; a: string }

function useSeoMeta(title: string, description: string, path: string, faqs: Faq[]) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const setMeta = (selector: string, attr: string, key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
      const created = !el;
      if (!el) {
        el = document.createElement(selector.startsWith('link') ? 'link' : 'meta') as HTMLMetaElement | HTMLLinkElement;
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      const prev = el.getAttribute('content') ?? el.getAttribute('href');
      if (selector.startsWith('link')) el.setAttribute('href', value);
      else el.setAttribute('content', value);
      return () => {
        if (created) el?.remove();
        else if (prev) {
          if (selector.startsWith('link')) el?.setAttribute('href', prev);
          else el?.setAttribute('content', prev);
        }
      };
    };
    const cleanups = [
      setMeta('meta[name="description"]', 'name', 'description', description),
      setMeta('link[rel="canonical"]', 'rel', 'canonical', `${SITE}${path}`),
      setMeta('meta[property="og:title"]', 'property', 'og:title', title),
      setMeta('meta[property="og:description"]', 'property', 'og:description', description),
      setMeta('meta[property="og:url"]', 'property', 'og:url', `${SITE}${path}`),
      setMeta('meta[property="og:type"]', 'property', 'og:type', 'article'),
    ];
    let ld: HTMLScriptElement | null = null;
    if (faqs.length) {
      ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
      document.head.appendChild(ld);
    }
    return () => {
      document.title = prevTitle;
      cleanups.forEach((fn) => fn());
      ld?.remove();
    };
  }, [title, description, path, faqs]);
}

const NEW_SLABS: Array<[string, string]> = [
  ['Up to ₹4,00,000', 'Nil'],
  ['₹4,00,001 – ₹8,00,000', '5%'],
  ['₹8,00,001 – ₹12,00,000', '10%'],
  ['₹12,00,001 – ₹16,00,000', '15%'],
  ['₹16,00,001 – ₹20,00,000', '20%'],
  ['₹20,00,001 – ₹24,00,000', '25%'],
  ['Above ₹24,00,000', '30%'],
];
const OLD_SLABS: Array<[string, string]> = [
  ['Up to ₹2,50,000', 'Nil'],
  ['₹2,50,001 – ₹5,00,000', '5%'],
  ['₹5,00,001 – ₹10,00,000', '20%'],
  ['Above ₹10,00,000', '30%'],
];

// Sample Old-Regime deductions used on salary pages (stated on the page):
// ₹50,000 standard deduction + ₹1,50,000 (80C) + ₹25,000 (80D) + ₹1,00,000 HRA.
const SAMPLE_OLD_DEDUCTIONS = 325000;

const SALARY_PAGES = [
  { lakh: 10, slug: '10-lakh' },
  { lakh: 15, slug: '15-lakh' },
  { lakh: 18, slug: '18-lakh' },
  { lakh: 25, slug: '25-lakh' },
] as const;

const NAV_LINKS: Array<[string, string]> = [
  ...SALARY_PAGES.map((p) => [`/salary-tax/${p.slug}`, `Tax on ₹${p.lakh} lakh salary`] as [string, string]),
  ['/deductions/section-80c', 'Section 80C deduction'],
  ['/deductions/hra-exemption', 'HRA exemption'],
  ['/deductions/section-80d', 'Section 80D deduction'],
  ['/tax-faq', 'Income tax FAQ'],
];

const Shell: React.FC<{
  title: string; description: string; path: string; heading: string;
  intro: string; faqs: Faq[]; children: React.ReactNode;
}> = ({ title, description, path, heading, intro, faqs, children }) => {
  useSeoMeta(title, description, path, faqs);
  return (
    <main className="min-h-screen bg-[#F5F2EB] dark:bg-[#06120C] px-4 py-10 text-slate-800 dark:text-slate-100">
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3">
          <Link to="/login" className="text-sm font-bold text-[#1E4D3B] dark:text-[#F5A524]">Taxync — your tax, finally clear.</Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">{heading}</h1>
          <p className="leading-relaxed text-slate-600 dark:text-[#B9CFC0]">{intro}</p>
        </header>
        {children}
        {faqs.length > 0 && (
          <section aria-label="Frequently asked questions" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">Frequently asked questions</h2>
            {faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] bg-white dark:bg-[#173A2B] p-4">
                <h3 className="font-bold">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#B9CFC0]">{f.a}</p>
              </div>
            ))}
          </section>
        )}
        <nav aria-label="More tax guides" className="space-y-2 border-t border-[#E7E2D7] dark:border-[#2F5D46] pt-6">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">More tax guides</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {NAV_LINKS.filter(([href]) => href !== path).map(([href, label]) => (
              <li key={href}><Link className="font-semibold text-[#1E4D3B] dark:text-[#F5A524] underline-offset-2 hover:underline" to={href}>{label}</Link></li>
            ))}
          </ul>
          <p className="pt-2 text-sm">
            <Link to="/login" className="font-bold text-[#1E4D3B] dark:text-[#F5A524]">Compare both regimes on your own salary with the Taxync calculator →</Link>
          </p>
        </nav>
        <footer className="text-xs leading-relaxed text-slate-400">
          Figures are for FY 2025-26 (AY 2026-27), resident salaried individuals below 60, including 4% health
          and education cess, before surcharge. This page is general information, not personalised tax advice —
          check the Income Tax Department website or a tax professional for your situation.
        </footer>
      </article>
    </main>
  );
};

const SlabTable: React.FC<{ caption: string; rows: Array<[string, string]> }> = ({ caption, rows }) => (
  <div className="overflow-x-auto rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] bg-white dark:bg-[#173A2B]">
    <table className="w-full text-sm">
      <caption className="px-4 pt-3 text-left font-bold">{caption}</caption>
      <thead><tr className="text-left text-slate-400"><th className="px-4 py-2">Taxable income</th><th className="px-4 py-2">Rate</th></tr></thead>
      <tbody>
        {rows.map(([range, rate]) => (
          <tr key={range} className="border-t border-[#E7E2D7] dark:border-[#2F5D46]">
            <td className="px-4 py-2">{range}</td><td className="px-4 py-2 font-mono font-bold">{rate}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const P: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="leading-relaxed text-slate-600 dark:text-[#B9CFC0]">{children}</p>
);
const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="font-serif text-2xl font-semibold text-[#1E4D3B] dark:text-[#F5F2EB]">{children}</h2>
);

function salaryFaqs(lakh: number, newTax: number, oldTax: number): Faq[] {
  const winner = newTax <= oldTax ? 'New Regime' : 'Old Regime';
  return [
    {
      q: `How much tax do I pay on a ₹${lakh} lakh salary in FY 2025-26?`,
      a: `With the assumptions on this page (New Regime standard deduction ₹75,000; Old Regime deductions of ₹3,25,000 including 80C, 80D and HRA), tax is ${formatCurrency(newTax)} under the New Regime and ${formatCurrency(oldTax)} under the Old Regime, including 4% cess. Your actual tax depends on your salary structure and deductions.`,
    },
    {
      q: `Which regime is better at ₹${lakh} lakh — old or new?`,
      a: `On these assumptions the ${winner} is cheaper by ${formatCurrency(Math.abs(oldTax - newTax))}. The Old Regime only wins if your eligible deductions (HRA, 80C, 80D, home-loan interest and others) are large enough to offset its higher slab rates.`,
    },
    {
      q: 'Is the Section 87A rebate included in these numbers?',
      a: 'Yes. Under the New Regime, taxable income up to ₹12,00,000 gets a Section 87A rebate (up to ₹60,000), which can bring tax to zero; marginal relief applies just above ₹12 lakh. Under the Old Regime the rebate applies up to ₹5,00,000 of taxable income.',
    },
    {
      q: 'Does this include PF, professional tax or other salary deductions?',
      a: 'No. These figures are income tax only, on gross salary. Employee PF, professional tax and similar payroll deductions reduce your take-home pay separately and are not part of this calculation.',
    },
  ];
}

export const SalaryTaxPage: React.FC<{ lakh: number }> = ({ lakh }) => {
  const income = lakh * 100000;
  const newTax = calculateNewRegimeTax(income, 75000);
  const oldTax = calculateOldRegimeTax(income, SAMPLE_OLD_DEDUCTIONS);
  const slug = SALARY_PAGES.find((p) => p.lakh === lakh)?.slug ?? `${lakh}-lakh`;
  const monthlyInHand = Math.round((income - Math.min(newTax, oldTax)) / 12);
  return (
    <Shell
      title={`Tax on ₹${lakh} Lakh Salary FY 2025-26: Old vs New Regime | Taxync`}
      description={`Income tax on a ₹${lakh} lakh salary in FY 2025-26: ${formatCurrency(newTax)} under the New Regime vs ${formatCurrency(oldTax)} under the Old Regime (sample deductions), slab tables, Section 87A rebate and FAQs.`}
      path={`/salary-tax/${slug}`}
      heading={`Tax on a ₹${lakh} lakh salary (FY 2025-26)`}
      intro={`On a gross salary of ${formatCurrency(income)}, the New Regime tax is ${formatCurrency(newTax)} and the Old Regime tax is ${formatCurrency(oldTax)} with the sample deductions below — a difference of ${formatCurrency(Math.abs(oldTax - newTax))} a year. Here is exactly how both numbers are worked out.`}
      faqs={salaryFaqs(lakh, newTax, oldTax)}
    >
      <section className="grid gap-4 sm:grid-cols-2">
        {[
          ['New Regime', newTax, 'Standard deduction ₹75,000. Most deductions (80C, HRA, 80D) are not available.'],
          ['Old Regime', oldTax, 'Sample deductions ₹3,25,000: ₹50,000 standard deduction + ₹1,50,000 Section 80C + ₹25,000 Section 80D + ₹1,00,000 HRA exemption.'],
        ].map(([name, tax, note]) => (
          <div key={name as string} className="rounded-2xl border border-[#E7E2D7] dark:border-[#2F5D46] bg-white dark:bg-[#173A2B] p-5">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">{name}</p>
            <p className="mt-1 font-mono text-3xl font-black text-[#1E4D3B] dark:text-[#F5A524]">{formatCurrency(tax as number)}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-[#B9CFC0]">{note}</p>
          </div>
        ))}
      </section>
      <P>
        That is an effective tax rate of {((Math.min(newTax, oldTax) / income) * 100).toFixed(1)}% of gross salary
        under the cheaper regime, leaving roughly {formatCurrency(monthlyInHand)} a month before PF and other
        payroll deductions. Both figures include the 4% health and education cess; surcharge does not apply at
        this income level.
      </P>
      <section className="space-y-4">
        <H2>FY 2025-26 slab rates</H2>
        <SlabTable caption="New Regime slabs (Section 115BAC)" rows={NEW_SLABS} />
        <SlabTable caption="Old Regime slabs (below 60 years)" rows={OLD_SLABS} />
        <P>
          Under the New Regime, the Section 87A rebate makes tax zero up to ₹12,00,000 of taxable income
          (₹12,75,000 of salary after the ₹75,000 standard deduction), with marginal relief just above that.
          Under the Old Regime, the rebate covers taxable income up to ₹5,00,000. The rebate does not apply to
          special-rate income such as capital gains.
        </P>
      </section>
      <section className="space-y-3">
        <H2>When could the Old Regime win?</H2>
        <P>
          Only when your eligible deductions are much larger than the sample above — for example a large HRA
          exemption, home-loan interest up to ₹2,00,000 under Section 24(b), plus full 80C and 80D claims.
          Compare with your real numbers instead of guessing: the break-even point depends on your rent, loans
          and investments.
        </P>
      </section>
    </Shell>
  );
};

export const Section80CPage: React.FC = () => (
  <Shell
    title="Section 80C Deduction FY 2025-26: ₹1.5 Lakh Limit, Eligible Investments | Taxync"
    description="Section 80C lets Old Regime taxpayers deduct up to ₹1,50,000 a year for PPF, ELSS, EPF, LIC premiums and more. Limit, eligible options, lock-ins and FAQs for FY 2025-26."
    path="/deductions/section-80c"
    heading="Section 80C deduction: the ₹1.5 lakh limit"
    intro="Section 80C is the most-used deduction in the Old Regime: up to ₹1,50,000 a year of specified investments and payments is deducted from your taxable income. It is not available under the New Regime."
    faqs={[
      { q: 'What is the maximum Section 80C deduction?', a: '₹1,50,000 per financial year, combined across all eligible items including EPF, PPF, ELSS, life insurance premiums, home-loan principal and children’s tuition fees. The combined cap also covers Sections 80CCC and 80CCD(1).' },
      { q: 'Is Section 80C available in the New Regime?', a: 'No. The New Regime (Section 115BAC) does not allow 80C. Employer NPS contribution under Section 80CCD(2) is a separate deduction that is available in both regimes.' },
      { q: 'Does my EPF count towards the ₹1.5 lakh limit?', a: 'Yes. Your employee PF contribution counts towards the ₹1,50,000 cap, so many salaried people have part of the limit already used before investing anything extra.' },
      { q: 'How much tax does ₹1.5 lakh of 80C actually save?', a: 'It depends on your slab. At the 30% slab plus 4% cess it can save up to ₹46,800; at the 20% slab up to ₹31,200; at the 5% slab up to ₹7,800. It saves nothing if your tax is already zero after the Section 87A rebate.' },
    ]}
  >
    <section className="space-y-3">
      <H2>What counts under 80C</H2>
      <P>
        Common eligible items: employee EPF contribution, PPF deposits, ELSS mutual funds (3-year lock-in),
        life insurance premiums, NSC, 5-year tax-saver bank/post-office deposits, home-loan principal repayment,
        stamp duty and registration charges for a house purchase, Sukanya Samriddhi deposits, and tuition fees
        for up to two children. Each product has its own lock-in and risk — 80C is a tax deduction, not a
        guarantee of returns.
      </P>
      <P>
        An additional deduction of up to ₹50,000 for NPS contributions is available under Section 80CCD(1B),
        over and above the ₹1,50,000 cap, again only in the Old Regime.
      </P>
    </section>
    <section className="space-y-3">
      <H2>80C and the regime choice</H2>
      <P>
        Because the New Regime gives lower slab rates and a ₹75,000 standard deduction but no 80C, claiming the
        full ₹1,50,000 does not automatically make the Old Regime cheaper. At higher salaries you usually need
        HRA, home-loan interest or other deductions on top of 80C for the Old Regime to win. Run both numbers
        with your actual deductions before investing only for tax saving.
      </P>
    </section>
  </Shell>
);

export const HraPage: React.FC = () => (
  <Shell
    title="HRA Exemption FY 2025-26: Formula, Metro vs Non-Metro, Rules | Taxync"
    description="HRA exemption is the least of actual HRA, rent minus 10% of basic salary, and 50% (metro) or 40% (non-metro) of basic salary. Formula, example and FAQs — Old Regime only."
    path="/deductions/hra-exemption"
    heading="HRA exemption: how much rent is tax-free?"
    intro="If you receive House Rent Allowance and pay rent, part of the HRA is exempt from tax under Section 10(13A) — but only in the Old Regime. The exempt amount is the least of three figures."
    faqs={[
      { q: 'What is the HRA exemption formula?', a: 'The exemption is the least of: (1) actual HRA received, (2) rent paid minus 10% of salary (basic + DA forming part of retirement benefits), and (3) 50% of salary in metro cities (Delhi, Mumbai, Kolkata, Chennai) or 40% elsewhere.' },
      { q: 'Can I claim HRA exemption in the New Regime?', a: 'No. HRA exemption under Section 10(13A) is not available in the New Regime. If you do not receive HRA but pay rent, Section 80GG may allow a limited deduction in the Old Regime, subject to conditions.' },
      { q: 'Do I need rent receipts or my landlord’s PAN?', a: 'Employers usually ask for rent receipts, and the landlord’s PAN is required if annual rent exceeds ₹1,00,000. Keep rent agreement and payment proof; claiming HRA without actually paying rent is not allowed.' },
      { q: 'Can I claim HRA if I live in my own house or with parents?', a: 'Not for a house you own. If you genuinely pay rent to your parents and they report it as income, HRA can be claimed with proper receipts and bank payments — but it must be a real arrangement, not a paper one.' },
    ]}
  >
    <section className="space-y-3">
      <H2>The three-part test</H2>
      <P>
        Exempt HRA is the <strong>least</strong> of: actual HRA received; rent paid minus 10% of salary
        (basic salary plus dearness allowance that forms part of retirement benefits); and 50% of salary in
        the four metro cities — Delhi, Mumbai, Kolkata and Chennai — or 40% of salary in other cities.
        Any HRA above the exempt amount is taxable salary.
      </P>
      <P>
        Example: basic salary ₹6,00,000 a year, HRA received ₹2,40,000, rent paid ₹2,40,000 in a metro.
        The three figures are ₹2,40,000; ₹2,40,000 − ₹60,000 = ₹1,80,000; and 50% of ₹6,00,000 = ₹3,00,000.
        The exemption is the least: ₹1,80,000.
      </P>
    </section>
    <section className="space-y-3">
      <H2>HRA and the regime choice</H2>
      <P>
        A large HRA exemption is one of the main reasons the Old Regime can still beat the New Regime,
        especially in high-rent metros. If your rent is low or you do not receive HRA, the New Regime’s lower
        slabs usually win. Compare both with your actual basic salary, HRA and rent.
      </P>
    </section>
  </Shell>
);

export const Section80DPage: React.FC = () => (
  <Shell
    title="Section 80D Deduction FY 2025-26: Health Insurance Premium Limits | Taxync"
    description="Section 80D allows up to ₹25,000 (₹50,000 for senior citizens) for health insurance premiums for self/family, plus a separate limit for parents. Rules and FAQs, Old Regime only."
    path="/deductions/section-80d"
    heading="Section 80D: health insurance premium deduction"
    intro="Section 80D gives an Old Regime deduction for health insurance premiums and preventive health check-ups — for yourself, your family and your parents, with separate limits for parents."
    faqs={[
      { q: 'What is the Section 80D limit?', a: 'Up to ₹25,000 for self, spouse and dependent children (₹50,000 if the insured person is a senior citizen aged 60+). A separate additional limit of ₹25,000 applies for parents’ premiums, or ₹50,000 if a parent is a senior citizen.' },
      { q: 'Is preventive health check-up covered?', a: 'Yes, up to ₹5,000 within the overall 80D limit (not over and above it). Check-up payments can be made in cash; insurance premiums must be paid by a non-cash mode to qualify.' },
      { q: 'Is Section 80D available in the New Regime?', a: 'No, 80D is an Old Regime deduction. Employer-provided group health insurance premium paid by the employer is generally not taxed as a perquisite in either regime.' },
      { q: 'Can I claim 80D for my parents if they are not dependent on me?', a: 'Yes. The parents’ limit is available whether or not they are financially dependent on you, as long as you pay the premium. You cannot claim for in-laws under the parents’ limit.' },
    ]}
  >
    <section className="space-y-3">
      <H2>Limits at a glance</H2>
      <P>
        Self, spouse and dependent children: up to ₹25,000, rising to ₹50,000 when the insured person is a
        senior citizen (60 or above). Parents: a separate ₹25,000, or ₹50,000 if a parent is a senior citizen.
        So a person below 60 paying premiums for themselves and senior-citizen parents can claim up to
        ₹75,000 in total. Medical expenditure for uninsured senior citizens can also qualify within the
        senior-citizen limit.
      </P>
      <P>
        Premiums must be paid by cheque, card, UPI or another non-cash mode. The policy must be with an
        approved insurer, and the deduction is for the premium actually paid during the financial year.
      </P>
    </section>
    <section className="space-y-3">
      <H2>80D and the regime choice</H2>
      <P>
        On its own, 80D rarely makes the Old Regime win — it works together with 80C, HRA and home-loan
        interest. Buy health insurance for the cover first; treat the deduction as a secondary benefit.
      </P>
    </section>
  </Shell>
);

const GENERAL_FAQS: Faq[] = [
  { q: 'What are the New Regime tax slabs for FY 2025-26?', a: 'Nil up to ₹4 lakh, 5% from ₹4–8 lakh, 10% from ₹8–12 lakh, 15% from ₹12–16 lakh, 20% from ₹16–20 lakh, 25% from ₹20–24 lakh and 30% above ₹24 lakh of taxable income, plus 4% cess. Salaried taxpayers also get a ₹75,000 standard deduction.' },
  { q: 'Is salary up to ₹12.75 lakh really tax-free in the New Regime?', a: 'For a salaried person with only salary income, yes: ₹12,75,000 minus the ₹75,000 standard deduction gives ₹12,00,000 taxable income, and the Section 87A rebate (up to ₹60,000) brings the tax to zero. Marginal relief softens the jump just above ₹12 lakh taxable. The rebate does not apply to special-rate income like capital gains.' },
  { q: 'Old Regime or New Regime — which should I choose?', a: 'It depends on your deductions. The New Regime has lower slabs and needs no investments; the Old Regime allows 80C, HRA, 80D, home-loan interest and more. Salaried taxpayers without business income can switch regimes every year, so compare both numbers annually.' },
  { q: 'What is the standard deduction for salaried employees?', a: '₹75,000 under the New Regime and ₹50,000 under the Old Regime for FY 2025-26. It is a flat deduction from salary income and needs no bills or proofs.' },
  { q: 'Can I change my tax regime every year?', a: 'Salaried individuals without business income can choose the regime each financial year when filing the return, and inform their employer for TDS purposes. Taxpayers with business income face restrictions on switching back.' },
  { q: 'What is the 4% cess added to my tax?', a: 'Health and education cess of 4% is charged on the income tax (plus surcharge, if any) in both regimes. Surcharge applies only when taxable income exceeds ₹50 lakh.' },
  { q: 'Does Taxync file my income tax return?', a: 'No. Taxync helps you compare regimes and understand your tax. Filing is done on the Income Tax Department e-filing portal or through a tax professional.' },
];

export const TaxFaqPage: React.FC = () => (
  <Shell
    title="Income Tax FAQ FY 2025-26: Slabs, 87A Rebate, Old vs New Regime | Taxync"
    description="Answers to common Indian income tax questions for FY 2025-26: New Regime slabs, the ₹12 lakh Section 87A rebate, standard deduction, regime switching and cess."
    path="/tax-faq"
    heading="Income tax questions, answered"
    intro="Straight answers on FY 2025-26 slabs, the Section 87A rebate, standard deduction and choosing between the old and new regimes."
    faqs={GENERAL_FAQS}
  >
    <section className="space-y-4">
      <SlabTable caption="New Regime slabs FY 2025-26 (Section 115BAC)" rows={NEW_SLABS} />
      <SlabTable caption="Old Regime slabs FY 2025-26 (below 60 years)" rows={OLD_SLABS} />
    </section>
  </Shell>
);
