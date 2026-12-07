import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const files = args.length
  ? args
  : fs.readdirSync('scenes').filter((f) => /^scene-.*\.json$/.test(f)).map((f) => path.join('scenes', f));

function parse(d) {
  const p = [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  const o = [];
  for (const q of p) if (!o.length || o[o.length - 1][0] !== q[0] || o[o.length - 1][1] !== q[1]) o.push(q);
  return o;
}
const segs = (pts) => {
  const s = [];
  for (let i = 0; i < pts.length - 1; i++) s.push({ a: pts[i], b: pts[i + 1], h: pts[i][1] === pts[i + 1][1] });
  return s;
};
const close = (p, q) => Math.abs(p[0] - q[0]) < 0.5 && Math.abs(p[1] - q[1]) < 0.5;
function inter(s1, s2) {
  if (s1.h === s2.h) {
    if (s1.h && Math.abs(s1.a[1] - s2.a[1]) < 0.5) {
      const l = Math.max(Math.min(s1.a[0], s1.b[0]), Math.min(s2.a[0], s2.b[0]));
      const r = Math.min(Math.max(s1.a[0], s1.b[0]), Math.max(s2.a[0], s2.b[0]));
      return r - l > 1 ? 'overlap' : null;
    }
    if (!s1.h && Math.abs(s1.a[0] - s2.a[0]) < 0.5) {
      const l = Math.max(Math.min(s1.a[1], s1.b[1]), Math.min(s2.a[1], s2.b[1]));
      const r = Math.min(Math.max(s1.a[1], s1.b[1]), Math.max(s2.a[1], s2.b[1]));
      return r - l > 1 ? 'overlap' : null;
    }
    return null;
  }
  const h = s1.h ? s1 : s2;
  const v = s1.h ? s2 : s1;
  const y = h.a[1];
  const x = v.a[0];
  const x0 = Math.min(h.a[0], h.b[0]);
  const x1 = Math.max(h.a[0], h.b[0]);
  const y0 = Math.min(v.a[1], v.b[1]);
  const y1 = Math.max(v.a[1], v.b[1]);
  return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 ? 'x' : null;
}
function hits(a, b) {
  let cross = 0;
  let over = 0;
  const where = [];
  const shared = a.pts.some((p) => b.pts.some((q) => close(p, q)));
  for (const s1 of a.segs) for (const s2 of b.segs) {
    const r = inter(s1, s2);
    if (!r) continue;
    const ends = [s1.a, s1.b].some((p) => [s2.a, s2.b].some((q) => close(p, q)));
    if (ends && r === 'x') continue;
    if (shared && r === 'overlap') continue;
    if (r === 'x') { cross++; where.push([a.k, b.k, s1.a, s2.a]); }
    else { over++; where.push(['ov', a.k, b.k, s1.a, s2.a]); }
  }
  return { cross, over, where };
}

let worst = 0;
for (const f of files.sort()) {
  const sc = JSON.parse(fs.readFileSync(f, 'utf8'));
  const sheaths = sc.sheaths.map((s, i) => ({ k: 'sheath' + i, pts: parse(s.d), segs: segs(parse(s.d)) }));
  for (const gon of [true, false]) {
    const leads = sc.wires.filter((w) => gon || !w.g).map((w, i) => ({ k: w.k + i, pts: parse(w.d), segs: segs(parse(w.d)) }));
    let cross = 0;
    let over = 0;
    const where = [];
    const add = (r) => { cross += r.cross; over += r.over; where.push(...r.where); };
    for (let i = 0; i < leads.length; i++) for (let j = i + 1; j < leads.length; j++) add(hits(leads[i], leads[j]));
    for (let i = 0; i < sheaths.length; i++) for (let j = i + 1; j < sheaths.length; j++) add(hits(sheaths[i], sheaths[j]));
    for (const lead of leads) for (const sh of sheaths) add(hits(lead, sh));
    worst = Math.max(worst, cross + over);
    console.log(
      f.padEnd(42),
      gon ? 'grounds-on ' : 'grounds-off',
      'leads', String(leads.length).padStart(2),
      'sheaths', sheaths.length,
      'cross', cross,
      'overlap', over,
      cross + over ? JSON.stringify(where.slice(0, 6)) : '',
    );
  }
}
if (worst) process.exitCode = 1;
