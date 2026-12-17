import { chapters } from '../data/profile';

/** Three chapters of text; the map behind them follows the scroll (see Atlas). */
export default function Story({ innerRef }) {
  return (
    <section id="story" className="story" ref={innerRef} aria-labelledby="story-title">
      <h2 id="story-title" className="sr-only">
        My route so far
      </h2>
      {chapters.map((c) => (
        <article key={c.id} className={`chapter chapter--${c.id}`} data-chapter={c.id}>
          <div className="container">
            <div className="chapter__card">
              <p className="chapter__years tabular" aria-hidden="true">
                {c.years}
              </p>
              <p className="chapter__place">
                <span className="chapter__pin" aria-hidden="true" />
                <span className="sr-only">{c.years}, </span>
                {c.place}
              </p>
              <h3 className="chapter__title" data-reveal>
                {c.title}
              </h3>
              <p className="chapter__text" data-fade>
                {c.text}
              </p>
              <dl className="chapter__facts" data-fade>
                {c.facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
