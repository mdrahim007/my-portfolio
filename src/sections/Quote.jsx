import { useLayoutEffect, useRef } from 'react';
import { quote } from '../data/profile';
import { gsap, prefersReducedMotion } from '../lib/motion';
import './Quote.css';

/** The words light up as they are read; the quote mark swings in with them. */
export default function Quote() {
  const root = useRef(null);
  const words = quote.text.split(' ');

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const st = { trigger: '.quote__text', start: 'top 82%', end: 'bottom 50%', scrub: 0.6 };
      gsap.fromTo('.quote__w', { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.06, scrollTrigger: st });
      gsap.fromTo('.quote__mark', { rotate: -40, scale: 0.4, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { ...st, end: 'top 40%' } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="quote theme-light section" ref={root} aria-label="A word from a colleague">
      <div className="container">
        <figure className="quote__fig">
          <span className="quote__mark" aria-hidden="true">
            “
          </span>
          <blockquote className="quote__text">
            <p>
              {words.map((w, i) => (
                <span key={i} className="quote__w">
                  {w}
                  {i < words.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>
          </blockquote>
          <figcaption className="quote__by">
            <span className="quote__name">{quote.author}</span>
            <span>{quote.role}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
