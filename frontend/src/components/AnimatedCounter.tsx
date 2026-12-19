import React, { useEffect, useRef } from 'react';

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  durationMs?: number;
  delayMs?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '₹',
  durationMs = 1600,
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const startValue = shownRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || startValue === value) {
      shownRef.current = value;
      el.textContent = `${prefix}${value.toLocaleString('en-IN')}`;
      return;
    }
    let frame = 0;
    let start: number | null = null;
    const step = (now: number) => {
      if (start === null) start = now + delayMs;
      const progress = Math.min(Math.max((now - start) / durationMs, 0), 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOut cubic
      const current = Math.round(startValue + (value - startValue) * eased);
      shownRef.current = current;
      el.textContent = `${prefix}${current.toLocaleString('en-IN')}`;
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, prefix, durationMs, delayMs]);

  return <span ref={ref} className={className}>{prefix}0</span>;
};
