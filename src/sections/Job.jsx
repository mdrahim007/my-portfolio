import { memo, useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, Draggable, clamp, fine, prefillInvite, reduced, scrollToTarget, seeded } from '../lib/site';
import { DAY_NAME, cleanText, dueFor, pickLane } from '../lib/loose-ends';
import { BOARD_ITEMS, LANES, WHO } from '../data/examples';
import { person } from '../data/profile';

const ICON = {
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
};

// The cards are the site's own example text. A visitor's card gets its text set separately, as text.
const itemHTML = (d) => {
  switch (d.kind) {
    case 'note':
      return `<span class="it__t">${d.text}</span>`;
    case 'ticket':
      return `<span class="it__top"><span class="it__id">${d.id}</span><span class="it__pri it__pri--${d.pri.toLowerCase()}">${d.pri}</span></span><span class="it__t">${d.text}</span>`;
    case 'mail':
      return `<span class="it__top">${ICON.mail}<span>From ${d.from}</span></span><span class="it__t">${d.text}</span>`;
    case 'chat':
      return `<span class="it__from">${d.from}</span><span class="it__t">${d.text}</span>`;
    case 'invite':
      return `<span class="it__cal"><b>${d.day}</b></span><span class="it__t">${d.text}</span>`;
    case 'doc':
      return `${ICON.doc}<span class="it__t">${d.text}</span>`;
    case 'metric':
      return `<span class="it__top">${d.label}</span><span class="it__big">${d.value}${ICON.down}</span>`;
    case 'yours':
      return `<span class="it__top">${ICON.mail}<span>From you</span></span><span class="it__t"></span>`;
    default:
      return '';
  }
};

const ownHTML = (d) =>
  `<div class="it__own"><div class="it__ownin"><i class="${d.own === 'me' ? 'me' : 'it__who'}"></i><span>${WHO[d.own]}</span><span class="it__day">${d.due}</span></div></div>`;

/** The job: every project starts as loose ends; scroll, and each one gets an owner and a day.
 *  Visitors can add a loose end of their own. */
