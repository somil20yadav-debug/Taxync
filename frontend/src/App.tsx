import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/Layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { Library } from './pages/Library';
import { Investments } from './pages/Investments';
import { Reports } from './pages/Reports';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { Splash } from './components/Splash';
import { LoginTransition } from './components/LoginTransition';
import { ConsentBanner } from './components/ConsentBanner';
import { supabase } from './lib/supabase';
import { useEffect } from 'react';
import { SalaryTaxPage, Section80CPage, HraPage, Section80DPage, TaxFaqPage } from './pages/SeoPages';
import { Toaster } from 'sonner';
import { MotionConfig } from 'framer-motion';
import { TooltipProvider } from '@radix-ui/react-tooltip';
// Reports main tab hai — lazy rakha to pehle tap par chunk fetch +
// App-level Suspense poora Layout/Navbar unmount kar deta tha (atakna).
// Sirf SharedReport lazy hai, apne alag Suspense ke saath.
const SharedReport = lazy(() => import('./pages/SharedReport').then(module => ({ default: module.SharedReport })));

function App() {
  useEffect(() => {
    if (!supabase) return;
    const sync = (session: unknown) => {
      if (session) localStorage.setItem('isLoggedIn', 'true');
    };
    supabase.auth.getSession().then(({ data }) => sync(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => sync(session));
    return () => sub.subscription.unsubscribe();
  }, []);
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
      <Splash />
      <Router>
        <LoginTransition />
        <ConsentBanner />
        <TooltipProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/shared-report/:reportId" element={<Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#F5F2EB] dark:bg-[#06120C] text-slate-500">Loading Taxync...</div>}><SharedReport /></Suspense>} />
              {/* Public SEO guides (no login) */}
              <Route path="/salary-tax/10-lakh" element={<SalaryTaxPage lakh={10} />} />
              <Route path="/salary-tax/15-lakh" element={<SalaryTaxPage lakh={15} />} />
              <Route path="/salary-tax/18-lakh" element={<SalaryTaxPage lakh={18} />} />
              <Route path="/salary-tax/25-lakh" element={<SalaryTaxPage lakh={25} />} />
              <Route path="/deductions/section-80c" element={<Section80CPage />} />
              <Route path="/deductions/hra-exemption" element={<HraPage />} />
              <Route path="/deductions/section-80d" element={<Section80DPage />} />
              <Route path="/tax-faq" element={<TaxFaqPage />} />

              {/* Protected pages: flat routes + Outlet (descendant Routes
                  AnimatePresence ke saath atak sakta tha, page khulta nahi tha) */}
              <Route
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="/investments" element={<Investments />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/library" element={<Library />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
            <Toaster />
        </TooltipProvider>
      </Router>
    </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
