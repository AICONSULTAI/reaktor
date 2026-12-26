import { SPIELE, Runde, misch } from './spiele.js';
import { B, H, GLAS } from './zeichnen.js';
import * as Ton from './ton.js';

const $ = (s, w = document) => w.querySelector(s);
const NAMEN = ['Rot', 'Blau', 'Gelb', 'Grün'];
const RUNDEN = 5, SCHNELL = 6;
const INTRO = 3200, PAUSE = 1700;
// Laptop: welche Buchstaben gelten bei 2, 3 und 4 Leuten
const BUCHSTABEN = { 2: 'al', 3: 'agl', 4: 'adjl' };
// Handy: wer sitzt oben, wer unten
const OBEN = { 2: [1], 3: [1, 2], 4: [2, 3] };

// ---------- Einstellungen ----------
const wahl = { leute: 2, stufe: 0, ton: true, spiele: SPIELE.map((s) => s.id) };
try { Object.assign(wahl, JSON.parse(localStorage.getItem('reaktor') || '{}')); } catch { /* Standard bleibt */ }
if (![2, 3, 4].includes(wahl.leute)) wahl.leute = 2;
if (![0, 1, 2, 3].includes(wahl.stufe)) wahl.stufe = 0;
if (!Array.isArray(wahl.spiele)) wahl.spiele = SPIELE.map((s) => s.id);
const merke = () => { try { localStorage.setItem('reaktor', JSON.stringify(wahl)); } catch { /* egal */ } };

// ---------- Zeichnen ----------
function male(cv, spiel, bild, ms, fertig) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  if (!w || !h) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = bild.flaeche || GLAS; g.fillRect(0, 0, w, h);
  let k = Math.min((w * 0.96) / B, (h * 0.95) / H);
  if (bild.frisch && ms < 90 && !fertig) k *= 0.93 + 0.07 * (ms / 90);
  g.setTransform(k, 0, 0, k, (w - k * B) / 2, (h - k * H) / 2);
  spiel.male(g, bild, ms, fertig);
}
function passeAn(cv) {
  const d = Math.min(window.devicePixelRatio || 1, 3), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}

// ---------- Menü ----------
const werBox = $('.wer'), liste = $('.liste');
NAMEN.forEach((n, i) => {
  const b = document.createElement('button');
  b.className = `taste t${i}`; b.textContent = n;
  b.onclick = () => { wahl.leute = i < 2 ? 2 : wahl.leute > i ? i : i + 1; zeigeMenue(); };
  werBox.append(b);
});
document.querySelectorAll('[name=stufe]').forEach((r) => { r.onchange = () => { wahl.stufe = +r.value; zeigeMenue(); }; });
$('#ton').onchange = (e) => { wahl.ton = e.target.checked; merke(); };
SPIELE.forEach((s) => {
  const b = document.createElement('button');
  b.className = 'wahl'; b.dataset.id = s.id; b.title = `Drücken, wenn ${s.regel}`;
  b.innerHTML = `<canvas width="300" height="200"></canvas><span>${s.name}</span>`;
  b.onclick = () => { wahl.spiele = wahl.spiele.includes(s.id) ? wahl.spiele.filter((x) => x !== s.id) : [...wahl.spiele, s.id]; zeigeMenue(); };
  liste.append(b);
});
function maleVorschau() {
  SPIELE.forEach((s) => {
    const r = new Runde(s, s.id === 'farbwort' ? 1 : 0);
    let t = 0;
    while (!r.bei(t).an) t = r.bei(t).bis;
    male($(`[data-id=${s.id}] canvas`), s, r.bei(t), 9999, true);
  });
}
$('#alle').onclick = () => { wahl.spiele = wahl.spiele.length ? [] : SPIELE.map((s) => s.id); zeigeMenue(); };
function zeigeMenue() {
  [...werBox.children].forEach((b, i) => b.setAttribute('aria-pressed', i < wahl.leute));
  $(`[name=stufe][value="${wahl.stufe}"]`).checked = true;
  $('#ton').checked = wahl.ton;
  [...liste.children].forEach((b) => b.setAttribute('aria-pressed', wahl.spiele.includes(b.dataset.id)));
  const n = wahl.spiele.length;
  $('#alle').textContent = n ? 'Alle abwählen' : 'Alle auswählen';
  $('#eigenes').disabled = !n;
  $('#eigenes').textContent = n ? `${n} ${n === 1 ? 'Minispiel' : 'Minispiele'} spielen` : 'Mindestens ein Minispiel auswählen';
  merke();
}
const schnell = () => starte(misch(SPIELE).slice(0, SCHNELL), schnell);
const eigenes = () => starte(misch(SPIELE.filter((s) => wahl.spiele.includes(s.id))), eigenes);
$('#schnell').onclick = schnell;
$('#eigenes').onclick = eigenes;

