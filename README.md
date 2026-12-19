<p align="center">
  <img src="docs/assets/hero.jpg" alt="Taxync — login, verdict dashboard and tax curve on phone" width="100%">
</p>

<h1 align="center">Taxync.</h1>
<p align="center"><strong>Your tax, finally clear.</strong></p>
<p align="center">
  India's Old vs New tax regime, compared in one tap —<br>
  which regime saves you money, what lands in hand every month,<br>
  and what to do before March 31.
</p>
<p align="center">
  <a href="https://taxync.vercel.app"><strong>Live demo →</strong></a>
  &nbsp;·&nbsp; One-click demo, no signup needed
</p>

<p align="center">
  <img src="docs/assets/demo.gif" alt="Taxync demo — login to verdict to graph" width="300">
</p>

---

## Why Taxync

Tax calculators usually give you two numbers and leave you confused.
Taxync gives you **one verdict first**, then shows its working like a story
you swipe through — no long scroll, no jargon wall.

Fill your salary, tap **Calculate**, and swipe:

| Card | What you see |
|---|---|
| **Verdict** | Winning regime + exact saving, count-up and all |
| **In-hand waterfall** | Gross salary → tax → what actually lands in your account monthly |
| **Regime battle** | Old vs New bars race side by side, winner badge on the cheaper one |
| **Tax curve** | Both regimes drawn across ₹4L–₹32L, see exactly where they cross |
| **Savings journey** | Salary → deductions → best regime → March 31, as a milestone map |
| **Share card** | A clean "I save ₹X a year" card you can share |

## Screenshots

<p align="center">
  <img src="docs/assets/login.jpg" alt="Taxync login — one dot, one curve" width="260">
  <img src="docs/assets/dashboard-verdict.jpg" alt="Taxync dashboard verdict open" width="260">
  <img src="docs/assets/dashboard-graph.jpg" alt="Taxync tax curve graph" width="260">
</p>
<p align="center"><em>Login · Dashboard verdict · Tax curve</em></p>

<p align="center">
  <img src="docs/assets/dashboard-bars.jpg" alt="Taxync Old vs New regime bars" width="320">
</p>
<p align="center"><em>Old vs New, aligned bars with the difference called out.</em></p>

## Everything inside

- **Tax Library** — 80C, 80D, HRA and friends in plain English, with examples that expand smoothly.
- **Invest** — SIP projection of your tax savings, plus SWP planning.
- **Reports** — PDF summary and a March 31 checklist with a live countdown ring.
- **Payslip scanner** — reads your payslip / Form 16 on-device; salary data never leaves your browser.
- **Public guides, no login** — salary-tax pages for ₹10L / ₹15L / ₹18L / ₹25L,
  deduction guides for 80C, HRA and 80D, and a tax FAQ.
  Built for search engines and AI answers (SEO / GEO / AEO), with sitemap,
  canonical URLs, Open Graph tags and FAQ structured data.
- **Google login (optional)** — saved scenarios in the cloud via Supabase.
  Without keys the app runs fully in demo mode.
- **Anonymous analytics (opt-in)** — only after the user taps Allow, and only
  event counts plus salary ranges. Never names, emails or exact salaries.

## Tax engine

- **New regime (Section 115BAC)** — ₹75,000 standard deduction, Section 87A
  rebate up to ₹12 lakh taxable income with marginal relief.
- **Old regime** — 80C, 80D, HRA (metro / non-metro), home loan 24(b),
  80E, 80U, 80GGC, all with statutory caps.
- **Surcharge 10%–37%** above ₹50 lakh (new regime capped at 25%),
  plus 4% health & education cess.
- **Break-even point** — the exact deduction total where the old regime starts winning.
- FY 2025–26 / AY 2026–27 provisions, covered by calculation tests
  (sample: ₹18L CTC → New ₹1,56,000 vs Old ₹2,65,200).

> Taxync is an educational calculator, not tax advice. For filing,
> cross-check with a chartered accountant or the income-tax portal.

## Design system

One dot, one curve. A single amber dot and one tax-curve arc carry you
from splash to login to dashboard to verdict — same shape, same motion,
the whole journey feels like one thing.

| Token | Value |
|---|---|
| Cream | `#F5F2EB` |
| Deep forest green | `#1E4D3B` |
| Amber dot | `#D97706` |
| Headlines | Fraunces (serif) |
| Body | Inter |
| Motion | Framer Motion + GSAP ScrollTrigger + Lenis smooth scroll |

Mobile-first, swipeable result cards, dark mode with checked contrast,
reduced-motion respected, no neon, no glassmorphism, no fake claims.

## Tech

| Layer | Stack |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Motion | Framer Motion, GSAP, Lenis |
| Backend | FastAPI (Python), ReportLab PDF, OpenPyXL Excel |
| Data | Supabase Postgres + Google auth (optional) |
| Hosting | Vercel (frontend), Render (backend) |

## Run locally

```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend
cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload
```

## Supabase setup (optional)

Without keys the app runs fully in demo mode. To enable Google login,
saved scenarios and opt-in analytics:

1. Create a Supabase project, then run [`supabase/schema.sql`](supabase/schema.sql)
   in the SQL Editor (tables + row-level security).
2. Enable the Google provider under Authentication → Providers
   (Google Cloud Client ID / Secret go there, never in chat or code).
3. Add your site and preview URLs under Authentication → URL Configuration.
4. Copy the values from `frontend/.env.example` into
   Vercel → Settings → Environment Variables
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), then redeploy.
   Never commit keys.

## Project status

- Live on Vercel + Render, demo open to everyone.
- Warm redesign on branch `redesign/warm-dot` — splash, login, dashboard,
  library, reports, invest and profile in one design language.
- Next: Google login switch-on, then merge to live after owner approval.

## License

MIT
