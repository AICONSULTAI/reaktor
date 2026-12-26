// Die Minispiele. Jedes Spiel liefert über ablauf(stufe) eine Folge von Bildern:
//   { an: darf man drücken?, dauer: ms, ...Daten fürs Zeichnen }
// male(g, bild, ms) zeichnet ein Bild in ein Feld von 150 x 100 Einheiten.
// grund(bild, ms) erklärt nach dem Drücken, was zu sehen war (optional).
import { LAENDER } from './hauptstaedte.js';
import { Labyrinth } from './labyrinth.js';
import * as Z from './zeichnen.js';
import { zufall, ausSaat, mit, neueSaat } from './zufall.js';

const zahl = (a, b) => a + Math.floor(zufall() * (b - a + 1));
const aus = (liste) => liste[Math.floor(zufall() * liste.length)];
export const misch = (liste) => {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = zahl(0, i); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
};
const FARBEN = Object.values(Z.TINTE);

// Folge aus richtigen und falschen Bildern. Zwischen zwei richtigen liegt immer mindestens ein falsches.
function* folge(dauer, bild, vorlauf = [1, 5]) {
  let rest = zahl(...vorlauf), davor = null;
  for (;;) {
    const an = rest-- <= 0;
    let b;
    let versuch = 0;
    do b = bild(an); while (davor && b.key !== undefined && b.key === davor.key && versuch++ < 20);
    davor = b;
    yield { ...b, an, dauer, frisch: true };
    if (an) rest = zahl(1, 4);
  }
}

// n Plätze, locker über das Feld verteilt
function plaetze(n) {
  const [c, r] = n <= 3 ? [3, 1] : n <= 6 ? [3, 2] : n <= 8 ? [4, 2] : n <= 12 ? [4, 3] : n <= 15 ? [5, 3] : [6, 4];
  const w = 140 / c, h = 96 / r, gr = Math.min(w, h) * 0.38;
  return misch(Array.from({ length: c * r }, (_, i) => i)).slice(0, n).map((i) => ({
    x: 5 + (i % c + 0.5) * w + (zufall() - 0.5) * (w - gr * 2.3),
    y: 2 + (Math.floor(i / c) + 0.5) * h + (zufall() - 0.5) * (h - gr * 2.3),
    r: gr,
  }));
}
function formenBild(arten, stufe) {
  return {
    formen: plaetze(arten.length).map((p, i) => ({
      ...p, art: arten[i],
      farbe: stufe === 0 ? FARBEN[Z.FORMEN.indexOf(arten[i]) % FARBEN.length] : aus(FARBEN),
      dreh: stufe >= 2 ? (zufall() - 0.5) * 1.2 : 0,
    })),
  };
}
const maleFormen = (g, b) => b.formen.forEach((f) => Z.form(g, f.art, f.x, f.y, f.r, f.farbe, f.dreh));

const teiler = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return i; return n; };
export const istPrim = (n) => n > 1 && teiler(n) === n;

