import { memo, useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, clamp, dhaka, fine, openBrief, reduced } from '../lib/site';
import { figures, hero as copy, person } from '../data/profile';

const W_MIN = 62;
const W_MAX = 125;
// The width axis is linear between the font's masters, so a few samples say how wide
// a line is at any setting, and which setting gives any width.
const STOPS = [62, 75, 87.5, 100, 112.5, 125];
const PX_DAY = 6; // how far the today line moves for one day

// The width-axis value, and past either end of the axis the tracking, that makes a line T wide.
function solve(L, T) {
  const first = L.tab[0];
  const last = L.tab[L.tab.length - 1];
  if (T <= first[1]) return [W_MIN, (T - first[1]) / L.n];
  if (T >= last[1]) return [W_MAX, (T - last[1]) / L.n];
  for (let i = 1; i < L.tab.length; i += 1) {
    if (T <= L.tab[i][1]) {
      const [w0, x0] = L.tab[i - 1];
      const [w1, x1] = L.tab[i];
      return [w0 + ((T - x0) / (x1 - x0 || 1)) * (w1 - w0), 0];
    }
  }
  return [W_MAX, 0];
}

/** Hello. Everything left of the today line is done; right of it is what comes next.
 *  The today line is a handle: drag it and every line of the headline re-fits to it. */
