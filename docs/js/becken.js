// Das Reaktorbecken: Bild für das Menü (SVG), Hintergrund und Effekte für das Spielfeld (Canvas).
export const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function beckenSvg() {
  let staebe = '';
  for (let r = 0; r < 5; r++) {
    const gr = 0.62 + r * 0.13, y = 262 + r * 40, w = 26 * gr;
    for (let i = -9; i <= 9; i++) {
      const x = 600 + (i + (r % 2) / 2) * 92 * gr;
      if (x < -40 || x > 1240) continue;
      const nah = Math.max(0, 1 - Math.abs(x - 600) / 620);
      staebe += `<g opacity="${(0.35 + nah * 0.65).toFixed(2)}"><rect x="${(x - w).toFixed(1)}" y="${y}" width="${(w * 2).toFixed(1)}" height="320" fill="url(#stab)"/><ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${w.toFixed(1)}" ry="${(w * 0.36).toFixed(1)}" fill="#C9F6FF"/><ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${(w * 0.55).toFixed(1)}" ry="${(w * 0.2).toFixed(1)}" fill="#1268CF"/></g>`;
    }
    staebe += `<rect y="${y}" width="1200" height="300" fill="url(#dunst)" opacity=".3"/>`;
  }
  const strahlen = [[-300, 150, 5], [-120, 90, 7], [40, 120, 6], [230, 160, 8], [-460, 120, 9], [430, 120, 7.5]]
    .map(([d, b, t], i) => `<path class="strahl" style="animation-duration:${t}s;animation-delay:-${i * 1.3}s" d="M${600 + d * 0.35 - 14} 420L${600 + d - b / 2} 60h${b}L${600 + d * 0.35 + 14} 420z" fill="url(#strahl)"/>`).join('');
  const blasen = Array.from({ length: 22 }, (_, i) => {
    const x = 170 + ((i * 397) % 870), r = 2.5 + ((i * 7) % 5) * 1.3;
    return `<g class="blase" style="animation-duration:${4 + ((i * 13) % 6)}s;animation-delay:-${(i * 1.7) % 9}s"><circle cx="${x}" cy="440" r="${r}" fill="#fff" fill-opacity=".22" stroke="#E4FBFF" stroke-width="1.300"/></g>`;
  }).join('');
  return `<svg class="becken" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <radialGradient id="kern" cx="600" cy="450" r="640" gradientUnits="userSpaceOnUse" gradientTransform="matrix(1 0 0 .72 0 126)"><stop offset="0" stop-color="#F2FFFF"/><stop offset=".16" stop-color="#8CEBFF"/><stop offset=".36" stop-color="#22A4FF"/><stop offset=".62" stop-color="#0B55D0"/><stop offset="1" stop-color="#082A86"/></radialGradient>
    <linearGradient id="stab" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0A46A8"/><stop offset=".35" stop-color="#5BC8FF"/><stop offset=".6" stop-color="#2388E8"/><stop offset="1" stop-color="#083A92"/></linearGradient>
    <linearGradient id="dunst" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7DE9FF" stop-opacity="0"/><stop offset=".5" stop-color="#A9F3FF"/></linearGradient>
    <linearGradient id="strahl" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#E9FFFF" stop-opacity=".7"/><stop offset="1" stop-color="#8FE4FF" stop-opacity="0"/></linearGradient></defs>
    <rect width="1200" height="460" fill="url(#kern)"/>${strahlen}${staebe}${blasen}</svg>`;
}
export const ENTE = `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M12 58q-6-16 2-22 8 12 26 12 6 0 12-4-10-8-10-22a24 24 0 0 1 48 0q0 10-6 18 18 8 18 26 0 26-42 26-40 0-48-34z" fill="#FFD02E"/><path d="M14 66q10 26 46 26 40 0 42-24 0 30-42 30-38 0-46-32z" fill="#E59A00"/><path d="M34 62q14 12 32 2-2 18-18 16-12-2-14-18z" fill="#F2B200"/><path d="M88 22q16-4 22 4-6 10-22 6z" fill="#FF7A1E"/><circle cx="74" cy="17" r="5" fill="#1A1330"/><circle cx="75.500" cy="15.300" r="1.700" fill="#fff"/><path d="M42 8q4-20 26-20t24 18q6 1 8 4-32 6-60 2z" transform="translate(-2 4)" fill="#E8402F"/><path d="M61-8h9v12h-9z" transform="translate(-2 4)" fill="#B92A1C"/></svg>`;
export const WELLE = `<svg class="welle" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14q50-16 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v26h-1200z" fill="#0B3FA8" /><path d="M0 14q50-16 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0" fill="none" stroke="#9BEBFF" stroke-width="4"/></svg>`;

