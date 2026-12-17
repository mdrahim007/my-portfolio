import { useEffect, useRef, useState } from 'react';
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion';
import './Cursor.css';

/**
 * A red sun for a cursor. It trails a ring that grows over anything clickable,
 * and turns into a labelled disc over elements with data-cursor="Label".
 * Mouse and trackpad only; text fields keep the system cursor.
 */
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [on] = useState(() => isFinePointer());
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState('');

  useEffect(() => {
    if (!on) return undefined;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    const slow = prefersReducedMotion() ? 0.01 : 0.5;
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.05 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.05 });
    const rx = gsap.quickTo(ring.current, 'x', { duration: slow, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: slow, ease: 'power3' });
    let shown = false;

    const move = (e) => {
      if (!shown) {
        shown = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        html.classList.add('cursor-in');
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('input, textarea, select, iframe, [contenteditable]')) {
        setMode('text');
        setLabel('');
        return;
      }
      const lab = t.closest('[data-cursor]');
      if (lab) {
        setMode('label');
        setLabel(lab.getAttribute('data-cursor'));
        return;
      }
      setLabel('');
      setMode(t.closest('a, button, [role="tab"], label, summary, [data-hover]') ? 'link' : '');
    };
    const leave = () => {
      shown = false;
      html.classList.remove('cursor-in');
    };
    const down = () => html.classList.add('cursor-down');
    const up = () => html.classList.remove('cursor-down');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.documentElement.addEventListener('mouseleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      html.classList.remove('has-cursor', 'cursor-in', 'cursor-down');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('mouseleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div className={`cursor${mode ? ` cursor--${mode}` : ''}`} aria-hidden="true">
      <div className="cursor__ring" ref={ring}>
        <span className="cursor__disc">
          <span className="cursor__label">{label}</span>
        </span>
      </div>
      <div className="cursor__dot" ref={dot} />
    </div>
  );
}