function Job() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const $ = (s) => root.querySelector(s);
    const field = $('.field');
    const pan = $('.field__pan');
    const itemsWrap = $('.field__items');
    const board = $('.field__board');
    const foot = $('.field__foot');
    const countNum = $('.field__count b');
    const countLbl = $('.field__count span');
    const ownForm = $('.own');
    const ownInput = $('.own__input');
    const ownNext = $('.own__next');
    const ownMsg = $('.own__msg');
    const ownMore = $('.own__more');
    const ownBook = $('.own__next a');
    const ownSay = $('.own__say');
    const toggle = $('.job__toggle');
    const ctx = gsap.context(() => {}, root);
    const ac = new AbortController();
    const on = { signal: ac.signal };
    const created = []; // everything this effect adds to the page, removed on the way out
    const cleanups = [];
    let alive = true;

    const rnd = seeded(11);
    const makeItem = (d) => {
      const el = document.createElement('div');
      el.className = `it it--${d.kind}`;
      el.innerHTML = `<div class="it__drift"><div class="it__b"><div class="it__main">${itemHTML(d)}</div>${ownHTML(d)}</div></div>`;
      if (d.kind === 'yours') el.querySelector('.it__t').textContent = d.text;
      itemsWrap.append(el);
      created.push(el);
      const drift = el.firstElementChild;
      return {
        d,
        el,
        drift,
        body: el.querySelector('.it__b'),
        own: el.querySelector('.it__own'),
        seed: rnd(),
        c: { x: 0, y: 0, r: 0, s: 1 },
        o: { x: 0, y: 0, s: 1 },
        w: 0,
        h: 0,
        ownH: 0,
        start: 0,
        ox: 0,
        oy: 0,
        qx: gsap.quickSetter(drift, 'x', 'px'),
        qy: gsap.quickSetter(drift, 'y', 'px'),
        qr: gsap.quickSetter(drift, 'rotation', 'deg'),
      };
    };

    const items = BOARD_ITEMS.map(makeItem);
    let active = items; // the ones this screen shows
    let panning = false; // the board is wider than the window

    const laneEls = LANES.map((name) => {
      const el = document.createElement('div');
      el.className = 'lane';
      el.innerHTML = `<span>${name}</span><em></em>`;
      pan.append(el);
      created.push(el);
      return el;
    });
    const ruleEls = LANES.slice(1).map(() => {
      const el = document.createElement('div');
      el.className = 'lane-rule';
      pan.append(el);
      created.push(el);
      return el;
    });

    const tiedText = () => `loose ends. ${active.length} with an owner and a day.${panning ? ' Swipe the board.' : ''}`;

    // Where each item sits while loose (c) and once it is part of the plan (o).
    const layout = () => {
      const W = field.clientWidth;
      const small = W < 640;
      panning = W < 900;
      active = items.filter((it) => !small || it.d.m || it.d.yours);
      items.forEach((it) => {
        it.el.hidden = !active.includes(it);
      });
      ownInput.placeholder = small ? 'A loose end of your own' : 'Type a loose end';
      const footH = foot.offsetHeight;
      field.style.setProperty('--foot', `${footH}px`);
      const H = Math.max(120, field.clientHeight - footH);
      const cs = small ? 0.7 : W < 900 ? 0.82 : 1;
      active.forEach((it) => {
        it.w = it.el.offsetWidth;
        // Measured with the owner row closed; it opens as the item lands.
        it.ownH = reduced ? 0 : it.own.scrollHeight;
        it.h = it.el.offsetHeight - (reduced ? 0 : it.own.offsetHeight);
      });

      // Loose: a jittered grid, shuffled, so the mess covers the field without piling up.
      const r = seeded(7);
      const n = active.length;
      const cols = Math.max(3, Math.round(Math.sqrt((n * W) / H) * 0.92));
      const rows = Math.ceil(n / cols);
      const cw = W / cols;
      const ch = H / rows;
      const cells = [...Array(cols * rows).keys()].sort(() => r() - 0.5).slice(0, n);
      active.forEach((it, i) => {
        const cell = cells[i];
        const w = it.w * cs;
        const h = it.h * cs;
        const x = ((cell % cols) + 0.5) * cw - w / 2 + (r() - 0.5) * cw * 0.5;
        const y = (Math.floor(cell / cols) + 0.5) * ch - h / 2 + (r() - 0.5) * ch * 0.6;
        it.c = {
          x: clamp(x, -w * 0.06, W - w * 0.94),
          y: clamp(y, 0, H - h * 0.9),
          r: (r() - 0.5) * (it.d.kind === 'note' ? 22 : 13),
          s: cs,
        };
      });

      // Tied: five lanes, every item the width of its lane, stacked. A narrow screen keeps
      // the lanes wide enough to read and lets the board run off to the right.
      const L = LANES.length;
      const pad = small ? 10 : 18;
      const gap = small ? 10 : 20;
      const head = small ? 42 : 52;
      const gy = small ? 6 : 10;
      const byLane = LANES.map((_, l) => active.filter((it) => it.d.lane === l));
      let colW = (W - pad * 2 - gap * (L - 1)) / L;
      if (panning) {
        // As large as the height allows, as long as the next lane still shows at the edge.
        const raw = Math.max(...byLane.map((list) => list.reduce((sum, it) => sum + it.h + it.ownH, 0)));
        const most = Math.max(...byLane.map((list) => list.length));
        const s = clamp((H - head - pad - most * gy) / raw, 0.72, small ? 1.06 : 1);
        colW = clamp(s * 208 + 6, 150, (W - pad) / (small ? 1.45 : 2.4));
      }
      const boardW = pad * 2 + colW * L + gap * (L - 1);
      const base = Math.min(1.14, (colW - (small ? 4 : 6)) / (active[0]?.w || 208));
      let tallest = 0;
      byLane.forEach((list) => {
        tallest = Math.max(
          tallest,
          list.reduce((sum, it) => sum + (it.h + it.ownH) * base + gy, 0),
        );
      });
      const f = Math.min(1, (H - head - pad) / tallest);
      // The board hugs its cards and sits in the middle of the space it has.
      const boardH = Math.min(H, head + tallest * f + pad);
      const oy = Math.max(0, (H - boardH) / 2);
      board.style.width = `${boardW}px`;
      board.style.top = `${oy}px`;
      board.style.height = `${boardH}px`;
      ruleEls.forEach((rule) => {
        rule.style.top = `${oy + 14}px`;
        rule.style.height = `${boardH - 28}px`;
      });
      byLane.forEach((list, l) => {
        const x0 = pad + l * (colW + gap);
        const s = base * f;
        let y = oy + head;
        list.forEach((it) => {
          it.o = { x: x0 + (colW - it.w * s) / 2, y, s };
          y += (it.h + it.ownH) * s + gy * f;
        });
        const lane = laneEls[l];
        lane.lastElementChild.textContent = list.length;
        lane.style.width = `${colW - 8}px`;
        lane.style.left = `${x0 + 4}px`;
        lane.style.top = `${oy + (small ? 12 : 18)}px`;
        if (l > 0) ruleEls[l - 1].style.left = `${x0 - gap / 2}px`;
      });
    };

    layout();

    // Without motion the board simply starts tidy.
    const initStill = () => {
      const tidy = () => {
        layout();
        active.forEach((it) => gsap.set(it.el, { x: it.o.x, y: it.o.y, rotation: 0, scale: it.o.s }));
        countNum.textContent = '0';
        countLbl.textContent = tiedText();
        field.classList.toggle('is-pan', panning);
      };
      tidy();
      field.classList.add('is-tied');
      window.addEventListener('resize', tidy, on);
      document.fonts?.ready.then(() => alive && tidy());
      return {
        add(it) {
          tidy();
          if (panning) pan.scrollLeft = Math.max(0, it.o.x - 14);
        },
      };
    };

    const initLooseEnds = () => {
      const DUR = 2.4;
      const SPREAD = 3;
      // Lanes fill left to right, so the plan visibly sweeps across the board.
      const rank = [...items].sort((a, b) => a.d.lane - b.d.lane || items.indexOf(a) - items.indexOf(b));
      rank.forEach((it, k) => {
        it.start = 0.4 + (k / (rank.length - 1)) * SPREAD;
      });

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
      items.forEach((it) => {
        tl.fromTo(
          it.el,
          { x: () => it.c.x, y: () => it.c.y, rotation: () => it.c.r, scale: () => it.c.s },
          { x: () => it.o.x, y: () => it.o.y, rotation: 0, scale: () => it.o.s, duration: DUR },
          it.start,
        );
        tl.fromTo(
          it.own,
          { height: 0, autoAlpha: 0 },
          { height: () => it.ownH, autoAlpha: 1, duration: 0.7, ease: 'power2.out' },
          it.start + DUR * 0.72,
        );
      });

      // Items a visitor adds arrive after the timeline is built, so they are placed by hand
      // from the same clock: loose before their start time, in their lane after it.
      const late = [];
      const easeMove = gsap.parseEase('power2.inOut');
      const easeOpen = gsap.parseEase('power2.out');
      const mix = (a, b, k) => a + (b - a) * k;
      const renderLate = () => {
        const t = tl.time();
        late.forEach((it) => {
          const k = easeMove(clamp((t - it.start) / DUR, 0, 1));
          const open = easeOpen(clamp((t - it.start - DUR * 0.72) / 0.7, 0, 1));
          gsap.set(it.el, { x: mix(it.c.x, it.o.x, k), y: mix(it.c.y, it.o.y, k), rotation: it.c.r * (1 - k), scale: mix(it.c.s, it.o.s, k) });
          gsap.set(it.own, { height: it.ownH * open, autoAlpha: open });
        });
      };

      tl.fromTo(board, { autoAlpha: 0, scale: 0.98 }, { autoAlpha: 1, scale: 1, duration: 1.4 }, 1.6)
        .fromTo(ruleEls, { autoAlpha: 0, scaleY: 0 }, { autoAlpha: 1, scaleY: 1, transformOrigin: 'top', stagger: 0.12, duration: 1 }, 2.2)
        .fromTo(laneEls, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.8 }, 2.4)
        .fromTo($('.job__a'), { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: -24, duration: 0.8, ease: 'power2.in' }, 3.1)
        .fromTo($('.job__lede--a'), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -10, duration: 0.6, ease: 'power2.in' }, 3.1)
        .fromTo($('.job__b'), { autoAlpha: 0, yPercent: 24 }, { autoAlpha: 1, yPercent: 0, duration: 0.9, ease: 'power2.out' }, 3.8)
        .fromTo($('.job__lede--b'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 4)
        .to({}, { duration: 0.5 }, DUR + SPREAD + 0.9);

      // The count of loose ends falls as each item lands in its lane.
      let lastLoose = -1;
      const updateCount = (force = false) => {
        const t = tl.time();
        const loose = active.reduce((sum, it) => sum + (t < it.start + DUR * 0.85 ? 1 : 0), 0);
        if (loose === lastLoose && !force) return;
        lastLoose = loose;
        countNum.textContent = loose;
        countLbl.textContent = loose === 0 ? tiedText() : loose === 1 ? 'loose end' : 'loose ends';
        field.classList.toggle('is-tied', loose === 0);
      };

      // Drag the mess around while it is still a mess.
      const makeDrag = (it) =>
        Draggable.create(it.el, {
          type: 'x,y',
          zIndexBoost: true,
          onDragEnd() {
            it.c.x = this.x;
            it.c.y = this.y;
            tl.invalidate();
          },
        })[0];
      const drags = fine ? items.map(makeDrag) : [];
      cleanups.push(() => drags.forEach((d) => d.kill()));

      let loose = true;
      const setLoose = (isLoose) => {
        if (isLoose === loose) return;
        loose = isLoose;
        field.classList.toggle('is-loose', isLoose && fine);
        drags.forEach((d) => (isLoose ? d.enable() : d.disable()));
      };
      field.classList.toggle('is-loose', fine);

      // A wide board, swiped sideways, goes back to its first lane before it comes apart.
      let panBack = false;
      const panTo = (left) => {
        const o = { x: pan.scrollLeft };
        gsap.to(o, {
          x: Math.max(0, left),
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            pan.scrollLeft = o.x;
          },
          onComplete: () => {
            panBack = false;
          },
        });
      };

      // Follow the animation itself, not the scroll: the scrub keeps easing after scrolling stops.
      tl.eventCallback('onUpdate', () => {
        updateCount();
        renderLate();
        const p = tl.progress();
        setLoose(p < 0.02);
        toggle.textContent = p > 0.5 ? 'Show the loose ends' : 'Tie them up';
        field.classList.toggle('is-pan', panning && p > 0.5);
        if (p < 0.85 && pan.scrollLeft > 1 && !panBack) {
          panBack = true;
          ctx.add(() => panTo(0));
        }
      });

      const st = ScrollTrigger.create({
        trigger: $('.job__pin'),
        start: 'top top',
        end: '+=160%',
        pin: true,
        scrub: 0.8,
        animation: tl,
      });

      toggle.addEventListener('click', () => scrollToTarget(st.progress < 0.5 ? st.end : st.start, 2.6), on);

      // Idle life: every loose end wobbles, and leans away from the pointer.
      let px = -1e4;
      let py = -1e4;
      field.addEventListener(
        'pointermove',
        (e) => {
          const r = field.getBoundingClientRect();
          px = e.clientX - r.left;
          py = e.clientY - r.top;
        },
        on,
      );
      field.addEventListener(
        'pointerleave',
        () => {
          px = py = -1e4;
        },
        on,
      );
      let near = false;
      const io = new IntersectionObserver(([en]) => {
        near = en.isIntersecting;
      });
      io.observe(field);
      cleanups.push(() => io.disconnect());
      let still = false;
      const wobble = (time) => {
        if (!near) return;
        const n = 1 - clamp(tl.progress() / 0.3, 0, 1);
        const e = n * n * (3 - 2 * n);
        if (e === 0) {
          if (still) return;
          still = true;
        } else still = false;
        active.forEach((it) => {
          let tx = Math.sin(time * (0.55 + it.seed * 0.5) + it.seed * 10) * 6;
          let ty = Math.cos(time * (0.5 + it.seed * 0.4) + it.seed * 7) * 6;
          const cx = it.c.x + (it.w * it.c.s) / 2;
          const cy = it.c.y + (it.h * it.c.s) / 2;
          const dx = cx - px;
          const dy = cy - py;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 180) {
            const push = (1 - d / 180) ** 2 * 44;
            tx += (dx / d) * push;
            ty += (dy / d) * push;
          }
          it.ox += (tx * e - it.ox) * 0.12;
          it.oy += (ty * e - it.oy) * 0.12;
          it.qx(it.ox);
          it.qy(it.oy);
          it.qr(Math.sin(time * 0.7 + it.seed * 5) * 2.2 * e);
        });
      };
      gsap.ticker.add(wobble);
      cleanups.push(() => gsap.ticker.remove(wobble));

      // Arrival: the loose ends drop onto the page when the section comes into view.
      // It animates the card bodies, never what the scroll timeline animates.
      const bodies = items.map((it) => it.body);
      gsap.set(bodies, { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: root,
        start: 'top 70%',
        once: true,
        onEnter: () =>
          ctx.add(() =>
            gsap.fromTo(
              bodies,
              { y: () => -90 - Math.random() * 140, rotation: () => (Math.random() - 0.5) * 36, scale: 1.12, autoAlpha: 0 },
              { y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'back.out(1.5)', stagger: { each: 0.035, from: 'random' } },
            ),
          ),
      });

      const relayout = () => {
        layout();
        tl.invalidate();
        updateCount(true);
      };
      ScrollTrigger.addEventListener('refreshInit', relayout);
      cleanups.push(() => ScrollTrigger.removeEventListener('refreshInit', relayout));
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());

      return {
        // A visitor's own loose end: it flies from the form to the top of its lane,
        // everything else makes room, and then it gets its owner and its day.
        add(it) {
          it.start = 0.4 + (it.d.lane / (LANES.length - 1)) * SPREAD * 0.8;
          late.push(it);
          layout();
          tl.invalidate();
          if (fine) {
            const d = makeDrag(it);
            d.disable();
            drags.push(d);
          }
          ctx.add(() => {
            active.forEach((other) => {
              if (other !== it) gsap.to(other.el, { x: other.o.x, y: other.o.y, scale: other.o.s, duration: 0.55, ease: 'power2.inOut' });
            });
            gsap.set(it.el, { x: it.o.x, y: it.o.y, scale: it.o.s, rotation: 0, zIndex: 5 });
            const from = ownForm.getBoundingClientRect();
            const box = pan.getBoundingClientRect();
            const lane = Math.max(0, it.o.x - 14);
            gsap.fromTo(
              it.body,
              {
                x: (from.left - box.left + (panning ? lane : pan.scrollLeft) - it.o.x) / it.o.s,
                y: (from.top - box.top - it.o.y) / it.o.s,
                rotation: -8,
                scale: 0.7,
                autoAlpha: 0,
              },
              { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' },
            );
            gsap.fromTo(it.own, { height: 0, autoAlpha: 0 }, { height: it.ownH, autoAlpha: 1, duration: 0.5, ease: 'power2.out', delay: 0.8 });
            gsap.fromTo(it.el.querySelector('.it__day'), { scale: 0.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', delay: 0.95 });
            if (panning) panTo(lane);
          });
          updateCount(true);
        },
      };
    };

    let boardApi = null;
    ctx.add(() => {
      boardApi = reduced ? initStill() : initLooseEnds();
    });

    /* ---------- a loose end of the visitor's own ---------- */

    let ownCount = 0;
    let lastOwn = '';

    ownForm.addEventListener(
      'submit',
      (e) => {
        e.preventDefault();
        const text = cleanText(ownInput.value);
        if (!text) {
          ownInput.focus();
          return;
        }
        const lane = pickLane(text);
        const due = dueFor(text, new Date());
        const it = makeItem({ lane, kind: 'yours', text, own: 'me', due, yours: true });
        items.unshift(it); // the top of its lane
        ownCount += 1;
        lastOwn = text;
        ownInput.value = '';
        ownForm.hidden = true;
        ownNext.hidden = false;
        ownMsg.textContent = `It’s in ${LANES[lane]}, with me, for ${DAY_NAME[due]}.`;
        ownMore.hidden = ownCount >= 3;
        boardApi.add(it);
        ownSay.textContent = `Added to ${LANES[lane]}. Owner: ${person.name}. Due ${DAY_NAME[due]}.`;
        ownBook.focus({ preventScroll: true });
      },
      on,
    );

    ownMore.addEventListener(
      'click',
      () => {
        ownNext.hidden = true;
        ownForm.hidden = false;
        ownInput.focus({ preventScroll: true });
      },
      on,
    );

    // The loose end they typed becomes the first line of the kick-off invite.
    ownBook.addEventListener('click', () => prefillInvite(lastOwn), on);

    return () => {
      alive = false;
      ac.abort();
      cleanups.forEach((fn) => fn());
      ctx.revert();
      created.forEach((el) => el.remove());
      field.classList.remove('is-tied', 'is-loose', 'is-pan');
      field.style.removeProperty('--foot');
      ownForm.hidden = false;
      ownNext.hidden = true;
      countNum.textContent = String(BOARD_ITEMS.length);
      countLbl.textContent = 'loose ends';
    };
  }, []);

  return (
    <section className="job" id="job" aria-labelledby="job-title" ref={ref}>
      <div className="job__pin">
        <header className="job__head">
          <h2 id="job-title" className="h2 job__titles">
            <span className="sr-only">Every project starts as loose ends. By Thursday, each one has an owner and a date.</span>
            <span className="job__a" aria-hidden="true">
              Every project starts as loose ends.
            </span>
            <span className="job__b" aria-hidden="true">
              By Thursday, each one has an owner and a date.
            </span>
          </h2>
          <div className="job__side">
            <div className="job__ledes">
              <p className="lead job__lede job__lede--a">
                <span className="job__wide">Tickets, emails, deadlines and people, all at once. </span>Scroll, and watch what I do with
                them.
              </p>
              <p className="lead job__lede job__lede--b">
                <span className="job__wide">Nothing clever. </span>Each request goes to its workstream, to one person, with a day
                against it.<span className="job__wide"> Then I follow up.</span>
              </p>
            </div>
            <button className="btn btn--line btn--sm job__toggle" type="button">
              Tie them up
            </button>
            <p className="note job__note">Example loose ends from a typical week.</p>
          </div>
        </header>

        <div className="field">
          {/* The cards, lanes and rules are placed by the effect above. */}
          <div className="field__pan" aria-hidden="true">
            <div className="field__board" />
            <div className="field__items" />
          </div>
          {/* Under the board: the count, and a place for the visitor to add a loose end of their own. */}
          <div className="field__foot">
            <p className="field__count">
              <b>{BOARD_ITEMS.length}</b> <span>loose ends</span>
            </p>
            <form className="own" noValidate>
              <label className="own__label" htmlFor="own-text">
                Got one of your own?
              </label>
              <input
                className="own__input"
                id="own-text"
                type="text"
                maxLength={60}
                placeholder="Type a loose end"
                autoComplete="off"
                enterKeyHint="done"
              />
              <button className="btn btn--sm" type="submit">
                Add it
              </button>
            </form>
            <div className="own__next" hidden>
              <p className="own__msg" />
              <a className="btn btn--sm btn--mark" href="#kickoff">
                Book a kick-off
              </a>
              <button className="btn btn--sm btn--line own__more" type="button">
                Add another
              </button>
            </div>
            <p className="sr-only own__say" role="status" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(Job);
