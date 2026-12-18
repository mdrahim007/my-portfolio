import { memo, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../lib/site';
import { projects, quote, work as copy } from '../data/profile';

const STEPS = [
  ['overview', 'What it is'],
  ['challenge', 'The hard part'],
  ['solution', 'The approach'],
  ['impact', 'The result'],
];

function Shot({ p }) {
  const m = p.media;
  const img = <img src={m.src} alt={m.alt} width={m.w} height={m.h} loading="lazy" decoding="async" />;
  if (m.kind !== 'scroll') {
    return (
      <div className="shot">
        <span className="shot__bar">{p.urlLabel}</span>
        {img}
      </div>
    );
  }
  return (
    <>
      {/* A long page: it scrolls inside its frame when pointed at or focused. */}
      <div className="shot shot--long" tabIndex={0}>
        <span className="shot__bar">{p.urlLabel}</span>
        <div className="shot__scroll">{img}</div>
      </div>
      <p className="shot__hint">Point at the page, or focus it, to scroll through it.</p>
    </>
  );
}

/** Delivered: a register of handovers, one open at a time, and the project director's sign-off. */
function Work() {
  const [open, setOpen] = useState(0);
  const measured = useRef(open); // the row open when the scroll positions were last measured

  // Opening a row changes the page's height: measure the scroll positions again after it settles.
  useEffect(() => {
    if (measured.current === open) return undefined;
    measured.current = open;
    const t = setTimeout(() => ScrollTrigger.refresh(), 560);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <header className="head">
          <h2 id="work-title" className="h2">
            Delivered.
          </h2>
          <p className="lead">{copy.lede}</p>
        </header>
        <div className="reg">
          <div className="reg__cols" aria-hidden="true">
            <span>Project</span>
            <span>Client</span>
            <span>My role</span>
            <span>Status</span>
          </div>
          <div className="reg__rows">
            {projects.map((p, i) => {
              const isOpen = open === i;
              return (
                <article className={`reg__row${isOpen ? ' is-open' : ''}`} key={p.id}>
                  <h3>
                    <button
                      className="reg__btn"
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`reg-${p.id}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      <span className="reg__name">{p.title}</span>
                      <span className="reg__client">{p.client}</span>
                      <span className="reg__role">{p.role}</span>
                      <span className="rag">
                        <i aria-hidden="true" />
                        Live
                      </span>
                      <span className="reg__plus" aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="reg__body" id={`reg-${p.id}`} inert={!isOpen}>
                    <div className="reg__clip">
                      <div className="reg__in">
                        <div>
                          <dl className="steps">
                            {STEPS.map(([k, label]) => (
                              <div key={k}>
                                <dt>{label}</dt>
                                <dd>{p.steps[k]}</dd>
                              </div>
                            ))}
                          </dl>
                          <p className="reg__links">
                            <a className="link" href={p.url} target="_blank" rel="noopener noreferrer">
                              {p.urlLabel}
                            </a>
                            {p.store && (
                              <a className="link" href={p.store} target="_blank" rel="noopener noreferrer">
                                Google Play
                              </a>
                            )}
                          </p>
                        </div>
                        <div>
                          <Shot p={p} />
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <div className="wrap signoff" aria-labelledby="signoff-title">
        <h2 id="signoff-title" className="signoff__label">
          <i aria-hidden="true" />
          Signed off by my project director
        </h2>
        <blockquote className="signoff__quote">
          <p>{quote.text}</p>
        </blockquote>
        <p className="signoff__by">
          <b>{quote.author}</b>
          <span>{quote.role}</span>
        </p>
      </div>
    </section>
  );
}

export default memo(Work);