export const SPIELE = [
  {
    id: 'weiss', name: 'Weißes Bild', regel: 'das Bild weiß wird',
    *ablauf(s) {
      const dunkel = ['#274B8F', '#7A2E8C', '#8C2E2E', '#2E6B3F', '#15211E', '#6B4A1E', '#1E6B6B', '#4A4A4A'];
      const hell = [[], ['#8FA6C9', '#C98F8F'], ['#FFE98A', '#A9D8FF', '#B8B8B8'], ['#FFF1B0', '#CFE6F5', '#D2D2D2', '#FFD0D8']][s];
      yield* folge([1300, 1050, 850, 650][s], (an) => {
        const f = an ? '#FFFFFF' : aus([...dunkel, ...hell, ...hell]);
        return { flaeche: f, key: f };
      }, [1, 6]);
    },
    male() {},
  },
  {
    id: 'farbwort', name: 'Farbe und Wort', regel: 'das Wort zu seiner Farbe passt',
    *ablauf(s) {
      const namen = Object.keys(Z.TINTE).slice(0, [4, 5, 6, 6][s]);
      yield* folge([1500, 1200, 900, 680][s], (an) => {
        const wort = aus(namen), farbe = an ? wort : aus(namen.filter((n) => n !== wort));
        return { wort, farbe, key: wort + farbe };
      });
    },
    male: (g, b) => Z.text(g, b.wort, 75, 50, 38, Z.TINTE[b.farbe]),
  },
  {
    id: 'smiley', name: 'Trauriger Smiley', regel: 'ein trauriger Smiley dabei ist',
    *ablauf(s) {
      yield* folge([2000, 1800, 1600, 1300][s], (an) => {
        const p = plaetze([6, 12, 15, 24][s]);
        const g = p.map((q) => ({ ...q, mund: s >= 2 && zufall() < 0.3 ? 'gerade' : 'froh' }));
        if (an) aus(g).mund = 'traurig';
        return { g };
      }, [0, 4]);
    },
    male: (g, b) => b.g.forEach((q) => Z.smiley(g, q.x, q.y, q.r, q.mund)),
  },
  {
    id: 'panda', name: 'Finde den Panda', regel: 'ein Panda dabei ist',
    *ablauf(s) {
      const arten = s < 2 ? Z.TIERE.slice(0, 5) : Z.TIERE;
      yield* folge([2000, 1800, 1600, 1300][s], (an) => {
        const g = plaetze([6, 12, 15, 24][s]).map((q) => ({ ...q, art: s === 3 ? aus(['eisbaer', 'katze', 'eisbaer', 'koala', 'baer']) : aus(arten) }));
        if (an) aus(g).art = 'panda';
        return { g };
      }, [0, 4]);
    },
    male: (g, b) => b.g.forEach((q) => Z.tier(g, q.art, q.x, q.y, q.r)),
  },
  {
    id: 'paar', name: 'Ein Paar', regel: 'zwei gleiche Formen zu sehen sind',
    *ablauf(s) {
      yield* folge([2200, 1900, 1700, 1500][s], (an) => {
        const arten = misch(Z.FORMEN).slice(0, [3, 5, 6, 8][s]);
        if (an) arten[1] = arten[0];
        return formenBild(arten, s);
      }, [0, 4]);
    },
    male: maleFormen,
  },
  {
    id: 'drei', name: 'Drei gleiche', regel: 'drei gleiche Formen zu sehen sind',
    *ablauf(s) {
      yield* folge([2400, 2100, 1900, 1600][s], (an) => {
        const n = [6, 8, 10, 12][s], k = misch(Z.FORMEN);
        // höchstens zwei von jeder Form, bei "an" genau eine Form dreimal
        const vorrat = misch([...k.slice(1), ...k.slice(1)]);
        const arten = an ? [k[0], k[0], k[0]] : [k[0], k[0]];
        return formenBild([...arten, ...vorrat].slice(0, n), s);
      }, [0, 4]);
    },
    male: maleFormen,
  },
  {
    id: 'fuenf', name: 'Fünf gleiche', regel: 'fünf gleiche Formen beisammen sind',
    *ablauf(s) {
      const takt = [750, 600, 480, 370][s], arten = [2, 3, 4, 5][s];
      for (;;) {
        // Formen kommen einzeln dazu, bis eine Sorte fünfmal da ist
        const sorten = misch(Z.FORMEN).slice(0, arten), zaehl = {};
        const platz = plaetze(24), farbe = Object.fromEntries(sorten.map((a) => [a, aus(FARBEN)]));
        let formen = [];
        for (const p of platz) {
          const art = aus(sorten);
          zaehl[art] = (zaehl[art] || 0) + 1;
          formen = [...formen, { ...p, art, farbe: s < 2 ? farbe[art] : aus(FARBEN), dreh: 0 }];
          const an = zaehl[art] === 5;
          yield { formen, an, dauer: an ? takt * 3 : takt };
          if (an) break;
        }
      }
    },
    male: maleFormen,
  },
  {
    id: 'verschieden', name: 'Fünf verschiedene', regel: 'fünf verschiedene Formen zu sehen sind',
    *ablauf(s) {
      yield* folge([2400, 2100, 1900, 1600][s], (an) => {
        const n = [6, 7, 9, 11][s], k = misch(Z.FORMEN).slice(0, an ? 5 : 5 - zahl(1, s < 2 ? 2 : 1));
        const arten = [...k];
        while (arten.length < n) arten.push(aus(k));
        return formenBild(arten, s);
      }, [0, 4]);
    },
    male: maleFormen,
  },
  {
    id: 'hauptstadt', name: 'Hauptstädte', regel: 'die Hauptstadt zum Land gehört',
    *ablauf(s) {
      const pool = LAENDER.slice(0, [24, 44, 99, 99][s]);
      yield* folge([2600, 2200, 1900, 1600][s], (an) => {
        const l = aus(pool);
        const falsch = zufall() < [0.15, 0.4, 0.6, 0.75][s] ? l[2] : aus(pool.filter((x) => x !== l))[1];
        return { land: l[0], stadt: an ? l[1] : falsch, haupt: l[1], key: l[0] };
      }, [0, 4]);
    },
    male(g, b) {
      Z.text(g, b.stadt, 75, 36, 24);
      g.fillStyle = Z.LINIE; g.fillRect(60, 53, 30, 0.8);
      Z.text(g, b.land, 75, 71, 17, '#B9CDBF');
    },
    grund: (b) => `Hauptstadt von ${{ Schweiz: 'der Schweiz', Slowakei: 'der Slowakei', Türkei: 'der Türkei', Ukraine: 'der Ukraine', Mongolei: 'der Mongolei', Niederlande: 'den Niederlanden', Philippinen: 'den Philippinen', USA: 'den USA', Irak: 'dem Irak', Iran: 'dem Iran', Senegal: 'dem Senegal' }[b.land] || b.land} ist ${b.haupt}`,
  },
  {
    id: 'rechnen', name: 'Rechnung', regel: 'die Rechnung stimmt',
    *ablauf(s) {
      yield* folge([2400, 2200, 2100, 1900][s], (an) => {
        let a, b, op = aus([['+', '−'], ['+', '−', '×'], ['+', '−', '×', '×'], ['×', '×', '+', '−', ':']][s]), e;
        const max = [12, 40, 90, 400][s];
        if (op === '×') { a = zahl(2, [9, 9, 12, 19][s]); b = zahl(3, 9); e = a * b; }
        else if (op === ':') { b = zahl(3, 12); e = zahl(4, 15); a = b * e; }
        else { a = zahl(2, max); b = zahl(2, max); if (op === '−' && b > a) [a, b] = [b, a]; e = op === '+' ? a + b : a - b; }
        let zeigt = e;
        while (!an && (zeigt === e || zeigt < 0)) zeigt = e + aus(s === 0 ? [-3, -2, -1, 1, 2, 3] : [-10, -2, -1, 1, 2, 10]);
        return { a, b, op, e, zeigt, key: `${a}${op}${b}` };
      }, [0, 4]);
    },
    male: (g, b) => Z.text(g, `${b.a} ${b.op} ${b.b} = ${b.zeigt}`, 75, 50, 26),
    grund: (b) => `${b.a} ${b.op} ${b.b} = ${b.e}`,
  },
  {
    id: 'prim', name: 'Primzahl', regel: 'eine Primzahl erscheint',
    *ablauf(s) {
      const [von, bis] = [[2, 20], [1, 50], [10, 100], [50, 250]][s];
      const alle = Array.from({ length: bis - von + 1 }, (_, i) => von + i);
      const prim = alle.filter(istPrim), rest = alle.filter((n) => !istPrim(n));
      const knifflig = rest.filter((n) => n % 2 && n % 5);
      yield* folge([1700, 1500, 1300, 1200][s], (an) => {
        const n = aus(an ? prim : zufall() < [0, 0.4, 0.6, 0.85][s] ? knifflig : rest);
        return { n, key: n };
      });
    },
    male: (g, b) => Z.text(g, String(b.n), 75, 50, 54),
    grund: (b) => b.an ? `${b.n} ist eine Primzahl` : b.n === 1 ? '1 ist keine Primzahl' : `${b.n} = ${teiler(b.n)} × ${b.n / teiler(b.n)}`,
  },
  {
    id: 'countdown', name: 'Countdown', regel: 'der Countdown bei null ist',
    *ablauf(s) {
      const start = zahl(5, 9), takt = [1000, 1000, 1000, zahl(650, 1350)][s];
      const sichtbarBis = [1, 3, start - 2, start - 1][s];
      for (let n = start; n > 0; n--) yield { n, an: false, dauer: takt, zeigt: n >= sichtbarBis, offen: n * takt };
      yield { n: 0, an: true, dauer: 6000, zeigt: s === 0, ende: true };
    },
    male(g, b, ms, fertig) {
      if (b.zeigt || fertig) Z.text(g, String(b.n), 75, 50, 70);
      else [55, 75, 95].forEach((x) => Z.kreis(g, x, 50, 3.4, Z.LINIE));
    },
    grund: (b, ms) => {
      const s = (Math.abs(b.an ? ms : b.offen - ms) / 1000).toFixed(2).replace('.', ',');
      return b.an ? `${s} Sekunden nach null` : `${s} Sekunden zu früh`;
    },
  },
  {
    id: 'ttt', name: 'Tic-Tac-Toe', regel: 'drei in einer Reihe stehen',
    *ablauf(s) {
      const takt = [1000, 800, 620, 470][s];
      for (;;) {
        const feld = Array(9).fill('');
        const zuege = misch([0, 1, 2, 3, 4, 5, 6, 7, 8]);
        for (let i = 0; i < 9; i++) {
          feld[zuege[i]] = 'XO'[i % 2];
          const an = !!dreier(feld);
          yield { feld: [...feld], neu: zuege[i], an, dauer: an ? takt * 2.5 : takt };
          if (an) break;
        }
      }
    },
    male(g, b, ms, fertig) {
      const z = 29, x0 = 75 - z * 1.5, y0 = 50 - z * 1.5;
      g.strokeStyle = Z.LINIE; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath();
      for (const i of [1, 2]) { g.moveTo(x0 + i * z, y0); g.lineTo(x0 + i * z, y0 + 3 * z); g.moveTo(x0, y0 + i * z); g.lineTo(x0 + 3 * z, y0 + i * z); }
      g.stroke(); g.lineWidth = 4;
      const m = (i) => [x0 + (i % 3 + 0.5) * z, y0 + (Math.floor(i / 3) + 0.5) * z];
      b.feld.forEach((f, i) => {
        if (!f) return;
        const [x, y] = m(i), q = 8.5;
        g.strokeStyle = f === 'X' ? '#FF9430' : '#4CD0D8'; g.beginPath();
        if (f === 'X') { g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); } else g.arc(x, y, q + 0.6, 0, 7);
        g.stroke();
      });
      const d = fertig && dreier(b.feld);
      if (d) { g.strokeStyle = Z.KREIDE; g.lineWidth = 2; g.beginPath(); g.moveTo(...m(d[0])); g.lineTo(...m(d[2])); g.stroke(); }
    },
  },
  {
    id: 'maus', name: 'Maus und Käse', regel: 'die Maus zum Käse kommt',
    *ablauf(s) {
      yield* folge([4000, 4500, 5000, 5000][s], (an) => {
        const lab = new Labyrinth(...[[5, 3], [6, 4], [8, 5], [10, 6]][s]);
        const a = zahl(0, lab.rows - 1) * lab.cols, z = (zahl(0, lab.rows - 1) + 1) * lab.cols - 1;
        const weg = lab.weg(a, z);
        if (!an) { const i = zahl(1, weg.length - 1); lab.setze(weg[i - 1], weg[i], false); }
        return { lab, a, z, weg: an ? weg : null };
      }, [0, 3]);
    },
    male(g, b, ms, fertig) {
      Z.labyrinth(g, b.lab);
      if (fertig && b.weg) Z.wegLinie(g, b.lab, b.weg, '#FF9430');
      const { z, mitte } = Z.labMass(b.lab);
      Z.maus(g, ...mitte(b.a), z * 0.34); Z.kaese(g, ...mitte(b.z), z * 0.32);
    },
  },
  {
    id: 'wechsel', name: 'Wechselndes Labyrinth', regel: 'der Weg zum Käse frei wird',
    *ablauf(s) {
      const takt = [1300, 1100, 900, 700][s];
      const lab = new Labyrinth(...[[5, 3], [6, 4], [7, 5], [9, 6]][s]);
      const a = zahl(0, lab.rows - 1) * lab.cols, z = (zahl(0, lab.rows - 1) + 1) * lab.cols - 1;
      const kanten = lab.kanten();
      const sperren = () => { for (let w; (w = lab.weg(a, z));) { const i = zahl(1, w.length - 1); lab.setze(w[i - 1], w[i], false); } };
      sperren();
      for (let i = 0; i < 2 && lab.billigster(a, z).waende.length < 2; i++) { const { weg } = lab.billigster(a, z), j = zahl(1, weg.length - 1); lab.setze(weg[j - 1], weg[j], false); }
      yield { lab: lab.kopie(), a, z, an: false, dauer: takt };
      for (;;) {
        for (let schritt = 0, mind = zahl(1, 5), weg = null; !weg; schritt++) {
          let k;
          if (schritt >= mind && zufall() < 0.6) { k = aus(lab.billigster(a, z).waende); lab.setze(...k, true); }
          else {
            k = aus(kanten); lab.setze(...k, !lab.offen(...k));
            if (schritt < mind && lab.weg(a, z)) lab.setze(...k, !lab.offen(...k));
          }
          weg = lab.weg(a, z);
          yield { lab: lab.kopie(), a, z, weg, neu: k, an: !!weg, dauer: weg ? takt * 3 : takt };
        }
        sperren();
        yield { lab: lab.kopie(), a, z, an: false, dauer: takt };
      }
    },
    male(g, b, ms, fertig) {
      Z.labyrinth(g, b.lab, ms < 250 ? b.neu : null);
      if (fertig && b.weg) Z.wegLinie(g, b.lab, b.weg, '#FF9430');
      const { z, mitte } = Z.labMass(b.lab);
      Z.maus(g, ...mitte(b.a), z * 0.34); Z.kaese(g, ...mitte(b.z), z * 0.32);
    },
  },
  {
    id: 'punkt', name: 'Blauer Punkt', regel: 'der blaue Punkt im Ziel ist',
    *ablauf(s) {
      const takt = [420, 350, 290, 230][s];
      const farben = ['#4C9BFF', '#FF5A4D', '#FFD338', '#3FCB74', '#C07BFF'].slice(0, [2, 3, 4, 5][s]);
      for (;;) {
        const lab = new Labyrinth(...[[5, 3], [6, 4], [7, 5], [8, 5]][s]);
        const ziel = lab.n - 1 - zahl(0, lab.rows - 1) * lab.cols;
        const weit = Array.from({ length: lab.n }, (_, c) => c).filter((c) => lab.weg(c, ziel).length > 4);
        const p = farben.map(() => ({ c: aus(weit), alt: -1 }));
        let blauDa = false;
        while (!blauDa) {
          const von = p.map((q) => q.c);
          for (const q of p) {
            const nb = lab.nachbarn(q.c).filter((x) => lab.offen(q.c, x));
            const vor = nb.filter((x) => x !== q.alt);
            const c = q.c !== ziel && zufall() < 0.55 ? lab.weg(q.c, ziel)[1] : aus(vor.length ? vor : nb);
            q.alt = q.c; q.c = c;
          }
          yield { lab, ziel, farben, von, nach: p.map((q) => q.c), an: false, dauer: takt };
          blauDa = p[0].c === ziel;
        }
        const nach = p.map((q) => q.c);
        yield { lab, ziel, farben, von: nach, nach, an: true, dauer: 1700 };
      }
    },
    male(g, b, ms) {
      const { z, mitte } = Z.labMass(b.lab), [zx, zy] = mitte(b.ziel);
      g.fillStyle = '#3A5148'; g.fillRect(zx - z / 2, zy - z / 2, z, z);
      Z.labyrinth(g, b.lab);
      const t = Math.min(1, ms / b.dauer);
      for (let i = b.farben.length - 1; i >= 0; i--) {
        const [ax, ay] = mitte(b.von[i]), [bx, by] = mitte(b.nach[i]);
        Z.kreis(g, ax + (bx - ax) * t, ay + (by - ay) * t, z * 0.25, b.farben[i]);
      }
    },
  },
];

const REIHEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export function dreier(f) { return REIHEN.find(([a, b, c]) => f[a] && f[a] === f[b] && f[a] === f[c]) || null; }

// Macht aus einem Ablauf eine Zeitleiste, die man zu jedem Zeitpunkt abfragen kann.
export class Runde {
  constructor(spiel, stufe, saat = neueSaat()) {
    this.zufall = ausSaat(saat);
    this.spiel = spiel; this.quelle = spiel.ablauf(stufe); this.bilder = []; this.ende = 0; this.zuEnde = false;
  }
  bei(t) {
    while (t >= this.ende && !this.zuEnde) {
      const { value, done } = mit(this.zufall, () => this.quelle.next());
      if (done) { this.zuEnde = true; break; }
      this.bilder.push({ ...value, start: this.ende, bis: this.ende + value.dauer });
      this.ende += value.dauer;
    }
    for (let i = this.bilder.length - 1; i >= 0; i--) if (t >= this.bilder[i].start) return this.bilder[i];
    return this.bilder[0];
  }
  // Wie oft war Drücken schon möglich, ohne dass jemand gedrückt hat?
  verpasst(t) { return this.bilder.filter((b) => b.an && b.bis <= t).length; }
  vorbei(t) { this.bei(t); return this.zuEnde && t >= this.ende; }
  // Wer kurz nach dem Bildwechsel drückt, hat noch auf das alte Bild reagiert.
  urteil(t, nachsicht = 180) {
    const b = this.bei(t);
    if (b.an) return { richtig: true, bild: b, ms: t - b.start };
    const v = t > nachsicht && this.bei(t - nachsicht);
    if (v && v.an) return { richtig: true, bild: v, ms: v.dauer };
    return { richtig: false, bild: b, ms: t - b.start };
  }
}
