import { BOUNDS, DHAKA, DISTRICTS, KURIGRAM, OUTLINE } from '../data/bangladesh';

/*
 * The dot map of Bangladesh.
 * Every dot belongs to its nearest district headquarters, so a district can light
 * up, flash or turn red as a whole. State lives in `atlas.s` and is tweened by GSAP
 * from outside; the engine only draws what the state says.
 */

const K = Math.cos((23.7 * Math.PI) / 180); // shrink longitude at Bangladesh's latitude
export const MAP_W = (BOUNDS.lon1 - BOUNDS.lon0) * K;
export const MAP_H = BOUNDS.lat1 - BOUNDS.lat0;
export const toUnit = (lon, lat) => [(lon - BOUNDS.lon0) * K, BOUNDS.lat1 - lat];

const POLY = OUTLINE.map(([lon, lat]) => toUnit(lon, lat));
const HQ = DISTRICTS.map((d) => toUnit(d.lon, d.lat));
export const HQ_UNIT = HQ;

function inside(u, v) {
  let hit = false;
  for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
    const [ui, vi] = POLY[i];
    const [uj, vj] = POLY[j];
    if (vi > v !== vj > v && u < ((uj - ui) * (v - vi)) / (vj - vi) + ui) hit = !hit;
  }
  return hit;
}

// Districts ordered by distance from Dhaka: the light-up wave travels outward.
const RANK = (() => {
  const [du, dv] = HQ[DHAKA];
  const order = HQ.map(([u, v], i) => [i, Math.hypot(u - du, v - dv)]).sort((a, b) => a[1] - b[1]);
  const rank = new Float32Array(HQ.length);
  order.forEach(([i], r) => {
    rank[i] = r / (HQ.length - 1);
  });
  return rank;
})();

const COLORS = [
  [232, 239, 233], // bone
  [111, 215, 168], // mint: online
  [244, 42, 65], // sun red: origin, now
];
const LEVELS = 14;
const FONT = '"Mona Sans Variable", "Mona Sans", system-ui, sans-serif';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const quartOut = (t) => 1 - (1 - t) ** 4;

