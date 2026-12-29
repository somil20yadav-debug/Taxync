# Taxync — Architecture

In one line: the React frontend does the tax calculation itself (instant,
offline-safe), the backend exists only for PDF/Excel/share, and Supabase
only for login, the public counter, and ratings.

## Where things live

| Job | File |
|---|---|
| Tax calculation (the real engine) | `frontend/src/utils/taxCalculations.ts` |
| Same engine on the backend (for PDF/Excel) | `backend/app/tax_engine.py` |
| Landing page (what a new visitor sees first) | `frontend/src/pages/Landing.tsx` |
| Dashboard (form + verdict + tabs) | `frontend/src/pages/Dashboard.tsx` |
| Rating card (8s after the result) | `frontend/src/components/Dashboard/RatingStrip.tsx` |
| Consent pill | `frontend/src/components/Dashboard/ConsentPill.tsx` |
| Consent + counter + rating calls | `frontend/src/lib/cloud.ts` |
| Login / Google session | `frontend/src/lib/supabase.ts`, `frontend/src/pages/Login.tsx` |
| Route guard (signed-in → dashboard, new → landing) | `frontend/src/components/Auth/ProtectedRoute.tsx` |
| Login transition animation | `frontend/src/components/LoginTransition.tsx` |
| ATM counting drama | `frontend/src/components/Dashboard/CountingOverlay.tsx` |
| Result tabs (Verdict/In-hand/Battle/Save More) | `frontend/src/components/Dashboard/ResultCarousel.tsx` |
| Dashboard motion (result beats, tax curve) | `frontend/src/components/Dashboard/motion.ts` |
| PDF/Excel/HR declaration | `backend/app/export_service.py`, `frontend/src/pages/Reports.tsx` |
| Tax library (32 laws) | `frontend/src/pages/Library.tsx` |
| SEO pages | `frontend/src/pages/SeoPages.tsx` |
| Database schema (counter, ratings, scenarios) | `supabase/schema.sql` |

## Rules that must not break

1. **One calculation truth** — the frontend engine. The backend is a copy
   of it; change one and you must change the other, or the PDF and the
   screen will disagree.
2. **The counter runs on consent** — without Allow, nothing leaves the
   device. Salary is stored only as a bucket (`10-15L`), never exact,
   never with a name.
3. **Tapping a star is the consent for a rating** — separate from Allow,
   no name is sent.
4. **The page scrolls inside `main#taxync-scroll`**, not the window.
   `window.scrollTo` does nothing here; use `scrollIntoView`.
5. **Type-check with `npx tsc -p tsconfig.app.json --noEmit`.** Plain
   `tsc` checks nothing (the root tsconfig is empty) — that once shipped
   a blank page live.

## Animation

One animation library: Framer Motion. The dashboard result beats and tax
curve run on the browser's own animation API (WAAPI) in `motion.ts` —
GSAP was removed on 2026-12-29; a second library was dead weight.

## Deploy

Frontend on Vercel (`taxync.vercel.app`), backend on Render, database on
Supabase (Mumbai). Preview links sit behind SSO login, so changes are
verified by merging live and reverting if needed.