// ---------- Partie ----------
// phase: 'intro' (Regel lesen), 'laeuft' (drücken erlaubt), 'zeigen' (Ergebnis der Runde), 'schluss'
export const partie = { phase: null, uhr: 0, halt: false };
const feld = $('#spiel');
let seiten = [], letzterTakt = 0, sperre = null;

function baueSeite(el, wer, tisch) {
  el.innerHTML = `<div class="glas"><canvas></canvas><div class="intro"><small></small><strong></strong></div></div>
    <p class="satz"></p><div class="tasten"></div><div class="zonen"></div>`;
  wer.forEach((i, n) => {
    const t = document.createElement('div');
    t.className = `taste t${i}`; t.dataset.wer = i;
    t.innerHTML = `<span class="kuerzel">${tisch ? BUCHSTABEN[wahl.leute][n].toUpperCase() : ''}</span><span class="punkte">0</span>`;
    $('.tasten', el).append(t);
    const z = document.createElement('button');
    z.setAttribute('aria-label', `${NAMEN[i]} drückt`);
    z.addEventListener('pointerdown', (e) => { e.preventDefault(); druecke(i); });
    z.addEventListener('click', (e) => { if (e.detail === 0) druecke(i); });
    $('.zonen', el).append(z);
  });
  return { el, cv: $('canvas', el), satz: $('.satz', el), intro: $('.intro', el) };
}

function starte(spiele, nochmal) {
  if (wahl.ton) Ton.wecke();
  const tisch = matchMedia('(pointer: fine)').matches, alle = NAMEN.map((_, i) => i).slice(0, wahl.leute);
  const oben = OBEN[wahl.leute];
  feld.classList.toggle('tisch', tisch);
  $('#menue').hidden = true; feld.hidden = false;
  $('.oben').innerHTML = '';
  seiten = [baueSeite($('.unten'), tisch ? alle : alle.filter((i) => !oben.includes(i)), tisch)];
  if (!tisch) seiten.push(baueSeite($('.oben'), oben, tisch));
  Object.assign(partie, { spiele, nochmal, nr: -1, punkte: alle.map(() => 0), halt: false });
  navigator.wakeLock?.request('screen').then((s) => { sperre = s; }).catch(() => {});
  if (!tisch) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  naechstesSpiel();
  letzterTakt = performance.now();
  requestAnimationFrame(takt);
}
function wechsle(phase) { partie.phase = phase; partie.uhr = 0; }

function naechstesSpiel() {
  if (++partie.nr >= partie.spiele.length) return schluss();
  partie.spiel = partie.spiele[partie.nr]; partie.rundeNr = 0; partie.sieger = [];
  seiten.forEach((s) => {
    s.intro.hidden = false; $('small', s.intro).textContent = partie.spiel.name;
    $('strong', s.intro).textContent = `Drückt, wenn ${partie.spiel.regel}.`;
    s.satz.textContent = 'Gleich geht es los';
  });
  $('#ansage').textContent = `${partie.spiel.name}. Drückt, wenn ${partie.spiel.regel}.`;
  $('.stand').textContent = `Spiel ${partie.nr + 1} von ${partie.spiele.length}`;
  zeigeLampen(); loesche(); wechsle('intro');
}
function naechsteRunde() {
  if (partie.rundeNr >= RUNDEN) return naechstesSpiel();
  seiten.forEach((s) => { s.intro.hidden = true; s.satz.innerHTML = `<span>Drückt, wenn <b>${partie.spiel.regel}</b></span>`; });
  partie.runde = new Runde(partie.spiel, wahl.stufe);
  loesche(); zeigeLampen(); wechsle('laeuft');
}
function loesche() {
  feld.classList.remove('dunkel');
  feld.querySelectorAll('.taste').forEach((t) => t.classList.remove('gut', 'schlecht'));
}
function zeigeLampen() {
  $('.lampen').innerHTML = Array.from({ length: RUNDEN }, (_, i) => {
    const w = partie.sieger[i];
    return `<i class="${w >= 0 ? `voll t${w}` : w === -1 ? 'leer' : i === partie.rundeNr ? 'jetzt' : ''}" style="${w >= 0 ? `--f:var(--t${w})` : ''}"></i>`;
  }).join('');
}

