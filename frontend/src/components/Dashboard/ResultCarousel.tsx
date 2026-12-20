import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MoveHorizontal } from 'lucide-react';
import { EASE } from '../motion';

export interface ResultSlide {
  id: string;
  label: string;
  node: React.ReactNode;
  badge?: boolean;
}

/**
 * Instagram-jaisa result: side swipe karo, card badal jata hai.
 * Native scroll-snap (touch par sabse smooth), upar tap wale tabs,
 * neeche bindu indicator. Lamba vertical scroll khatam.
 */
export const ResultCarousel: React.FC<{ slides: ResultSlide[] }> = ({ slides }) => {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [trackHeight, setTrackHeight] = useState<number | undefined>(undefined);
  // Tap se ja rahe hain to beech wale slides active nahi bante —
  // warna hara pill har tab par ruk-ruk kar aata tha (More -> Verdict).
  const programmaticTargetRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef(0);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const clearProgrammatic = useCallback(() => {
    programmaticTargetRef.current = null;
    if (programmaticTimerRef.current) window.clearTimeout(programmaticTimerRef.current);
    programmaticTimerRef.current = 0;
  }, []);

  // Unhai active card ke content jitni hi — neeche khaali jagah nahi
  useLayoutEffect(() => {
    const el = contentRefs.current[active];
    if (!el) return;
    // +10 buffer: card ka upari hissa (caption/tabs) clip na ho
    const measure = () => setTrackHeight(el.scrollHeight + 10);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active, slides.length]);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const next = Math.max(0, Math.min(slides.length - 1, index));
      setTouched(true);
      // Pill seedha target tab par glide kare, beech mein na ruke
      setActive(next);
      clearProgrammatic();
      if (!reduce) {
        programmaticTargetRef.current = next;
        programmaticTimerRef.current = window.setTimeout(clearProgrammatic, 900);
      }
      track.scrollTo({ left: next * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    },
    [clearProgrammatic, reduce, slides.length],
  );

  // Bahar ka teaser button seedha kisi slide par le ja sakta hai
  useEffect(() => {
    const onGo = (e: Event) => {
      const idx = (e as CustomEvent<number>).detail;
      if (typeof idx === 'number') goTo(idx);
    };
    window.addEventListener('taxync:goToSlide', onGo);
    return () => window.removeEventListener('taxync:goToSlide', onGo);
  }, [goTo]);

  // Swipe par bindu/tab sync (rAF throttle, jhatka nahi)
  const onScroll = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return;
      const index = Math.round(track.scrollLeft / track.clientWidth);
      const target = programmaticTargetRef.current;
      if (target !== null) {
        // Tap wala safar chal raha hai: beech ke slides ignore, pahunchne par kholo
        if (index === target) clearProgrammatic();
        return;
      }
      setActive((prev) => (prev === index ? prev : Math.max(0, Math.min(slides.length - 1, index))));
    });
  }, [clearProgrammatic, slides.length]);

  // Active tab hamesha dikhe — strip khud us tak scroll kare (page nahi hilega)
  useEffect(() => {
    const list = tabListRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab) return;
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
  }, [active, reduce]);

  useEffect(() => () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    clearProgrammatic();
  }, [clearProgrammatic]);

  return (
    <div>
      {/* Tabs: tap karke bhi badlo */}
      <div
        ref={tabListRef}
        role="tablist"
        aria-label="Result sections"
        className="relative -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => {
          const isActive = i === active;
          return (
            <button
              key={slide.id}
              ref={(el) => { tabRefs.current[i] = el; }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => goTo(i)}
              // Active tab upar (z-10): glide karta hara pill dusre tabs ke
              // safed background ke peeche chhup kar atakna nahi chahiye
              className={`relative shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors duration-300 active:scale-95 ${
                isActive
                  ? 'z-10 text-[#F5F2EB]'
                  : 'z-0 bg-white text-[#1E4D3B] ring-1 ring-[#E7E2D7] hover:ring-[#D97706]/50 dark:bg-[#173A2B] dark:text-[#B9CFC0] dark:ring-[#2F5D46]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="result-tab-pill"
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#1E4D3B] dark:bg-[#2F7A5C]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {slide.label}
                {slide.badge && !isActive && (
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D97706]" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Swipe track: ek card, ek screen */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        onTouchStart={() => { setTouched(true); clearProgrammatic(); }}
        data-lenis-prevent
        role="region"
        aria-roledescription="carousel"
        aria-label="Tax result cards, swipe sideways"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goTo(active + 1);
          if (e.key === 'ArrowLeft') goTo(active - 1);
        }}
        style={{ height: trackHeight, transitionTimingFunction: `cubic-bezier(${EASE.join(',')})` }}
        className="mt-2 flex items-start snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth outline-none transition-[height] duration-[550ms] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <section
            key={slide.id}
            role="tabpanel"
            aria-label={slide.label}
            className="w-full shrink-0 snap-center snap-always px-0.5 pt-1"
          >
            <div
              ref={(el) => { contentRefs.current[i] = el; }}
              className="rounded-2xl pb-1 transition-[transform,opacity] duration-500"
              style={{
                transform: reduce || i === active ? 'scale(1)' : 'scale(0.985)',
                opacity: i === active ? 1 : 0.65,
                transitionTimingFunction: `cubic-bezier(${EASE.join(',')})`,
                willChange: 'transform, opacity',
              }}
            >
              {slide.node}
            </div>
          </section>
        ))}
      </div>

      {/* Bindu indicator + swipe hint */}
      <div className="relative mt-1.5 flex items-center justify-center gap-2">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Go to ${slide.label}`}
            onClick={() => goTo(i)}
            className="flex h-6 items-center justify-center px-0.5 active:scale-90"
          >
            <motion.span
              animate={{
                width: i === active ? 22 : 7,
                backgroundColor: i === active ? '#D97706' : 'rgba(217,119,6,0.35)',
              }}
              transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
              className="block h-[7px] rounded-full"
            />
          </button>
        ))}
        <span
          className={`pointer-events-none absolute right-0 flex items-center gap-1 text-[10px] font-semibold text-slate-400 transition-opacity duration-500 dark:text-[#B9CFC0] ${touched ? 'opacity-0' : 'opacity-100'}`}
          aria-hidden={touched}
        >
          <MoveHorizontal className="h-3.5 w-3.5 text-[#D97706]" />
          Swipe
        </span>
      </div>
    </div>
  );
};
