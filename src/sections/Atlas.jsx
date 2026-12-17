import { useLayoutEffect, useRef } from 'react';
import { KURIGRAM } from '../data/bangladesh';
import { Atlas as AtlasEngine, HQ_UNIT, MAP_H, MAP_W } from '../lib/atlas';
import { gsap, prefersReducedMotion, ScrollTrigger, useReveals } from '../lib/motion';
import Hero from './Hero';
import Story from './Story';
import './Atlas.css';

const CENTER = { fu: MAP_W / 2, fv: MAP_H / 2 };
const [KU, KV] = HQ_UNIT[KURIGRAM];

// What the map shows for the hero and each chapter (reduced motion jumps between these).
const STATES = [
  { zoom: 1, ...CENTER, ambient: 1, kurigram: 0, route: 0, dhaka: 0, lit: 0, pulses: 0 },
  { zoom: 2.15, fu: KU, fv: KV + 0.25, ambient: 0, kurigram: 1, route: 0, dhaka: 0, lit: 0, pulses: 0 },
  { zoom: 1, ...CENTER, ambient: 0, kurigram: 0.55, route: 1, dhaka: 1, lit: 1, pulses: 0 },
  { zoom: 1, ...CENTER, ambient: 0, kurigram: 0.55, route: 1, dhaka: 1, lit: 1, pulses: 1 },
];

/**
 * The map stage stays on screen (sticky) through the hero and the story,
 * so one map carries both. The story's scroll drives the map's state.
 */
export default function Atlas({ onOpenCV }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const slot = useRef(null);
  const story = useRef(null);
  const rail = useRef(null);
  useReveals(story);

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion();
    const atlas = new AtlasEngine(canvas.current, slot.current, { reduced });
    const s = atlas.s;
    atlas.start();

    const io = new IntersectionObserver(([e]) => atlas.setVisible(e.isIntersecting));
    io.observe(canvas.current);
    let t;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => atlas.resize(), 120);
    });
    ro.observe(root.current);
    ro.observe(slot.current);

    const setRail = (p) => rail.current?.style.setProperty('--p', p.toFixed(4));
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      if (reduced) {
        const parts = gsap.utils.toArray('[data-chapter]');
        parts.forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 65%',
            end: 'bottom 65%',
            onToggle: (self) => {
              if (self.isActive) {
                Object.assign(s, STATES[i + 1]);
                setRail([0.15, 0.5, 0.86][i]);
              } else if (i === 0 && self.direction < 0) {
                Object.assign(s, STATES[0]);
                setRail(0);
              }
            },
          });
        });
        return;
      }

      gsap.to(s, { assemble: 1, duration: 2.9, ease: 'none', delay: 0.15 });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: story.current,
          start: 'top 85%',
          end: 'bottom bottom',
          scrub: 1.1,
          onUpdate: (self) => setRail(self.progress),
        },
      });
      tl.to(s, { ...STATES[1], duration: 2.4 }, 0.2)
        .to(s, { zoom: 1, ...CENTER, duration: 1.7 }, 3.4)
        .to(s, { route: 1, dhaka: 1, duration: 1.5, ease: 'power1.inOut' }, 3.6)
        .to(s, { lit: 1, duration: 2.3, ease: 'none' }, 4.9)
        .to(s, { kurigram: 0.55, duration: 1 }, 5.6)
        .to(s, { pulses: 1, duration: 1, ease: 'none' }, 7.3)
        .to({}, { duration: 1.2 }, 8.8);

      // Phones: the text sits over the map in the hero; in the story it moves to cards.
      mm.add('(max-width: 819px)', () => {
        gsap.to('.atlas__shade', {
          opacity: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: story.current, start: 'top bottom', end: 'top 45%', scrub: true },
        });
      });

      gsap.fromTo(
        rail.current,
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: { trigger: story.current, start: 'top 75%', end: 'top 35%', scrub: true },
        },
      );
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
      io.disconnect();
      ro.disconnect();
      clearTimeout(t);
      atlas.destroy();
    };
  }, []);

  return (
    <div className="atlas theme-dark" ref={root}>
      <div className="atlas__stage" aria-hidden="true">
        <canvas className="atlas__canvas" ref={canvas} />
        <div className="atlas__slot" ref={slot} />
        <div className="atlas__shade" />
        <div className="atlas__rail" ref={rail}>
          <span className="atlas__rail-track">
            <span className="atlas__rail-fill" />
          </span>
          <span className="atlas__stop" style={{ '--at': 0.15 }}>
            Kurigram
          </span>
          <span className="atlas__stop" style={{ '--at': 0.5 }}>
            64 districts
          </span>
          <span className="atlas__stop atlas__stop--now" style={{ '--at': 0.86 }}>
            Now
          </span>
        </div>
      </div>
      <div className="atlas__content">
        <Hero onOpenCV={onOpenCV} />
        <Story innerRef={story} />
      </div>
    </div>
  );
}
