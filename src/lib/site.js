// Shared by every section: the GSAP set-up, small helpers, smooth scroll, and the two
// messages sections send each other (open the brief, start the invite with a project).
import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Draggable);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, Draggable };

const media = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches;
export const reduced = media('(prefers-reduced-motion: reduce)');
export const fine = media('(hover: hover) and (pointer: fine)');

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Small seeded random, so the mess looks the same on every visit.
export function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const dhaka = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', ...opts });

// 'YYYY-MM' as a number of years, and as 'Mar 2021'.
export const ymNum = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return y + (m - 1) / 12;
};
export const ymLabel = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-GB', { month: 'short', year: 'numeric' });
};
export const nowNum = () => {
  const d = new Date();
  return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12;
};

/* ---------- smooth scroll ---------- */

let lenis = null;
export const getLenis = () => lenis;

// Starts smooth scrolling (never with reduced motion) and returns what stops it.
export function startLenis() {
  if (reduced) return () => {};
  lenis = new Lenis({ lerp: 0.1 });
  window.__lenis = lenis; // the CV window pauses it while open
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
    window.__lenis = null;
  };
}

export function scrollToTarget(target, duration = 1.4) {
  if (lenis) lenis.scrollTo(target, { duration });
  else window.scrollTo({ top: typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY });
}

// Links to a part of the page glide there instead of jumping.
export function useAnchorScroll() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || a.classList.contains('skip') || e.defaultPrevented) return;
      const id = a.getAttribute('href');
      const el = id === '#top' ? null : document.querySelector(id);
      if (id !== '#top' && !el) return;
      e.preventDefault();
      scrollToTarget(el ?? 0);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}

/* ---------- messages between sections ---------- */

function channel() {
  const fns = new Set();
  const send = (value) => fns.forEach((fn) => fn(value));
  const listen = (fn) => {
    fns.add(fn);
    return () => {
      fns.delete(fn);
    };
  };
  return [send, listen];
}

// The board's "Book a kick-off" starts the invite with the visitor's own loose end.
export const [prefillInvite, onPrefill] = channel();
// Any "30-second brief" button opens the one brief.
export const [openBrief, onOpenBrief] = channel();
