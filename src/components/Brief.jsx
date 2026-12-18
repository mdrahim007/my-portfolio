import { memo, useEffect, useRef } from 'react';
import { gsap, dhaka, getLenis, onOpenBrief, reduced, ymLabel } from '../lib/site';
import { education, figures, person, roles, tools } from '../data/profile';

/** The 30-second brief: the status report he writes for leadership, written about himself. */
function Brief({ onOpenCV }) {
  const ref = useRef(null);
  const cvNext = useRef(false); // "View CV" was picked: the CV window opens once the brief has closed

  useEffect(() => {
    const brief = ref.current;
    const sheet = brief.querySelector('.brief__sheet');
    let tween = null;
    const open = () => {
      if (brief.open) return;
      brief.showModal();
      getLenis()?.stop();
      sheet.scrollTop = 0;
      brief.querySelector('.brief__close').focus();
      if (!reduced) {
        tween = gsap.fromTo(
          sheet,
          { y: 44, rotation: -1.4, autoAlpha: 0 },
          { y: 0, rotation: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' },
        );
      }
    };
    // The page scrolls again when the brief closes, unless the CV window takes its place:
    // that keeps scrolling off and turns it back on when it closes.
    const onClose = () => {
      if (cvNext.current) {
        cvNext.current = false;
        onOpenCV();
      } else getLenis()?.start();
    };
    const off = onOpenBrief(open);
    brief.addEventListener('close', onClose);
    return () => {
      off();
      tween?.kill();
      brief.removeEventListener('close', onClose);
      if (brief.open) brief.close();
    };
  }, [onOpenCV]);

  const close = () => ref.current?.close();
  const asOf = dhaka({ day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());

  return (
    <dialog
      className="brief"
      id="brief"
      aria-labelledby="brief-title"
      data-lenis-prevent
      ref={ref}
      // A click on the dimmed page behind the sheet closes it.
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <article className="rep brief__sheet">
        <header className="rep__top">
          <h2 className="rep__kind" id="brief-title">
            Status report
            <span className="brief__who">
              {person.name}, {person.title}. As of {asOf}.
            </span>
          </h2>
          <button className="brief__close" type="button" onClick={close}>
            Close
          </button>
        </header>
        <p className="rag brief__status">
          <i aria-hidden="true" />
          On track, and open to a new project
        </p>
        <p className="rep__sum brief__sum">{person.intro}</p>
        <dl className="brief__figs">
          {figures.map((f) => (
            <div key={f.id}>
              <dt>{f.label}</dt>
              <dd>
                {f.value}
                {f.suffix}
              </dd>
            </div>
          ))}
        </dl>
        <div className="rep__grid">
          <section>
            <h3 className="rep__h">Milestones</h3>
            <ul className="rep__ms brief__ms">
              {roles.map((r) => (
                <li key={r.id}>
                  <span>
                    {r.role}
                    <small>{r.company}</small>
                  </span>
                  <span>
                    {ymLabel(r.start)} to {r.end ? ymLabel(r.end) : 'now'}
                  </span>
                  <b className="rag">
                    <i aria-hidden="true" />
                    {r.end ? 'Done' : 'On track'}
                  </b>
                </li>
              ))}
              <li>
                <span>
                  Next: your project<small>{person.nextRole}</small>
                </span>
                <span>From now</span>
                <b className="rag rag--open">
                  <i aria-hidden="true" />
                  Open
                </b>
              </li>
            </ul>
          </section>
          <section>
            <h3 className="rep__h">Strengths</h3>
            <p className="rep__q brief__str">{person.strengths.join(', ')}.</p>
          </section>
          <section>
            <h3 className="rep__h">Tools and education</h3>
            <p className="rep__q brief__tools">
              {tools.filter((t) => !/^National/.test(t)).join(', ')}. {education[0].degree}, {education[0].school}.
            </p>
          </section>
          <section>
            <h3 className="rep__h">Decision needed</h3>
            <p className="rep__q">A short kick-off call, to see whether your project and I are a fit.</p>
            <p className="brief__acts">
              {/* Closes first, then the page-level link handler scrolls to the invite. Lenis has to
                  run again before that: the dialog's own close event, which restarts it, comes later. */}
              <a
                className="btn btn--sm btn--mark"
                href="#kickoff"
                onClick={() => {
                  close();
                  getLenis()?.start();
                }}
              >
                Book a kick-off
              </a>
              <button
                className="btn btn--sm"
                type="button"
                onClick={() => {
                  cvNext.current = true;
                  close();
                }}
              >
                View CV
              </button>
              <a className="btn btn--sm btn--line" href={`mailto:${person.email}`}>
                Email me
              </a>
            </p>
          </section>
        </div>
      </article>
    </dialog>
  );
}

export default memo(Brief);
