import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { nav, person } from '../data/profile';
import { onAnchorClick, useMagnetic } from '../lib/motion';
import './Nav.css';

const SECTIONS = ['top', 'story', 'work', 'method', 'about', 'contact'];

export default function Nav({ onOpenCV }) {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('#top');
  const [hover, setHover] = useState(null);
  const ring = useRef(null);
  const links = useRef(null);
  const ind = useRef(null);
  const cta = useRef(null);
  useMagnetic(cta, 0.25);

  // Hide while reading down, come back on the way up; draw page progress round the dot.
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) > 8) {
        setHidden(dy > 0 && y > 320);
        lastY = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ring.current?.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Which section is in the middle of the screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Slide the marker under the hovered link, or the current section's.
  useLayoutEffect(() => {
    const box = links.current;
    const mark = ind.current;
    if (!box || !mark) return;
    const a = box.querySelector(`a[href="${hover || active}"]`);
    if (!a) {
      mark.style.opacity = '0';
      return;
    }
    mark.style.opacity = '1';
    mark.style.transform = `translateX(${a.offsetLeft}px)`;
    mark.style.width = `${a.offsetWidth}px`;
  }, [active, hover]);

  useEffect(() => {
    if (!open) return undefined;
    window.__lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (e) => {
    if (open) {
      setOpen(false);
      document.documentElement.style.overflow = '';
      window.__lenis?.start();
    }
    onAnchorClick(e);
  };

  return (
    <header className={`nav${hidden && !open ? ' is-hidden' : ''}${open ? ' is-open' : ''}`}>
      <div className="nav__bar">
        <a href="#top" className="nav__mark" onClick={go} aria-label={`${person.name}, back to top`}>
          <span className="nav__ring" ref={ring} aria-hidden="true">
            <svg viewBox="0 0 28 28">
              <circle cx="14" cy="14" r="12" pathLength="1" />
            </svg>
            <span className="nav__dot" />
          </span>
          <span className="nav__name">Abdur Rahim</span>
        </a>

        <nav className="nav__links" aria-label="Primary" ref={links} onMouseLeave={() => setHover(null)}>
          <span className="nav__ind" ref={ind} aria-hidden="true" />
          {nav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={go}
              onMouseEnter={() => setHover(l.href)}
              aria-current={active === l.href ? 'true' : undefined}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button type="button" className="nav__cv" onClick={onOpenCV}>
            <FileText aria-hidden="true" />
            CV
          </button>
          <a ref={cta} href="#contact" className="btn btn--sm nav__cta" onClick={go}>
            Let’s talk
          </a>
          <button
            type="button"
            className="nav__menu"
            aria-expanded={open}
            aria-controls="nav-sheet"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="nav__burger" aria-hidden="true">
              <i />
              <i />
            </span>
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      <div id="nav-sheet" className="nav__sheet theme-dark" data-lenis-prevent inert={!open}>
        <nav aria-label="Mobile">
          <ul>
            {[...nav, { href: '#contact', label: 'Contact' }].map((l, i) => (
              <li key={l.href} style={{ '--i': i }}>
                <a href={l.href} onClick={go}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav__sheet-foot" style={{ '--i': nav.length + 1 }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setOpen(false);
                onOpenCV();
              }}
            >
              <FileText aria-hidden="true" />
              View CV
            </button>
            <a className="nav__sheet-mail" href={`mailto:${person.email}`}>
              {person.email}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
