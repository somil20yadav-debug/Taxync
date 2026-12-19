import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MoveHorizontal } from 'lucide-react';
import { EASE } from '../motion';

export interface ResultSlide {
  id: string;
  label: string;
  node: React.ReactNode;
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

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const next = Math.max(0, Math.min(slides.length - 1, index));
      setTouched(true);
      track.scrollTo({ left: next * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    },
    [reduce, slides.length],
  );

  // Swipe par bindu/tab sync (rAF throttle, jhatka nahi)
  const onScroll = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return;
      const index = Math.round(track.scrollLeft / track.clientWidth);
      setActive((prev) => (prev === index ? prev : Math.max(0, Math.min(slides.length - 1, index))));
    });
  }, [slides.length]);

  useEffect(() => () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); }, []);

  return (
    <div>
      {/* Tabs: tap karke bhi badlo */}
      <div
        role="tablist"
        aria-label="Result sections"
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => {
          const isActive = i === active;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => goTo(i)}
              className={`relative shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors duration-300 active:scale-95 ${
                isActive
                  ? 'text-[#F5F2EB]'
                  : 'bg-white text-[#1E4D3B] ring-1 ring-[#E7E2D7] hover:ring-[#D97706]/50 dark:bg-[#173A2B] dark:text-[#B9CFC0] dark:ring-[#2F5D46]'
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
              <span className="relative z-10">{slide.label}</span>
            </button>
          );
        })}
      </div>

      {/* Swipe track: ek card, ek screen */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        onTouchStart={() => setTouched(true)}
        data-lenis-prevent
        role="region"
        aria-roledescription="carousel"
        aria-label="Tax result cards, swipe sideways"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goTo(active + 1);
          if (e.key === 'ArrowLeft') goTo(active - 1);
        }}
        className="mt-2 flex h-[58dvh] min-h-[400px] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:h-[66dvh]"
      >
        {slides.map((slide, i) => (
          <section
            key={slide.id}
            role="tabpanel"
            aria-label={slide.label}
            className="h-full w-full shrink-0 snap-center snap-always px-0.5"
          >
            <div
              data-lenis-prevent
              className="h-full overflow-y-auto overscroll-contain rounded-2xl pb-2 transition-[transform,opacity] duration-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
      <div className="mt-3 flex items-center justify-center gap-2">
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
      </div>
      <p
        className={`mt-0.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400 transition-opacity duration-500 dark:text-[#B9CFC0] ${touched ? 'opacity-0' : 'opacity-100'}`}
        aria-hidden={touched}
      >
        <MoveHorizontal className="h-3.5 w-3.5 text-[#D97706]" />
        Swipe sideways, like Instagram
      </p>
    </div>
  );
};
