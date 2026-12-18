import { memo, useLayoutEffect, useRef, useState } from 'react';
import { gsap, clamp, fine, nowNum, reduced, ymLabel, ymNum } from '../lib/site';
import { person, roles } from '../data/profile';

const NOW = nowNum();
const T0 = Math.floor(Math.min(...roles.map((r) => ymNum(r.start))));
const T1 = NOW + (NOW - T0) * 0.2; // a fifth of the chart is left for what comes next
const X = (n) => clamp((n - T0) / (T1 - T0), 0, 1);
const YEARS = [];
for (let y = T0; y <= Math.floor(T1); y += 1) if (X(y) < 0.955) YEARS.push(y);

const projectName = (r) => r.project.replace(/\s*\(.*\)$/, '');
const span = (r) => `${ymLabel(r.start)} to ${r.end ? ymLabel(r.end) : 'now'}`;

const Tick = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

/** Track record, as the chart every project runs on. Pick a bar to see what the job was. */
function Record() {
  const ref = useRef(null);
  const [sel, setSel] = useState(roles.length - 1);
  const first = useRef(true);
  const role = roles[sel];

  useLayoutEffect(() => {
    const root = ref.current;
    const gantt = root.querySelector('.gantt');
    const ac = new AbortController();
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap
        .timeline({ scrollTrigger: { trigger: gantt, start: 'top 72%', once: true } })
        .from('.gbar', { scaleX: 0, duration: 0.9, ease: 'power3.out', stagger: 0.22 })
        .from('.gantt__today', { scaleY: 0, duration: 0.6, ease: 'power2.inOut' }, 0.3)
        .from('.gantt__today span', { autoAlpha: 0, x: -8, duration: 0.3 }, 0.8);
    }, root);

    // A reading line follows the pointer across the chart and names the month.
    if (fine) {
      const scan = root.querySelector('.gantt__scan');
      const label = scan.firstElementChild;
      const plot = root.querySelector('.gantt__plot');
      const monthAt = (n) => {
        const y = Math.floor(n);
        return new Date(y, Math.min(11, Math.floor((n - y) * 12)), 1).toLocaleString('en-GB', { month: 'short', year: 'numeric' });
      };
      gantt.addEventListener(
        'pointermove',
        (e) => {
          const r = plot.getBoundingClientRect();
          const f = (e.clientX - r.left) / r.width;
          if (f < 0 || f > 1) {
            scan.hidden = true;
            return;
          }
          const n = T0 + f * (T1 - T0);
          const at = roles.find((x) => n >= ymNum(x.start) && n < (x.end ? ymNum(x.end) + 1 / 12 : NOW));
          scan.hidden = false;
          scan.style.left = `${(f * 100).toFixed(2)}%`;
          scan.classList.toggle('is-flip', f > 0.62);
          label.textContent = n > NOW ? `${monthAt(n)}, could be your project` : at ? `${monthAt(n)}, ${projectName(at)}` : monthAt(n);
        },
        { signal: ac.signal },
      );
      gantt.addEventListener(
        'pointerleave',
        () => {
          scan.hidden = true;
        },
        { signal: ac.signal },
      );
    }
    return () => {
      ac.abort();
      ctx.revert();
    };
  }, []);

  // A newly picked role arrives line by line.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    if (reduced) return undefined;
    const box = ref.current.querySelector('.role');
    const tween = gsap.fromTo(
      [box.querySelector('.role__meta'), ...box.querySelectorAll('.role__list li')],
      { autoAlpha: 0, y: 8 },
      { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out' },
    );
    return () => tween.kill();
  }, [sel]);

  return (
    <section className="record" id="record" aria-labelledby="record-title" ref={ref}>
      <div className="wrap">
        <header className="head">
          <h2 id="record-title" className="h2">
            Five years, two national platforms.
          </h2>
          <p className="lead">
            Both built for a2i, the Bangladesh government’s digital transformation programme. Pick a bar to see what the job
            was.
          </p>
        </header>

        <div className="gantt" style={{ '--now': X(NOW).toFixed(4) }}>
          <div className="gantt__plot" aria-hidden="true">
            <div className="gantt__years">
              {YEARS.map((y) => (
                <span key={y} style={{ '--x': X(y).toFixed(4) }}>
                  {y}
                </span>
              ))}
            </div>
            <div className="gantt__future" />
            <div className="gantt__today">
              <span>Today</span>
            </div>
            <div className="gantt__scan" hidden>
              <span />
            </div>
          </div>
          <div className="gantt__rows">
            {roles.map((r, i) => (
              <div className="gantt__row" key={r.id}>
                <div className="gantt__label">
                  <b>{r.company}</b>
                  <span>{r.role}</span>
                </div>
                <div className="gantt__lane">
                  <button
                    className={`gbar${r.end ? '' : ' gbar--now'}`}
                    type="button"
                    aria-pressed={i === sel}
                    aria-label={`${r.role}, ${r.company}, ${span(r)}`}
                    style={{
                      '--s': X(ymNum(r.start)).toFixed(4),
                      '--e': (r.end ? X(ymNum(r.end) + 1 / 12) : X(NOW)).toFixed(4),
                    }}
                    onClick={() => setSel(i)}
                  >
                    {r.end && <Tick />}
                    <span>{projectName(r)}</span>
                    {!r.end && <i className="live" />}
                  </button>
                </div>
              </div>
            ))}
            <div className="gantt__row">
              <div className="gantt__label">
                <b>Next</b>
                <span>Open to {person.nextRole.toLowerCase()} roles</span>
              </div>
              <div className="gantt__lane">
                <a className="gbar gbar--next" href="#kickoff" style={{ '--s': X(NOW).toFixed(4), '--e': 1 }}>
                  <span>Your project</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <article className="role" aria-live="polite">
          <div className="role__meta">
            <p className="role__when">{span(role)}</p>
            <h3 className="h3 role__title">{role.role}</h3>
            <p className="role__org">
              {role.company}, on the {role.project}
            </p>
          </div>
          <ul className="role__list">
            {role.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

export default memo(Record);
