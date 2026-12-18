import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, reduced } from '../../lib/site';
import { ESC_STATE, ESC_TIERS } from '../../data/examples';

/** An escalation path nobody has to guess: drag the ticket's clock and watch who holds it. */
export default function Escalation() {
  const ref = useRef(null);
  const [v, setV] = useState(62);
  const first = useRef(true);
  const [, label, colour] = ESC_STATE.find(([at]) => v >= at);
  const on = [...ESC_TIERS].reverse().find((t) => v >= t.at);

  // The ticket sits with whoever holds it now.
  useLayoutEffect(() => {
    const root = ref.current;
    const ticket = root.querySelector('.esc__ticket');
    const place = (animate) => {
      const li = root.querySelector('.esc__tiers li.is-on');
      const y = li.offsetTop + li.offsetHeight - ticket.offsetHeight - 13;
      if (animate && !reduced) gsap.to(ticket, { y, duration: 0.45, ease: 'power3.out', overwrite: true });
      else gsap.set(ticket, { y });
    };
    place(!first.current);
    first.current = false;
    const still = () => place(false);
    window.addEventListener('resize', still);
    let alive = true;
    document.fonts?.ready.then(() => alive && still());
    return () => {
      alive = false;
      window.removeEventListener('resize', still);
    };
  }, [v]);

  return (
    <div className="esc" style={{ '--c': colour }} ref={ref}>
      <div className="esc__clock">
        <label htmlFor="esc-range">Time used on this ticket’s SLA</label>
        <output id="esc-out" htmlFor="esc-range">
          {v}%, {label}
        </output>
        <input
          id="esc-range"
          type="range"
          min="0"
          max="100"
          step="1"
          value={v}
          style={{ '--v': `${v}%`, '--c': colour }}
          onChange={(e) => setV(Number(e.target.value))}
        />
      </div>
      <ol className="esc__tiers">
        {ESC_TIERS.map((t) => (
          <li key={t.at} className={t === on ? 'is-on' : t.at < on.at ? 'is-past' : undefined}>
            <span className="esc__at">{t.when}</span>
            <b>{t.who}</b>
            <p>{t.does}</p>
          </li>
        ))}
      </ol>
      <p className="esc__ticket">
        <span>#2041</span>
        <em>P1</em>Payment gateway timeout
      </p>
    </div>
  );
}
