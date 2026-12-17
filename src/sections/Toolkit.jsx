import { useLayoutEffect, useRef } from 'react';
import { focus, tools } from '../data/profile';
import { gsap, prefersReducedMotion, ScrollTrigger, useReveals } from '../lib/motion';
import './Toolkit.css';

const ROWS = [tools.slice(0, 4), tools.slice(4)];

/** Two rows of tools drift in opposite directions; scrolling speeds them up and can turn them round. */
export default function Toolkit() {
  const root = useRef(null);
  useReveals(root);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const loops = gsap.utils.toArray('.marquee__inner').map((el, i) =>
        gsap.fromTo(el, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38, ease: 'none', repeat: -1 }),
      );
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const dir = self.direction;
          const boost = 1 + Math.min(6, Math.abs(self.getVelocity()) / 220);
          loops.forEach((t) =>
            gsap.to(t, {
              timeScale: dir * boost,
              duration: 0.25,
              overwrite: true,
              onComplete: () => gsap.to(t, { timeScale: dir, duration: 1.4, overwrite: true }),
            }),
          );
        },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="toolkit theme-light sheet section" ref={root} aria-labelledby="toolkit-title">
      <div className="container toolkit__head">
        <h2 id="toolkit-title" className="h2" data-reveal>
          What I focus on, and what I use
        </h2>
      </div>

      <ul className="container focus">
        {focus.map((f) => (
          <li key={f.title} className="focus__item" data-fade>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ul>

      <div className="marquee" aria-label="Tools and platforms">
        <ul className="sr-only">
          {tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {ROWS.map((row, i) => (
          <div className={`marquee__row marquee__row--${i}`} key={i} aria-hidden="true">
            <div className="marquee__inner">
              {[0, 1].map((half) => (
                <div className="marquee__half" key={half}>
                  {[...row, ...row].map((t, j) => (
                    <span key={`${t}-${j}`} className={`marquee__item${(j + i) % 2 ? ' is-outline' : ''}`}>
                      {t}
                      <i className="marquee__sun" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
