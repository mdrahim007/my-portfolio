import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowDownRight, FileText } from 'lucide-react';
import { person } from '../data/profile';
import { gsap, isFinePointer, onAnchorClick, prefersReducedMotion, useDhakaTime, useLensType, useMagnetic } from '../lib/motion';
import Letters from '../lib/Letters';

export default function Hero({ onOpenCV }) {
  const root = useRef(null);
  const name = useRef(null);
  const cv = useRef(null);
  const [ready, setReady] = useState(() => prefersReducedMotion());
  const time = useDhakaTime();
  useMagnetic(cv, 0.22);
  useLensType(name, { enabled: ready, rest: [720, 100], near: [900, 125], radius: 300 });

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.2, onComplete: () => setReady(true) });
      tl.set('.hero__name', { opacity: 1 })
        .fromTo(
          '.hero__name .ch',
          { yPercent: 118, '--w': 240, '--d': 75 },
          { yPercent: 0, '--w': 720, '--d': 100, duration: 1.6, ease: 'expo.out', stagger: 0.045 },
          0,
        )
        .fromTo('[data-intro]:not(.hero__name)', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 0.55);

      // Leaving: the words lift away while the map stays for the story.
      gsap.to('.hero__content', {
        yPercent: -12,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 20%', scrub: true },
      });
      gsap.fromTo(
        '.hero__bn',
        { xPercent: 0 },
        { xPercent: -22, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" className="hero" ref={root}>
      <p className="hero__bn" lang="bn" aria-hidden="true">
        আব্দুর রহিম
      </p>
      <div className="container hero__content">
        <p className="hero__status" data-intro>
          <span className="live-dot" aria-hidden="true" />
          Now coordinating {person.now.project} for {person.now.client}
        </p>

        <h1 className="hero__name" ref={name} aria-label={person.name} data-intro>
          <span className="hero__line">
            <Letters text={person.first} />
          </span>
          <span className="hero__line">
            <Letters text={person.last} />
          </span>
        </h1>

        <div className="hero__lede">
          <p className="hero__role" data-intro>
            {person.title}
          </p>
          <p className="hero__intro" data-intro>
            {person.intro}
          </p>
          <div className="hero__actions" data-intro>
            <button ref={cv} type="button" className="btn" onClick={onOpenCV} data-cursor="Open">
              <FileText aria-hidden="true" />
              View CV
            </button>
            <a href="#contact" className="btn btn--line" onClick={onAnchorClick}>
              Get in touch
              <ArrowDownRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero__foot" data-intro>
          <p className="hero__time">
            Dhaka <span className="tabular">{time}</span>
          </p>
          <a href="#story" className="hero__cue" onClick={onAnchorClick}>
            <span className="hero__cue-line" aria-hidden="true" />
            Scroll to follow the route
          </a>
          {isFinePointer() && <p className="hero__hint">Point at the map to find a district</p>}
        </div>
      </div>
    </section>
  );
}
