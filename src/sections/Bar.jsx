import { memo, useLayoutEffect, useRef } from 'react';
import { ScrollTrigger, clamp } from '../lib/site';

const SECTIONS = [
  ['top', 'Hello'],
  ['job', 'The job'],
  ['record', 'Track record'],
  ['method', 'How I work'],
  ['work', 'Delivered'],
  ['about', 'About'],
  ['kickoff', 'Kick-off'],
];

/** The navigation is a small plan chart of the page: one bar per section, filled as you read. */
function Bar({ onOpenCV }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const bar = ref.current;
    const head = bar.querySelector('.plan__head');
    const segs = [...bar.querySelectorAll('.plan__seg')]
      .map((li) => ({ li, sec: document.getElementById(li.dataset.for), top: 0, h: 1, p: 0 }))
      .filter((s) => s.sec);
    if (!segs.length) return undefined;

    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // The reading line slides from the top of the window to the bottom over the page,
      // so the first bar starts empty and the last one can finish.
      const at = y + window.innerHeight * (max > 0 ? clamp(y / max, 0, 1) : 0);
      let now = segs[0];
      segs.forEach((s) => {
        s.p = clamp((at - s.top) / s.h, 0, 1);
        s.li.style.setProperty('--p', s.p.toFixed(4));
        s.li.classList.toggle('is-done', s.p >= 1);
        if (at >= s.top) now = s;
      });
      segs.forEach((s) => s.li.classList.toggle('is-now', s === now));
      head.style.setProperty('--x', `${(now.li.offsetLeft + now.p * now.li.offsetWidth).toFixed(1)}px`);
      bar.classList.toggle('is-scrolled', y > 24);
      bar.classList.toggle('is-paper', y + bar.offsetHeight >= (segs[1]?.top ?? Infinity));
    };

    const measure = () => {
      const y = window.scrollY;
      const end = document.documentElement.scrollHeight;
      segs.forEach((s) => {
        s.top = s.sec.getBoundingClientRect().top + y;
      });
      segs.forEach((s, i) => {
        s.h = Math.max(1, (segs[i + 1]?.top ?? end) - s.top);
        const g = Math.max(1, Math.round(s.h / 100));
        s.li.style.flexGrow = g;
        s.li.style.setProperty('--g', g);
      });
      update();
    };

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    const ac = new AbortController();
    window.addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
    window.addEventListener('resize', measure, { signal: ac.signal });
    ScrollTrigger.addEventListener('refresh', measure);
    measure();
    return () => {
      ac.abort();
      cancelAnimationFrame(raf);
      ScrollTrigger.removeEventListener('refresh', measure);
    };
  }, []);

  return (
    <header className="bar" ref={ref}>
      <a className="bar__mark" href="#top">
        <i aria-hidden="true" />
        Abdur Rahim
      </a>
      <nav className="plan" aria-label="Sections">
        <ol className="plan__list">
          {SECTIONS.map(([id, label]) => (
            <li className="plan__seg" data-for={id} key={id}>
              <a href={`#${id}`}>
                <span>{label}</span>
                <i>
                  <b />
                </i>
              </a>
            </li>
          ))}
        </ol>
        <span className="plan__head" aria-hidden="true" />
      </nav>
      <button className="btn btn--sm bar__cv" type="button" onClick={onOpenCV} aria-haspopup="dialog">
        View CV
      </button>
    </header>
  );
}

export default memo(Bar);
