/**
 * GSAP sirf dashboard curve + calculate result ke liye.
 * Dynamic import: gsap initial bundle mein nahi aata, calculate par load hota hai.
 * Baaki app framer-motion par hi hai.
 */

type Cleanup = () => void;

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lenis wala scroll container (Layout ka <main>). */
function scroller(): HTMLElement | undefined {
  return document.getElementById('taxync-scroll') ?? undefined;
}

async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  // Lenis ke saath sync: lenis scroll par ScrollTrigger update
  const lenis = (window as unknown as { __taxyncLenis?: { on: (e: string, cb: () => void) => void } }).__taxyncLenis;
  lenis?.on('scroll', ScrollTrigger.update);
  return { gsap, ScrollTrigger };
}

/**
 * Calculate result beats: sections ek naram timeline mein uthte hain.
 * Har beat [data-gsap-beat] wala section hai.
 */
export async function animateResultBeats(root: HTMLElement): Promise<Cleanup> {
  if (reduced()) return () => {};
  const { gsap } = await loadGsap();
  const beats = root.querySelectorAll('[data-gsap-beat]');
  if (!beats.length) return () => {};

  const ctx = gsap.context(() => {
    gsap.timeline({ defaults: { ease: 'power3.out' } }).fromTo(
      beats,
      { autoAlpha: 0, y: 36 },
      { autoAlpha: 1, y: 0, duration: 1.05, stagger: 0.18, clearProps: 'transform,opacity,visibility' },
    );
  }, root);
  return () => ctx.revert();
}

/**
 * Tax curve draw scroll par: ScrollTrigger scrub se dono line kheenchti hain,
 * amber bindu nayi-regime line par safar karta hai.
 */
export async function animateTaxCurve(root: HTMLElement): Promise<Cleanup> {
  if (reduced()) return () => {};
  const { gsap } = await loadGsap();
  const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-gsap-curve]'));
  const dot = root.querySelector<SVGCircleElement>('[data-gsap-dot]');
  if (!paths.length) return () => {};

  const ctx = gsap.context(() => {
    paths.forEach((path, i) => {
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          ease: 'none',
          delay: i * 0.15,
          scrollTrigger: {
            trigger: root,
            scroller: scroller(),
            start: 'top 88%',
            end: 'top 38%',
            scrub: 0.6,
          },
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
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          scroller: scroller(),
          start: 'top 88%',
          end: 'top 38%',
          scrub: 0.6,
        },
        onUpdate: () => {
          const pt = amber.getPointAtLength(state.p * len);
          dot.setAttribute('cx', String(pt.x));
          dot.setAttribute('cy', String(pt.y));
          dot.setAttribute('opacity', state.p > 0.02 ? '1' : '0');
        },
      });
    }
  }, root);
  return () => ctx.revert();
}
