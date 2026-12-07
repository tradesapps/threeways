// Geometry + router engine (computation only; scenes are embedded into the Page as data)
export const G = 4;
export const LANE = 8;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sgn = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);

export function dedupe(pts) {
  const out = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || q[0] !== p[0] || q[1] !== p[1]) out.push([p[0], p[1]]);
  }
  // drop collinear
  const res = [out[0]];
  for (let i = 1; i < out.length - 1; i++) {
    const a = res[res.length - 1], b = out[i], c = out[i + 1];
    const d1 = [sgn(b[0] - a[0]), sgn(b[1] - a[1])];
    const d2 = [sgn(c[0] - b[0]), sgn(c[1] - b[1])];
    if (d1[0] === d2[0] && d1[1] === d2[1]) continue;
    res.push(b);
  }
  if (out.length > 1) res.push(out[out.length - 1]);
  return res;
}

export function offsetPolyline(pts0, off) {
  const pts = dedupe(pts0);
  const n = pts.length;
  const norms = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = sgn(pts[i + 1][0] - pts[i][0]);
    const dy = sgn(pts[i + 1][1] - pts[i][1]);
    norms.push([dy, -dx]);
  }
  const out = [[pts[0][0] + off * norms[0][0], pts[0][1] + off * norms[0][1]]];
  for (let i = 1; i < n - 1; i++) {
    const a = norms[i - 1], b = norms[i];
    out.push([pts[i][0] + off * (a[0] + b[0]), pts[i][1] + off * (a[1] + b[1])]);
  }
  const l = norms[n - 2];
  out.push([pts[n - 1][0] + off * l[0], pts[n - 1][1] + off * l[1]]);
  return out;
}

// ---------- binary heap ----------
class Heap {
  constructor() { this.a = []; }
  push(k, v) {
    const a = this.a; a.push([k, v]);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.a; const top = a[0]; const last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        let l = 2 * i + 1, r = l + 1, m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
  get size() { return this.a.length; }
}

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const dirIndex = (dx, dy) => DIRS.findIndex((d) => d[0] === dx && d[1] === dy);

export class Grid {
  constructor(x, y, w, h) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    this.W = Math.round(w / G) + 1; this.H = Math.round(h / G) + 1;
    this.blocked = new Uint8Array(this.W * this.H);
    this.occ = new Int16Array(this.W * this.H); // net id (0 none)
    this.nutBlock = new Int16Array(this.W * this.H); // net id owning nut block
    this.crossings = 0;
  }
  idx(i, j) { return j * this.W + i; }
  inb(i, j) { return i >= 0 && j >= 0 && i < this.W && j < this.H; }
  cell(px, py) { return [Math.round((px - this.x) / G), Math.round((py - this.y) / G)]; }
  pt(i, j) { return [this.x + i * G, this.y + j * G]; }
  blockRect(rx, ry, rw, rh, inflate = 0) {
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) {
      const [px, py] = this.pt(i, j);
      if (px >= rx - inflate && px <= rx + rw + inflate && py >= ry - inflate && py <= ry + rh + inflate) this.blocked[this.idx(i, j)] = 1;
    }
  }
  blockPoly(testInside) {
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) {
      const [px, py] = this.pt(i, j);
      if (!testInside(px, py)) this.blocked[this.idx(i, j)] = 1;
    }
  }
  mark(cells, net) {
    for (const [i, j] of cells) {
      const k = this.idx(i, j);
      if (this.occ[k] && this.occ[k] !== net) this.crossings++;
      else this.occ[k] = net;
    }
  }
}

function astar(grid, startCells, startDirs, goal, net, bendPen = 5, crossPen = 400) {
  // startCells: [[i,j]] ; startDirs: dir index or -1 (free)
  const { W, H } = grid;
  const best = new Float64Array(W * H * 4).fill(Infinity);
  const prev = new Int32Array(W * H * 4).fill(-1);
  const heap = new Heap();
  const gk = grid.idx(goal[0], goal[1]);
  const h = (i, j) => Math.abs(i - goal[0]) + Math.abs(j - goal[1]);
  for (let s = 0; s < startCells.length; s++) {
    const [i, j] = startCells[s];
    const dirs = startDirs[s] >= 0 ? [startDirs[s]] : [0, 1, 2, 3];
    for (const d of dirs) {
      const st = (j * W + i) * 4 + d;
      best[st] = 0; heap.push(h(i, j), st);
    }
  }
  let found = -1;
  while (heap.size) {
    const [f, st] = heap.pop();
    const cellK = st >> 2, d = st & 3;
    const g0 = best[st];
    if (f > g0 + h(cellK % W, (cellK / W) | 0) + 1e-9) continue;
    if (cellK === gk) { found = st; break; }
    const ci = cellK % W, cj = (cellK / W) | 0;
    for (let nd = 0; nd < 4; nd++) {
      if (nd === ((d + 2) & 3)) continue;
      const ni = ci + DIRS[nd][0], nj = cj + DIRS[nd][1];
      if (!grid.inb(ni, nj)) continue;
      const nk = nj * W + ni;
      if (grid.blocked[nk]) continue;
      const nb = grid.nutBlock[nk];
      if (nb && nb !== net) continue;
      let cost = 1 + (nd !== d ? bendPen : 0);
      const o = grid.occ[nk];
      if (o && o !== net) cost += crossPen; else if (o === net) cost -= 0.7;
      if (grid.hist) cost += grid.hist[nk];
      // near other nets
      for (let q = 0; q < 4; q++) {
        const ai = ni + DIRS[q][0], aj = nj + DIRS[q][1];
        if (!grid.inb(ai, aj)) continue;
        const oo = grid.occ[aj * W + ai];
        if (oo && oo !== net) cost += 12;
      }
      // hugging box boundary
      if (ni <= 1 || nj <= 1 || ni >= W - 2 || nj >= H - 2) cost += 6;
      const ns = nk * 4 + nd;
      const ng = g0 + cost;
      if (ng < best[ns]) { best[ns] = ng; prev[ns] = st; heap.push(ng + h(ni, nj), ns); }
    }
  }
  if (found < 0) return null;
  const cells = [];
  let st = found;
  while (st >= 0) { const k = st >> 2; cells.push([k % W, (k / W) | 0]); st = prev[st]; }
  cells.reverse();
  return cells;
}

export { astar, dirIndex, DIRS };
