import fs from 'fs';
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('.').filter((f) => /^s-.*\.json$/.test(f));
function parse(d) { const p = [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((m) => [+m[1], +m[2]]); const o = []; for (const q of p) if (!o.length || o[o.length-1][0] !== q[0] || o[o.length-1][1] !== q[1]) o.push(q); return o; }
const segs = (pts) => { const s = []; for (let i = 0; i < pts.length - 1; i++) s.push({ a: pts[i], b: pts[i+1], h: pts[i][1] === pts[i+1][1] }); return s; };
function inter(s1, s2) {
  if (s1.h === s2.h) {
    // collinear overlap
    if (s1.h && Math.abs(s1.a[1] - s2.a[1]) < 0.5) { const l = Math.max(Math.min(s1.a[0], s1.b[0]), Math.min(s2.a[0], s2.b[0])), r = Math.min(Math.max(s1.a[0], s1.b[0]), Math.max(s2.a[0], s2.b[0])); return r - l > 1 ? 'overlap' : null; }
    if (!s1.h && Math.abs(s1.a[0] - s2.a[0]) < 0.5) { const l = Math.max(Math.min(s1.a[1], s1.b[1]), Math.min(s2.a[1], s2.b[1])), r = Math.min(Math.max(s1.a[1], s1.b[1]), Math.max(s2.a[1], s2.b[1])); return r - l > 1 ? 'overlap' : null; }
    return null;
  }
  const h = s1.h ? s1 : s2, v = s1.h ? s2 : s1; const y = h.a[1], x = v.a[0];
  const x0 = Math.min(h.a[0], h.b[0]), x1 = Math.max(h.a[0], h.b[0]), y0 = Math.min(v.a[1], v.b[1]), y1 = Math.max(v.a[1], v.b[1]);
  return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 ? 'x' : null;
}
for (const f of files.sort()) {
  const sc = JSON.parse(fs.readFileSync(f));
  for (const gon of [true, false]) {
    const ws = sc.wires.filter((w) => gon || !w.g).map((w, i) => ({ i, k: w.k, g: w.g, pts: parse(w.d) }));
    let cross = 0, over = 0, bends = 0; const where = [];
    ws.forEach((w) => { w.segs = segs(w.pts); for (let i = 1; i < w.pts.length - 1; i++) bends++; });
    for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) {
      // wires sharing an endpoint (same net via nut) are fine: skip if they share a point
      const shared = ws[i].pts.some((p) => ws[j].pts.some((q) => Math.abs(p[0]-q[0])<0.5 && Math.abs(p[1]-q[1])<0.5));
      for (const a of ws[i].segs) for (const b of ws[j].segs) {
        const r = inter(a, b); if (!r) continue;
        // touching at shared endpoint
        const ends = [a.a, a.b].some((p) => [b.a, b.b].some((q) => Math.abs(p[0]-q[0])<0.5 && Math.abs(p[1]-q[1])<0.5));
        if (ends && r === 'x') continue;
        if (shared && r === 'overlap') continue;
        if (r === 'x') { cross++; where.push([ws[i].k, ws[j].k, a.a, b.a]); } else { over++; where.push(['ov', ws[i].k, ws[j].k, a.a, b.a]); }
      }
    }
    console.log(f.padEnd(34), gon ? 'grounds-on ' : 'grounds-off', 'wires', ws.length, 'bends', bends, 'cross', cross, 'overlap', over, cross + over ? JSON.stringify(where.slice(0, 4)) : '');
  }
}
