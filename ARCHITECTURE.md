# Taxync — Architecture

Ek line mein: React frontend calculation khud karta hai (instant, offline-safe),
backend sirf PDF/Excel/share ke liye hai, Supabase sirf login + counter + rating ke liye.

## Kahan kya hai

| Kaam | File |
|---|---|
| Tax calculation (asli engine) | `frontend/src/utils/taxCalculations.ts` |
| Wahi engine backend par (PDF/Excel ke liye) | `backend/app/tax_engine.py` |
| Landing page (naya banda pehle ye dekhta hai) | `frontend/src/pages/Landing.tsx` |
| Dashboard (form + verdict + tabs) | `frontend/src/pages/Dashboard.tsx` |
| Rating card (result ke 8s baad) | `frontend/src/components/Dashboard/RatingStrip.tsx` |
| Consent pill + counter + rating bhejina | `frontend/src/lib/cloud.ts` |
| Login / Google session | `frontend/src/lib/supabase.ts`, `frontend/src/pages/Login.tsx` |
| Route guard (login wala dashboard, naya landing) | `frontend/src/components/Auth/ProtectedRoute.tsx` |
| Login transition animation | `frontend/src/components/LoginTransition.tsx` |
| ATM counting drama | `frontend/src/components/Dashboard/CountingOverlay.tsx` |
| Result tabs (Verdict/In-hand/Battle/Save More) | `frontend/src/components/Dashboard/ResultCarousel.tsx` |
| PDF/Excel/HR declaration | `backend/app/export_service.py`, `frontend/src/pages/Reports.tsx` |
| Tax library (32 laws) | `frontend/src/pages/Library.tsx` |
| SEO pages | `frontend/src/pages/SeoPages.tsx` |
| Database schema (counter, rating, scenarios) | `supabase/schema.sql` |

## Niyam jo todne nahi hain

1. **Calculation ek jagah sach hai** — frontend engine. Backend usi ki copy hai;
   ek badlo to dusra bhi badlo, warna PDF aur screen alag bolenge.
2. **Counter consent se chalta hai** — bina Allow kuch server par nahi jata.
   Salary sirf bucket mein (`10-15L`), exact kabhi nahi, naam kabhi nahi.
3. **Rating star dabana hi consent hai** — Allow se alag, naam nahi jata.
4. **Page scroll `main#taxync-scroll` ke andar hai**, window par nahi.
   `window.scrollTo` yahan kaam nahi karega; `scrollIntoView` use karo.
5. **Type check** `npx tsc -p tsconfig.app.json --noEmit` se hota hai.
   Sirf `tsc` kuch check nahi karta (root tsconfig khaali hai) — ek baar
   isi se blank page live gaya tha.

## Animation

Framer Motion har jagah hai (31 file). GSAP sirf 3 file mein hai
(`gsapMotion.ts`, Dashboard, TaxAnalytics) — agli badi safai mein GSAP
hata kar Framer par le aana hai, taaki ek hi animation library rahe.
Abhi isliye nahi hataya: chalti site par animation badalna bina visual
check ke risk hai.

## Deploy

Frontend Vercel par (`taxync.vercel.app`), backend Render par,
database Supabase Mumbai. Preview link SSO ke peeche hai — change
live merge + revert se dikhta hai.
