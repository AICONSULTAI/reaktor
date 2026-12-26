// Zeichenhilfen. Alle Spiele malen in einem Feld von 150 x 100 Einheiten.
export const B = 150, H = 100;
export const GLAS = '#15211E', KREIDE = '#F1F4EC', LINIE = '#7FA08F';
export const TINTE = { ROT: '#FF5A4D', BLAU: '#4C9BFF', GELB: '#FFD338', GRÜN: '#3FCB74', LILA: '#C07BFF', ORANGE: '#FF9430' };

export function text(g, s, x, y, gr, farbe = KREIDE, maxB = 140) {
  g.font = `700 ${gr}px B612, sans-serif`;
  const b = g.measureText(s).width;
  if (b > maxB) g.font = `700 ${(gr * maxB) / b}px B612, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = farbe;
  g.fillText(s, x, y + gr * 0.04);
}
export function kreis(g, x, y, r, farbe) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = farbe; g.fill();
}
function ellipse(g, x, y, rx, ry, w, farbe) {
  g.beginPath(); g.ellipse(x, y, rx, ry, w, 0, Math.PI * 2); g.fillStyle = farbe; g.fill();
}

export const FORMEN = ['kreis', 'quadrat', 'dreieck', 'stern', 'herz', 'plus', 'mond', 'sechseck', 'ring'];
export function form(g, art, x, y, r, farbe, dreh = 0) {
  g.save(); g.translate(x, y); g.rotate(dreh); g.scale(r, r);
  g.fillStyle = farbe; g.beginPath();
  const eck = (n, r1, r2 = r1, st = -Math.PI / 2) => {
    for (let i = 0; i < n; i++) {
      const w = st + (i * 2 * Math.PI) / n, q = i % 2 ? r2 : r1;
      g.lineTo(Math.cos(w) * q, Math.sin(w) * q);
    }
    g.closePath();
  };
  switch (art) {
    case 'kreis': g.arc(0, 0, 0.92, 0, 7); break;
    case 'quadrat': g.rect(-0.8, -0.8, 1.6, 1.6); break;
    case 'dreieck': g.translate(0, 0.2); eck(3, 1.1); break;
    case 'stern': eck(10, 1.08, 0.46); break;
    case 'sechseck': eck(6, 1); break;
    case 'plus': g.rect(-0.3, -0.95, 0.6, 1.9); g.rect(-0.95, -0.3, 1.9, 0.6); break;
    case 'herz':
      g.moveTo(0, 0.95);
      g.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.45);
      g.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.95); break;
    case 'mond': { // Schnittpunkte zweier Kreise, damit die Spitzen sauber zulaufen
      const R = 0.95, q = 0.74, d = 0.5, u = (d * d + R * R - q * q) / (2 * d), v = Math.sqrt(R * R - u * u);
      const w = Math.atan2(v, u), i = Math.atan2(v, u - d);
      g.arc(0, 0, R, w, -w); g.arc(d, 0, q, -i, i, true); g.closePath(); break;
    }
    case 'ring': g.arc(0, 0, 0.95, 0, 7); g.moveTo(0.48, 0); g.arc(0, 0, 0.48, 0, 7, true); break;
  }
  g.fill(art === 'ring' ? 'evenodd' : 'nonzero');
  g.restore();
}

export function smiley(g, x, y, r, mund) {
  kreis(g, x, y, r, '#FFD338');
  kreis(g, x - r * 0.34, y - r * 0.22, r * 0.11, '#2B2410');
  kreis(g, x + r * 0.34, y - r * 0.22, r * 0.11, '#2B2410');
  g.strokeStyle = '#2B2410'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath();
  if (mund === 'traurig') g.arc(x, y + r * 0.78, r * 0.48, Math.PI * 1.2, Math.PI * 1.8);
  else if (mund === 'gerade') { g.moveTo(x - r * 0.38, y + r * 0.38); g.lineTo(x + r * 0.38, y + r * 0.38); }
  else g.arc(x, y + r * 0.06, r * 0.48, Math.PI * 0.2, Math.PI * 0.8);
  g.stroke();
}

export const TIERE = ['baer', 'koala', 'katze', 'schwein', 'hase', 'eisbaer'];
export function tier(g, art, x, y, r) {
  const auge = (dx = 0.32, f = '#151515', q = 0.1) => { kreis(g, x - r * dx, y - r * 0.08, r * q, f); kreis(g, x + r * dx, y - r * 0.08, r * q, f); };
  const ohren = (dx, dy, q, f) => { kreis(g, x - r * dx, y - r * dy, r * q, f); kreis(g, x + r * dx, y - r * dy, r * q, f); };
  const kopf = (f) => ellipse(g, x, y, r * 0.88, r * 0.8, 0, f);
  const nase = (f = '#151515') => ellipse(g, x, y + r * 0.22, r * 0.15, r * 0.1, 0, f);
  switch (art) {
    case 'panda':
      ohren(0.68, 0.66, 0.32, '#151515'); g.lineWidth = r * 0.06; g.strokeStyle = '#6b7a73';
      g.beginPath(); g.arc(x - r * 0.68, y - r * 0.66, r * 0.32, 0, 7); g.moveTo(x + r, y - r * 0.66); g.arc(x + r * 0.68, y - r * 0.66, r * 0.32, 0, 7); g.stroke();
      kopf('#F7F7F2');
      ellipse(g, x - r * 0.36, y - r * 0.05, r * 0.2, r * 0.28, 0.5, '#151515');
      ellipse(g, x + r * 0.36, y - r * 0.05, r * 0.2, r * 0.28, -0.5, '#151515');
      auge(0.32, '#F7F7F2', 0.07); nase(); break;
    case 'eisbaer': ohren(0.66, 0.64, 0.28, '#DCE6E8'); kopf('#F7F7F2'); auge(); nase(); break;
    case 'baer': ohren(0.68, 0.64, 0.3, '#7A4A25'); kopf('#A3683A'); ellipse(g, x, y + r * 0.3, r * 0.36, r * 0.28, 0, '#E3BE93'); auge(); nase(); break;
    case 'koala': ohren(0.86, 0.42, 0.42, '#7E8B93'); kopf('#A5B1B8'); auge(); ellipse(g, x, y + r * 0.16, r * 0.17, r * 0.28, 0, '#22292d'); break;
    case 'schwein': ohren(0.6, 0.62, 0.26, '#E77F93'); kopf('#F7A8B6'); auge(); ellipse(g, x, y + r * 0.26, r * 0.32, r * 0.22, 0, '#E77F93');
      kreis(g, x - r * 0.12, y + r * 0.26, r * 0.06, '#8d3b4c'); kreis(g, x + r * 0.12, y + r * 0.26, r * 0.06, '#8d3b4c'); break;
    case 'hase': ellipse(g, x - r * 0.34, y - r * 0.72, r * 0.18, r * 0.5, -0.12, '#D9C7B4'); ellipse(g, x + r * 0.34, y - r * 0.72, r * 0.18, r * 0.5, 0.12, '#D9C7B4'); kopf('#EADBCB'); auge(); nase('#D9788A'); break;
    case 'katze':
      g.fillStyle = '#3B3F46'; g.beginPath();
      g.moveTo(x - r * 0.86, y - r * 0.05); g.lineTo(x - r * 0.74, y - r); g.lineTo(x - r * 0.12, y - r * 0.6);
      g.lineTo(x + r * 0.12, y - r * 0.6); g.lineTo(x + r * 0.74, y - r); g.lineTo(x + r * 0.86, y - r * 0.05); g.fill();
      kopf('#3B3F46'); auge(0.34, '#C8E05A', 0.15); auge(0.34, '#151515', 0.07); nase('#E8909C'); break;
  }
}

export function maus(g, x, y, r) {
  g.strokeStyle = '#E8909C'; g.lineWidth = r * 0.16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - r * 0.7, y + r * 0.3); g.quadraticCurveTo(x - r * 1.15, y + r * 0.4, x - r * 1.05, y - r * 0.3); g.stroke();
  ellipse(g, x, y + r * 0.15, r * 0.85, r * 0.58, 0, '#C9D0D4');
  kreis(g, x + r * 0.2, y - r * 0.42, r * 0.34, '#C9D0D4'); kreis(g, x + r * 0.2, y - r * 0.42, r * 0.2, '#E8909C');
  kreis(g, x + r * 0.5, y, r * 0.1, '#151515'); kreis(g, x + r * 0.86, y + r * 0.2, r * 0.12, '#E8909C');
}
export function kaese(g, x, y, r) {
  g.fillStyle = '#FFD338'; g.beginPath();
  g.moveTo(x - r * 0.9, y + r * 0.1); g.lineTo(x + r * 0.75, y - r * 0.75); g.lineTo(x + r * 0.9, y + r * 0.1);
  g.lineTo(x + r * 0.9, y + r * 0.75); g.lineTo(x - r * 0.9, y + r * 0.75); g.fill();
  kreis(g, x - r * 0.35, y + r * 0.42, r * 0.17, '#D9A40F'); kreis(g, x + r * 0.35, y + r * 0.3, r * 0.22, '#D9A40F'); kreis(g, x + r * 0.45, y - r * 0.25, r * 0.12, '#D9A40F');
}

export function labMass(lab) {
  const z = Math.min((B - 6) / lab.cols, (H - 6) / lab.rows);
  const x0 = (B - z * lab.cols) / 2, y0 = (H - z * lab.rows) / 2;
  return { z, mitte: (c) => [x0 + ((c % lab.cols) + 0.5) * z, y0 + (Math.floor(c / lab.cols) + 0.5) * z], x0, y0 };
}
export function labyrinth(g, lab, neu) {
  const { z, x0, y0 } = labMass(lab);
  g.lineCap = 'round'; g.strokeStyle = LINIE; g.lineWidth = Math.max(1.3, z * 0.11);
  g.beginPath(); g.rect(x0, y0, z * lab.cols, z * lab.rows);
  const strich = ([a, b]) => {
    const x = x0 + (a % lab.cols) * z, y = y0 + Math.floor(a / lab.cols) * z;
    if (b - a === 1) { g.moveTo(x + z, y); g.lineTo(x + z, y + z); } else { g.moveTo(x, y + z); g.lineTo(x + z, y + z); }
  };
  for (const k of lab.kanten()) if (!lab.offen(k[0], k[1])) strich(k);
  g.stroke();
  if (neu && !lab.offen(neu[0], neu[1])) { g.strokeStyle = KREIDE; g.beginPath(); strich(neu); g.stroke(); }
}
export function wegLinie(g, lab, weg, farbe) {
  const { z, mitte } = labMass(lab);
  g.strokeStyle = farbe; g.lineWidth = z * 0.16; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); weg.forEach((c) => g.lineTo(...mitte(c))); g.stroke();
}