// Deterministic randomness, so the map looks the same on every visit.
function mulberry(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Atlas {
  constructor(canvas, slot, { reduced = false } = {}) {
    this.canvas = canvas;
    this.slot = slot;
    this.ctx = canvas.getContext('2d');
    this.reduced = reduced;
    this.s = {
      assemble: reduced ? 1 : 0, // dots fly in
      ambient: 1, // random districts blink (hero)
      kurigram: 0, // origin highlighted in red
      route: 0, // Kurigram to Dhaka line
      dhaka: 0, // Dhaka label
      lit: 0, // districts online, wave from Dhaka
      pulses: 0, // services travelling from Dhaka
      zoom: 1,
      fu: MAP_W / 2,
      fv: MAP_H / 2,
      alpha: 1,
    };
    this.flash = new Float32Array(HQ.length);
    this.light = new Float32Array(HQ.length);
    this.pointer = { x: -1e4, y: -1e4 };
    this.hover = -1;
    this.pulses = [];
    this.spawn = 0;
    this.blink = 0;
    this.t = 0;
    this.last = 0;
    this.visible = true;
    this.raf = 0;
    this.buckets = Array.from({ length: COLORS.length * LEVELS }, () => []);
    this.frame = this.frame.bind(this);
    this.onPointer = this.onPointer.bind(this);
    this.onLeave = () => {
      this.pointer.x = -1e4;
      this.pointer.y = -1e4;
    };
    this.resize();
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    document.documentElement.addEventListener('mouseleave', this.onLeave);
  }

  /** Measure canvas and slot, then lay the dots out for this size. */
  resize() {
    const c = this.canvas.getBoundingClientRect();
    const r = this.slot.getBoundingClientRect();
    if (!c.width || !r.width) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = c.width;
    this.h = c.height;
    this.canvas.width = Math.round(c.width * this.dpr);
    this.canvas.height = Math.round(c.height * this.dpr);
    this.scale = Math.min(r.width / MAP_W, r.height / MAP_H);
    this.cx = r.left - c.left + r.width / 2;
    this.cy = r.top - c.top + r.height / 2;

    const sp = Math.max(this.w < 700 ? 6.4 : 5.6, Math.min(9.5, (this.scale * MAP_H) / 92));
    this.r0 = sp * 0.27;
    const step = sp / this.scale;
    const rowH = step * 0.866;
    const rand = mulberry(64);
    const pts = [];
    for (let row = 0; row * rowH <= MAP_H; row++) {
      const v = row * rowH;
      for (let u = row % 2 ? step / 2 : 0; u <= MAP_W; u += step) {
        if (inside(u, v)) pts.push([u, v]);
      }
    }
    const n = pts.length;
    this.n = n;
    this.du = new Float32Array(n);
    this.dv = new Float32Array(n);
    this.su = new Float32Array(n);
    this.sv = new Float32Array(n);
    this.delay = new Float32Array(n);
    this.ph = new Float32Array(n);
    this.dd = new Uint8Array(n);
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pr = new Float32Array(n);
    pts.forEach(([u, v], i) => {
      this.du[i] = u;
      this.dv[i] = v;
      const a = rand() * Math.PI * 2;
      const d = 0.6 + rand() * 2.4;
      this.su[i] = MAP_W / 2 + Math.cos(a) * d * MAP_W;
      this.sv[i] = MAP_H / 2 + Math.sin(a) * d * MAP_H * 0.6;
      this.delay[i] = (v / MAP_H) * 0.55 + rand() * 0.3;
      this.ph[i] = rand();
      let best = 0;
      let bd = Infinity;
      for (let k = 0; k < HQ.length; k++) {
        const dist = (HQ[k][0] - u) ** 2 + (HQ[k][1] - v) ** 2;
        if (dist < bd) {
          bd = dist;
          best = k;
        }
      }
      this.dd[i] = best;
    });
    if (!this.raf) this.draw(0);
  }

  onPointer(e) {
    if (e.pointerType === 'touch') return;
    const c = this.canvas.getBoundingClientRect();
    this.pointer.x = e.clientX - c.left;
    this.pointer.y = e.clientY - c.top;
  }

  setVisible(v) {
    this.visible = v;
    if (v) this.start();
    else this.stop();
  }

  start() {
    if (this.raf || !this.visible) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  destroy() {
    this.stop();
    window.removeEventListener('pointermove', this.onPointer);
    document.documentElement.removeEventListener('mouseleave', this.onLeave);
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.t += dt;
    this.draw(dt);
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Screen position of a map point under the current camera. */
  project(u, v) {
    const sc = this.scale * this.s.zoom;
    return [this.cx + (u - this.s.fu) * sc, this.cy + (v - this.s.fv) * sc];
  }

  /** Index of the district headquarters under the pointer, or -1. */
  districtAt(x, y, within = 26) {
    let best = -1;
    let bd = within * within;
    for (let k = 0; k < HQ.length; k++) {
      const [hx, hy] = this.project(HQ[k][0], HQ[k][1]);
      const d = (hx - x) ** 2 + (hy - y) ** 2;
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    return best;
  }

  update(dt) {
    const s = this.s;
    const decay = Math.exp(-dt * 2.2);
    for (let k = 0; k < HQ.length; k++) {
      this.flash[k] *= decay;
      this.light[k] = clamp01((s.lit * 1.3 - RANK[k]) / 0.3);
    }
    if (this.reduced) return;

    // Hero: a district blinks now and then, so the map feels alive.
    if (s.ambient > 0.01 && s.assemble >= 1) {
      this.blink -= dt;
      if (this.blink <= 0) {
        this.blink = 0.18 + Math.random() * 0.35;
        const k = Math.floor(Math.random() * HQ.length);
        this.flash[k] = Math.max(this.flash[k], 0.55 * s.ambient);
      }
    }

    // myGov: services travel out from Dhaka; each arrival flashes its district.
    if (s.pulses > 0.01) {
      this.spawn += dt * 16 * s.pulses;
      while (this.spawn >= 1) {
        this.spawn -= 1;
        let to = Math.floor(Math.random() * HQ.length);
        if (to === DHAKA) to = (to + 1) % HQ.length;
        const len = Math.hypot(HQ[to][0] - HQ[DHAKA][0], HQ[to][1] - HQ[DHAKA][1]);
        this.pulses.push({ to, t: 0, dur: 0.7 + len * 0.45, bend: (Math.random() - 0.5) * 0.7 });
      }
    }
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.t += dt / p.dur;
      if (p.t >= 1) {
        this.flash[p.to] = 1;
        this.pulses.splice(i, 1);
      }
    }
  }

  draw(dt) {
    const { ctx, s } = this;
    if (!this.n) return;
    this.update(dt);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    if (s.alpha <= 0.002) return;

    const z = s.zoom;
    const sc = this.scale * z;
    const zr = Math.sqrt(z);
    const { cx, cy, w, h } = this;
    const mx = this.pointer.x;
    const my = this.pointer.y;
    const R = 120;
    const R2 = R * R;
    const asm = s.assemble;
    this.hover = this.reduced && asm < 1 ? -1 : this.districtAt(mx, my);
    const hover = this.hover;
    const kur = s.kurigram;
    const tw = this.reduced ? 0 : 1;

    const buckets = this.buckets;
    for (const b of buckets) b.length = 0;

    for (let i = 0; i < this.n; i++) {
      const e = asm >= 1 ? 1 : quartOut(clamp01((asm * 1.55 - this.delay[i]) / 0.7));
      if (e <= 0) continue;
      let u = this.du[i];
      let v = this.dv[i];
      if (e < 1) {
        u = this.su[i] + (u - this.su[i]) * e;
        v = this.sv[i] + (v - this.sv[i]) * e;
      }
      let x = cx + (u - s.fu) * sc;
      let y = cy + (v - s.fv) * sc;
      if (x < -12 || y < -12 || x > w + 12 || y > h + 12) continue;

      let g = 0;
      const dx = x - mx;
      const dy = y - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        const d = Math.sqrt(d2) || 1;
        g = 1 - d / R;
        g *= g;
        x += (dx / d) * g * 8;
        y += (dy / d) * g * 8;
      }

      const k = this.dd[i];
      const lit = this.light[k];
      const fl = this.flash[k];
      const hv = k === hover ? 1 : 0;
      let a = 0.13 + tw * 0.045 * Math.sin(this.t * 1.4 + this.ph[i] * 6.283) + lit * 0.42 + fl * 0.5 + hv * 0.32 + g * 0.55;
      let c = 0;
      if (k === KURIGRAM && kur > 0.04) {
        c = 2;
        a = Math.max(a, 0.2 + kur * 0.75);
      } else if (lit + fl + hv > 0.1) c = 1;
      a *= e * s.alpha;
      if (a < 0.03) continue;
      const q = Math.min(LEVELS - 1, Math.round(a * (LEVELS - 1)));
      buckets[c * LEVELS + q].push(i);
      this.px[i] = x;
      this.py[i] = y;
      this.pr[i] = this.r0 * zr * (1 + g * 0.9 + hv * 0.25);
    }

    for (let b = 0; b < buckets.length; b++) {
      const list = buckets[b];
      if (!list.length) continue;
      const [r, g, bl] = COLORS[Math.floor(b / LEVELS)];
      ctx.fillStyle = `rgba(${r},${g},${bl},${((b % LEVELS) / (LEVELS - 1)).toFixed(3)})`;
      ctx.beginPath();
      for (const i of list) {
        ctx.moveTo(this.px[i] + this.pr[i], this.py[i]);
        ctx.arc(this.px[i], this.py[i], this.pr[i], 0, 6.2832);
      }
      ctx.fill();
    }

    const ga = quartOut(clamp01((asm - 0.55) / 0.45)) * s.alpha;
    if (ga <= 0.01) return;

    // District headquarters
    for (let k = 0; k < HQ.length; k++) {
      const [x, y] = this.project(HQ[k][0], HQ[k][1]);
      const lit = this.light[k];
      let col = COLORS[0];
      let a = 0.32 + lit * 0.55 + this.flash[k] * 0.5 + (k === hover ? 0.6 : 0);
      if (k === KURIGRAM && kur > 0.04) {
        col = COLORS[2];
        a = Math.max(a, kur);
      } else if (k === DHAKA) a = 0.95;
      else if (lit > 0.1 || k === hover) col = COLORS[1];
      ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${Math.min(1, a * ga).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, this.r0 * zr * (k === DHAKA ? 2.3 : 1.65), 0, 6.2832);
      ctx.fill();
    }

    // Dhaka beacon
    const [dx0, dy0] = this.project(HQ[DHAKA][0], HQ[DHAKA][1]);
    if (!this.reduced) {
      for (let j = 0; j < 2; j++) {
        const ph = ((this.t + j * 1.2) % 2.4) / 2.4;
        ctx.strokeStyle = `rgba(232,239,233,${((1 - ph) * 0.55 * ga).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(dx0, dy0, 4 + ph * 30 * zr, 0, 6.2832);
        ctx.stroke();
      }
    }

    this.drawRoute(ga);
    this.drawPulses(ga, dx0, dy0);

    ctx.font = `600 12.5px ${FONT}`;
    ctx.textBaseline = 'middle';
    if (kur > 0.04) {
      const [x, y] = this.project(HQ[KURIGRAM][0], HQ[KURIGRAM][1]);
      this.label('Kurigram', x, y, COLORS[2], Math.min(1, kur * 1.4) * ga);
    }
    if (s.dhaka > 0.04) this.label('Dhaka', dx0, dy0, COLORS[0], s.dhaka * ga, true);
    if (hover >= 0 && hover !== KURIGRAM && !(hover === DHAKA && s.dhaka > 0.5)) {
      const [x, y] = this.project(HQ[hover][0], HQ[hover][1]);
      this.label(DISTRICTS[hover].name, x, y, COLORS[1], ga);
    }
  }

  label(text, x, y, col, a, left = false) {
    const { ctx } = this;
    const tw = ctx.measureText(text).width;
    const padX = 9;
    const bw = tw + padX * 2;
    const bh = 24;
    const bx = left ? x - 14 - bw : x + 14;
    const by = y - 22 - bh / 2;
    ctx.globalAlpha = a;
    ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},0.8)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(left ? bx + bw : bx, by + bh / 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,28,23,0.86)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
    ctx.fillText(text, bx + padX, by + bh / 2 + 0.5);
    ctx.globalAlpha = 1;
  }

  curve(from, to, bend) {
    const [ax, ay] = this.project(HQ[from][0], HQ[from][1]);
    const [bx, by] = this.project(HQ[to][0], HQ[to][1]);
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const nx = -(by - ay);
    const ny = bx - ax;
    return [ax, ay, mx + nx * bend, my + ny * bend, bx, by];
  }

  drawRoute(ga) {
    const p = this.s.route;
    if (p <= 0.002) return;
    const { ctx } = this;
    const [ax, ay, qx, qy, bx, by] = this.curve(KURIGRAM, DHAKA, 0.32);
    const N = 72;
    const end = Math.floor(N * p);
    ctx.strokeStyle = `rgba(244,42,65,${(0.9 * ga).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    let hx = ax;
    let hy = ay;
    for (let i = 0; i <= end; i++) {
      const t = i / N;
      const u = 1 - t;
      hx = u * u * ax + 2 * u * t * qx + t * t * bx;
      hy = u * u * ay + 2 * u * t * qy + t * t * by;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    if (p < 0.995) {
      ctx.fillStyle = `rgba(244,42,65,${ga.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, 6.2832);
      ctx.fill();
    }
  }

  drawPulses(ga, dx0, dy0) {
    const { ctx, s } = this;
    if (s.pulses <= 0.01) return;
    if (this.reduced) {
      ctx.strokeStyle = `rgba(111,215,168,${(0.16 * s.pulses * ga).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k < HQ.length; k++) {
        if (k === DHAKA) continue;
        const [x, y] = this.project(HQ[k][0], HQ[k][1]);
        ctx.moveTo(dx0, dy0);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      return;
    }
    for (const p of this.pulses) {
      const [ax, ay, qx, qy, bx, by] = this.curve(DHAKA, p.to, p.bend);
      const pt = (t) => {
        const u = 1 - t;
        return [u * u * ax + 2 * u * t * qx + t * t * bx, u * u * ay + 2 * u * t * qy + t * t * by];
      };
      const head = quartOut(p.t);
      const tail = Math.max(0, head - 0.22);
      ctx.lineWidth = 1.4;
      const steps = 8;
      for (let j = 0; j < steps; j++) {
        const t0 = tail + ((head - tail) * j) / steps;
        const t1 = tail + ((head - tail) * (j + 1)) / steps;
        const [x0, y0] = pt(t0);
        const [x1, y1] = pt(t1);
        ctx.strokeStyle = `rgba(111,215,168,${(((j + 1) / steps) * 0.85 * ga).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      const [hx, hy] = pt(head);
      ctx.fillStyle = `rgba(232,239,233,${ga.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(hx, hy, 2.2, 0, 6.2832);
      ctx.fill();
    }
  }
}
