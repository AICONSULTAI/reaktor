// Zufall mit Startwert: Alle Handys rechnen aus derselben Zahl dieselbe Runde aus.
let quelle = Math.random;
export const zufall = () => quelle();
export function ausSaat(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function mit(neu, tu) {
  const alt = quelle; quelle = neu;
  try { return tu(); } finally { quelle = alt; }
}
export const neueSaat = () => Math.floor(Math.random() * 4294967296);