// ---------- Spielfeld ----------
const lager = new Map();
// Dunkles Wasser mit Schimmer von unten. Einmal je Größe gemalt, danach nur kopiert.
function wasser(w, h) {
  const k = `${w}x${h}`;
  if (lager.has(k)) return lager.get(k);
  if (lager.size > 6) lager.clear();
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#07174A'); v.addColorStop(0.65, '#081C58'); v.addColorStop(1, '#0A2A78');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  const m = g.createRadialGradient(w / 2, h * 1.15, 0, w / 2, h * 1.15, Math.max(w, h) * 0.6);
  m.addColorStop(0, 'rgba(70,190,255,.4)'); m.addColorStop(1, 'rgba(70,190,255,0)');
  g.fillStyle = m; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) {
    const x = w * (0.1 + i * 0.2), b = w * 0.07;
    const s = g.createLinearGradient(0, h, 0, 0);
    s.addColorStop(0, 'rgba(140,225,255,.10)'); s.addColorStop(1, 'rgba(140,225,255,0)');
    g.fillStyle = s; g.beginPath(); g.moveTo(w / 2 + (x - w / 2) * 0.5, h); g.lineTo(x - b, 0); g.lineTo(x + b, 0); g.fill();
  }
  lager.set(k, c);
  return c;
}
export const grund = (g, w, h) => g.drawImage(wasser(w, h), 0, 0);

const KONFETTI = Array.from({ length: 46 }, (_, i) => ({
  w: -Math.PI / 2 + (((i * 0.618) % 1) - 0.5) * 2.1, v: 0.75 + ((i * 0.377) % 1) * 0.75, gr: 0.012 + ((i * 0.73) % 1) * 0.016, d: ((i * 0.91) % 1) * 14 - 7, a: i % 3,
}));
// Nach der Runde: Konfetti in der Farbe des Gewinners oder Alarmlicht
export function effekt(g, w, h, ms, farbe, richtig) {
  if (ruhig() || ms > 1700) return;
  const t = ms / 1000, m = Math.min(w, h);
  if (richtig) {
    const farben = [farbe, '#FFFFFF', '#FFD43B'];
    for (const k of KONFETTI) {
      const x = w / 2 + Math.cos(k.w) * k.v * t * m * 1.5, y = h + Math.sin(k.w) * k.v * t * m * 2 + t * t * m * 1.15, r = k.gr * m * 1.5;
      g.save(); g.translate(x, y); g.rotate(k.d * t); g.scale(1, Math.cos(k.d * t * 1.7)); g.fillStyle = farben[k.a];
      if (k.a === 1) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } else g.fillRect(-r, -r * 0.7, r * 2, r * 1.4);
      g.restore();
    }
  } else if (ms < 900) {
    const a = (1 - ms / 900) * 0.75, v = g.createRadialGradient(w / 2, h / 2, m * 0.25, w / 2, h / 2, Math.max(w, h) * 0.62);
    v.addColorStop(0, 'rgba(255,50,30,0)'); v.addColorStop(1, `rgba(255,50,30,${a})`);
    g.fillStyle = v; g.fillRect(0, 0, w, h);
  }
}
