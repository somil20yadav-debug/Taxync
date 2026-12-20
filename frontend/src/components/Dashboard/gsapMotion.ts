/**
 * GSAP sirf dashboard curve + calculate result ke liye.
 * Dynamic import: gsap initial bundle mein nahi aata, calculate par load hota hai.
 * Baaki app framer-motion par hi hai.
 */

type Cleanup = () => void;

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function loadGsap() {
  const { gsap } = await import('gsap');
  return gsap;
}

/**
 * Calculate result beats: sections ek naram timeline mein uthte hain.
 * Har beat [data-gsap-beat] wala section hai.
 */
export async function animateResultBeats(root: HTMLElement): Promise<Cleanup> {
  if (reduced()) return () => {};
  const gsap = await loadGsap();
  const beats = root.querySelectorAll('[data-gsap-beat]');
  if (!beats.length) return () => {};

  const ctx = gsap.context(() => {
    gsap.timeline({ defaults: { ease: 'power3.out' } }).fromTo(
      beats,
      { autoAlpha: 0, y: 36 },
      { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, clearProps: 'transform,opacity,visibility' },
    );
  }, root);
  return () => ctx.revert();
}

/**
 * Tax curve draw: dono line kheenchti hain, amber bindu nayi-regime
 * line par safar karta hai.
 */
export async function animateTaxCurve(root: HTMLElement): Promise<Cleanup> {
  if (reduced()) return () => {};
  const gsap = await loadGsap();
  const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-gsap-curve]'));
  const dot = root.querySelector<HTMLElement>('[data-gsap-dot]');
  if (!paths.length) return () => {};

  const ctx = gsap.context(() => {
    paths.forEach((path, i) => {
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          ease: 'power2.out',
          duration: 0.9,
          delay: i * 0.08,
        },
      );
    });

    // Bindu doosri (amber) line par scroll ke saath chalta hai
    const amber = paths[paths.length - 1];
    if (dot && amber) {
      const len = amber.getTotalLength();
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: 'power2.out',
        duration: 0.9,
        delay: 0.08,
        onUpdate: () => {
          const pt = amber.getPointAtLength(state.p * len);
          dot.style.left = `${(pt.x / 500) * 100}%`;
          dot.style.top = `${(pt.y / 160) * 100}%`;
          dot.style.opacity = state.p > 0.02 ? '1' : '0';
        },
      });
    }
  }, root);
  return () => ctx.revert();
}
