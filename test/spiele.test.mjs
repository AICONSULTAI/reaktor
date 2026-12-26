// Prüft unabhängig vom Spielcode, dass "an" wirklich genau dann gesetzt ist, wenn die Regel erfüllt ist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPIELE, Runde } from '../docs/js/spiele.js';
import { LAENDER } from '../docs/js/hauptstaedte.js';
import { TINTE } from '../docs/js/zeichnen.js';

const zaehle = (l) => Object.values(l.reduce((m, x) => ({ ...m, [x]: (m[x] || 0) + 1 }), {}));
const arten = (b) => b.formen.map((f) => f.art);
function erreichbar(lab, a, z) {
  const da = new Set([a]); let vor = -1;
  while (vor !== da.size) {
    vor = da.size;
    for (const [x, y] of lab.kanten()) if (lab.offen(x, y)) { if (da.has(x)) da.add(y); else if (da.has(y)) da.add(x); }
  }
  return da.has(z);
}
const prim = (n) => n > 1 && !Array.from({ length: n }, (_, i) => i).some((i) => i > 1 && n % i === 0);
const rechne = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };

const REGEL = {
  weiss: (b) => b.flaeche === '#FFFFFF',
  farbwort: (b) => TINTE[b.wort] === TINTE[b.farbe],
  smiley: (b) => b.g.some((q) => q.mund === 'traurig'),
  panda: (b) => b.g.some((q) => q.art === 'panda'),
  paar: (b) => Math.max(...zaehle(arten(b))) === 2,
  drei: (b) => Math.max(...zaehle(arten(b))) === 3,
  fuenf: (b) => Math.max(...zaehle(arten(b))) === 5,
  verschieden: (b) => new Set(arten(b)).size === 5,
  hauptstadt: (b) => LAENDER.some((l) => l[0] === b.land && l[1] === b.stadt),
  rechnen: (b) => rechne[b.op](b.a, b.b) === b.zeigt,
  prim: (b) => prim(b.n),
  countdown: (b) => b.n === 0,
  ttt: (b) => ['012', '345', '678', '036', '147', '258', '048', '246'].some((r) => /^(XXX|OOO)$/.test([...r].map((i) => b.feld[i]).join(''))),
  maus: (b) => erreichbar(b.lab, b.a, b.z),
  wechsel: (b) => erreichbar(b.lab, b.a, b.z),
  punkt: (b) => b.von[0] === b.ziel && b.nach[0] === b.ziel,
};

for (const spiel of SPIELE) {
  test(spiel.name, () => {
    for (let stufe = 0; stufe < 4; stufe++) {
      let erstes = 0;
      for (let lauf = 0; lauf < 60; lauf++) {
        const r = new Runde(spiel, stufe);
        let t = 0, an = 0, davor = false;
        for (let i = 0; i < 80 && !r.vorbei(t); i++) {
          const b = r.bei(t);
          assert.equal(b.an, REGEL[spiel.id](b), `Stufe ${stufe}: ${JSON.stringify({ ...b, lab: undefined })}`);
          assert.ok(!(davor && b.an), 'zwei richtige Bilder hintereinander');
          if (b.an && !an) erstes += t;
          an += b.an; davor = b.an; t += b.dauer;
          if (spiel.grund) assert.ok(!/undefined|NaN/.test(spiel.grund(b, 100)));
        }
        assert.ok(an > 0, `Stufe ${stufe}: nie ein richtiges Bild`);
      }
      console.log(`${spiel.id} Stufe ${stufe}: erstes richtiges Bild im Mittel nach ${(erstes / 60 / 1000).toFixed(1)} s`);
    }
  });
}

test('Länderliste ist eindeutig', () => {
  assert.equal(new Set(LAENDER.map((l) => l[0])).size, LAENDER.length);
  const staedte = new Set(LAENDER.map((l) => l[1]));
  for (const l of LAENDER) assert.ok(!staedte.has(l[2]), l[2]);
});

test('Nachsicht beim Bildwechsel', () => {
  const spiel = { *ablauf() { yield { an: false, dauer: 500 }; yield { an: true, dauer: 500 }; yield { an: false, dauer: 5000 }; } };
  const r = new Runde(spiel, 0);
  assert.equal(r.urteil(499).richtig, false);
  assert.equal(r.urteil(501).richtig, true);
  assert.equal(r.urteil(1100).richtig, true);
  assert.equal(r.urteil(1200).richtig, false);
});

test('Gleiche Saat ergibt auf jedem Gerät dieselbe Runde', () => {
  for (const spiel of SPIELE) for (let stufe = 0; stufe < 4; stufe++) {
    const a = new Runde(spiel, stufe, 4711 + stufe), b = new Runde(spiel, stufe, 4711 + stufe), c = new Runde(spiel, stufe, 99);
    a.bei(30000);
    // Gerät b fragt in kleinen Schritten ab, dazwischen läuft anderer Zufall
    for (let t = 0; t <= 30000; t += 170) { b.bei(t); Math.random(); c.bei(t); }
    const n = Math.min(a.bilder.length, b.bilder.length);
    assert.equal(JSON.stringify(a.bilder.slice(0, n)), JSON.stringify(b.bilder.slice(0, n)));
    assert.ok(n >= 3);
  }
});
