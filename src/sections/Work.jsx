import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '../data/profile';
import { gsap, prefersReducedMotion, useMediaQuery, useReveals } from '../lib/motion';
import Frame from './work/Frame';
import CaseSheet from './work/CaseSheet';
import './Work.css';

const WIDE = '(min-width: 1024px) and (min-height: 620px)';

/**
 * Selected work. On wide screens the section pins and the cases slide past sideways;
 * the long National Portal screenshot scrolls inside its window as it goes.
 */
export default function Work() {
  const root = useRef(null);
  const pin = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);
  const wide = useMediaQuery(WIDE);
  const [open, setOpen] = useState(null);
  useReveals(root);

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (!wide || reduced) {
        if (reduced) return;
        // Phones: the long page still scrolls inside its frame.
        gsap.utils.toArray('.frame--scroll img').forEach((img) => {
          gsap.to(img, {
            y: () => -(img.offsetHeight - img.parentElement.offsetHeight),
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top 85%', end: 'bottom 15%', scrub: 0.6, invalidateOnRefresh: true },
          });
        });
        return;
      }
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const slide = gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => bar.current?.style.setProperty('--p', self.progress.toFixed(4)),
        },
      });

      gsap.utils.toArray('.case').forEach((el) => {
        gsap.fromTo(
          el.querySelector('.frame'),
          { rotate: -2.5, scale: 0.9 },
          {
            rotate: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: el, containerAnimation: slide, start: 'left right', end: 'left 25%', scrub: true },
          },
        );
        gsap.fromTo(
          el.querySelector('.case__body'),
          { xPercent: 30, opacity: 0 },
          {
            xPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: el, containerAnimation: slide, start: 'left 85%', end: 'left 30%', scrub: true },
          },
        );
      });

      gsap.utils.toArray('.frame--scroll img').forEach((img) => {
        gsap.to(img, {
          y: () => -(img.offsetHeight - img.parentElement.offsetHeight),
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.case'),
            containerAnimation: slide,
            start: 'left 60%',
            end: 'right 40%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [wide]);

  const show = (p, e) => {
    const el = e.currentTarget.closest('.case').querySelector('.frame');
    const r = el.getBoundingClientRect();
    setOpen({ project: p, from: { top: r.top, right: r.right, bottom: r.bottom, left: r.left } });
  };

  return (
    <section id="work" className={`work theme-light sheet${wide ? ' work--wide' : ''}`} ref={root} aria-labelledby="work-title">
      <div className="work__pin" ref={pin}>
        <div className="work__track" ref={track}>
          <div className="work__intro">
            <h2 id="work-title" className="h2" data-reveal>
              Selected work
            </h2>
            <p className="lead" data-fade>
              Two national e-government platforms I have coordinated and supported, and one product I built myself.
            </p>
            {wide && (
              <p className="work__hint" aria-hidden="true">
                <span className="work__hint-arrow" />
                Keep scrolling, the work moves sideways
              </p>
            )}
          </div>

          {projects.map((p) => (
            <article key={p.id} id={p.id} className="case" aria-labelledby={`${p.id}-title`}>
              <button type="button" className="case__media" onClick={(e) => show(p, e)} data-cursor="Read" aria-label={`Read the ${p.title} case study`}>
                <Frame {...p.media} urlLabel={p.urlLabel} />
              </button>
              <div className="case__body">
                <p className="case__client">{p.client}</p>
                <h3 id={`${p.id}-title`} className="case__title">
                  {p.title}
                </h3>
                <p className="case__role">{p.role}</p>
                <p className="case__text">{p.steps.overview}</p>
                <div className="case__actions">
                  <button type="button" className="btn" onClick={(e) => show(p, e)}>
                    Read the case study
                  </button>
                  <a className="case__link" href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.urlLabel}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
        {wide && (
          <div className="work__bar" ref={bar} aria-hidden="true">
            <span />
          </div>
        )}
      </div>
      {open && <CaseSheet project={open.project} from={open.from} onClose={() => setOpen(null)} />}
    </section>
  );
}
