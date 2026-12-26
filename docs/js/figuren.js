// Die acht Mitspieler. Jede Taste ist eine Figur mit eigenem Gesicht.
// Stimmung steuert die CSS-Klasse am umgebenden Element: .gut (Sonnenbrille), .schlecht (Kreuzaugen).
export const FIGUREN = [
  { name: 'Rüdiger', farbe: '#E8402F' }, { name: 'Bärbel', farbe: '#2F7BEA' }, { name: 'Gerd', farbe: '#FFC62B' }, { name: 'Gudrun', farbe: '#27A85A' },
  { name: 'Otto', farbe: '#FB7A1E' }, { name: 'Lutz', farbe: '#8E50D6' }, { name: 'Tilli', farbe: '#14A6AD' }, { name: 'Rosi', farbe: '#FF94C2' },
];
export const NAMEN = FIGUREN.map((f) => f.name);

const T = '#1A1330';
const auge = (x, y, r, extra = '') => `<g class="auge" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><g class="pupille"><circle cx="${x}" cy="${y}" r="${r * 0.52}" fill="${T}"/><circle cx="${x + r * 0.18}" cy="${y - r * 0.2}" r="${r * 0.17}" fill="#fff"/></g>${extra}</g>`;
const lid = (x, y, r) => `<path d="M${x - r - 1} ${y}a${r + 1} ${r + 1} 0 0 1 ${2 * r + 2} 0z" fill="var(--f)"/><path d="M${x - r} ${y}h${2 * r}" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/>`;
const strich = (d, b = 3.4, f = T) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`;
const wimpern = (x, y, r) => strich(`M${x - r * 0.8} ${y - r * 0.85}l-4-4M${x} ${y - r}v-5M${x + r * 0.8} ${y - r * 0.85}l4-4`, 2.6);
const mund = strich('M39 47q11 9 22 0');

const GESICHT = [
  // Rüdiger: Augenbrauen und Schnauzer
  auge(35, 25, 11) + auge(65, 25, 11) + strich('M21 11l19 6M79 11l-19 6', 5) + `<path d="M50 42c-4-5-11-5-15 0-3 4-8 4-11 2 2 8 12 11 19 8 3-1 5-3 7-5 2 2 4 4 7 5 7 3 17 0 19-8-3 2-8 2-11-2-4-5-11-5-15 0z" fill="${T}"/>`,
  // Bärbel: große Brille
  auge(34, 25, 9) + auge(66, 25, 9) + `<g fill="none" stroke="#fff" stroke-width="3.4"><circle cx="34" cy="25" r="14.5"/><circle cx="66" cy="25" r="14.5"/><path d="M48.500 24q1.500-2 3 0"/></g>` + mund,
  // Gerd: Zahnlücke und Haarsträhne
  strich('M50 2q-3-8 5-11M50 2q4-5 11-4') + auge(36, 23, 10) + auge(64, 23, 10) + `<path d="M31 40h38q-2 17-19 17t-19-17z" fill="${T}"/><path d="M38 40h9v7h-9zM53 40h9v7h-9z" fill="#fff"/>`,
  // Gudrun: ein einziges Auge
  auge(50, 25, 17) + wimpern(50, 25, 17) + strich('M41 52q9 6 18 0'),
  // Otto: immer müde
  auge(35, 25, 12, lid(35, 24, 12)) + auge(65, 25, 12, lid(65, 24, 12)) + `<ellipse cx="50" cy="49" rx="6" ry="5" fill="${T}"/>`,
  // Lutz: drei Augen
  auge(23, 28, 9) + auge(50, 20, 11) + auge(77, 28, 9) + strich('M36 46q7 7 14 1t14 1'),
  // Tilli: Zunge raus
  auge(35, 24, 11) + auge(65, 24, 11) + wimpern(35, 24, 11) + wimpern(65, 24, 11) + `<path d="M50 46h13v6a6.500 6.500 0 0 1-13 0z" fill="#FF7A9C"/>` + strich('M36 45q14 5 28 0'),
  // Rosi: Rüssel
  auge(32, 21, 10) + auge(68, 21, 10) + `<ellipse cx="50" cy="42" rx="17" ry="12.500" fill="#F06AA3"/><ellipse cx="44" cy="42" rx="3.200" ry="5" fill="${T}"/><ellipse cx="56" cy="42" rx="3.200" ry="5" fill="${T}"/>`,
];
const BRILLE = `<g class="brille"><path d="M12 14h76v6q0 19-17 19-15 0-18-15h-6q-3 15-18 15-17 0-17-19z" fill="${T}"/><path d="M21 19h10l-9 12q-3-4-1-12zM60 19h10l-9 12q-3-4-1-12z" fill="#fff" opacity=".55"/></g>${'<path class="grinsen" d="M32 45h36q-3 14-18 14t-18-14z" fill="#fff" stroke="' + T + '" stroke-width="3.400" stroke-linejoin="round"/>'}`;
const KREUZ = strich('M26 15l17 17M43 15l-17 17M57 15l17 17M74 15l-17 17', 5) + strich('M32 51q4.500-8 9 0t9 0 9 0 9 0', 4);
const KRONE = '<path class="krone" d="M27-3l-4-22 14 10 13-15 13 15 14-10-4 22z" fill="#FFD43B" stroke="#B87400" stroke-width="2.600" stroke-linejoin="round"/>';

export const gesicht = (i) => `<svg class="gesicht" viewBox="0 0 100 62" aria-hidden="true" style="--nach:${-(i * 1.37) % 5}s">${KRONE}<g class="g-normal">${GESICHT[i]}</g><g class="g-gut">${BRILLE}</g><g class="g-schlecht">${KREUZ}</g></svg>`;

// ---------- Sprüche ----------
const RICHTIG = ['Schmackofatz! Punkt für {n}.', 'Zack, {n} war zuerst da.', '{n} hat den Daumen frisch geölt.', 'Punkt für {n}. Läuft wie Butter.', '{n} war schneller als der Schall.', 'Potzblitz, {n}! Ein Punkt.', '{n} hat’s einfach drauf.', 'Holla die Waldfee, Punkt für {n}.'];
const FALSCH = ['{n} hat sich verdrückt. Minus eins.', 'Kernschmelze bei {n}. Minus eins.', '{n} hat Wurstfinger. Minus eins.', 'Das war nix, {n}. Minus eins.', '{n} hat geraten und verloren.', 'Au Backe, {n}. Minus eins.', '{n} hatte wohl Schluckauf. Minus eins.', 'Finger weg, {n}! Minus eins.'];
const NIEMAND = ['Keiner hat gedrückt. Seid ihr noch da?', 'Alle eingepennt, kein Punkt.', 'Stille im Reaktor. Kein Punkt.'];
export const SPRUCH = {
  weiss: 'Weißer als Omas Bettlaken', farbwort: 'Dein Gehirn will dich reinlegen', smiley: 'Einer hat heute keinen guten Tag', panda: 'Bestimmt isst er gerade Bambus',
  paar: 'Gleich und gleich gesellt sich gern', drei: 'Aller guten Dinge und so', fuenf: 'Zählen, aber zackig', verschieden: 'Doppelgänger zählen nicht',
  hauptstadt: 'Erdkunde, sechste Stunde', rechnen: 'Der Taschenrechner bleibt in der Tasche', prim: 'Die lassen sich ungern teilen', countdown: 'Bitte nicht zu früh platzen',
  ttt: 'Kreuz oder Kringel, ganz egal', maus: 'Es riecht nach Gouda', wechsel: 'Hier wird ständig umgebaut', punkt: 'Die anderen Punkte sind nur Angeber',
};
// Alle Handys nehmen denselben Spruch, deshalb entscheidet die Saat der Runde
export function spruch(wer, richtig, saat) {
  const l = wer < 0 ? NIEMAND : richtig ? RICHTIG : FALSCH;
  return l[(saat || 0) % l.length].replace('{n}', NAMEN[wer]);
}
