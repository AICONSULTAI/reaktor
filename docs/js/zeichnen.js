// Zeichenhilfen. Alle Spiele malen in einem Feld von 150 x 100 Einheiten.
// Alles sieht aus wie eine Tastenkappe: helle Oberseite, dunkle Kante darunter.
export const B = 150, H = 100;
export const KREIDE = '#FFFFFF', LINIE = '#7FD6F2', NACHT = '#050F38';
export const TINTE = { ROT: '#FF5140', BLAU: '#4AA0FF', GELB: '#FFD02E', GRÜN: '#3DD477', LILA: '#C27DFF', ORANGE: '#FF8A2B' };
const SCHRIFT = '"Bagel Fat One", B612, sans-serif';

const gemischt = new Map();
function misch(farbe, mit, anteil) {
  const k = farbe + mit + anteil;
  if (!gemischt.has(k)) {
    const z = (f, i) => parseInt(f.slice(1 + i * 2, 3 + i * 2), 16);
    gemischt.set(k, `rgb(${[0, 1, 2].map((i) => Math.round(z(farbe, i) * (1 - anteil) + z(mit, i) * anteil)).join()})`);
  }
  return gemischt.get(k);
}
const dunkler = (f) => misch(f, '#0A0530', 0.42), heller = (f) => misch(f, '#FFFFFF', 0.34);

