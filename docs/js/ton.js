// Alle Geräusche entstehen direkt im Browser, keine Tondateien.
let ac = null;
export function wecke() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { /* ohne Ton weiter */ }
}
// von, bis: Tonhöhe am Anfang und am Ende
function klang(von, bis, ab, dauer, art, laut, flattern = 0) {
  if (!ac) return;
  const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + ab;
  o.type = art; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  v.gain.setValueAtTime(0.001, t); v.gain.exponentialRampToValueAtTime(laut, t + 0.012); v.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  o.connect(v);
  if (flattern) {
    const m = ac.createGain(), l = ac.createOscillator(), h = ac.createGain();
    m.gain.value = 0.55; h.gain.value = 0.45; l.type = 'square';
    l.frequency.setValueAtTime(flattern, t); l.frequency.exponentialRampToValueAtTime(flattern * 0.45, t + dauer);
    l.connect(h).connect(m.gain); l.start(t); l.stop(t + dauer); v.connect(m).connect(ac.destination);
  } else v.connect(ac.destination);
  o.start(t); o.stop(t + dauer + 0.02);
}
const HOEHE = [150, 330, 260, 210, 120, 390, 440, 300];
// Jede Figur hat ihre eigene Stimme
export const stimme = (i) => { const h = HOEHE[i]; klang(h, h * 1.9, 0, 0.11, 'square', 0.09); klang(h * 1.9, h * 1.3, 0.12, 0.16, 'square', 0.09); };
export const richtig = (i = 0) => { klang(180, 720, 0, 0.13, 'sine', 0.35); klang(784, 784, 0.12, 0.12, 'triangle', 0.28); klang(1175, 1175, 0.21, 0.26, 'triangle', 0.28); stimme(i); };
export const falsch = (ruetteln = true) => { klang(125, 58, 0, 0.55, 'sawtooth', 0.26, 34); if (ruetteln && navigator.vibrate) navigator.vibrate([60, 40, 120]); };
export const quak = () => { klang(880, 520, 0, 0.09, 'square', 0.1); klang(980, 560, 0.13, 0.13, 'square', 0.1); };
export const ende = () => { [523, 523, 523, 659, 784, 659, 1047].forEach((f, i) => klang(f, f, i * 0.13, i === 6 ? 0.6 : 0.16, 'triangle', 0.26)); quakSpaeter(); };
const quakSpaeter = () => { klang(880, 520, 1.5, 0.09, 'square', 0.08); klang(980, 560, 1.63, 0.13, 'square', 0.08); };
