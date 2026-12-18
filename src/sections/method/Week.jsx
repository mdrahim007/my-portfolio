import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, dhaka, getLenis, reduced } from '../../lib/site';
import { DAYS, H0, H1, MEETS } from '../../data/examples';

const fmt = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const HOURS = Array.from({ length: H1 - H0 + 1 }, (_, i) => H0 + i);

/** A steady week: the same meetings every week. Pick one to see what goes in and what comes out. */
export default function Week() {
  const ref = useRef(null);
  const [pick, setPick] = useState({ id: 'plan', di: 0 });
  const shown = useRef(pick); // the meeting on screen: only a new pick animates
  const meet = MEETS.find((m) => m.id === pick.id);

  // A live "now" line, in Dhaka time.
  useLayoutEffect(() => {
    const root = ref.current;
    const cal = root.querySelector('.cal');
    const line = root.querySelector('.cal__now');
    const clock = root.closest('.habit').querySelector('.week__clock');
    const place = () => {
      const parts = dhaka({ weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t)?.value;
      const day = get('weekday');
      const h = Number(get('hour'));
      const m = Number(get('minute'));
      const di = DAYS.indexOf(day);
      const t = h + m / 60;
      const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const inHours = di >= 0 && t >= H0 && t < H1;
      clock.textContent = inHours
        ? `The yellow line is now in Dhaka, ${time} on ${day}.`
        : `It’s ${time} on ${day} in Dhaka, outside office hours.`;
      const slots = root.querySelectorAll('.day__slots')[di];
      if (!inHours || !slots || !slots.offsetParent) {
        line.hidden = true;
        return;
      }
      const cr = cal.getBoundingClientRect();
      const sr = slots.getBoundingClientRect();
      line.hidden = false;
      line.style.left = `${sr.left - cr.left}px`;
      line.style.width = `${sr.width}px`;
      line.style.top = `${sr.top - cr.top + (t - H0) * (sr.height / (H1 - H0))}px`;
      line.firstElementChild.textContent = `Now, ${time}`;
    };
    place();
    const timer = setInterval(place, 60000);
    window.addEventListener('resize', place);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', place);
    };
  }, []);

  // The details of a newly picked meeting arrive line by line.
  useLayoutEffect(() => {
    if (shown.current === pick) return undefined;
    shown.current = pick;
    if (reduced) return undefined;
    const box = ref.current.querySelector('.meet');
    const tween = gsap.fromTo(box.children, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out' });
    return () => tween.kill();
  }, [pick]);

  const choose = (m, di) => {
    setPick({ id: m.id, di });
    // Stacked layouts put the details below the agenda: bring them into view.
    if (window.matchMedia('(max-width: 1180px)').matches) {
      const box = ref.current.querySelector('.meet');
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(box, { offset: -90, duration: 0.9 });
      else box.scrollIntoView({ block: 'center' });
    }
  };

  return (
    <div className="week__body" ref={ref}>
      <div className="cal" role="group" aria-label="A typical week, Sunday to Thursday">
        <div className="cal__hours" aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h} style={{ top: `calc(var(--hh) * ${h - H0})` }}>
              {h}:00
            </span>
          ))}
        </div>
        <div className="cal__days">
          {DAYS.map((name, di) => (
            <div className="day" key={name}>
              <p className="day__name">
                {name.slice(0, 3)}
                <span className="sr-only">{name.slice(3)}</span>
              </p>
              <div className="day__slots">
                {MEETS.filter((m) => m.days.includes(di)).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mt${m.end - m.start <= 0.5 ? ' mt--short' : ''}`}
                    data-kind={m.kind}
                    style={{ '--s': m.start - H0, '--d': m.end - m.start }}
                    aria-pressed={pick.id === m.id && pick.di === di}
                    aria-label={`${m.title}, ${name} ${fmt(m.start)} to ${fmt(m.end)}`}
                    onClick={() => choose(m, di)}
                  >
                    <span className="mt__t">{m.label ?? m.title}</span>
                    <span className="mt__h">{fmt(m.start)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="cal__now" hidden>
          <span />
        </div>
      </div>
      <aside className="meet" aria-live="polite">
        <p className="meet__when">{meet.when ?? `${DAYS[pick.di]}, ${fmt(meet.start)} to ${fmt(meet.end)}`}</p>
        <h4 className="meet__title">{meet.title}</h4>
        <dl className="meet__rows">
          <div>
            <dt>In the room</dt>
            <dd>{meet.who}</dd>
          </div>
          <div>
            <dt>What goes in</dt>
            <dd>{meet.in}</dd>
          </div>
          <div>
            <dt>What comes out</dt>
            <dd>{meet.out}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
