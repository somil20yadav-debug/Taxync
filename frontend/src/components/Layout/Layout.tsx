import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { useLocation, useOutlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { CommandPalette } from '../CommandPalette';
import { PageShell } from '../motion';

export function Layout() {
  const outlet = useOutlet();
  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const reduce = useReducedMotion();

  // Scroll progress: patli amber line, bindu aage badhta hua
  const { scrollYProgress } = useScroll({ container: mainRef });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 28, mass: 0.5 });

  useEffect(() => {
    if (reduce || !mainRef.current || !contentRef.current) return;

    const lenis = new Lenis({
      wrapper: mainRef.current,
      content: contentRef.current,
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.15,
    });

    lenisRef.current = lenis;
    // GSAP ScrollTrigger sync ke liye lenis bahar rakha (dashboard curve)
    (window as unknown as { __taxyncLenis?: Lenis }).__taxyncLenis = lenis;

    let animationFrameId: number;
    function raf(time: number) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);

    return () => {
      lenisRef.current = null;
      cancelAnimationFrame(animationFrameId);
      delete (window as unknown as { __taxyncLenis?: Lenis }).__taxyncLenis;
      lenis.destroy();
    };
  }, [reduce]);

  // Page badle to upar se shuru — Lenis ke through hi, warna uska
  // andar wala scroll purani jagah par atka rehta tha aur naya page
  // aadha kata / jump karta dikhta tha
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.resize();
    } else {
      mainRef.current?.scrollTo({ top: 0 });
    }
  }, [location.pathname]);

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] flex flex-col bg-[#F5F2EB] dark:bg-[#06120C] text-stone-800 dark:text-stone-100 transition-colors duration-300 overflow-hidden">
      <Navbar />
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="pointer-events-none absolute left-0 right-0 top-0 z-40 h-[3px] origin-left bg-[#D97706]"
      />
      <CommandPalette />
      <main id="taxync-scroll" ref={mainRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <div ref={contentRef} className="w-full max-w-full min-h-full pb-28 md:pb-10">
          {/* Exit animation nahi: popLayout mein purana+naya page ek saath
              mount hote the, phone par atakna aur aadha render hota tha.
              Sirf halka enter fade hai, page turant dikhta hai. */}
          <PageShell key={location.pathname}>{outlet}</PageShell>
        </div>
      </main>
    </div>
  );
}
