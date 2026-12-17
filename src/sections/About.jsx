import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MapPin, Repeat } from 'lucide-react';
import { about, person } from '../data/profile';
import { gsap, isFinePointer, prefersReducedMotion, useReveals } from '../lib/motion';
import './About.css';

/**
 * Two photos in one frame: at the desk, and on stage. A lens under the pointer
 * shows the second one; on touch screens a button swaps them.
 */
export default function About() {
  const root = useRef(null);
  const fig = useRef(null);
  const [swapped, setSwapped] = useState(false);
  const [fine] = useState(() => isFinePointer() && !prefersReducedMotion());
  useReveals(root);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about__frame',
        { clipPath: 'inset(18% 12% 18% 12% round 32px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 32px)',
          ease: 'none',
          scrollTrigger: { trigger: '.about__photo', start: 'top 92%', end: 'top 35%', scrub: true },
        },
      );
      gsap.fromTo(
        '.about__frame img',
        { scale: 1.2 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: '.about__photo', start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = fig.current;
    if (!fine || !el) return undefined;
    const x = gsap.quickTo(el, '--x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(el, '--y', { duration: 0.5, ease: 'power3' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      x(e.clientX - r.left);
      y(e.clientY - r.top);
    };
    const enter = (e) => {
      const r = el.getBoundingClientRect();
      gsap.set(el, { '--x': e.clientX - r.left, '--y': e.clientY - r.top });
      gsap.to(el, { '--r': 150, duration: 0.7, ease: 'expo.out' });
    };
    const leave = () => gsap.to(el, { '--r': 0, duration: 0.5, ease: 'power3.in' });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [fine]);

  return (
    <section id="about" className="about theme-light section" ref={root} aria-labelledby="about-title">
      <div className="container about__grid">
        <figure className="about__photo">
          <div className={`about__frame${swapped ? ' is-swapped' : ''}`} ref={fig}>
            <img className="about__a" src="/about.webp" width="1100" height="1278" alt={`${person.name} working at a laptop`} loading="lazy" decoding="async" />
            <img className="about__b" src="/about-speaking.webp" width="1100" height="1328" alt={`${person.name} speaking at a training session`} loading="lazy" decoding="async" />
          </div>
          <figcaption className="about__cap">
            {fine ? (
              'At the desk, and in front of a room. Move over the photo to see both.'
            ) : (
              <button type="button" className="about__swap" onClick={() => setSwapped((v) => !v)}>
                <Repeat aria-hidden="true" />
                {swapped ? 'Show me at the desk' : 'Show me speaking'}
              </button>
            )}
          </figcaption>
        </figure>

        <div className="about__text">
          <h2 id="about-title" className="h2" data-reveal>
            About me
          </h2>
          {about.map((p, i) => (
            <p key={p.slice(0, 24)} className={i === 0 ? 'lead' : undefined} data-fade>
              {p}
            </p>
          ))}
          <ul className="about__facts" data-fade>
            <li>
              <span className="status">Available for full-time roles</span>
            </li>
            <li>
              <MapPin aria-hidden="true" />
              {person.location}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
