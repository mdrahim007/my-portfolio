import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useDiagramTimeline } from '../../lib/motion';

const NODES = [
  { id: 'me', label: 'Coordinator', x: 250, y: 176, hub: true },
  { id: 'a2i', label: 'a2i (client)', x: 250, y: 46 },
  { id: 'execs', label: 'Executives', x: 412, y: 104 },
  { id: 'offices', label: 'Government offices', x: 392, y: 262 },
  { id: 'dev', label: 'Development', x: 250, y: 318 },
  { id: 'support', label: 'Support', x: 104, y: 262 },
  { id: 'qa', label: 'QA and call centre', x: 96, y: 104 },
];
const LINKS = [
  ...NODES.slice(1).map((n) => ['me', n.id]),
  ['a2i', 'execs'],
  ['a2i', 'offices'],
  ['dev', 'qa'],
  ['support', 'offices'],
  ['support', 'qa'],
];
const IDX = Object.fromEntries(NODES.map((n, i) => [n.id, i]));
const L = LINKS.map(([a, b]) => [IDX[a], IDX[b], Math.hypot(NODES[IDX[a]].x - NODES[IDX[b]].x, NODES[IDX[a]].y - NODES[IDX[b]].y)]);
const pillW = (label) => Math.round(label.length * 7.6 + 30);
const neighbours = (i) => LINKS.filter(([a, b]) => IDX[a] === i || IDX[b] === i).map(([a, b]) => (IDX[a] === i ? IDX[b] : IDX[a]));
const describe = (i) => `${NODES[i].label}: works with ${neighbours(i).map((j) => NODES[j].label).join(', ')}`;

/**
 * Who talks to whom. Every node can be dragged; links stretch like springs and
 * the web settles back when let go.
 */
export default function StakeholderWeb({ play }) {
  const root = useRef(null);
  const nodes = useRef([]);
  const lines = useRef([]);
  const sim = useRef(NODES.map((n) => ({ x: n.x, y: n.y, vx: 0, vy: 0 })));
  const drag = useRef(null);
  const raf = useRef(0);
  const [focus, setFocus] = useState(-1);

  useDiagramTimeline(root, play, (tl) =>
    tl
      .fromTo('.web__link', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.05 })
      .fromTo('.web__node-in', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.06 }, 0.1),
  );

  const paint = () => {
    const p = sim.current;
    nodes.current.forEach((el, i) => el?.setAttribute('transform', `translate(${p[i].x - NODES[i].x} ${p[i].y - NODES[i].y})`));
    lines.current.forEach((el, k) => {
      if (!el) return;
      const [a, b] = L[k];
      el.setAttribute('d', `M${p[a].x} ${p[a].y} L${p[b].x} ${p[b].y}`);
    });
  };

  const step = () => {
    const p = sim.current;
    let energy = 0;
    for (let i = 0; i < p.length; i++) {
      if (drag.current?.i === i) continue;
      p[i].vx += (NODES[i].x - p[i].x) * 0.018;
      p[i].vy += (NODES[i].y - p[i].y) * 0.018;
    }
    for (const [a, b, rest] of L) {
      const dx = p[b].x - p[a].x;
      const dy = p[b].y - p[a].y;
      const d = Math.hypot(dx, dy) || 1;
      const f = ((d - rest) / d) * 0.035;
      if (drag.current?.i !== a) {
        p[a].vx += dx * f;
        p[a].vy += dy * f;
      }
      if (drag.current?.i !== b) {
        p[b].vx -= dx * f;
        p[b].vy -= dy * f;
      }
    }
    for (let i = 0; i < p.length; i++) {
      if (drag.current?.i === i) continue;
      p[i].vx *= 0.86;
      p[i].vy *= 0.86;
      p[i].x += p[i].vx;
      p[i].y += p[i].vy;
      energy += Math.abs(p[i].vx) + Math.abs(p[i].vy) + Math.abs(NODES[i].x - p[i].x) * 0.01;
    }
    paint();
    raf.current = drag.current || energy > 0.05 ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (!raf.current) raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const toSvg = (e) => {
    const svg = root.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  const down = (i) => (e) => {
    if (prefersReducedMotion()) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const q = toSvg(e);
    drag.current = { i, ox: sim.current[i].x - q.x, oy: sim.current[i].y - q.y };
    setFocus(i);
    wake();
  };
  const move = (e) => {
    if (!drag.current) return;
    const q = toSvg(e);
    const n = sim.current[drag.current.i];
    n.x = Math.max(30, Math.min(470, q.x + drag.current.ox));
    n.y = Math.max(20, Math.min(340, q.y + drag.current.oy));
    n.vx = 0;
    n.vy = 0;
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    setFocus(-1);
    wake();
  };

  const near = focus >= 0 ? new Set([focus, ...neighbours(focus)]) : null;

  return (
    <svg
      ref={root}
      className={`diagram web${focus >= 0 ? ' has-focus' : ''}`}
      viewBox="0 0 500 360"
      role="group"
      aria-label="Stakeholder map: the coordinator links a2i, executives, government offices, development, support, and QA and call centre. Drag any node."
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {L.map(([a, b], k) => (
        <path
          key={k}
          ref={(el) => (lines.current[k] = el)}
          className={`web__link${a === 0 ? '' : ' web__link--cross'}${near && near.has(a) && near.has(b) && (a === focus || b === focus) ? ' is-lit' : ''}`}
          d={`M${NODES[a].x} ${NODES[a].y} L${NODES[b].x} ${NODES[b].y}`}
          pathLength="1"
        />
      ))}
      {NODES.map((n, i) => {
        const w = n.hub ? 0 : pillW(n.label);
        return (
          <g
            key={n.id}
            ref={(el) => (nodes.current[i] = el)}
            className={`web__node${n.hub ? ' web__node--hub' : ''}${near?.has(i) ? ' is-lit' : ''}`}
            tabIndex={0}
            aria-label={describe(i)}
            data-cursor="Drag"
            onPointerDown={down(i)}
            onPointerEnter={() => !drag.current && setFocus(i)}
            onPointerLeave={() => !drag.current && setFocus(-1)}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus(-1)}
          >
            <g className="web__node-in">
              {n.hub ? (
                <>
                  <circle cx={n.x} cy={n.y} r="46" />
                  <text x={n.x} y={n.y + 5} textAnchor="middle">
                    {n.label}
                  </text>
                </>
              ) : (
                <>
                  <rect x={n.x - w / 2} y={n.y - 17} width={w} height="34" rx="17" />
                  <text x={n.x} y={n.y + 5} textAnchor="middle">
                    {n.label}
                  </text>
                </>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