function Hero() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const hero = ref.current;
    const $ = (s) => hero.querySelector(s);
    const heroInner = $('.hero__inner');
    const past = $('.hero__past');
    const title = $('.hero__title');
    const grip = $('.hero__grip');
    const tagLabel = $('.hero__taglabel');
    const clock = $('.hero__clock');
    const stacked = window.matchMedia('(max-width: 900px)');
    const lines = [...title.querySelectorAll('.ln > span')].map((s) => ({
      s,
      n: s.textContent.length,
      w: 80,
      w0: 80,
      ls: 0,
      tab: [[62, 0]],
      base: 1,
    }));
    // T is how long the lines are right now; rest is where today sits; min and max are how far it drags.
    const fit = { T: 0, rest: 0, min: 0, max: 0, x: 0, axis: true };
    const ctx = gsap.context(() => {}, hero);
    const ac = new AbortController();
    const on = { signal: ac.signal };
    let alive = true;
    let arrived = false;
    let dragging = false;
    let held = false; // the tag is saying something other than the time
    let back = null;
    let sayTimer = 0;
    let keyTimer = 0;
    let fitTimer = 0;

    const measure = (L, w) => {
      L.s.style.setProperty('--w', w);
      return L.s.getBoundingClientRect().width;
    };

    // Make every line end T pixels from the left, and stand the today line there.
    const setMeasure = (T) => {
      fit.T = T;
      title.style.width = `${T}px`;
      past.style.setProperty('--tw', `${T}px`);
      lines.forEach((L) => {
        if (!fit.axis) {
          // The font didn't load: size each line to the measure instead.
          L.s.style.setProperty('--lfs', `${T / L.base}em`);
          return;
        }
        const [w, ls] = solve(L, T);
        L.s.style.setProperty('--w', w.toFixed(2));
        L.s.style.setProperty('--ls', `${ls.toFixed(2)}px`);
      });
      hero.style.setProperty('--today-x', `${Math.round(fit.x + T + 12)}px`);
    };

    const fitPass = () => {
      lines.forEach((L) => {
        L.s.style.setProperty('--ls', '0px');
        L.s.style.removeProperty('--lfs');
      });
      title.style.width = '';
      past.style.removeProperty('--lw');
      const colW = title.clientWidth;

      // How tall the lines may be: what the first screen has left once everything else is in.
      let cap = 400;
      if (!stacked.matches) {
        const cs = getComputedStyle(past);
        const rest = [...past.children].filter((c) => c !== title).reduce((sum, c) => sum + c.offsetHeight, 0);
        const room =
          parseFloat(getComputedStyle(heroInner).minHeight) -
          parseFloat(getComputedStyle(heroInner).paddingTop) -
          rest -
          parseFloat(cs.rowGap) * (past.children.length - 1) -
          parseFloat(cs.paddingTop) -
          parseFloat(cs.paddingBottom);
        cap = clamp((room - 6) / (lines.length * 1.01), 48, 170);
      }
      title.style.setProperty('--fs', '100px');
      const widest = Math.max(...lines.map((L) => measure(L, 72)));
      const fs = Math.min(cap, (100 * colW) / widest);
      title.style.setProperty('--fs', `${fs}px`);

      fit.axis = Math.abs(measure(lines[0], W_MIN) - measure(lines[0], W_MAX)) > 2;
      lines.forEach((L) => {
        L.tab = STOPS.map((w) => [w, measure(L, w)]);
        L.base = measure(L, 100);
      });
      // The measure: as wide as the column, or as wide as the shortest line can stretch.
      const T = fit.axis ? Math.min(colW, ...lines.map((L) => L.tab[L.tab.length - 1][1])) : colW;
      fit.rest = T;
      fit.x = title.getBoundingClientRect().left - hero.getBoundingClientRect().left;
      // The line drags left until the longest line is as narrow as it goes, plus a little
      // tracking, and a short way right, where the headline runs behind the photo.
      const narrow = fit.axis ? Math.max(...lines.map((L) => L.tab[0][1])) : T;
      fit.min = Math.min(T, Math.max(narrow - fs * 0.4, T - 240));
      fit.max = T + clamp(hero.clientWidth - (fit.x + T) - 48, 0, Math.min(120, T * 0.12));
      setMeasure(T);
      // The paragraph keeps the width it has now, so dragging the line never re-wraps it
      // and nothing under the headline changes height.
      past.style.setProperty('--lw', `${Math.ceil($('.hero__lede').getBoundingClientRect().width)}px`);
      lines.forEach((L) => {
        [L.w, L.ls] = fit.axis ? solve(L, T) : [100, 0];
      });
      // The ragged start: every line as narrow as the longest one ends up.
      const start = Math.min(...lines.map((L) => L.w));
      lines.forEach((L) => {
        L.w0 = start;
      });
    };

    const syncGrip = () => {
      const off = stacked.matches;
      grip.tabIndex = off ? -1 : 0;
      if (off) grip.setAttribute('aria-hidden', 'true');
      else grip.removeAttribute('aria-hidden');
      grip.setAttribute('aria-valuemin', Math.round((fit.min - fit.rest) / PX_DAY));
      grip.setAttribute('aria-valuemax', Math.round((fit.max - fit.rest) / PX_DAY));
    };

    // Twice: the second pass measures the text under the headline at its settled width.
    const fitTitle = () => {
      back?.kill();
      fitPass();
      fitPass();
      syncGrip();
    };

    const tickClock = () => {
      if (held) return;
      const d = new Date();
      const day = dhaka({ weekday: 'short', day: 'numeric', month: 'short' }).format(d).replace(',', '');
      const time = dhaka({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
      clock.textContent = `${day}, ${time} in Dhaka`;
    };
    tickClock();
    const clockTimer = setInterval(tickClock, 30000);

    const say = (label, text) => {
      held = true;
      tagLabel.textContent = label;
      clock.textContent = text;
    };
    const unsay = () => {
      held = false;
      tagLabel.textContent = 'Today';
      tickClock();
    };

    // Move the deadline: the line goes where it is put and every line of the headline re-fits.
    const moveLine = (T) => {
      setMeasure(clamp(T, fit.min, fit.max));
      const days = Math.round((fit.T - fit.rest) / PX_DAY);
      const n = Math.abs(days);
      const text =
        days === 0 ? 'Drag it either way' : `${n} ${n === 1 ? 'day' : 'days'} ${days < 0 ? 'earlier' : 'later'}. The plan re-fits.`;
      grip.setAttribute('aria-valuenow', days);
      grip.setAttribute('aria-valuetext', days === 0 ? 'Today' : text);
      say('Deadline', text);
    };

    // Let go, and the line springs back to today.
    const settleLine = (delay = 0.45) => {
      clearTimeout(sayTimer);
      clearTimeout(keyTimer);
      back?.kill();
      const done = () => {
        grip.setAttribute('aria-valuenow', 0);
        grip.setAttribute('aria-valuetext', 'Today');
        sayTimer = setTimeout(unsay, 2400);
      };
      if (reduced) {
        setMeasure(fit.rest);
        say('Today', 'Still on track.');
        done();
        return;
      }
      const o = { T: fit.T };
      ctx.add(() => {
        back = gsap.to(o, {
          T: fit.rest,
          duration: 1.1,
          delay,
          ease: 'elastic.out(1, 0.6)',
          onStart: () => say('Today', 'Still on track.'),
          onUpdate: () => setMeasure(o.T),
          onComplete: done,
        });
      });
    };

    grip.addEventListener(
      'pointerdown',
      (e) => {
        if (!arrived || stacked.matches || e.button > 0) return;
        e.preventDefault();
        clearTimeout(sayTimer);
        clearTimeout(keyTimer);
        back?.kill();
        dragging = true;
        try {
          grip.setPointerCapture(e.pointerId);
        } catch {
          // a pointer that can't be captured still drags while it stays over the line
        }
        hero.classList.add('is-dragging');
        const x0 = e.clientX;
        const t0 = fit.T;
        moveLine(t0);
        const drag = new AbortController();
        const up = () => {
          drag.abort();
          dragging = false;
          hero.classList.remove('is-dragging');
          settleLine();
        };
        grip.addEventListener('pointermove', (ev) => moveLine(t0 + ev.clientX - x0), { signal: drag.signal });
        grip.addEventListener('pointerup', up, { signal: drag.signal });
        grip.addEventListener('pointercancel', up, { signal: drag.signal });
        ac.signal.addEventListener('abort', () => drag.abort());
      },
      on,
    );

    grip.addEventListener(
      'keydown',
      (e) => {
        if (!arrived || stacked.matches) return;
        const step = PX_DAY * (e.shiftKey ? 5 : 1);
        let T = null;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') T = fit.T - step;
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') T = fit.T + step;
        else if (e.key === 'Home') T = fit.min;
        else if (e.key === 'End') T = fit.max;
        else if (e.key === 'Escape' && held) {
          settleLine(0);
          return;
        }
        if (T === null) return;
        e.preventDefault();
        clearTimeout(sayTimer);
        clearTimeout(keyTimer);
        back?.kill();
        moveLine(T);
        keyTimer = setTimeout(() => settleLine(0), 2200);
      },
      on,
    );

    // Once, after everything has arrived: the line shifts and the headline follows, to show it can.
    const nudge = () => {
      if (reduced || !fine || stacked.matches || dragging || window.scrollY > 40) return;
      const o = { T: fit.rest };
      const apply = () => setMeasure(o.T);
      say('Today', 'Drag this line');
      ctx.add(() => {
        back = gsap
          .timeline({
            onComplete: () => {
              sayTimer = setTimeout(unsay, 3600);
            },
          })
          .to(o, { T: fit.rest - 44, duration: 0.55, ease: 'power2.inOut', onUpdate: apply })
          .to(o, { T: fit.rest, duration: 1, ease: 'elastic.out(1, 0.5)', onUpdate: apply });
      });
    };

    const arrive = () => {
      if (!alive) return;
      fitTitle();
      hero.classList.add('is-ready');
      if (reduced) {
        arrived = true;
        return;
      }
      ctx.add(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            arrived = true;
            nudge();
          },
        });
        tl.from('.hero__today', { scaleY: 0, duration: 0.7, ease: 'power2.inOut', clearProps: 'transform' }, 0)
          .from('.hero__tag', { autoAlpha: 0, x: -10, duration: 0.4, ease: 'power2.out' }, 0.55)
          .from('.hero__me', { yPercent: 10, autoAlpha: 0, duration: 1.1, ease: 'power3.out' }, 0.2)
          .from('.hero__open', { autoAlpha: 0, y: 12, duration: 0.5, ease: 'power2.out' }, 1.5);
        lines.forEach((L, i) => {
          tl.fromTo(L.s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none' }, 0.1 + i * 0.07);
          tl.fromTo(
            L.s,
            { '--w': L.w0, '--ls': '0px' },
            { '--w': L.w, '--ls': `${L.ls}px`, duration: 1.05, ease: 'power3.inOut' },
            0.55 + i * 0.11,
          );
        });
      });
    };

    const fontReady = document.fonts?.load ? document.fonts.load('800 80px "Archivo Variable"') : Promise.resolve();
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 1800))]).then(arrive, arrive);
    document.fonts?.ready.then(() => alive && arrived && fitTitle());

    window.addEventListener(
      'resize',
      () => {
        clearTimeout(fitTimer);
        fitTimer = setTimeout(() => {
          if (!hero.classList.contains('is-ready') || dragging) return;
          if (held) unsay();
          fitTitle();
        }, 120);
      },
      on,
    );

    // The figures count up once, the first time they are seen.
    if (!reduced) {
      ctx.add(() => {
        const nums = [...hero.querySelectorAll('.hero__figs .n')];
        ScrollTrigger.create({
          trigger: hero.querySelector('.hero__figs'),
          start: 'top 97%',
          once: true,
          onEnter: () => {
            // On a tall window they share the first screen: let the headline land first.
            const wait = window.scrollY < 40 ? 1.2 : 0;
            nums.forEach((el, i) => {
              ctx.add(() =>
                gsap.to(el, {
                  textContent: Number(el.dataset.v),
                  duration: 1.2,
                  delay: wait + i * 0.09,
                  ease: 'power2.out',
                  snap: { textContent: 1 },
                }),
              );
            });
          },
        });
      });
    }

    return () => {
      alive = false;
      ac.abort();
      clearInterval(clockTimer);
      clearTimeout(sayTimer);
      clearTimeout(keyTimer);
      clearTimeout(fitTimer);
      ctx.revert();
      hero.classList.remove('is-ready', 'is-dragging');
    };
  }, []);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={ref}>
      <div className="hero__stage">
        <div className="hero__inner">
          <div className="hero__past">
            <p className="hero__role">
              <i className="live" aria-hidden="true" />
              <span>
                <span>{person.title}</span> {copy.where}
              </span>
            </p>
            <h1 id="hero-title" className="hero__title">
              <span className="sr-only">{copy.headline.join(' ')}</span>
              {copy.headline.map((line) => (
                <span className="ln" aria-hidden="true" key={line}>
                  <span>{line}</span>
                </span>
              ))}
            </h1>
            <div className="hero__foot">
              <p className="hero__lede">{copy.lede}</p>
              <div className="hero__ctas">
                <a className="btn btn--mark" href="#kickoff">
                  Book a kick-off
                </a>
                <button className="btn btn--line" type="button" aria-haspopup="dialog" onClick={() => openBrief()}>
                  30-second brief
                </button>
              </div>
            </div>
          </div>

          <div className="hero__next">
            <figure className="hero__me">
              <img
                src="/portrait@2x.webp"
                width="1202"
                height="1266"
                alt={`${person.name} in a navy blazer, arms folded`}
                fetchPriority="high"
              />
            </figure>
            <p className="hero__open">
              <i className="live live--go" aria-hidden="true" />
              Open to {person.openTo}
            </p>
          </div>
        </div>
        <div className="hero__today">
          <button
            className="hero__grip"
            type="button"
            role="slider"
            aria-label="Move the deadline. The headline re-fits to it."
            aria-orientation="horizontal"
            aria-valuemin={-20}
            aria-valuemax={20}
            aria-valuenow={0}
            aria-valuetext="Today"
          >
            <span className="hero__tag">
              <b>
                <svg viewBox="0 0 7 11" aria-hidden="true">
                  <circle cx="1.25" cy="1.25" r="1.25" />
                  <circle cx="5.75" cy="1.25" r="1.25" />
                  <circle cx="1.25" cy="5.5" r="1.25" />
                  <circle cx="5.75" cy="5.5" r="1.25" />
                  <circle cx="1.25" cy="9.75" r="1.25" />
                  <circle cx="5.75" cy="9.75" r="1.25" />
                </svg>
                <span className="hero__taglabel">Today</span>
              </b>
              <span className="hero__clock" />
            </span>
          </button>
        </div>
      </div>
      <dl className="hero__figs">
        {figures.map((f) => (
          <div key={f.id}>
            <dt>{f.label}</dt>
            <dd aria-label={`${f.value}${f.suffix}`}>
              <span className="n" data-v={f.value}>
                {reduced ? f.value : 0}
              </span>
              {f.suffix}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default memo(Hero);
