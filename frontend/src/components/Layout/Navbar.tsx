import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  BookMarked, 
  UserCircle, 
  Sun, 
  Moon, 
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Coins,
  Search
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { Logo } from '../Logo';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const [userName, setUserName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('taxync_user_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) return parsed.name;
      }
    } catch (e) {}
    return 'Taxpayer';
  });

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('taxync_user_profile');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.name) setUserName(parsed.name);
        }
      } catch (e) {}
    };

    window.addEventListener('profileUpdated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('profileUpdated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (name.slice(0, 2)).toUpperCase() || 'TX';
  };

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Invest & SWP', href: '/investments', icon: TrendingUp },
    { name: 'Reports Hub', href: '/reports', icon: FileSpreadsheet },
    { name: 'Tax Library', href: '/library', icon: BookMarked },
  ];

  return (
    <>
      {/* 1. TOP HEADER (Sticky, Glassmorphic on Desktop & Mobile) */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/90 dark:bg-[#122A20]/90 backdrop-blur-md border-b border-[#E7E2D7] dark:border-[#274435] transition-colors duration-300">
        <div className="w-full px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Brand & Compliance Badge */}
          <div className="flex items-center space-x-3 shrink-0">
            <NavLink to="/" className="flex items-center space-x-3 group">
              <Logo className="text-[22px] leading-none" />
            </NavLink>

            <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#0B1F16] border border-[#E7E2D7] dark:border-[#274435] text-[10px] text-slate-600 dark:text-[#A8BCAE] font-semibold">
              <ShieldCheck className="h-3 w-3 text-[#1E4D3B] dark:text-[#D97706]" />
              <span>FY 2025-26</span>
            </span>
          </div>

          {/* Center: Desktop Navigation Pills (Stripe/Vercel Style) */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-100/70 dark:bg-[#0B1F16]/60 p-1 rounded-2xl border border-[#E7E2D7] dark:border-[#274435]">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={`relative px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-[#A8BCAE] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="topNavPill"
                      className="absolute inset-0 bg-white dark:bg-[#122A20] rounded-xl shadow-sm border border-[#E7E2D7] dark:border-[#274435]"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#1E4D3B] dark:text-[#D97706]' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Search / Cmd+K + Theme Toggle + Profile Pill */}
          <div className="flex items-center space-x-2">
            {/* Quick Command Palette Button */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('openCommandPalette'))}
              aria-label="Open command palette"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0B1F16] border border-[#E7E2D7] dark:border-[#274435] text-slate-600 dark:text-[#A8BCAE] hover:text-slate-900 dark:hover:text-white transition-all active:scale-95 shadow-sm text-xs"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden lg:inline text-[11px] font-medium">Quick Jump</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1C3529] border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl bg-white dark:bg-[#0B1F16] border border-[#E7E2D7] dark:border-[#274435] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95 shadow-sm"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>

            {/* Profile Pill (Web Standard Top-Right) */}
            <NavLink
              to="/profile"
              className={`flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border transition-all active:scale-95 shadow-sm ${
                location.pathname === '/profile'
                  ? 'bg-[#D97706]/10 border-[#D97706]/40 text-[#1E4D3B] dark:text-[#D97706]'
                  : 'bg-white dark:bg-[#0B1F16] border-[#E7E2D7] dark:border-[#274435] text-slate-700 dark:text-slate-200 hover:border-[#1E4D3B]/50'
              }`}
            >
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#1E4D3B] to-[#173D2E] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {getInitials(userName)}
              </div>
              <div className="hidden sm:block text-left text-xs leading-none">
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] truncate max-w-[120px]">
                  {userName}
                </span>
                <span className="text-[9px] text-[#1E4D3B] dark:text-[#D97706] font-semibold flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] inline-block animate-pulse" />
                  Salaried Filing
                </span>
              </div>
            </NavLink>
          </div>
        </div>
      </header>

      {/* 2. MOBILE PHONE CHROME BOTTOM TAB BAR (One-Thumb Ergonomics) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)] bg-[#FAF8F5]/95 dark:bg-[#122A20]/95 backdrop-blur-lg border-t border-[#E7E2D7] dark:border-[#274435] px-2 py-1.5 flex items-center justify-around shadow-lg">
        {[
          { name: 'Dashboard', href: '/', icon: LayoutDashboard },
          { name: 'Invest', href: '/investments', icon: TrendingUp },
          { name: 'Reports', href: '/reports', icon: FileSpreadsheet },
          { name: 'Library', href: '/library', icon: BookMarked },
          { name: 'Profile', href: '/profile', icon: UserCircle },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={`flex flex-1 min-w-0 flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
                isActive
                  ? 'text-[#1E4D3B] dark:text-[#D97706] font-bold'
                  : 'text-slate-500 dark:text-[#A8BCAE]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] mt-0.5 max-w-full truncate">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
