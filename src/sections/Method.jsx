import { useEffect, useRef, useState } from 'react';
import { methods, philosophy } from '../data/profile';
import { useReveals } from '../lib/motion';
import StakeholderWeb from './method/StakeholderWeb';
import EscalationSim from './method/EscalationSim';
import DeliveryDashboard from './method/DeliveryDashboard';
import './Method.css';

const DIAGRAMS = { stakeholders: StakeholderWeb, escalation: EscalationSim, dashboard: DeliveryDashboard };
const HINTS = {
  stakeholders: 'Drag any node. The web stretches and settles back.',
  escalation: 'Log a ticket and watch it climb the tiers against its SLA.',
  dashboard: 'Point at a milestone, a team or the burndown.',
};

export default function Method() {
  const root = useRef(null);
  const stage = useRef(null);
  const tabs = useRef([]);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  useReveals(root);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  const onKey = (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + methods.length) % methods.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const m = methods[active];
  const Diagram = DIAGRAMS[m.id];

  return (
    <section id="method" className="method theme-dark sheet section" ref={root} aria-labelledby="method-title">
      <div className="container">
        <div className="method__head">
          <h2 id="method-title" className="h2" data-reveal>
            How I run projects
          </h2>
          <p className="lead" data-fade>
            {philosophy}
          </p>
        </div>

        <div className="method__body">
          <div className="method__tabs" role="tablist" aria-label="Working tools" aria-orientation="vertical">
            {methods.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={i === active}
                aria-controls="method-panel"
                tabIndex={i === active ? 0 : -1}
                className="method__tab"
                onClick={() => setActive(i)}
                onKeyDown={onKey}
              >
                <span className="method__tag">{t.tag}</span>
                <span className="method__title">{t.title}</span>
                <span className="method__desc">{t.description}</span>
              </button>
            ))}
          </div>

          <div className="method__panel" role="tabpanel" id="method-panel" aria-labelledby={`tab-${m.id}`}>
            <div className="method__stage" ref={stage}>
              <div className="method__swap" key={m.id}>
                <Diagram play={seen} />
              </div>
              <p className="method__hint">{HINTS[m.id]}</p>
            </div>
            <div className="method__notes" key={`${m.id}-notes`}>
              <ul className="method__points">
                {m.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="method__impact">
                <span className="status">Result</span>
                {m.impact}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