function schreibe(g, s, x, y, gr, maxB, schrift = SCHRIFT, dick = 400) {
  g.font = `${dick} ${gr}px ${schrift}`;
  const b = g.measureText(s).width;
  if (b > maxB) { gr = (gr * maxB) / b; g.font = `${dick} ${gr}px ${schrift}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  return gr;
}
export function text(g, s, x, y, gr, farbe = KREIDE, maxB = 138) {
  gr = schreibe(g, s, x, y, gr, maxB);
  g.fillStyle = dunkler(farbe); g.fillText(s, x, y + gr * 0.09); g.fillText(s, x, y + gr * 0.05);
  const v = g.createLinearGradient(0, y - gr * 0.45, 0, y + gr * 0.4);
  v.addColorStop(0, heller(farbe)); v.addColorStop(0.5, farbe);
  g.fillStyle = v; g.fillText(s, x, y);
}
// Farbwort als Aufkleber mit weißem Rand, damit jede Farbe gut zu lesen ist
export function aufkleber(g, s, x, y, gr, farbe) {
  gr = schreibe(g, s, x, y, gr, 126);
  g.lineJoin = 'round'; g.lineWidth = gr * 0.3;
  g.strokeStyle = NACHT; g.strokeText(s, x, y + gr * 0.13); g.lineWidth = gr * 0.34;
  g.strokeStyle = '#FFFFFF'; g.strokeText(s, x, y + gr * 0.05); g.strokeText(s, x, y);
  g.fillStyle = farbe; g.fillText(s, x, y);
}
export function kreis(g, x, y, r, farbe) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = farbe; g.fill();
}
export function kugel(g, x, y, r, farbe) {
  kreis(g, x, y + r * 0.22, r, dunkler(farbe));
  const v = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  v.addColorStop(0, heller(farbe)); v.addColorStop(0.7, farbe);
  kreis(g, x, y, r, v);
  g.beginPath(); g.ellipse(x - r * 0.34, y - r * 0.45, r * 0.24, r * 0.14, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill();
}
function ellipse(g, x, y, rx, ry, w, farbe) {
  g.beginPath(); g.ellipse(x, y, rx, ry, w, 0, Math.PI * 2); g.fillStyle = farbe; g.fill();
}
function platte(g, x, y, b, h, r, farbe, tiefe) {
  g.beginPath(); g.roundRect(x, y + tiefe, b, h, r); g.fillStyle = dunkler(farbe); g.fill();
  const v = g.createLinearGradient(0, y, 0, y + h);
  v.addColorStop(0, heller(farbe)); v.addColorStop(0.4, farbe);
  g.beginPath(); g.roundRect(x, y, b, h, r); g.fillStyle = v; g.fill();
}

export const FORMEN = ['kreis', 'quadrat', 'dreieck', 'stern', 'herz', 'plus', 'mond', 'sechseck', 'ring'];
const pfade = {};
function pfad(art) {
  if (pfade[art]) return pfade[art];
  const p = new Path2D();
  const eck = (n, r1, r2 = r1, dy = 0) => {
    for (let i = 0; i < n; i++) {
      const w = -Math.PI / 2 + (i * 2 * Math.PI) / n, q = i % 2 ? r2 : r1;
      p[i ? 'lineTo' : 'moveTo'](Math.cos(w) * q, Math.sin(w) * q + dy);
    }
    p.closePath();
  };
  switch (art) {
    case 'kreis': p.arc(0, 0, 0.94, 0, 7); break;
    case 'quadrat': p.rect(-0.72, -0.72, 1.44, 1.44); break;
    case 'dreieck': eck(3, 0.98, 0.98, 0.2); break;
    case 'stern': eck(10, 0.98, 0.46, 0.04); break;
    case 'sechseck': eck(6, 0.88); break;
    case 'plus': p.moveTo(-0.24, -0.84); [[0.24, -0.84], [0.24, -0.24], [0.84, -0.24], [0.84, 0.24], [0.24, 0.24], [0.24, 0.84], [-0.24, 0.84], [-0.24, 0.24], [-0.84, 0.24], [-0.84, -0.24], [-0.24, -0.24]].forEach((q) => p.lineTo(...q)); p.closePath(); break;
    case 'herz':
      p.moveTo(0, 0.88);
      p.bezierCurveTo(-1.45, -0.1, -0.8, -1.1, 0, -0.42);
      p.bezierCurveTo(0.8, -1.1, 1.45, -0.1, 0, 0.88); p.closePath(); break;
    case 'mond': { // Schnittpunkte zweier Kreise, damit die Spitzen sauber zulaufen
      const R = 0.92, q = 0.72, d = 0.5, u = (d * d + R * R - q * q) / (2 * d), v = Math.sqrt(R * R - u * u);
      const w = Math.atan2(v, u), i = Math.atan2(v, u - d);
      p.arc(0, 0, R, w, -w); p.arc(d, 0, q, -i, i, true); p.closePath(); break;
    }
    case 'ring': p.arc(0, 0, 0.94, 0, 7); p.moveTo(0.44, 0); p.arc(0, 0, 0.44, 0, 7, true); break;
  }
  return (pfade[art] = p);
}
const ECKIG = { quadrat: 0.2, dreieck: 0.2, stern: 0.16, plus: 0.16, sechseck: 0.16, herz: 0.1 };
export function form(g, art, x, y, r, farbe, dreh = 0) {
  const p = pfad(art), male = (dy, f) => {
    g.save(); g.translate(x, y + dy * r); g.rotate(dreh); g.scale(r, r);
    g.fillStyle = g.strokeStyle = f; g.lineJoin = 'round';
    if (ECKIG[art]) { g.lineWidth = ECKIG[art]; g.stroke(p); }
    g.fill(p, art === 'ring' ? 'evenodd' : 'nonzero');
    g.restore();
  };
  male(0.2, dunkler(farbe)); male(0.1, dunkler(farbe));
  const v = g.createLinearGradient(0, -1, 0, 1);
  v.addColorStop(0, heller(farbe)); v.addColorStop(0.55, farbe);
  male(0, dreh ? farbe : v);
}

export function smiley(g, x, y, r, mund) {
  kugel(g, x, y, r, '#FFD02E');
  const T = '#3A1E08';
  ellipse(g, x - r * 0.34, y - r * 0.16, r * 0.12, r * 0.19, 0, T); ellipse(g, x + r * 0.34, y - r * 0.16, r * 0.12, r * 0.19, 0, T);
  kreis(g, x - r * 0.31, y - r * 0.24, r * 0.05, '#fff'); kreis(g, x + r * 0.37, y - r * 0.24, r * 0.05, '#fff');
  g.strokeStyle = T; g.lineWidth = r * 0.13; g.lineCap = 'round'; g.beginPath();
  if (mund === 'traurig') g.arc(x, y + r * 0.82, r * 0.44, Math.PI * 1.2, Math.PI * 1.8);
  else if (mund === 'gerade') { g.moveTo(x - r * 0.34, y + r * 0.42); g.lineTo(x + r * 0.34, y + r * 0.42); }
  else { ellipse(g, x - r * 0.62, y + r * 0.2, r * 0.16, r * 0.1, 0, '#FF9A3D'); ellipse(g, x + r * 0.62, y + r * 0.2, r * 0.16, r * 0.1, 0, '#FF9A3D'); g.beginPath(); g.arc(x, y + r * 0.1, r * 0.46, Math.PI * 0.15, Math.PI * 0.85); }
  g.stroke();
  if (mund === 'traurig') { ellipse(g, x + r * 0.42, y + r * 0.3, r * 0.09, r * 0.15, 0, '#4AA0FF'); }
}

export const TIERE = ['baer', 'koala', 'katze', 'schwein', 'hase', 'eisbaer'];
export function tier(g, art, x, y, r) {
  const T = '#1B1426';
  const auge = (dx = 0.32, q = 0.12) => [-1, 1].forEach((s) => { kreis(g, x + s * r * dx, y - r * 0.06, r * q, T); kreis(g, x + s * r * dx + r * 0.035, y - r * 0.1, r * q * 0.36, '#fff'); });
  const ohren = (dx, dy, q, f, innen) => [-1, 1].forEach((s) => { kreis(g, x + s * r * dx, y - r * dy, r * q, f); if (innen) kreis(g, x + s * r * dx, y - r * dy, r * q * 0.55, innen); });
  const kopf = (f) => {
    ellipse(g, x, y + r * 0.16, r * 0.9, r * 0.8, 0, dunkler(f));
    const v = g.createLinearGradient(0, y - r * 0.8, 0, y + r * 0.8); v.addColorStop(0, heller(f)); v.addColorStop(0.5, f);
    ellipse(g, x, y, r * 0.9, r * 0.8, 0, v);
  };
  const nase = (f = T, dy = 0.22) => { ellipse(g, x, y + r * dy, r * 0.14, r * 0.1, 0, f); };
  const maul = (dy = 0.32) => { g.strokeStyle = T; g.lineWidth = r * 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(x - r * 0.12, y + r * dy, r * 0.12, 0.1, Math.PI * 0.9); g.stroke(); g.beginPath(); g.arc(x + r * 0.12, y + r * dy, r * 0.12, 0.1, Math.PI * 0.9); g.stroke(); };
  const backen = (f) => { ellipse(g, x - r * 0.58, y + r * 0.2, r * 0.15, r * 0.1, 0, f); ellipse(g, x + r * 0.58, y + r * 0.2, r * 0.15, r * 0.1, 0, f); };
  switch (art) {
    case 'panda':
      ohren(0.68, 0.64, 0.34, '#8792B8'); ohren(0.68, 0.64, 0.3, T); kopf('#F4F4F0');
      ellipse(g, x - r * 0.36, y - r * 0.02, r * 0.21, r * 0.29, 0.5, T); ellipse(g, x + r * 0.36, y - r * 0.02, r * 0.21, r * 0.29, -0.5, T);
      [-1, 1].forEach((s) => { kreis(g, x + s * r * 0.33, y - r * 0.06, r * 0.1, '#fff'); kreis(g, x + s * r * 0.32, y - r * 0.05, r * 0.055, T); }); nase(); maul(); break;
    case 'eisbaer': ohren(0.66, 0.62, 0.28, '#DCE8F4', '#A9BED6'); kopf('#F2F6FB'); auge(); nase(); maul(); break;
    case 'baer': ohren(0.68, 0.62, 0.3, '#8A5228', '#D9A067'); kopf('#B87340'); ellipse(g, x, y + r * 0.32, r * 0.38, r * 0.29, 0, '#EFCB9E'); auge(); nase(); maul(); break;
    case 'koala': ohren(0.86, 0.38, 0.42, '#8796AC', '#E3B7CB'); kopf('#A9B8CC'); auge(0.36); ellipse(g, x, y + r * 0.16, r * 0.17, r * 0.27, 0, '#2A2438'); break;
    case 'schwein': ohren(0.6, 0.62, 0.27, '#E8718F', '#C94C70'); kopf('#FF9DB6'); backen('#F0708F'); auge(); ellipse(g, x, y + r * 0.26, r * 0.31, r * 0.21, 0, '#E8718F');
      kreis(g, x - r * 0.12, y + r * 0.26, r * 0.06, '#7E2742'); kreis(g, x + r * 0.12, y + r * 0.26, r * 0.06, '#7E2742'); break;
    case 'hase': [-1, 1].forEach((s) => { ellipse(g, x + s * r * 0.34, y - r * 0.68, r * 0.19, r * 0.5, s * 0.14, '#E5D3C0'); ellipse(g, x + s * r * 0.34, y - r * 0.68, r * 0.09, r * 0.36, s * 0.14, '#F2A0B4'); }); kopf('#F2E4D4'); auge(); backen('#F6B9C6'); nase('#E0708A', 0.18);
      g.fillStyle = '#fff'; g.fillRect(x - r * 0.12, y + r * 0.3, r * 0.11, r * 0.17); g.fillRect(x + r * 0.01, y + r * 0.3, r * 0.11, r * 0.17); break;
    case 'katze':
      [-1, 1].forEach((s) => { const d = (f, q) => { g.fillStyle = f; g.beginPath(); g.moveTo(x + s * r * 0.84, y - r * 0.02); g.lineTo(x + s * r * (0.76 - q * 0.1), y - r * (1 - q)); g.lineTo(x + s * r * 0.14, y - r * 0.55); g.fill(); }; d('#4B4666', 0); d('#E8829C', 0.26); });
      kopf('#5A5478'); [-1, 1].forEach((s) => { ellipse(g, x + s * r * 0.34, y - r * 0.08, r * 0.17, r * 0.17, 0, '#D6F25E'); ellipse(g, x + s * r * 0.34, y - r * 0.08, r * 0.06, r * 0.14, 0, T); }); nase('#FF9DB6', 0.2); maul(0.28); break;
  }
}

export function maus(g, x, y, r) {
  g.strokeStyle = '#FF9DB6'; g.lineWidth = r * 0.17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - r * 0.7, y + r * 0.35); g.quadraticCurveTo(x - r * 1.2, y + r * 0.4, x - r * 1.05, y - r * 0.35); g.stroke();
  ellipse(g, x, y + r * 0.28, r * 0.88, r * 0.58, 0, '#77809F'); ellipse(g, x, y + r * 0.16, r * 0.88, r * 0.58, 0, '#C6CEE4');
  kreis(g, x + r * 0.12, y - r * 0.42, r * 0.4, '#C6CEE4'); kreis(g, x + r * 0.12, y - r * 0.42, r * 0.25, '#FF9DB6');
  kreis(g, x + r * 0.5, y, r * 0.13, '#1B1426'); kreis(g, x + r * 0.54, y - r * 0.04, r * 0.05, '#fff'); kreis(g, x + r * 0.9, y + r * 0.2, r * 0.14, '#FF6F92');
}
export function kaese(g, x, y, r) {
  g.fillStyle = '#C98A00'; g.beginPath(); g.roundRect(x - r * 0.95, y + r * 0.1, r * 1.9, r * 0.88, r * 0.12); g.fill();
  g.fillStyle = '#FFE27A'; g.strokeStyle = '#FFE27A'; g.lineJoin = 'round'; g.lineWidth = r * 0.12;
  g.beginPath(); g.moveTo(x - r * 0.88, y + r * 0.1); g.lineTo(x + r * 0.7, y - r * 0.75); g.lineTo(x + r * 0.88, y + r * 0.1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#FFC62B'; g.beginPath(); g.roundRect(x - r * 0.95, y + r * 0.08, r * 1.9, r * 0.72, r * 0.1); g.fill();
  kreis(g, x - r * 0.45, y + r * 0.44, r * 0.18, '#DE9A06'); kreis(g, x + r * 0.35, y + r * 0.36, r * 0.24, '#DE9A06'); kreis(g, x + r * 0.42, y - r * 0.25, r * 0.12, '#F0B81E');
}

export function labMass(lab) {
  const z = Math.min((B - 8) / lab.cols, (H - 9) / lab.rows);
  const x0 = (B - z * lab.cols) / 2, y0 = (H - z * lab.rows) / 2;
  return { z, mitte: (c) => [x0 + ((c % lab.cols) + 0.5) * z, y0 + (Math.floor(c / lab.cols) + 0.5) * z], x0, y0 };
}
export function labyrinth(g, lab, neu) {
  const { z, x0, y0 } = labMass(lab), b = Math.max(1.7, z * 0.15);
  const p = new Path2D(), blitz = new Path2D();
  const strich = (q, [a, c]) => {
    const x = x0 + (a % lab.cols) * z, y = y0 + Math.floor(a / lab.cols) * z;
    if (c - a === 1) { q.moveTo(x + z, y); q.lineTo(x + z, y + z); } else { q.moveTo(x, y + z); q.lineTo(x + z, y + z); }
  };
  p.roundRect(x0, y0, z * lab.cols, z * lab.rows, b);
  for (const k of lab.kanten()) if (!lab.offen(k[0], k[1])) strich(p, k);
  g.fillStyle = 'rgba(4,12,48,.45)'; g.fillRect(x0, y0, z * lab.cols, z * lab.rows);
  g.lineCap = g.lineJoin = 'round';
  g.save(); g.translate(0, b * 0.6); g.lineWidth = b; g.strokeStyle = '#1B5FA8'; g.stroke(p); g.restore();
  g.lineWidth = b; g.strokeStyle = LINIE; g.stroke(p);
  g.lineWidth = b * 0.3; g.strokeStyle = 'rgba(255,255,255,.65)'; g.save(); g.translate(0, -b * 0.18); g.stroke(p); g.restore();
  if (neu && !lab.offen(neu[0], neu[1])) { strich(blitz, neu); g.lineWidth = b * 1.3; g.strokeStyle = '#FFFFFF'; g.stroke(blitz); }
}
export function wegLinie(g, lab, weg, farbe) {
  const { z, mitte } = labMass(lab);
  g.strokeStyle = farbe; g.lineWidth = z * 0.17; g.lineJoin = 'round'; g.lineCap = 'round'; g.setLineDash([z * 0.02, z * 0.33]);
  g.beginPath(); weg.forEach((c) => g.lineTo(...mitte(c))); g.stroke(); g.setLineDash([]);
}
export function ziel(g, x, y, z) {
  kreis(g, x, y, z * 0.42, '#FFFFFF'); kreis(g, x, y, z * 0.33, '#FF5140'); kreis(g, x, y, z * 0.2, '#FFFFFF');
}

// Ortsschild
export function schild(g, stadt, land) {
  g.fillStyle = '#8FA3C4'; g.fillRect(38, 78, 5, 24); g.fillRect(107, 78, 5, 24);
  platte(g, 10, 14, 130, 66, 7, '#FFD02E', 3);
  g.strokeStyle = '#1B1426'; g.lineWidth = 1.7; g.beginPath(); g.roundRect(13, 17, 124, 60, 5); g.stroke();
  g.fillStyle = '#1B1426';
  schreibe(g, stadt, 75, 38, 25, 114, 'B612, sans-serif', 700); g.fillText(stadt, 75, 39);
  g.fillRect(28, 54, 94, 1.1);
  schreibe(g, land, 75, 65, 13.5, 110, 'B612, sans-serif', 700); g.fillText(land, 75, 65.6);
}
// Rechnung aus Tastenkappen
export function kappen(g, teile) {
  g.font = `400 26px ${SCHRIFT}`;
  const m = teile.map((t) => ({ t, zahl: /\d/.test(t), b: g.measureText(t).width + (/\d/.test(t) ? 13 : 7) }));
  const ganz = m.reduce((s, t) => s + t.b, 0), k = Math.min(1.15, 142 / ganz);
  g.save(); g.translate(75, 48); g.scale(k, k);
  let x = -ganz / 2;
  for (const t of m) {
    if (t.zahl) {
      platte(g, x + 1, -20, t.b - 2, 40, 7, '#F4F8FF', 5);
      g.font = `400 26px ${SCHRIFT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#12265E'; g.fillText(t.t, x + t.b / 2, 1.5);
    } else text(g, t.t, x + t.b / 2, 1.5, 26, '#FFD02E');
    x += t.b;
  }
  g.restore();
}
// Zahl als Atomkern, die Elektronen kreisen davor und dahinter vorbei
export function atom(g, zahl, ms) {
  const A = 52, C = 15, winkel = [0, Math.PI / 3, -Math.PI / 3];
  const elektron = (vorn) => winkel.forEach((w, i) => {
    const t = ms / 700 + i * 2.1, u = Math.cos(t) * A, v = Math.sin(t) * C;
    if (v > 0 === vorn) kugel(g, 75 + u * Math.cos(w) - v * Math.sin(w), 49 + u * Math.sin(w) + v * Math.cos(w), 3.8, '#FFD02E');
  });
  g.strokeStyle = 'rgba(127,214,242,.6)'; g.lineWidth = 1.4;
  for (const w of winkel) { g.beginPath(); g.ellipse(75, 49, A, C, w, 0, 7); g.stroke(); }
  elektron(false); kugel(g, 75, 47, 28, '#8E50D6'); elektron(true);
  text(g, zahl, 75, 48, 34, '#FFFFFF', 47);
}
// Leuchtröhre für den Countdown
export function roehre(g, zahl) {
  platte(g, 46, 84, 58, 11, 4, '#7E5A3C', 3);
  g.beginPath(); g.roundRect(50, 4, 50, 82, [25, 25, 6, 6]);
  const v = g.createLinearGradient(50, 0, 100, 0);
  v.addColorStop(0, '#31406F'); v.addColorStop(0.25, '#141B45'); v.addColorStop(0.8, '#0C1235'); v.addColorStop(1, '#3A4B80');
  g.fillStyle = v; g.fill();
  if (zahl != null) {
    const s = g.createRadialGradient(75, 48, 2, 75, 48, 42); s.addColorStop(0, 'rgba(255,120,30,.75)'); s.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = s; g.fillRect(25, 2, 100, 88);
    schreibe(g, zahl, 75, 49, 60, 60);
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,110,20,.45)'; g.lineWidth = 6; g.strokeText(zahl, 75, 50);
    g.fillStyle = '#FFD9A0'; g.fillText(zahl, 75, 50);
  } else {
    schreibe(g, '8', 75, 49, 60, 60); g.fillStyle = 'rgba(150,170,235,.13)'; g.fillText('8', 75, 50);
  }
  g.strokeStyle = 'rgba(190,220,255,.7)'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(50, 4, 50, 82, [25, 25, 6, 6]); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(57, 66); g.lineTo(57, 30); g.stroke();
}
// Tic-Tac-Toe
export function brett(g, feld, neu, ms, reihe) {
  const z = 30, x0 = 75 - z * 1.5, y0 = 49 - z * 1.5, m = (i) => [x0 + ((i % 3) + 0.5) * z, y0 + (Math.floor(i / 3) + 0.5) * z];
  feld.forEach((f, i) => {
    const [x, y] = m(i);
    platte(g, x - 13.7, y - 13.7, 27.4, 26, 5, reihe && reihe.includes(i) ? '#FFD02E' : '#2A5CC4', 2.6);
    if (!f) return;
    const q = 7.3 * (i === neu && ms < 110 ? 0.6 + (ms / 110) * 0.4 : 1), male = (dy, s) => {
      g.strokeStyle = s; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
      if (f === 'X') { g.moveTo(x - q, y - q + dy); g.lineTo(x + q, y + q + dy); g.moveTo(x + q, y - q + dy); g.lineTo(x - q, y + q + dy); } else g.arc(x, y + dy, q + 0.6, 0, 7);
      g.stroke();
    };
    male(1.2, 'rgba(10,5,48,.55)'); male(-0.6, f === 'X' ? '#FF5140' : '#FFFFFF');
  });
}
