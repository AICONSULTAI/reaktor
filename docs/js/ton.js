// Zwei kurze Signale, direkt erzeugt, keine Tondateien.
let ac = null;
export function wecke() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { /* ohne Ton weiter */ }
}
function piep(f, ab, dauer, art, laut) {
  if (!ac) return;
  const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + ab;
  o.type = art; o.frequency.value = f;
  v.gain.setValueAtTime(laut, t); v.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  o.connect(v).connect(ac.destination); o.start(t); o.stop(t + dauer);
}
export const richtig = () => { piep(660, 0, 0.12, 'triangle', 0.3); piep(990, 0.09, 0.22, 'triangle', 0.3); };
export const falsch = (ruetteln = true) => { piep(140, 0, 0.3, 'sawtooth', 0.16); if (ruetteln && navigator.vibrate) navigator.vibrate(120); };
export const ende = () => [523, 659, 784, 1047].forEach((f, i) => piep(f, i * 0.12, 0.3, 'triangle', 0.25));
