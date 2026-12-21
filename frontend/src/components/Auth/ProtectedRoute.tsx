import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Landing } from '../../pages/Landing';
import { motion } from 'framer-motion';
import { rememberSupabaseSession, supabase } from '../../lib/supabase';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    const localLogin = () => localStorage.getItem('isLoggedIn') === 'true';

    // Demo/email login: flag pehle se hai, turant andar.
    if (localLogin()) setIsAuthenticated(true);

    const onStorage = () => { if (alive) setIsAuthenticated(localLogin()); };
    window.addEventListener('storage', onStorage);

    if (!supabase) {
      if (!localLogin()) setIsAuthenticated(false);
      return () => { alive = false; window.removeEventListener('storage', onStorage); };
    }

    // Google se wapas aane par session URL se banta hai — usmein pal lagta hai.
    // Pehle yahan turant /login bhej dete the, isliye login ho kar bhi
    // login page hi dikhta tha. Ab session ka faisla aane tak ruko.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      if (rememberSupabaseSession(session)) setIsAuthenticated(true);
      else if (event === 'SIGNED_OUT' && !localLogin()) setIsAuthenticated(false);
    });

    supabase.auth.getSession()
      .then(({ data }) => {
        if (!alive) return;
        if (rememberSupabaseSession(data.session) || localLogin()) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      })
      .catch(() => { if (alive) setIsAuthenticated(localLogin()); });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  if (isAuthenticated === null) {
    // Session check ho raha hai — Google login ke baad yahi pal buffer dikhta hai
    return (
      <div className="min-h-screen bg-[#F5F2EB] dark:bg-[#06120C] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-8 h-8 border-4 border-[#1E4D3B] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-[#B9CFC0]">Signing you in…</p>
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Main darwaza landing hai (2026-12-21): naya banda hook dekhe,
    // andar ke page seedha kholne par login. Login wala dashboard jata hai.
    if (location.pathname === '/') return <Landing />;
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
