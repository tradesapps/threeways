// test renderer (light theme) -> svg string
export function toSvg(sc, showG = true, showOld = false) {
  const col = { black: ['#171717', '#7A7A7A'], white: ['#F2F2F2', '#4A4A4A'], whiteHot: ['#F2F2F2', '#4A4A4A'], red: ['#C62828', '#5B1010'], ground: ['#2E7D32', '#1B4D1F'] };
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="${sc.h}" viewBox="0 0 1280 ${sc.h}" font-family="Arial" style="background:#fff">`);
  for (const e of sc.els) {
    if (e.t === 'light') {
      const c = e.oct; const {x,y,w,h}=e;
      o.push(`<path d="M${x+c} ${y}L${x+w-c} ${y}L${x+w} ${y+c}L${x+w} ${y+h-c}L${x+w-c} ${y+h}L${x+c} ${y+h}L${x} ${y+h-c}L${x} ${y+c}Z" fill="#A8D4EB" stroke="#2E6A8C" stroke-width="1.75"/>`);
      const cx = x + w/2;
      o.push(`<rect x="${cx-60}" y="${y+106}" width="120" height="30" fill="#E8E8E8" stroke="#4A5560"/>`);
      o.push(`<text x="${cx}" y="${y+98}" font-size="38" text-anchor="middle">💡</text>`);
    } else if (e.t === 'panel') {
      o.push(`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="10" fill="#D9DDE2" stroke="#6B7480" stroke-width="1.75"/>`);
      const cx = e.x + e.w/2; const f = e.flip ? 1 : 0;
      const bx = f ? cx + 60 : cx - 100, gx = f ? cx - 112 : cx + 48;
      o.push(`<rect x="${bx}" y="${e.y+60}" width="40" height="60" rx="3" fill="#2B2F36"/><rect x="${bx+12}" y="${e.y+68}" width="16" height="22" fill="#9AA3AE"/><text x="${bx+20}" y="${e.y+108}" font-size="10" fill="#fff" text-anchor="middle">15 A</text>`);
      o.push(`<rect x="${cx-32}" y="${e.y+104}" width="64" height="16" fill="#C5CAD0" stroke="#4A5560"/><text x="${cx}" y="${e.y+98}" font-size="10" text-anchor="middle" fill="#143044">N bar</text>`);
      o.push(`<rect x="${gx}" y="${e.y+104}" width="64" height="16" fill="#C5CAD0" stroke="#4A5560"/><text x="${gx+32}" y="${e.y+98}" font-size="10" text-anchor="middle" fill="#143044">G bar</text>`);
    } else {
      o.push(`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="10" fill="#A8D4EB" stroke="#2E6A8C" stroke-width="1.75"/>`);
      const cx = e.x + e.w/2;
      o.push(`<rect x="${cx-32}" y="${e.y+112}" width="64" height="120" rx="4" fill="#E8E8E8" stroke="#4A5560"/>`);
    }
    const tx = e.ts==='l'? e.x+14 : e.ts==='r'? e.x+e.w-14 : e.x+e.w/2; const an = e.ts==='l'?'start':e.ts==='r'?'end':'middle';
    o.push(`<text x="${tx}" y="${e.y+22}" font-size="15" font-weight="600" text-anchor="${an}" fill="#143044">${e.title}</text><text x="${tx}" y="${e.y+38}" font-size="11" text-anchor="${an}" fill="#2C5570">${e.sub}</text>`);
  }
  for (const s of sc.sheaths) {
    const d = showG ? s.d : s.d0, w = showG ? s.w : s.w0;
    o.push(`<path d="${d}" fill="none" stroke="#8A8070" stroke-width="${w+2}" stroke-linejoin="miter"/><path d="${d}" fill="none" stroke="#EFE8DC" stroke-width="${w}" stroke-linejoin="miter"/>`);
    if (s.label) o.push(`<text x="${s.lab[1]}" y="${s.lab[2]}" text-anchor="${s.lab[0]}" font-size="12" font-weight="600" fill="#333">${s.label}</text>`);
  }
  for (const w of sc.wires) {
    if (w.g && !showG) continue;
    const [f, ol] = col[w.k];
    o.push(`<path d="${w.d}" fill="none" stroke="${ol}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${w.d}" fill="none" stroke="${f}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" ${w.k==='ground'?'stroke-dasharray="5 3.5"':''}/>`);
    for (const [x,y,v] of w.tp) o.push(v ? `<rect x="${x-6}" y="${y-2.5}" width="12" height="5" fill="#C62828" stroke="#5B1010" stroke-width=".7"/>` : `<rect x="${x-2.5}" y="${y-6}" width="5" height="12" fill="#C62828" stroke="#5B1010" stroke-width=".7"/>`);
  }
  const scol = { common: '#1A1A1A', brass: '#C49A3C', green: '#2E7D32', silver: '#C5CAD0' };
  for (const s of sc.screws) {
    if (s.g && !showG) continue;
    o.push(`<circle cx="${s.x}" cy="${s.y}" r="6.5" fill="${scol[s.k]}" stroke="#3A3A3A" stroke-width="1.3"/>`);
    if (s.l) o.push(`<text x="${s.lx}" y="${s.ly}" font-size="9.5" text-anchor="${s.la}" fill="#2C5570">${s.l}</text>`);
  }
  const nut = (n) => { o.push(`<polygon points="${n.x},${n.y-9} ${n.x+6.5},${n.y+1.5} ${n.x+4.5},${n.y+8} ${n.x-4.5},${n.y+8} ${n.x-6.5},${n.y+1.5}" fill="#F3EEE6" stroke="#4A4A4A" stroke-width="1.2"/>`); if (n.lp) o.push(`<text x="${n.lp[1]}" y="${n.lp[2]}" font-size="10" text-anchor="${n.lp[0]}" fill="#2C5570">${n.l}</text>`); };
  for (const n of sc.nuts) { if (n.g && !showG) continue; nut(n); }
  for (const n of sc.caps) nut(n);
  o.push('</svg>');
  return o.join('\n');
}
