<p align="center">
  <img src="docs/assets/hero.jpg" alt="Taxync — Your tax, finally clear" width="100%">
</p>

<h1 align="center">Taxync.</h1>
<p align="center"><strong>Your tax, finally clear.</strong></p>
<p align="center">
  India's Old vs New tax regime, compared in one tap — which regime
  saves you money, what lands in hand every month, and what to do
  before March 31.
</p>
<p align="center">
  <a href="https://taxync.vercel.app"><strong>Live demo →</strong></a>
  &nbsp;·&nbsp; One-click demo, no signup needed
</p>

---

## Architecture

The code map lives in [ARCHITECTURE.md](ARCHITECTURE.md) — where each file sits and which rules must not break.

## What it is

Taxync is a mobile-first tax calculator for salaried Indians. You enter
your salary and deductions, tap **Calculate**, and get one clear verdict
first — then the working behind it as swipeable cards, not a long scroll
of jargon:

| Card | What you see |
|---|---|
| **Verdict** | Winning regime + exact saving |
| **In-hand waterfall** | Gross salary → tax → what lands in your account monthly |
| **Regime battle** | Old vs New bars side by side, winner called out |
| **Tax curve** | Both regimes drawn across ₹4L–₹32L, see where they cross |
| **Savings journey** | Salary → deductions → best regime → March 31, as a milestone map |
| **Share card** | A clean "I save ₹X a year" card you can share |

## Why it exists

Most tax calculators give you two numbers and leave you confused about
which one to pick and why. Taxync answers in order: **the verdict, the
reason, the next action.** The design follows the same idea — one amber
dot drawing one curve carries you from splash to login to verdict, so
the whole journey feels like one thing, not five different screens.

## Screenshots

<p align="center">
  <img src="docs/assets/login.jpg" alt="Taxync login" width="260">
  <img src="docs/assets/dashboard-verdict.jpg" alt="Taxync dashboard verdict" width="260">
  <img src="docs/assets/dashboard-graph.jpg" alt="Taxync tax curve" width="260">
</p>
<p align="center"><em>Login · Verdict · Tax curve</em></p>

<p align="center">
  <img src="docs/assets/dashboard-bars.jpg" alt="Old vs New regime bars" width="320">
</p>
<p align="center"><em>Old vs New, aligned bars with the difference called out.</em></p>

## How it works

```
You ──► React app (Vercel) ──► FastAPI tax engine (Render)
              │                          │
              │  API down or answer      │  slabs, caps, rebate,
              │  looks impossible?       │  surcharge, cess
              ▼                          ▼
        Local engine in the        Same rules, one verdict:
        browser (same rules)       winner + saving + breakdown
```

1. The form is **sanitised before anything computes** — strings, commas,
   NaN and missing fields become safe numbers, and every deduction is
   clamped to its statutory cap.
2. The backend engine computes both regimes and returns the winner,
   the saving and a deduction breakdown.
3. The frontend **validates the answer** before showing it. If the API
   is unreachable or returns an impossible result (for example ₹0 tax
   above the rebate limit), the same rules run locally in the browser
   instead of showing a stale or wrong number.
4. Optional Google login (Supabase) saves your scenarios in the cloud.
   Without it, everything runs in demo mode and nothing leaves the device.

## How the calculation stays correct

The tax rules live in exactly two mirrored places —
[`backend/app/tax_engine.py`](backend/app/tax_engine.py) and
[`frontend/src/utils/taxCalculations.ts`](frontend/src/utils/taxCalculations.ts) —
and both are pinned by tests with hand-checked expected values:

- **New regime (Section 115BAC)** — ₹75,000 standard deduction, slabs
  0–4L nil up to 30% above ₹24L, Section 87A rebate up to ₹12 lakh
  taxable income with marginal relief just above it.
- **Old regime** — ₹50,000 standard deduction, 80C (₹1.5L cap), 80D,
  HRA, home-loan interest 24(b) (₹2L cap), 80E, 80U, 80GGC and friends,
  each capped; 87A rebate up to ₹5 lakh taxable income.
- **Surcharge 10%–37%** above ₹50 lakh (new regime capped at 25%),
  plus 4% health & education cess. FY 2025–26 / AY 2026–27 provisions.
- **Worked example, asserted in tests:** ₹18L salary with 80C ₹1.5L,
  HRA ₹1L, 80D ₹25k → New ₹1,56,000 vs Old ₹2,65,200, saving ₹1,09,200.
- **Regression tests** cover the rebate edges, marginal relief,
  surcharge, winner logic, and a past bug where a corrupt saved form
  could show ₹0 for both regimes — inputs are now sanitised, the
  standard deduction is capped at ₹75,000 on both sides, and impossible
  API answers are rejected in favour of the local engine.

Run them yourself:

```bash
cd frontend && npm test          # local engine + sanitiser + plausibility guard
cd backend && python -m pytest   # backend engine cases
```

Honest limits: HRA uses a simplified cap rather than the full
rent/basic/DA formula, and some deductions are modelled at their caps.
Taxync is an educational calculator, **not tax advice** — for filing,
cross-check with a chartered accountant or the income-tax portal.

## Everything inside

- **Tax Library** — 80C, 80D, HRA and friends in plain English, with
  examples that expand in place.
- **Invest** — SIP projection of your tax savings, plus SWP planning.
- **Reports** — PDF/XLSX export and a March 31 checklist with a live
  countdown.
- **Payslip scanner** — reads your payslip / Form 16 on-device; salary
  data never leaves your browser.
- **Public guides, no login** — salary-tax pages for ₹10L / ₹15L / ₹18L /
  ₹25L, deduction guides for 80C, HRA and 80D, and a tax FAQ, with
  sitemap, canonical URLs, Open Graph tags and FAQ structured data.
- **Anonymous analytics (opt-in)** — only after the user taps Allow, and
  only event counts plus salary ranges. Never names, emails or exact
  salaries.

## Design system

| Token | Value |
|---|---|
| Cream | `#F5F2EB` |
| Deep forest green | `#1E4D3B` |
| Amber dot | `#D97706` |
| Headlines | Fraunces (serif) |
| Body | Inter |
| Motion | Framer Motion + GSAP + Lenis smooth scroll |

Mobile-first, swipeable result cards, dark mode with checked contrast,
reduced-motion respected. No neon, no glassmorphism, no fake claims.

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
cd backend && pip install -r requirements.txt && uvicorn main:app --reload
```

## Supabase setup (optional)

Without keys the app runs fully in demo mode. To enable Google login,
saved scenarios and opt-in analytics:

1. Create a Supabase project, then run [`supabase/schema.sql`](supabase/schema.sql)
   in the SQL Editor (tables + row-level security).
2. Enable the Google provider under Authentication → Providers
   (Google Cloud Client ID / Secret go there, never in code).
3. Add your site and preview URLs under Authentication → URL Configuration.
4. Copy the values from `frontend/.env.example` into your host's
   environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`),
   then redeploy. Never commit keys.

## Project status

Live at [taxync.vercel.app](https://taxync.vercel.app) — warm redesign,
swipe result, SEO guides and Google login merged and deployed. Demo is
open to everyone, no signup needed.

## License

MIT
