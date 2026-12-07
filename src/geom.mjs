// Shared geometry. Cables are one sheath; conductors exist only as in-box leads.
import { dedupe } from './engine.mjs';

export const W = 1280;
export const H = 1060;
export const BOX = { w: 160, h: 320, y: 380 };
export const BOT = BOX.y + BOX.h; // 700
export const CX = { S1: 240, F: 640, S2: 1040 };
export const LT = { cx: 640, x: 520, y: 20, w: 240, h: 220, oct: 56 };
export const IN = 28;
export const TOPY = BOX.y + IN; // sheath mouth inside a switch box, from the top
export const BOTY = BOT - IN; // sheath mouth inside a switch box, from the bottom
export const LTY = LT.y + LT.h - IN; // sheath mouth inside the light, from below
export const LRX = LT.x + LT.w - IN; // sheath mouth inside the light, from the right
export const W2 = 16;
export const W3 = 22;
// Every feed enters the left edge at y=300 with the same label. When the fed box
// is not the leftmost switch, the cable jogs down the left margin and runs under
// the boxes, then up into the light's right side.
export const FEED_LAB = ['start', 12, 282];
export const FEED_LIGHT = [[0, 300], [36, 300], [36, 940], [1220, 940], [1220, 148], [732, 148]];

const r1 = (n) => Math.round(n * 10) / 10;
export const dstr = (pts) => dedupe(pts).map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('');

export function sw3(id, title, sub = '3-way') {
  const cx = CX[id], y = BOX.y;
  return {
    id, t: 'sw3', x: cx - 80, y, w: BOX.w, h: BOX.h, cx, title, sub,
    s: { com: [cx, y + 100], t1: [cx - 16, y + 220], t2: [cx + 16, y + 220] },
  };
}
export function sw4(id = 'F', title = '4-way', sub = '') {
  const cx = CX[id], y = BOX.y;
  return {
    id, t: 'sw4', x: cx - 80, y, w: BOX.w, h: BOX.h, cx, title, sub,
    s: { a1: [cx - 32, y + 140], a2: [cx - 32, y + 180], b1: [cx + 32, y + 140], b2: [cx + 32, y + 180] },
  };
}
export function light() {
  const { cx, y } = LT;
  return {
    id: 'L', t: 'light', x: LT.x, y, w: LT.w, h: LT.h, cx, title: 'Light', sub: 'Ceiling box · one lamp', oct: LT.oct,
    s: { hot: [cx - 24, y + 112], n: [cx + 24, y + 112] },
  };
}
export function lightNL() {
  const e = light();
  e.s = { n: [LT.cx - 24, LT.y + 112], hot: [LT.cx + 24, LT.y + 112] };
  return e;
}

// Points across a cut jacket. dir 'v' spreads in x (sheath traveling vertically); 'h' spreads in y.
export function spread(x, y, dir, n, gap = 6) {
  const span = (n - 1) * gap;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = -span / 2 + i * gap;
    pts.push(dir === 'v' ? [r1(x + t), y] : [x, r1(y + t)]);
  }
  return pts;
}

export class Scene {
  constructor(key) {
    this.key = key;
    this.els = [];
    this.screws = [];
    this.sheaths = [];
    this.wires = [];
    this.nuts = [];
    this.caps = [];
  }
  addEl(e) {
    this.els.push(e);
    const lab = { com: 'COM', t1: 'T1', t2: 'T2', a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', hot: 'hot', n: 'N' };
    for (const [k, [x, y]] of Object.entries(e.s)) {
      const kind = k === 'com' || k[0] === 'a' ? 'common' : k === 'n' ? 'silver' : 'brass';
      let lx = x, ly = y, la = 'middle';
      if (k === 'com') ly = y + 18;
      else if (k === 't1' || k === 't2') ly = y - 14;
      else if (k[0] === 'a') { lx = x + 6; ly = y + 4; la = 'start'; }
      else if (k[0] === 'b') { lx = x - 6; ly = y + 4; la = 'end'; }
      else ly = y - 10;
      this.screws.push({ x, y, k: kind, l: lab[k], lx, ly, la, g: 0 });
    }
    return e;
  }
  gscrew(x, y) { this.screws.push({ x, y, k: 'green', l: '', lx: 0, ly: 0, la: 'middle', g: 1 }); }
  sheath(pts, label, lab, w) {
    const d = dstr(pts);
    this.sheaths.push({ d, w, d0: d, w0: w, cls: 0, label, lab });
  }
  // kind: black | white | red | ground | spare | wt. tape is 'red' or 'black' next to the last point.
  lead(kind, pts, tape = null) {
    const g = kind === 'ground' ? 1 : 0;
    const k = kind === 'spare' ? 'black' : kind === 'wt' ? 'white' : kind;
    this.wires.push({ k, d: dstr(pts), g, tp: [], tape: tape || null });
  }
  nut(x, y, l, lp, g = 0) { this.nuts.push({ x, y, l, g, lp: l ? lp : null }); }
  cap(x, y, l, lp) { this.caps.push({ x, y, l, g: 0, lp }); }
  scene() {
    return {
      h: H,
      w: W,
      els: this.els.map((e) => ({
        t: e.t, x: e.x, y: e.y, w: e.w, h: e.h, title: e.title, sub: e.sub,
        ts: e.t === 'light' ? 'c' : 'l', oct: e.oct || 0,
      })),
      screws: this.screws,
      sheaths: this.sheaths,
      wires: this.wires,
      nuts: this.nuts,
      caps: this.caps,
    };
  }
}
