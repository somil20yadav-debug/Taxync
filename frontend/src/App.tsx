import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/Layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { Library } from './pages/Library';
import { Investments } from './pages/Investments';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { Splash } from './components/Splash';
import { LoginTransition } from './components/LoginTransition';
import { Toaster } from 'sonner';
import { MotionConfig } from 'framer-motion';
import { TooltipProvider } from '@radix-ui/react-tooltip';
const Reports = lazy(() => import('./pages/Reports').then(module => ({ default: module.Reports })));
const SharedReport = lazy(() => import('./pages/SharedReport').then(module => ({ default: module.SharedReport })));

function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
      <Splash />
      <Router>
        <LoginTransition />
        <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#F5F2EB] dark:bg-[#06120C] text-slate-500">Loading Taxync...</div>}>
          <TooltipProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/shared-report/:reportId" element={<SharedReport />} />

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
        </Suspense>
      </Router>
    </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
