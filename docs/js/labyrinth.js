// Rechteckiges Labyrinth. offen.r[c]: Durchgang von Zelle c nach rechts, offen.d[c]: nach unten.
import { zufall } from './zufall.js';
const wuerfel = (n) => Math.floor(zufall() * n);

export class Labyrinth {
  constructor(cols, rows) {
    this.cols = cols; this.rows = rows; this.n = cols * rows;
    this.r = Array(this.n).fill(false);
    this.d = Array(this.n).fill(false);
    // Tiefensuche: genau ein Weg zwischen je zwei Zellen
    const besucht = new Set([0]), stapel = [0];
    while (stapel.length) {
      const c = stapel[stapel.length - 1];
      const frei = this.nachbarn(c).filter((x) => !besucht.has(x));
      if (!frei.length) { stapel.pop(); continue; }
      const x = frei[wuerfel(frei.length)];
      this.setze(c, x, true);
      besucht.add(x); stapel.push(x);
    }
  }
  kopie() {
    const k = Object.create(Labyrinth.prototype);
    return Object.assign(k, this, { r: [...this.r], d: [...this.d] });
  }
  nachbarn(c) {
    const x = c % this.cols, out = [];
    if (x > 0) out.push(c - 1);
    if (x < this.cols - 1) out.push(c + 1);
    if (c >= this.cols) out.push(c - this.cols);
    if (c < this.n - this.cols) out.push(c + this.cols);
    return out;
  }
  offen(a, b) {
    const lo = Math.min(a, b);
    return Math.abs(a - b) === this.cols ? this.d[lo] : this.r[lo];
  }
  setze(a, b, wert) {
    const lo = Math.min(a, b);
    (Math.abs(a - b) === this.cols ? this.d : this.r)[lo] = wert;
  }
  kanten() {
    const out = [];
    for (let c = 0; c < this.n; c++) {
      if (c % this.cols < this.cols - 1) out.push([c, c + 1]);
      if (c < this.n - this.cols) out.push([c, c + this.cols]);
    }
    return out;
  }
  // Weg mit den wenigsten Wänden. { weg, waende }: waende = Kanten auf dem Weg, die noch zu sind.
  billigster(a, b) {
    const kosten = Array(this.n).fill(Infinity), von = Array(this.n).fill(-1);
    kosten[a] = 0;
    const dq = [a];
    while (dq.length) {
      const c = dq.shift();
      for (const x of this.nachbarn(c)) {
        const w = this.offen(c, x) ? 0 : 1;
        if (kosten[c] + w < kosten[x]) {
          kosten[x] = kosten[c] + w; von[x] = c;
          if (w) dq.push(x); else dq.unshift(x);
        }
      }
    }
    const weg = [b];
    while (weg[0] !== a) weg.unshift(von[weg[0]]);
    const waende = [];
    for (let i = 1; i < weg.length; i++) if (!this.offen(weg[i - 1], weg[i])) waende.push([weg[i - 1], weg[i]]);
    return { weg, waende };
  }
  weg(a, b) {
    const { weg, waende } = this.billigster(a, b);
    return waende.length ? null : weg;
  }
}
