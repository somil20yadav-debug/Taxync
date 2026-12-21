import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Home, Lock, Zap } from 'lucide-react';
import { fetchPublicStats, fetchRatingStats } from '../lib/cloud';

// Landing page (2026-12-21, Option C lock): tagline hi hero hai.
// Logo apna wordmark hi hai, koi nakli rating/user nahi — sirf asli counter.
export function Landing() {
  const [stats, setStats] = useState<{ calculations: number; totalSavings: number } | null>(null);
  const [rating, setRating] = useState<{ average: number; count: number } | null>(null);

  useEffect(() => {
    fetchPublicStats().then(setStats).catch(() => {});
    fetchRatingStats().then(setRating).catch(() => {});
  }, []);

  const tryDemo = () => {
    localStorage.setItem('isLoggedIn', 'true');
    try {
      if (!localStorage.getItem('taxync_user_profile')) {
        localStorage.setItem('taxync_user_profile', JSON.stringify({
          name: 'Demo Taxpayer', email: 'demo@taxync.com',
          filingStatus: 'Salaried Individual', preferredRegime: 'new',
        }));
      }
      sessionStorage.setItem('taxync_just_logged_in', '1');
    } catch { /* ignore */ }
    // Login page wala hi animation: overlay morph, dashboard neeche khulta hai.
    // Pehle full reload tha, isliye animation gayab tha (Somil, 2026-12-21).
    window.dispatchEvent(new Event('storage'));
    const detail = { handled: false };
    window.dispatchEvent(new CustomEvent('taxync:login-transition', { detail }));
    if (!detail.handled) window.location.assign('/');
  };

  return (
    <div className="min-h-[100dvh] bg-[#F5F2EB] text-[#1E4D3B] flex flex-col overflow-x-hidden">
      <header className="flex items-center justify-between px-5 sm:px-10 py-5 max-w-7xl w-full mx-auto">
        <p className="text-3xl font-black tracking-tight">Taxync<span className="text-[#D97706]">.</span></p>
        <nav className="flex items-center gap-5 text-sm font-bold">
          <Link to="/tax-faq" className="hidden sm:inline hover:underline underline-offset-4">Tax FAQ</Link>
          <Link to="/deductions/section-80c" className="hidden md:inline hover:underline underline-offset-4">Section 80C</Link>
          <Link to="/login" className="rounded-full border-2 border-[#1E4D3B]/25 px-5 py-2 hover:border-[#1E4D3B] transition-colors inline-flex items-center gap-1.5">
            Login <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-10 grid lg:grid-cols-2 gap-14 items-center py-10">
        <section>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#D97706]/50 px-4 py-1.5 text-[11px] font-black tracking-[0.18em]">
            <span className="text-[#D97706]">✦</span> FOR SALARIED INDIA · FY 2025–26
          </p>
          <h1 className="mt-6 font-serif text-6xl sm:text-7xl xl:text-8xl leading-[1.02] font-medium">
            Your tax,<br />finally clear<span className="text-[#D97706]">.</span>
          </h1>
          <p className="mt-7 text-xl sm:text-2xl font-black">₹12.75 lakh salary. ₹0 tax.</p>
          <p className="mt-1 text-lg sm:text-xl text-[#1E4D3B]/80 font-medium">
            Check your regime in <span className="underline decoration-[#D97706] decoration-2 underline-offset-4">2 minutes</span>.
          </p>

          <button
            type="button"
            onClick={tryDemo}
            className="mt-8 rounded-full bg-[#1E4D3B] text-[#F5F2EB] px-8 py-4 text-base font-black hover:bg-[#173D2E] transition-colors inline-flex items-center gap-2"
          >
            Try Demo — no signup <ArrowRight className="h-5 w-5" />
          </button>

          {rating && rating.count > 0 && (
            <p className="mt-6 flex items-center gap-2 text-base font-black">
              <span className="text-[#D97706] tracking-tight">
                {'★'.repeat(Math.round(rating.average))}{'☆'.repeat(5 - Math.round(rating.average))}
              </span>
              {rating.average.toFixed(1)}
              <span className="text-[#1E4D3B]/65 font-bold text-sm">from {rating.count.toLocaleString('en-IN')} {rating.count === 1 ? 'rating' : 'ratings'}</span>
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-[#1E4D3B]/70">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> No signup needed</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> 2-minute check</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> Your data stays private</span>
          </div>
        </section>

        <section className="relative">
          <div aria-hidden className="absolute -top-10 right-6 h-64 w-64 rounded-t-full bg-[#1E4D3B]" />
          <div aria-hidden className="absolute top-24 -right-4 h-52 w-52 rounded-full bg-[#D97706]/85" />
          <div className="relative rotate-2 rounded-[2rem] bg-[#FBF8F1] border border-[#1E4D3B]/10 shadow-[0_30px_70px_rgba(30,77,59,0.18)] px-7 py-7 sm:px-9 max-w-md mx-auto">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-[#D97706]/15 px-3 py-1 text-[11px] font-black">₹18L salary example</span>
              <span className="rounded-full bg-[#1E4D3B]/10 px-3 py-1 text-[11px] font-black inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> BEST FIT FOUND
              </span>
            </div>
            <p className="mt-6 font-serif text-2xl">Save</p>
            <p className="font-serif text-6xl font-medium leading-none">₹1,14,400</p>
            <p className="mt-2 text-lg font-bold">
              with <span className="text-[#1E4D3B] underline decoration-[#D97706] decoration-2 underline-offset-4">New Regime</span>
            </p>

            <div className="mt-7 space-y-5">
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-[#1E4D3B]/70">Old Regime</span>
                  <span className="text-lg font-black text-[#1E4D3B]/60">₹2,65,200</span>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-[#1E4D3B]/12">
                  <div className="h-full w-full rounded-full bg-[#1E4D3B]/30" />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold">New Regime</span>
                  <span className="text-lg font-black">● ₹1,50,800</span>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-[#1E4D3B]/12">
                  <div className="h-full w-[57%] rounded-full bg-[#1E4D3B] relative">
                    <span className="absolute right-0 top-0 h-full w-6 rounded-full bg-[#D97706]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#1E4D3B]/10 pt-5">
              <p className="text-sm font-bold leading-snug">
                {rating && rating.count > 0 && (
                  <span className="block text-[#D97706] font-black">★ {rating.average.toFixed(1)} <span className="text-[#1E4D3B]/70 font-bold">· {rating.count.toLocaleString('en-IN')} {rating.count === 1 ? 'rating' : 'ratings'}</span></span>
                )}
                {stats && stats.calculations > 0
                  ? <>{stats.calculations.toLocaleString('en-IN')} {stats.calculations === 1 ? 'calculation' : 'calculations'} ·<br />₹{Math.round(stats.totalSavings).toLocaleString('en-IN')} savings found</>
                  : <>Exact numbers,<br />engine-checked</>}
              </p>
              <button
                type="button"
                onClick={tryDemo}
                className="rounded-full bg-[#1E4D3B] text-[#F5F2EB] px-5 py-2.5 text-sm font-black hover:bg-[#173D2E] transition-colors inline-flex items-center gap-1.5 shrink-0"
              >
                See breakdown <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="relative -mt-4 ml-auto w-fit -rotate-2 rounded-2xl bg-white shadow-[0_16px_40px_rgba(30,77,59,0.16)] px-4 py-3 flex items-center gap-3">
            <span className="rounded-lg bg-[#1E4D3B] text-[#F5F2EB] p-2"><CheckCircle2 className="h-4 w-4" /></span>
            <span className="text-sm font-black leading-tight">New Regime<span className="block text-xs font-semibold text-[#1E4D3B]/60">Selected for you</span></span>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-5 sm:px-10 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-[#1E4D3B]/12 pt-6 text-sm">
          <div className="flex gap-3"><Zap className="h-5 w-5 shrink-0" /><p><span className="font-black block">Instant Regime Check</span><span className="text-[#1E4D3B]/65 font-medium">Old vs New, in seconds</span></p></div>
          <div className="flex gap-3"><Home className="h-5 w-5 shrink-0" /><p><span className="font-black block">HRA &amp; Deductions</span><span className="text-[#1E4D3B]/65 font-medium">80C, 80D, home loan & more</span></p></div>
          <div className="flex gap-3"><FileText className="h-5 w-5 shrink-0" /><p><span className="font-black block">PDF Report</span><span className="text-[#1E4D3B]/65 font-medium">With HR declaration</span></p></div>
          <div className="flex gap-3"><Lock className="h-5 w-5 shrink-0" /><p><span className="font-black block">Private by design</span><span className="text-[#1E4D3B]/65 font-medium">No spam. No CA calls.</span></p></div>
        </div>
      </footer>
    </div>
  );
}
