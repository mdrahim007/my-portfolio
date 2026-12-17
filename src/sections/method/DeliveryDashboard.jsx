import { useRef, useState } from 'react';
import { useDiagramTimeline } from '../../lib/motion';

// Example data: the diagram explains the dashboard; it is not a project report.
const MILESTONES = [
  { name: 'Requirements', planned: 60, actual: 58 },
  { name: 'Configuration', planned: 130, actual: 128 },
  { name: 'Testing', planned: 200, actual: 206 },
  { name: 'Training', planned: 270, actual: 266 },
  { name: 'Go-live', planned: 340, actual: 330 },
];
const LOAD = [
  { label: 'Support', v: 0.82 },
  { label: 'Implementation', v: 0.7 },
  { label: 'QA', v: 0.64 },
  { label: 'Call centre', v: 0.76 },
];
const BURN = [
  [270, 150],
  [302, 168],
  [334, 192],
  [366, 206],
  [398, 238],
  [430, 252],
  [462, 272],
];

/** Milestones, team load and a burndown that draw in; point at any part to read it. */
export default function DeliveryDashboard({ play }) {
  const root = useRef(null);
  const [tip, setTip] = useState(null);

  useDiagramTimeline(root, play, (tl) =>
    tl
      .fromTo('.dash__ms', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.08 })
      .fromTo('.dash__fill', { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.3)
      .fromTo('.dash__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0.5)
      .fromTo('.dash__now', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, 1.6),
  );

  const show = (text) => ({
    onPointerEnter: () => setTip(text),
    onPointerLeave: () => setTip(null),
    onFocus: () => setTip(text),
    onBlur: () => setTip(null),
    tabIndex: 0,
  });

  return (
    <div className="dash-wrap">
      <svg
        ref={root}
        className="diagram dash"
        viewBox="0 0 500 360"
        role="group"
        aria-label="Delivery dashboard, with example data: milestones planned against actual, team load by group, and a burndown of remaining work"
      >
        <text className="dash__title" x="40" y="40">
          Milestones
        </text>
        <text className="dash__note" x="462" y="40" textAnchor="end">
          Example data
        </text>
        <line className="dash__axis" x1="40" y1="74" x2="462" y2="74" />
        {MILESTONES.map((m) => {
          const diff = m.actual - m.planned;
          return (
            <g
              key={m.name}
              className="dash__ms"
              {...show(`${m.name}: ${diff === 0 ? 'on plan' : diff < 0 ? `${-diff / 2} days early` : `${diff / 2} days late`}`)}
            >
              <rect className="dash__planned" x={m.planned + 40 - 7} y="67" width="14" height="14" rx="2" transform={`rotate(45 ${m.planned + 40} 74)`} />
              <rect className="dash__actual" x={m.actual + 40 - 4.5} y="69.5" width="9" height="9" rx="1.5" transform={`rotate(45 ${m.actual + 40} 74)`} />
              <rect className="dash__hit" x={Math.min(m.planned, m.actual) + 24} y="56" width="34" height="36" />
            </g>
          );
        })}

        <text className="dash__title" x="40" y="136">
          Team load
        </text>
        {LOAD.map((l, i) => (
          <g key={l.label} transform={`translate(40 ${156 + i * 40})`} className="dash__row" {...show(`${l.label}: ${Math.round(l.v * 100)}% of capacity`)}>
            <rect className="dash__hit" x="-4" y="-4" width="200" height="36" />
            <text className="dash__label" y="10">
              {l.label}
            </text>
            <rect className="dash__bar" x="0" y="18" width="190" height="8" rx="4" />
            <rect className="dash__fill" x="0" y="18" width={190 * l.v} height="8" rx="4" />
          </g>
        ))}

        <text className="dash__title" x="270" y="136">
          Remaining work
        </text>
        <line className="dash__axis" x1="270" y1="286" x2="462" y2="286" />
        <line className="dash__plan" x1="270" y1="150" x2="462" y2="286" />
        <polyline className="dash__line" points={BURN.map((p) => p.join(',')).join(' ')} pathLength="1" />
        <g {...show('Remaining work is tracking just under plan')}>
          <rect className="dash__hit" x="262" y="140" width="210" height="150" />
          <circle className="dash__now" cx={BURN[BURN.length - 1][0]} cy={BURN[BURN.length - 1][1]} r="6" />
        </g>
      </svg>
      <p className="dash__tip" aria-live="polite">
        {tip || 'Point at a milestone, a team or the burndown to read it.'}
      </p>
    </div>
  );
}
