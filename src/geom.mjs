// Shared, fixed geometry for every layout (hand-drawn v3)
import { offsetPolyline } from './engine.mjs';
export const LANE = 8;
export const BOX = { w: 160, h: 320, y: 380 };            // 1:2 portrait
export const BOT = BOX.y + BOX.h;                         // 700
export const CX = { S1: 240, F: 640, S2: 1040 };          // same in every layout
export const LT = { cx: 640, x: 520, y: 20, w: 240, h: 220, oct: 56 }; // light centered over the top row
export const H = 900;
const r1 = (n) => Math.round(n * 10) / 10;
const dstr = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('');
const KIND = { black: 'black', spare: 'black', white: 'white', wt: 'whiteHot', red: 'red', ground: 'ground' };
export function sw3(id, title, sub = '3-way') {
  const cx = CX[id], y = BOX.y;
  return { id, t: 'sw3', x: cx - 80, y, w: BOX.w, h: BOX.h, cx, title, sub,
    s: { com: [cx, y + 100], t1: [cx - 16, y + 220], t2: [cx + 16, y + 220] } };
}
export function sw4(id = 'F', title = '4-way', sub = 'Travelers only') {
  const cx = CX[id], y = BOX.y;
  return { id, t: 'sw4', x: cx - 80, y, w: BOX.w, h: BOX.h, cx, title, sub,
    s: { a1: [cx - 32, y + 140], a2: [cx - 32, y + 180], b1: [cx + 32, y + 140], b2: [cx + 32, y + 180] } };
}
export function light() {
  const { cx, y } = LT;
  return { id: 'L', t: 'light', x: LT.x, y, w: LT.w, h: LT.h, cx, title: 'Light', sub: 'Ceiling box · one lamp', oct: LT.oct,
    s: { hot: [cx - 24, y + 112], n: [cx + 24, y + 112] } };
}
export function lightNL() { // N left, hot right (layouts 7 and 8)
  const e = light(); e.s = { n: [LT.cx - 24, LT.y + 112], hot: [LT.cx + 24, LT.y + 112] }; return e;
}
export class Scene {
  constructor(key) { this.key = key; this.els = []; this.screws = []; this.sheaths = []; this.wires = []; this.nuts = []; this.caps = []; this.cables = {}; }
  addEl(e) {
    this.els.push(e);
    const lab = { com: 'COM', t1: 'T1', t2: 'T2', a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', hot: 'hot', n: 'N' };
    for (const [k, [x, y]] of Object.entries(e.s)) {
      const kind = k === 'com' || k[0] === 'a' ? 'common' : k === 'n' ? 'silver' : 'brass';
      let lx = x, ly = y, la = 'middle';
      if (k === 'com') ly = y + 18; else if (k === 't1' || k === 't2') ly = y - 14; else if (k[0] === 'a') { lx = x + 6; ly = y + 4; la = 'start'; } else if (k[0] === 'b') { lx = x - 6; ly = y + 4; la = 'end'; } else ly = y - 10;
      this.screws.push({ x, y, k: kind, l: lab[k], lx, ly, la, g: 0 });
    }
    return e;
  }
  gscrew(x, y) { this.screws.push({ x, y, k: 'green', l: '', lx: 0, ly: 0, la: 'middle', g: 1 }); }
  // center: polyline of the cable center; keys listed by lane offset (first = most negative offset)
  cable(id, keys, center, label, lab, opts = {}) {
    const n = keys.length;
    const lanes = {};
    keys.forEach((k, i) => { lanes[k] = offsetPolyline(center, (i - (n - 1) / 2) * LANE); });
    const ng = keys.filter((k) => k !== 'ground');
    const offs = (ks) => ks.map((k) => (keys.indexOf(k) - (n - 1) / 2) * LANE);
    const mk = (ks) => { const o = offs(ks); const mn = Math.min(...o), mx = Math.max(...o); return { d: dstr(offsetPolyline(center, (mn + mx) / 2)), w: mx - mn + 14 }; };
    const on = mk(keys), off = mk(ng);
    this.sheaths.push({ d: on.d, w: on.w, d0: off.d, w0: off.w, cls: 0, label, lab });
    this.cables[id] = { keys, lanes };
    return this.cables[id];
  }
  start(id, k) { return this.cables[id].lanes[k][0]; }
  end(id, k) { const l = this.cables[id].lanes[k]; return l[l.length - 1]; }
  // a: points from the A-side terminal up to (not incl.) the lane start; b: points after the lane end
  wire(id, k, a, b) {
    const lane = this.cables[id].lanes[k];
    const full = [...a, ...lane, ...b];
    const w = { k: KIND[k], d: dstr(dd(full)), g: k === 'ground' ? 1 : 0, tp: [] };
    if (k === 'wt') {
      for (const seg of [[lane[0], ...a.slice().reverse()], [lane[lane.length - 1], ...b]]) for (const dist of [14, 24]) { const p = along(seg, dist); if (p) w.tp.push(p); }
    }
    this.wires.push(w);
  }
  extra(kind, pts, g = 0) { this.wires.push({ k: kind, d: dstr(dd(pts)), g, tp: [] }); }
  nut(x, y, l, lp, g = 0) { this.nuts.push({ x, y, l, g, lp: l ? lp : null }); }
  cap(x, y, l, lp) { this.caps.push({ x, y, l, g: 0, lp }); }
  scene() { return { h: H, els: this.els.map((e) => ({ t: e.t, x: e.x, y: e.y, w: e.w, h: e.h, title: e.title, sub: e.sub, ts: e.t === 'light' ? 'c' : 'l', oct: e.oct || 0 })), screws: this.screws, sheaths: this.sheaths, wires: this.wires, nuts: this.nuts, caps: this.caps }; }
}
function dd(pts) { const o = []; for (const p of pts) { const q = o[o.length - 1]; if (!q || q[0] !== p[0] || q[1] !== p[1]) o.push([p[0], p[1]]); } const r = [o[0]]; for (let i = 1; i < o.length - 1; i++) { const a = r[r.length - 1], b = o[i], c = o[i + 1]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) === 0) continue; r.push(b); } if (o.length > 1) r.push(o[o.length - 1]); return r; }
function along(pts, dist) { let rem = dist; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (rem <= l && l) { const t = rem / l; return [r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t), b[1] === a[1] ? 0 : 1]; } rem -= l; } return null; }
