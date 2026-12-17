import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Smooth scroll for the whole page. Skipped entirely for reduced motion. */
export function useLenis() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);
}

/** Element drifts toward the pointer while hovered (mouse/trackpad only). */
export function useMagnetic(ref, strength = 0.3) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !isFinePointer()) return undefined;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref, strength]);
}

/** Buttons: the hover fill grows from where the pointer entered. One listener for the page. */
export function useButtonFill() {
  useEffect(() => {
    const on = (e) => {
      const b = e.target.closest?.('.btn');
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', `${e.clientX - r.left}px`);
      b.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointerover', on);
    document.addEventListener('pointerout', on);
    return () => {
      document.removeEventListener('pointerover', on);
      document.removeEventListener('pointerout', on);
    };
  }, []);
}

/** Scroll to an in-page anchor, through Lenis when it is running. */
export function scrollToHash(hash) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }
  history.replaceState(null, '', hash === '#top' ? window.location.pathname : hash);
}

/** onClick handler for <a href="#..."> links. */
export const onAnchorClick = (e) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash || !hash.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

/** Live boolean for a CSS media query. */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Headings marked [data-reveal] rise line by line out of a mask as they scroll in;
 * blocks marked [data-fade] ease up once. Scoped to `root`. Skipped for reduced motion.
 */
export function useReveals(root) {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              rotate: 2.5,
              transformOrigin: '0% 0%',
              duration: 1.25,
              ease: 'expo.out',
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }),
        });
      });
      ScrollTrigger.batch('[data-fade]', {
        start: 'top 90%',
        once: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true },
          ),
      });
    }, root);
    return () => ctx.revert();
  }, [root]);
}

/**
 * Letters marked [data-ch] get heavier and wider near the pointer, like a lens over the type.
 * Works on Mona Sans' weight and width axes through the --w and --d custom properties.
 */
export function useLensType(ref, { radius = 320, rest = [720, 100], near = [900, 125], enabled = true } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || prefersReducedMotion() || !isFinePointer()) return undefined;
    const chars = [...el.querySelectorAll('[data-ch]')];
    const cur = chars.map(() => [rest[0], rest[1]]);
    let px = -1e4;
    let py = -1e4;
    let raf = 0;
    let idle = 0;

    const tick = () => {
      const rects = chars.map((c) => c.getBoundingClientRect());
      let moving = false;
      chars.forEach((c, i) => {
        const r = rects[i];
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const k = Math.max(0, 1 - d / radius) ** 1.6;
        const tw = rest[0] + (near[0] - rest[0]) * k;
        const td = rest[1] + (near[1] - rest[1]) * k;
        const c0 = cur[i];
        c0[0] += (tw - c0[0]) * 0.16;
        c0[1] += (td - c0[1]) * 0.16;
        if (Math.abs(tw - c0[0]) > 0.5 || Math.abs(td - c0[1]) > 0.05) moving = true;
        c.style.setProperty('--w', c0[0].toFixed(1));
        c.style.setProperty('--d', c0[1].toFixed(2));
      });
      idle = moving ? 0 : idle + 1;
      raf = idle > 4 ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      px = e.clientX;
      py = e.clientY;
      kick();
    };
    const leave = () => {
      px = -1e4;
      py = -1e4;
      kick();
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, enabled]);
}

/** Local time in Dhaka, refreshed every 20 seconds. */
export function useDhakaTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', hour12: true })
      .format(new Date())
      .replace(' ', ' ');
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 20000);
    return () => clearInterval(id);
  }, []);
  return t;
}

/** Paused GSAP timeline built once; restarts whenever `play` turns true. Skipped for reduced motion. */
export function useDiagramTimeline(root, play, build) {
  const tl = useRef(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      tl.current = build(gsap.timeline({ paused: true }));
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (play && tl.current) tl.current.restart();
  }, [play]);
}
