/**
 * Dashboard motion: result beats + tax curve.
 * Sirf browser ka apna animation (WAAPI) — koi library nahi.
 * Baaki app framer-motion par hai; ye do jagah halki hain,
 * isliye alag library ka bojh nahi uthaya.
 */

type Cleanup = () => void;

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Calculate result beats: sections ek naram kram mein uthte hain. */
export async function animateResultBeats(root: HTMLElement): Promise<Cleanup> {
  if (reduced()) return () => {};
  const beats = Array.from(root.querySelectorAll<HTMLElement>('[data-gsap-beat]'));
  const anims = beats.map((el, i) =>
    el.animate(
      [
        { opacity: 0, transform: 'translateY(36px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 450, delay: i * 50, easing: EASE, fill: 'backwards' },
    ),
  );
  return () => anims.forEach((a) => a.cancel());
}

/** Tax curve draw: dono line kheenchti hain, amber bindu line par safar karta hai. */
export async function animateTaxCurve(root: HTMLElement): Promise<Cleanup> {
  if (reduced()) return () => {};
  const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-gsap-curve]'));
  const dot = root.querySelector<HTMLElement>('[data-gsap-dot]');
  if (!paths.length) return () => {};

  const anims = paths.map((path, i) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = String(len);
    return path.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      { duration: 900, delay: i * 80, easing: EASE, fill: 'backwards' },
    );
  });

  let raf = 0;
  const amber = paths[paths.length - 1];
  if (dot && amber) {
    const len = amber.getTotalLength();
    const start = performance.now() + 80;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 900));
      const eased = 1 - Math.pow(1 - p, 3);
      const pt = amber.getPointAtLength(eased * len);
      dot.style.left = `${(pt.x / 500) * 100}%`;
      dot.style.top = `${(pt.y / 160) * 100}%`;
      dot.style.opacity = p > 0.02 ? '1' : '0';
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  return () => {
    anims.forEach((a) => a.cancel());
    cancelAnimationFrame(raf);
  };
}