function druecke(wer) {
  if (partie.halt || partie.phase !== 'laeuft' || wer >= wahl.leute) return;
  const t = partie.uhr + Math.min(50, performance.now() - letzterTakt);
  const u = partie.runde.urteil(t);
  partie.punkte[wer] += u.richtig ? 1 : -1;
  partie.sieger[partie.rundeNr] = u.richtig ? wer : -1;
  const taste = $(`.taste[data-wer="${wer}"]`, feld);
  taste.classList.add(u.richtig ? 'gut' : 'schlecht');
  $('.punkte', taste).textContent = String(partie.punkte[wer]).replace('-', '−');
  feld.classList.add('dunkel');
  if (wahl.ton) (u.richtig ? Ton.richtig : Ton.falsch)();
  const grund = partie.spiel.grund?.(u.bild, u.ms);
  zeige(`<b>${NAMEN[wer]} ${u.richtig ? 'war zuerst da' : 'hat falsch gedrückt'}.</b>${grund ? ` ${grund}.` : ''}`, u.bild, u.ms);
}
function zeige(satz, bild, ms) {
  seiten.forEach((s) => { s.satz.innerHTML = `<span>${satz}</span>`; });
  partie.standbild = { bild, ms };
  partie.rundeNr++; zeigeLampen(); wechsle('zeigen');
}

function takt(jetzt) {
  if (!partie.phase || partie.phase === 'schluss') return;
  const dt = Math.min(100, Math.max(0, jetzt - letzterTakt)); letzterTakt = jetzt;
  if (!partie.halt) {
    partie.uhr += dt;
    if (partie.phase === 'intro' && partie.uhr >= INTRO) naechsteRunde();
    else if (partie.phase === 'zeigen' && partie.uhr >= PAUSE) naechsteRunde();
    else if (partie.phase === 'laeuft') {
      const vorbei = partie.runde.vorbei(partie.uhr);
      if (vorbei || partie.runde.verpasst(partie.uhr) >= 3) {
        const b = partie.runde.bilder.filter((x) => x.an && x.bis <= partie.uhr).pop();
        partie.sieger[partie.rundeNr] = -1;
        zeige('Niemand hat gedrückt, kein Punkt.', b, b.dauer);
      }
    }
  }
  if (partie.phase === 'laeuft' || partie.phase === 'zeigen') {
    const fertig = partie.phase === 'zeigen';
    const bild = fertig ? partie.standbild.bild : partie.runde.bei(partie.uhr);
    const ms = fertig ? partie.standbild.ms : partie.uhr - bild.start;
    seiten.forEach((s) => { passeAn(s.cv); male(s.cv, partie.spiel, bild, ms, fertig); });
  }
  requestAnimationFrame(takt);
}

function schluss() {
  wechsle('schluss');
  if (wahl.ton) Ton.ende();
  $('.stand').textContent = 'Endstand'; $('.lampen').innerHTML = '';
  const rang = partie.punkte.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p);
  const beste = rang.filter((r) => r.p === rang[0].p).map((r) => NAMEN[r.i]);
  const titel = beste.length === 1 ? `${beste[0]} gewinnt` : beste.length === partie.punkte.length ? 'Unentschieden' : `${beste.slice(0, -1).join(', ')} und ${beste.at(-1)} gewinnen`;
  $('#ansage').textContent = titel;
  seiten.forEach(({ el }) => {
    const d = document.createElement('div');
    d.className = 'schluss';
    d.innerHTML = `<h2>${titel}</h2><ol>${rang.map((r) => `<li><i style="--f:var(--t${r.i})"></i>${NAMEN[r.i]}<b>${String(r.p).replace('-', '−')}</b></li>`).join('')}</ol>
      <div><button class="los" disabled>Noch mal</button><button class="leise" disabled>Zum Menü</button></div>`;
    const [nochmal, menue] = d.querySelectorAll('button');
    nochmal.onclick = () => partie.nochmal();
    menue.onclick = beende;
    // kurz warten, damit ein später Schlag auf die Taste nicht gleich weiterklickt
    setTimeout(() => { nochmal.disabled = menue.disabled = false; }, 1200);
    el.append(d);
  });
}
function beende() {
  partie.phase = null;
  sperre?.release().catch(() => {}); sperre = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  feld.hidden = true; $('#menue').hidden = false;
  scrollTo(0, 0);
}

// ---------- Pause und Tastatur ----------
const pausiert = $('#pausiert');
function pause() {
  if (partie.phase === 'schluss') return beende();
  if (!partie.phase || partie.halt) return;
  partie.halt = true; pausiert.showModal();
}
$('#pause').onclick = pause;
$('#weiter').onclick = () => pausiert.close();
$('#abbruch').onclick = () => { beende(); pausiert.close(); };
pausiert.onclose = () => { partie.halt = false; letzterTakt = performance.now(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && partie.phase !== 'schluss') pause(); });
addEventListener('keydown', (e) => {
  if (feld.hidden || partie.halt || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { e.preventDefault(); return pause(); }
  const i = BUCHSTABEN[wahl.leute].indexOf(e.key.toLowerCase());
  if (i >= 0) { e.preventDefault(); druecke(i); }
});
['contextmenu', 'gesturestart', 'selectstart'].forEach((n) => feld.addEventListener(n, (e) => e.preventDefault()));

zeigeMenue();
document.fonts.load('700 20px B612').finally(maleVorschau);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
