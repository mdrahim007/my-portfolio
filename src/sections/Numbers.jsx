import { useEffect, useRef, useState } from 'react';
import { figures } from '../data/profile';
import './Numbers.css';

/** Digits roll like an odometer when the band comes into view. */
function Odometer({ value, delay }) {
  const digits = String(value).split('');
  return (
    <span className="odo" aria-hidden="true">
      {digits.map((d, i) => (
        <span className="odo__col" key={i} style={{ '--d': d, '--delay': `${delay + i * 0.12}s` }}>
          <span className="odo__strip">
            {Array.from({ length: 20 }, (_, j) => (
              <span key={j}>{j % 10}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export default function Numbers() {
  const root = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`numbers theme-dark${on ? ' is-on' : ''}`} ref={root} aria-labelledby="numbers-title">
      <div className="container">
        <h2 id="numbers-title" className="numbers__title">
          Five years of delivery, in four numbers.
        </h2>
        <ul className="numbers__grid">
          {figures.map((f, i) => (
            <li key={f.id} className="figure">
              <p className="figure__num tabular">
                <span className="sr-only">
                  {f.value}
                  {f.suffix}
                </span>
                <Odometer value={f.value} delay={i * 0.14} />
                {f.suffix && (
                  <span className="figure__suffix" aria-hidden="true">
                    {f.suffix}
                  </span>
                )}
              </p>
              <h3 className="figure__label">{f.label}</h3>
              <p className="figure__note">{f.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
