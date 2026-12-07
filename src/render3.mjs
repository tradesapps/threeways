const COL = {
  black: ['#171717', '#7A7A7A'],
  white: ['#F4F4F4', '#4A4A4A'],
  red: ['#C62828', '#5B1010'],
  ground: ['#2E7D32', '#1B4D1F'],
};
const TAPE = { red: '#C62828', black: '#171717' };
// One band everywhere: 16px along the wire (about 3x the 5.2px outline), 7px across,
// held 6px back from the terminal so a short run of bare white shows.
const TAPE_ALONG = 16;
const TAPE_ACROSS = 7;
const TAPE_GAP = 6;

function parse(d) {
  return [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((m) => [+m[1], +m[2]]);
}

// Band on the straight segment from (x1,y1) to the terminal (x2,y2).
export function tapeBand(x1, y1, x2, y2, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return '';
  const ux = dx / len;
  const uy = dy / len;
  const mid = TAPE_GAP + TAPE_ALONG / 2;
  const cx = x2 - ux * mid;
  const cy = y2 - uy * mid;
  const vertical = Math.abs(dx) <= Math.abs(dy);
  const rw = vertical ? TAPE_ACROSS : TAPE_ALONG;
  const rh = vertical ? TAPE_ALONG : TAPE_ACROSS;
  const x = Math.round((cx - rw / 2) * 10) / 10;
  const y = Math.round((cy - rh / 2) * 10) / 10;
  const stroke = color === TAPE.red ? '#5B1010' : '#111';
  return `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="${color}" stroke="${stroke}" stroke-width="0.6"/>`;
}

function tapeMark(d, color) {
  const pts = parse(d);
  if (pts.length < 2) return '';
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return tapeBand(a[0], a[1], b[0], b[1], color);
}

function legend(showG, h) {
  const y = h - 76;
  const y2 = y + 28;
  const sw = (x, kind, label, tape) => {
    const [f, ol] = COL[kind];
    const dash = kind === 'ground' ? ' stroke-dasharray="5 3.5"' : '';
    const band = tape ? tapeBand(x, y, x + 28, y, TAPE[tape]) : '';
    return `<path d="M${x} ${y}L${x + 28} ${y}" fill="none" stroke="${ol}" stroke-width="5.5" stroke-linecap="round"/><path d="M${x} ${y}L${x + 28} ${y}" fill="none" stroke="${f}" stroke-width="2.7" stroke-linecap="round"${dash}/>${band}<text x="${x + 34}" y="${y + 4}" font-size="11" fill="#333">${label}</text>`;
  };
  const dot = (x, k, label, fill) => `<circle cx="${x}" cy="${y2}" r="6" fill="${fill}" stroke="#3A3A3A" stroke-width="1.2"/><text x="${x + 12}" y="${y2 + 4}" font-size="11" fill="#333">${label}</text>`;
  const parts = [
    sw(36, 'black', 'Black (hot or switched return)'),
    sw(268, 'white', 'White (neutral)'),
    sw(420, 'red', 'Red (traveler)'),
    sw(560, 'white', 'White, black tape (hot)', 'black'),
    sw(760, 'white', 'White, red tape (traveler)', 'red'),
  ];
  if (showG) parts.push(sw(990, 'ground', 'Bare ground'));
  parts.push(
    dot(42, 'common', 'Common (dark)', '#1A1A1A'),
    dot(200, 'brass', 'Traveler or lamp hot (brass)', '#C49A3C'),
    dot(470, 'silver', 'Lamp neutral (silver)', '#C5CAD0'),
    `<polygon points="690,${y2 - 8} 696.5,${y2 + 2} 694.5,${y2 + 8} 685.5,${y2 + 8} 683.5,${y2 + 2}" fill="#F3EEE6" stroke="#4A4A4A" stroke-width="1"/><text x="704" y="${y2 + 4}" font-size="11" fill="#333">Wire nut</text>`,
    `<rect x="820" y="${y2 - 6}" width="28" height="12" rx="2" fill="#C4BEB4" stroke="#5E584E"/><text x="854" y="${y2 + 4}" font-size="11" fill="#333">14/2 or 14/3 sheath</text>`,
  );
  if (showG) parts.push(dot(1120, 'green', 'Ground screw', '#2E7D32'));
  return parts.join('');
}

export function toSvg(sc, showG = false) {
  const h = sc.h;
  const w = sc.w || 1280;
  const names = (sc.els || []).map((e) => e.title).filter(Boolean).join(', ');
  const title = names ? `Wiring diagram: ${names}` : '3-way switch wiring diagram';
  const desc = 'Jacketed cable between the boxes. A white re-marked as a traveler has red tape; a white re-marked as an always-hot has black tape.';
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial, Helvetica, sans-serif" style="background:#fff" role="img" aria-labelledby="diagram-title diagram-desc">`, `<title id="diagram-title">${title}</title>`, `<desc id="diagram-desc">${desc}</desc>`];
  for (const e of sc.els) {
    const cx = e.x + e.w / 2;
    if (e.t === 'light') {
      const c = e.oct;
      const { x, y, w: ew, h: eh } = e;
      o.push(`<path d="M${x + c} ${y}L${x + ew - c} ${y}L${x + ew} ${y + c}L${x + ew} ${y + eh - c}L${x + ew - c} ${y + eh}L${x + c} ${y + eh}L${x} ${y + eh - c}L${x} ${y + c}Z" fill="#D7E8F2" stroke="#2E6A8C" stroke-width="1.75"/>`);
      o.push(`<text x="${cx}" y="${y + 22}" font-size="15" font-weight="600" text-anchor="middle" fill="#143044">${e.title}</text><text x="${cx}" y="${y + 38}" font-size="11" text-anchor="middle" fill="#2C5570">${e.sub}</text>`);
      o.push(`<text x="${cx}" y="${y + 78}" font-size="30" text-anchor="middle">💡</text>`);
      o.push(`<rect x="${cx - 50}" y="${y + 86}" width="100" height="26" rx="3" fill="#E8E8E8" stroke="#4A5560"/>`);
    } else {
      o.push(`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="10" fill="#D7E8F2" stroke="#2E6A8C" stroke-width="1.75"/>`);
      o.push(`<rect x="${cx - 32}" y="${e.y + 100}" width="64" height="120" rx="4" fill="#E4E4E4" stroke="#4A5560"/>`);
      o.push(`<text x="${cx}" y="${e.y + 154}" font-size="12" font-weight="600" text-anchor="middle" fill="#143044">${e.title}</text><text x="${cx}" y="${e.y + 168}" font-size="10" text-anchor="middle" fill="#2C5570">${e.sub}</text>`);
    }
  }
  for (const s of sc.sheaths) {
    o.push(`<path d="${s.d}" fill="none" stroke="#5E584E" stroke-width="${s.w + 3}" stroke-linecap="butt" stroke-linejoin="round"/>`);
    o.push(`<path d="${s.d}" fill="none" stroke="#C4BEB4" stroke-width="${s.w}" stroke-linecap="butt" stroke-linejoin="round"/>`);
    if (s.label) o.push(`<text x="${s.lab[1]}" y="${s.lab[2]}" text-anchor="${s.lab[0]}" font-size="12" font-weight="600" fill="#333">${s.label}</text>`);
  }
  for (const wire of sc.wires) {
    if (wire.g && !showG) continue;
    const [f, ol] = COL[wire.k] || COL.black;
    const dash = wire.k === 'ground' ? ' stroke-dasharray="5 3.5"' : '';
    o.push(`<path d="${wire.d}" fill="none" stroke="${ol}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>`);
    o.push(`<path d="${wire.d}" fill="none" stroke="${f}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${dash}/>`);
    if (wire.tape) o.push(tapeMark(wire.d, TAPE[wire.tape] || TAPE.red));
  }
  const scol = { common: '#1A1A1A', brass: '#C49A3C', green: '#2E7D32', silver: '#C5CAD0' };
  for (const s of sc.screws) {
    if (s.g && !showG) continue;
    o.push(`<circle cx="${s.x}" cy="${s.y}" r="6.5" fill="${scol[s.k]}" stroke="#3A3A3A" stroke-width="1.3"/>`);
    if (s.l) o.push(`<text x="${s.lx}" y="${s.ly}" font-size="9.5" text-anchor="${s.la}" fill="#2C5570">${s.l}</text>`);
  }
  const nut = (n) => {
    o.push(`<polygon points="${n.x},${n.y - 9} ${n.x + 6.5},${n.y + 1.5} ${n.x + 4.5},${n.y + 8} ${n.x - 4.5},${n.y + 8} ${n.x - 6.5},${n.y + 1.5}" fill="#F3EEE6" stroke="#4A4A4A" stroke-width="1.2"/>`);
    if (n.lp) o.push(`<text x="${n.lp[1]}" y="${n.lp[2]}" font-size="10" text-anchor="${n.lp[0]}" fill="#2C5570">${n.l}</text>`);
  };
  for (const n of sc.nuts) if (!n.g || showG) nut(n);
  for (const n of sc.caps) nut(n);
  o.push(legend(showG, h));
  o.push('</svg>');
  return o.join('\n');
}
