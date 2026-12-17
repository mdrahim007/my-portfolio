import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import Frame from './Frame';

const STEPS = [
  ['overview', 'Overview'],
  ['challenge', 'Challenge'],
  ['solution', 'Solution'],
  ['impact', 'Impact'],
];

/**
 * Full case study. It grows out of the screenshot that was clicked (`from` is that
 * element's rectangle) and shrinks back into it on close.
 */
export default function CaseSheet({ project, from, onClose }) {
  const root = useRef(null);
  const closeBtn = useRef(null);
  const closing = useRef(false);

  const inset = () => {
    if (!from) return 'inset(30% 20% 30% 20% round 24px)';
    const W = window.innerWidth;
    const H = window.innerHeight;
    return `inset(${from.top}px ${W - from.right}px ${H - from.bottom}px ${from.left}px round 18px)`;
  };

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .fromTo(root.current, { clipPath: inset() }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1, ease: 'expo.inOut' })
        .from('.sheet__in > *', { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.55);
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) {
      onClose();
      return;
    }
    gsap.to(root.current, { clipPath: inset(), duration: 0.8, ease: 'expo.inOut', onComplete: onClose });
  };

  useEffect(() => {
    const returnFocus = document.activeElement;
    window.__lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      window.__lenis?.start();
      returnFocus?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div
      ref={root}
      className="sheet-case theme-light"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      data-lenis-prevent
    >
      <div className="sheet__top">
        <p className="sheet__client">{project.client}</p>
        <button ref={closeBtn} type="button" className="sheet__close" onClick={close} aria-label="Close case study">
          <X aria-hidden="true" />
        </button>
      </div>
      <div className="container sheet__in">
        <h2 id="case-title" className="sheet__title">
          {project.title}
        </h2>
        <dl className="sheet__meta">
          <div>
            <dt>Client</dt>
            <dd>{project.client}</dd>
          </div>
          <div>
            <dt>My role</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>Live</dt>
            <dd>
              <a href={project.url} target="_blank" rel="noopener noreferrer">
                {project.urlLabel}
              </a>
            </dd>
          </div>
        </dl>
        <div className="sheet__media">
          <Frame {...project.media} kind={project.media.kind === 'scroll' ? 'tall' : project.media.kind} urlLabel={project.urlLabel} eager />
        </div>
        <ol className="sheet__steps">
          {STEPS.map(([key, label], i) => (
            <li key={key}>
              <span className="sheet__n tabular">{i + 1}</span>
              <h3>{label}</h3>
              <p>{project.steps[key]}</p>
            </li>
          ))}
        </ol>
        <div className="sheet__links">
          <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
            Visit {project.urlLabel}
            <ArrowUpRight aria-hidden="true" />
          </a>
          {project.store && (
            <a className="btn btn--line" href={project.store} target="_blank" rel="noopener noreferrer">
              Get it on Google Play
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
          <button type="button" className="btn btn--line" onClick={close}>
            Back to work
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
