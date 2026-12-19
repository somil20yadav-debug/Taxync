# Taxync.

**Your tax, finally clear.**

Taxync compares India's Old vs New tax regimes for salaried people and gives one clear verdict: which regime saves you money, how much you keep in hand every month, and what to do before March 31.

**Live demo:** https://taxync.vercel.app — try the one-click demo, no signup needed.

## What it does

- **Verdict first** — fill your salary, tap Calculate, get the winning regime with the exact saving, count-up and all.
- **In-hand waterfall** — gross salary → tax → what actually lands in your account each month.
- **Regime battle** — Old vs New bars race side by side, winner badge on the cheaper one.
- **Tax curve** — both regimes drawn across ₹4L–₹32L so you can see where they cross.
- **Savings journey** — salary → deductions → best regime → March 31 deadline, as a milestone map.
- **Share card** — a clean "I save ₹X a year" card you can share.
- **Tax Library** — 80C, 80D, HRA and friends explained in plain English with examples.
- **Invest** — SIP projection of your tax savings, plus SWP planning.
- **Reports** — PDF summary and March 31 checklist with a live countdown ring.
- **Payslip scanner** — reads your payslip/Form 16 on-device; salary data never leaves your browser.
- **Public guides (no login)** — salary-tax pages for ₹10L/₹15L/₹18L/₹25L, deduction guides for 80C/HRA/80D, and a tax FAQ, built for search and AI answers.

## Tax engine

- New regime (Section 115BAC): ₹75,000 standard deduction, Section 87A rebate up to ₹12 lakh taxable income with marginal relief.
- Old regime: 80C, 80D, HRA (metro/non-metro), home loan 24(b), 80E, 80U, 80GGC with statutory caps.
- Surcharge 10%–37% above ₹50 lakh (new regime capped at 25%), plus 4% health & education cess.
- Break-even point: the exact deduction total where the old regime starts winning.
- FY 2025–26 / AY 2026–27 provisions. Calculation tests cover the sample cases (e.g. ₹18L CTC → New ₹1,56,000 vs Old ₹2,65,200).

## Design

Warm cream, deep forest green, one amber dot. Serif headlines, calm motion — one dot and one curve carry you from splash to verdict. Mobile-first, swipeable result cards, dark mode, reduced-motion respected. Lenis smooth scroll, GSAP for the tax curve, Framer Motion everywhere else.

## Tech

| Layer | Stack |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Motion | Framer Motion, GSAP + ScrollTrigger, Lenis |
| Backend | FastAPI (Python), ReportLab PDF, OpenPyXL Excel |
| Data | Supabase (Postgres + Google auth) — optional, app runs in demo mode without keys |
| Hosting | Vercel (frontend), Render (backend) |

## Run locally

```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend
cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload
```

## Supabase setup (optional)

Without keys the app runs fully in demo mode. To enable Google login, saved scenarios and anonymous analytics:

1. Create a Supabase project, then run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor (tables + row-level security).
2. Enable the Google provider under Authentication → Providers, and add your site URL under Authentication → URL Configuration.
3. Copy `frontend/.env.example` values into Vercel → Settings → Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Never commit keys.

Anonymous analytics only run after the user taps Allow on the consent banner, and store only event counts and salary ranges — never names, emails or exact salaries.

## License

MIT
