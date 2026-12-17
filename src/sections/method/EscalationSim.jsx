import { useLayoutEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../lib/motion';

const TIERS = [
  { y: 250, name: 'L1', label: 'Service desk' },
  { y: 160, name: 'L2', label: 'Support engineers' },
  { y: 70, name: 'L3', label: 'Core development' },
];
const R = 56;
const C = 2 * Math.PI * R;
const USED = 0.72;

/**
 * A ticket climbs the tiers while its SLA clock runs; an alert sits at 80%.
 * Plays when shown; the button runs it again.
 */
export default function EscalationSim({ play }) {
  const root = useRef(null);
  const tl = useRef(null);
  const [state, setState] = useState(() => (prefersReducedMotion() ? 'done' : 'idle'));

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const pct = { v: 0 };
      const label = root.current.querySelector('.esc__pct');
      tl.current = gsap
        .timeline({ paused: true, onStart: () => setState('running'), onComplete: () => setState('done') })
        .set('.esc__ticket', { y: 0, opacity: 0 })
        .set('.esc__done', { opacity: 0, y: 10 })
        .set('.esc__tier', { '--hit': 0 })
        .fromTo('.esc__tier', { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.5, ease: 'expo.out', stagger: 0.07 })
        .to('.esc__ticket', { opacity: 1, duration: 0.3 }, 0.35)
        .to('.esc__tier--l1', { '--hit': 1, duration: 0.3 }, 0.4)
        .fromTo('.esc__arc', { strokeDashoffset: C }, { strokeDashoffset: C * (1 - USED), duration: 2.6, ease: 'power1.inOut' }, 0.4)
        .fromTo(pct, { v: 0 }, { v: USED * 100, duration: 2.6, ease: 'power1.inOut', onUpdate: () => (label.textContent = `${Math.round(pct.v)}%`) }, 0.4)
        .to('.esc__ticket', { y: -90, duration: 0.6, ease: 'power3.inOut' }, 1.0)
        .to('.esc__tier--l2', { '--hit': 1, duration: 0.3 }, 1.5)
        .to('.esc__ticket', { y: -180, duration: 0.6, ease: 'power3.inOut' }, 1.9)
        .to('.esc__tier--l3', { '--hit': 1, duration: 0.3 }, 2.4)
        .to('.esc__ticket', { scale: 1.12, transformOrigin: '50% 50%', duration: 0.18, yoyo: true, repeat: 1 }, 2.75)
        .to('.esc__done', { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, 3.0);
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    if (play && tl.current && state === 'idle') tl.current.restart();
  }, [play, state]);

  const run = () => tl.current?.restart();

  return (
    <div className="esc">
      <svg
        ref={root}
        className="diagram"
        viewBox="0 0 500 360"
        role="img"
        aria-label="SLA escalation: a ticket moves from L1 service desk to L2 support engineers to L3 core development and is resolved after using 72% of its SLA time. An alert fires at 80%."
      >
        <line className="esc__rail" x1="66" y1="44" x2="66" y2="276" />
        {TIERS.map((t) => (
          <g key={t.name} className={`esc__tier esc__tier--${t.name.toLowerCase()}`}>
            <rect x="40" y={t.y - 26} width="262" height="52" rx="14" />
            <text className="esc__name" x="60" y={t.y + 5}>
              {t.name}
            </text>
            <text x="96" y={t.y + 5}>
              {t.label}
            </text>
          </g>
        ))}
        <g className="esc__ticket" transform="translate(0 0)">
          <rect x="226" y={TIERS[0].y - 15} width="66" height="30" rx="9" />
          <text x="259" y={TIERS[0].y + 5} textAnchor="middle">
            #2041
          </text>
        </g>
        <g transform="translate(400 160)">
          <circle className="esc__ring" r={R} />
          <circle className="esc__arc" r={R} strokeDasharray={C} strokeDashoffset={C * (1 - USED)} transform="rotate(-90)" />
          <line className="esc__alert" x1="0" y1={-R + 11} x2="0" y2={-R - 11} transform={`rotate(${0.8 * 360})`} />
          <text className="esc__pct" y="4" textAnchor="middle">
            {Math.round(USED * 100)}%
          </text>
          <text className="esc__cap" y="24" textAnchor="middle">
            of SLA used
          </text>
          <text className="esc__cap" y={R + 32} textAnchor="middle">
            Alert at 80%
          </text>
        </g>
        <g transform="translate(40 306)">
          <g className="esc__done">
            <rect width="262" height="34" rx="17" />
            <path d="M17 17l5 5 9-10" />
            <text x="42" y="22">
              Resolved within SLA
            </text>
          </g>
        </g>
      </svg>
      {!prefersReducedMotion() && (
        <button type="button" className="esc__run" onClick={run} disabled={state === 'running'}>
          {state === 'done' ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {state === 'done' ? 'Run another ticket' : state === 'running' ? 'Escalating…' : 'Log a ticket'}
        </button>
      )}
    </div>
  );
}
