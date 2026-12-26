import { SPIELE, Runde, misch } from './spiele.js';
import { B, H } from './zeichnen.js';
import { FIGUREN, NAMEN, SPRUCH, gesicht, spruch } from './figuren.js';
import { beckenSvg, ENTE, WELLE, grund, effekt } from './becken.js';
import { neueSaat } from './zufall.js';
import * as Netz from './netz.js';
import * as Ton from './ton.js';

const $ = (s, w = document) => w.querySelector(s);
const RUNDEN = 5, SCHNELL = 6;
const INTRO = 3200, PAUSE = 2200, GEDULD = 1500;
// Alle an einem Laptop: welche Buchstaben gelten bei 2, 3 und 4 Leuten
const BUCHSTABEN = { 2: 'al', 3: 'agl', 4: 'adjl' };
// Alle an einem Handy: wer sitzt oben
const OBEN = { 2: [1], 3: [1, 2], 4: [2, 3] };
const minus = (n) => String(n).replace('-', '−');

// ---------- Einstellungen ----------
const wahl = { modus: 'raum', leute: 2, stufe: 0, ton: true, spiele: SPIELE.map((s) => s.id) };
try { Object.assign(wahl, JSON.parse(localStorage.getItem('reaktor') || '{}')); } catch { /* Standard bleibt */ }
if (!['raum', 'tisch'].includes(wahl.modus)) wahl.modus = 'raum';
if (![2, 3, 4].includes(wahl.leute)) wahl.leute = 2;
if (![0, 1, 2, 3].includes(wahl.stufe)) wahl.stufe = 0;
if (!Array.isArray(wahl.spiele)) wahl.spiele = SPIELE.map((s) => s.id);
const merke = () => { try { localStorage.setItem('reaktor', JSON.stringify(wahl)); } catch { /* egal */ } };

// ---------- Zeichnen ----------
function male(cv, spiel, bild, ms, fertig) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  if (!w || !h) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (bild.flaeche) { g.fillStyle = bild.flaeche; g.fillRect(0, 0, w, h); } else grund(g, w, h);
  let k = Math.min((w * 0.96) / B, (h * 0.95) / H);
  if (bild.frisch && ms < 90 && !fertig) k *= 0.93 + 0.07 * (ms / 90);
  g.setTransform(k, 0, 0, k, (w - k * B) / 2, (h - k * H) / 2);
  spiel.male(g, bild, ms, fertig);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function passeAn(cv) {
  const d = Math.min(window.devicePixelRatio || 1, 3), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}

// ---------- Raum ----------
// raum: null (alle an einem Gerät), sonst das Objekt aus netz.js.
// dabei: Liste der belegten Plätze, laeuftSchon: Partie im Gang, während man dazukommt
let raum = null, dabei = [], laeuftSchon = false, verbindet = false;
const chef = () => !raum || raum.leitet;
const melde = (s = '') => { $('#meldung').textContent = s; };
const GRUND = {
  fehlt: 'Diesen Raum gibt es nicht. Prüft den Code, und ob das andere Handy den Raum noch offen hat.',
  voll: 'In diesem Raum sind schon acht Leute.',
  alt: 'Eure Handys haben verschiedene Fassungen des Spiels. Ladet die Seite auf beiden neu.',
  zu: 'Der Raum wurde geschlossen.',
  weg: 'Die Verbindung zum Raum ist abgebrochen. Mit demselben Code kommst du wieder hinein.',
  netz: 'Es kommt keine Verbindung zustande. Prüft das Internet und versucht es noch einmal.',
};

async function oeffneRaum() {
  if (raum || verbindet) return;
  verbindet = true; melde('Der Raum wird geöffnet.'); zeigeMenue();
  try {
    raum = await Netz.oeffne({ nachricht: vomGast, wechsel: sitzWechsel });
    dabei = raum.da(); melde();
  } catch { melde(GRUND.netz); }
  verbindet = false; zeigeMenue();
}
async function trittBei(code) {
  if (raum || verbindet) return;
  verbindet = true; melde('Verbindung wird aufgebaut.'); zeigeMenue();
  const ende = (grund) => {
    raum = null; verbindet = false; laeuftSchon = false;
    history.replaceState(null, '', location.pathname + location.search);
    schliesseFeld(); melde(GRUND[grund] || GRUND.netz); zeigeMenue();
  };
  try {
    const r = await Netz.tritt(code, {
      ende,
      nachricht: vomChef,
      status(s) {
        if (s === 'verbunden') { raum = r; verbindet = false; melde(); history.replaceState(null, '', `#${code}`); }
        feld.classList.toggle('sucht', s === 'sucht');
        if (s === 'sucht') { melde('Verbindung verloren, wird neu aufgebaut.'); if (!feld.hidden) satz('Verbindung verloren, wird neu aufgebaut'); }
      },
    });
  } catch { ende('netz'); }
}
function verlasseRaum() {
  raum?.schliesse(); raum = null; dabei = []; laeuftSchon = false;
  history.replaceState(null, '', location.pathname + location.search);
  schliesseFeld(); melde(); zeigeMenue();
}

// Leitendes Handy: Leute kommen und gehen
const laeuft = () => partie.phase && partie.phase !== 'menue';
function sitzWechsel(i, neu) {
  if (!raum) return;
  if (laeuft()) {
    if (raum.sitze[i]?.da && (neu || partie.punkte[i] == null)) partie.punkte[i] = 0;
    if (partie.frage && !raum.aktiv().includes(i)) antwort(i);
  } else raum.raeumeAuf();
  dabei = raum.da();
  for (const n of dabei) raum.an(n, { k: 'raum', du: n, da: dabei, laeuft: !!laeuft() });
  if (laeuft()) zeigeChips(); else zeigeMenue();
  // Wer (wieder) dazukommt, bekommt den Stand sofort, außer mitten in einer Runde
  if (neu !== undefined && laeuft() && partie.phase !== 'laeuft') raum.an(i, { k: 'lage', ...Object.fromEntries(LAGE.map((k) => [k, partie[k]])) });
}
function vomGast(i, m) {
  if (!raum || partie.phase !== 'laeuft' || m.saat !== partie.saat) return;
  if (m.k === 'druck' && Number.isFinite(m.t) && m.t >= 0) gedrueckt(i, m.t);
  if (m.k === 'nein') antwort(i);
}
// Mitspielendes Handy: was das leitende Handy sagt, gilt
function vomChef(m) {
  if (m.k === 'raum') { dabei = m.da; laeuftSchon = m.laeuft && feld.hidden; zeigeMenue(); if (!feld.hidden) zeigeChips(); }
  if (m.k === 'lage') { laeuftSchon = false; anwenden(m); }
  if (m.k === 'frage' && m.saat === partie.saat) partie.grenze = Math.min(partie.grenze ?? Infinity, m.t);
}

// ---------- Menü ----------
const werBox = $('.wer'), liste = $('.liste');
const kappe = (i, mehr = '') => `<span class="kappe">${gesicht(i)}${mehr}</span>`;
$('.wasser').innerHTML = WELLE + beckenSvg();
$('.ente').innerHTML = ENTE;
$('.ente').onclick = () => { if (wahl.ton) { Ton.wecke(); Ton.quak(); } const e = $('.ente'); e.classList.remove('huepft'); void e.offsetWidth; e.classList.add('huepft'); };
// Die Figuren stehen auf den Brennstäben: ohne Raum alle acht, im Raum nur, wer da ist
let imBecken = '';
function fuelleBecken(wer, ich) {
  const neu = JSON.stringify([wer, ich]);
  if (neu === imBecken) return;
  const vorher = new Set([...$('#dabei').children].map((e) => +e.dataset.i));
  imBecken = neu;
  const hinten = wer.length > 4 ? wer.filter((_, n) => n % 2) : [], vorn = wer.filter((i) => !hinten.includes(i));
  const breit = (i) => wer.indexOf(i) - (wer.length - 1) / 2;
  const reihe = (l, y) => l.map((i, n) => `<div class="stab${vorher.has(i) ? '' : ' neu'}" data-i="${i}" style="--xb:${breit(i)};--x:${n - (l.length - 1) / 2 + (y ? 0.25 : hinten.length ? -0.25 : 0)};--y:${y};--t:${2.6 + ((i * 7) % 5) * 0.35}s;--nr:${n}"><div class="heb"><div class="taste t${i}">${kappe(i, `<b>${NAMEN[i]}</b>${i === ich ? '<small>du</small>' : ''}`)}</div><i class="stange"></i></div></div>`).join('');
  $('#dabei').innerHTML = reihe(hinten, 1) + reihe(vorn, 0);
}
$('#dabei').onclick = (e) => {
  const t = e.target.closest('.taste'); if (!t) return;
  const art = Math.random() < 0.5 ? 'gut' : 'schlecht';
  t.classList.remove('gut', 'schlecht'); void t.offsetWidth; t.classList.add(art);
  if (wahl.ton) { Ton.wecke(); Ton.stimme(+e.target.closest('.stab').dataset.i); }
  setTimeout(() => t.classList.remove(art), 1100);
};
NAMEN.slice(0, 4).forEach((n, i) => {
  const b = document.createElement('button');
  b.className = `taste t${i}`; b.innerHTML = kappe(i, `<b>${n}</b>`);
  b.onclick = () => { wahl.leute = i < 2 ? 2 : wahl.leute > i ? i : i + 1; zeigeMenue(); };
  werBox.append(b);
});
document.querySelectorAll('[name=stufe]').forEach((r) => { r.onchange = () => { wahl.stufe = +r.value; zeigeMenue(); }; });
document.querySelectorAll('[name=modus]').forEach((r) => { r.onchange = () => { wahl.modus = r.value; melde(); zeigeMenue(); }; });
$('#ton').onchange = (e) => { wahl.ton = e.target.checked; merke(); };
SPIELE.forEach((s) => {
  const b = document.createElement('button');
  b.className = 'wahl'; b.dataset.id = s.id; b.title = `Drücken, wenn ${s.regel}`;
  b.innerHTML = `<canvas width="450" height="300"></canvas><span>${s.name}</span>`;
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
const link = () => `${location.origin}${location.pathname}#${raum.code}`;
let qrFuer = null;
async function maleQr() {
  if (!raum?.leitet || qrFuer === raum.code) return;
  qrFuer = raum.code;
  const { default: qrcode } = await import('../lib/qrcode.mjs');
  if (!raum) return;
  const q = qrcode(0, 'M'); q.addData(link()); q.make();
  const cv = $('#qr'), n = q.getModuleCount(), rand = 3, z = 8, g = cv.getContext('2d');
  cv.width = cv.height = (n + rand * 2) * z;
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#16241E';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + rand) * z, (y + rand) * z, z, z);
}
$('#alle').onclick = () => { wahl.spiele = wahl.spiele.length ? [] : SPIELE.map((s) => s.id); zeigeMenue(); };
$('#oeffnen').onclick = oeffneRaum;
$('#beitritt').onsubmit = (e) => {
  e.preventDefault();
  const c = Netz.alsCode($('#code').value);
  if (c) { $('#code').blur(); trittBei(c); } else melde('Der Code hat vier Buchstaben, ohne Vokale. Er steht auf dem Handy, das den Raum geöffnet hat.');
};
$('#verlassen').onclick = verlasseRaum;
$('#teilen').onclick = async () => {
  try {
    if (navigator.share) return await navigator.share({ title: 'Kernschmackes', text: `Spiel mit, Raum ${raum.code}`, url: link() });
    await navigator.clipboard.writeText(link()); melde('Der Link ist kopiert.');
  } catch (e) { if (e.name !== 'AbortError') melde(link()); }
};
function zeigeMenue() {
  const online = wahl.modus === 'raum' || !!raum, gast = !!raum && !raum.leitet;
  document.querySelectorAll('[name=modus]').forEach((r) => { r.checked = r.value === (online ? 'raum' : 'tisch'); });
  $('.modus').hidden = $('.regel').hidden = !!raum;
  $('#ohne-raum').hidden = !online || !!raum;
  $('#oeffnen').disabled = verbindet; $('#beitritt button').disabled = verbindet;
  $('#im-raum').hidden = !raum;
  $('#am-tisch').hidden = online;
  $('#start').hidden = online && (!raum || gast);
  $('.auswahl').hidden = online && (!raum || gast);
  fuelleBecken(raum ? dabei : [0, 1, 2, 3, 4, 5, 6, 7], raum ? raum.ich : -1);
  $('#menue').classList.toggle('drin', !!raum);
  $('#menue').classList.toggle('voll', !!raum && dabei.length > 4);
  if (raum) {
    $('.einladung').classList.toggle('gast', gast);
    $('#raum-text').textContent = gast ? `Du bist ${NAMEN[raum.ich]}, im Raum` : 'Bild scannen oder Code eingeben';
    $('#raum-code').textContent = raum.code;
    $('#qr').hidden = $('#teilen').hidden = gast;
    $('#warte').textContent = gast ? (laeuftSchon ? 'Die Partie läuft schon. Bei der nächsten Runde bist du dabei.' : `${NAMEN[0]} startet das Spiel.`)
      : dabei.length < 2 ? 'Noch planscht hier niemand außer dir.' : '';
    $('#verlassen').textContent = gast ? 'Raum verlassen' : 'Raum schließen';
    maleQr();
  }
  [...werBox.children].forEach((b, i) => b.setAttribute('aria-pressed', i < wahl.leute));
  $(`[name=stufe][value="${wahl.stufe}"]`).checked = true;
  $('#ton').checked = wahl.ton;
  [...liste.children].forEach((b) => b.setAttribute('aria-pressed', wahl.spiele.includes(b.dataset.id)));
  const n = wahl.spiele.length, allein = !!raum && dabei.length < 2;
  $('#alle').textContent = n ? 'Alle abwählen' : 'Alle auswählen';
  $('#schnell').disabled = allein;
  $('#eigenes').disabled = !n || allein;
  $('#eigenes').textContent = !n ? 'Mindestens ein Minispiel auswählen' : `${n} ${n === 1 ? 'Minispiel' : 'Minispiele'} spielen`;
  merke();
}

// ---------- Partie ----------
// phase: 'intro' (Regel lesen), 'laeuft' (drücken erlaubt), 'zeigen' (Ergebnis der Runde),
//        'halt' (leitendes Handy pausiert), 'schluss', 'menue'
// Das leitende Handy schickt bei jedem Wechsel die ganze Lage. So kommt jeder jederzeit wieder hinein.
export const partie = { phase: null, uhr: 0, halt: false };
const LAGE = ['phase', 'spiele', 'nr', 'rundeNr', 'sieger', 'punkte', 'stufe', 'saat', 'erg'];
const feld = $('#spiel');
let seiten = [], letzterTakt = 0, sperre = null, bilder = false;
const spielJetzt = () => SPIELE.find((s) => s.id === partie.spiele[partie.nr]);

function setze(neu) {
  Object.assign(partie, neu);
  const lage = Object.fromEntries(LAGE.map((k) => [k, partie[k]]));
  if (raum) raum.alle({ k: 'lage', ...lage });
  anwenden(lage);
}
function starte(ids, nochmal) {
  const leute = raum ? raum.da() : NAMEN.map((_, i) => i).slice(0, wahl.leute);
  partie.nochmal = nochmal;
  setze({ phase: 'intro', spiele: ids, nr: 0, rundeNr: 0, sieger: [], stufe: wahl.stufe, erg: null, punkte: NAMEN.map((_, i) => (leute.includes(i) ? 0 : null)) });
}
const ids = (l) => misch(l).map((s) => s.id);
const schnell = () => starte(ids(SPIELE).slice(0, SCHNELL), schnell);
const eigenes = () => starte(ids(SPIELE.filter((s) => wahl.spiele.includes(s.id))), eigenes);
$('#schnell').onclick = schnell;
$('#eigenes').onclick = eigenes;

const neueRunde = () => setze({ phase: 'laeuft', saat: neueSaat(), erg: null });
function weiter() {
  if (partie.rundeNr < RUNDEN) return neueRunde();
  if (partie.nr + 1 >= partie.spiele.length) return setze({ phase: 'schluss' });
  setze({ phase: 'intro', nr: partie.nr + 1, rundeNr: 0, sieger: [] });
}

// Jemand hat gedrückt. An einem Gerät steht das Ergebnis sofort fest. Im Raum fragt das leitende
// Handy erst alle, ob sie zum selben Zeitpunkt ihrer eigenen Runde schon früher gedrückt haben.
// So zählt die Reaktion und nicht die schnellere Leitung.
function gedrueckt(wer, t) {
  if (partie.phase !== 'laeuft') return;
  if (!raum) return entscheide(wer, t);
  if (partie.frage?.druck.some((d) => d.wer === wer)) return;
  frageAlle(t);
  partie.frage.druck.push({ wer, t });
  antwort(wer);
}
function frageAlle(t) {
  partie.grenze = Math.min(partie.grenze ?? Infinity, t);
  if (partie.frage) return;
  partie.frage = { druck: [], offen: new Set(raum.aktiv()), uhr: setTimeout(beschliesse, GEDULD) };
  raum.alle({ k: 'frage', saat: partie.saat, t });
}
function antwort(wer) {
  if (!partie.frage) return;
  partie.frage.offen.delete(wer);
  if (!partie.frage.offen.size) beschliesse();
}
function beschliesse() {
  if (!partie.frage || partie.phase !== 'laeuft') return;
  clearTimeout(partie.frage.uhr);
  const erster = partie.frage.druck.sort((a, b) => a.t - b.t)[0];
  if (erster) entscheide(erster.wer, erster.t); else niemand();
}
function entscheide(wer, t) {
  const { richtig } = partie.runde.urteil(t);
  const punkte = [...partie.punkte], sieger = [...partie.sieger];
  punkte[wer] = (punkte[wer] ?? 0) + (richtig ? 1 : -1);
  sieger[partie.rundeNr] = richtig ? wer : -1;
  setze({ phase: 'zeigen', erg: { wer, richtig, t }, punkte, sieger, rundeNr: partie.rundeNr + 1 });
}
function niemand() {
  const sieger = [...partie.sieger]; sieger[partie.rundeNr] = -1;
  setze({ phase: 'zeigen', erg: { wer: -1, t: partie.uhr }, sieger, rundeNr: partie.rundeNr + 1 });
}

function druecke(wer) {
  if (partie.halt || partie.phase !== 'laeuft') return;
  const t = partie.uhr + Math.min(50, performance.now() - letzterTakt);
  if (!raum) return gedrueckt(wer, t);
  if (partie.meinDruck != null || t >= (partie.grenze ?? Infinity)) return;
  partie.meinDruck = t;
  $(`.taste[data-wer="${wer}"]`, feld)?.classList.add('unten-ist');
  if (raum.leitet) gedrueckt(0, t); else raum.sende({ k: 'druck', saat: partie.saat, t });
}

// ---------- Anzeige ----------
function baueSeite(el, wer, art) {
  el.innerHTML = `<div class="glas"><canvas></canvas><div class="intro"><canvas width="450" height="300"></canvas><strong></strong><small></small></div></div>
    <p class="satz"></p><div class="tasten"></div><div class="zonen"></div>`;
  wer.forEach((i, n) => {
    const t = document.createElement('div');
    t.className = `taste t${i}`; t.dataset.wer = i;
    const k = art === 'solo' ? NAMEN[i] : art === 'tisch' ? BUCHSTABEN[wahl.leute][n].toUpperCase() : '';
    t.innerHTML = kappe(i, `${k ? `<span class="kuerzel">${k}</span>` : ''}<span class="punkte">0</span>`);
    $('.tasten', el).append(t);
    const z = document.createElement('button');
    z.setAttribute('aria-label', `${NAMEN[i]} drückt`);
    z.addEventListener('pointerdown', (e) => { e.preventDefault(); druecke(i); });
    z.addEventListener('click', (e) => { if (e.detail === 0) druecke(i); });
    $('.zonen', el).append(z);
  });
  return { el, cv: $('.glas > canvas', el), satz: $('.satz', el), intro: $('.intro', el) };
}
function oeffneFeld() {
  const tisch = !raum && matchMedia('(pointer: fine)').matches, art = raum ? 'solo' : tisch ? 'tisch' : 'handy';
  const alle = raum ? [raum.ich] : NAMEN.map((_, i) => i).slice(0, wahl.leute), oben = raum || tisch ? [] : OBEN[wahl.leute];
  feld.classList.toggle('tisch', tisch); feld.classList.toggle('solo', !!raum);
  $('#menue').hidden = true; feld.hidden = false;
  $('.oben').innerHTML = '';
  seiten = [baueSeite($('.unten'), alle.filter((i) => !oben.includes(i)), art)];
  if (oben.length) seiten.push(baueSeite($('.oben'), oben, art));
  navigator.wakeLock?.request('screen').then((s) => { sperre = s; }).catch(() => {});
  if (art === 'handy') document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {});
  letzterTakt = performance.now();
  if (!bilder) { bilder = true; requestAnimationFrame(takt); }
}
function schliesseFeld() {
  partie.phase = null; partie.halt = false;
  clearTimeout(partie.frage?.uhr); partie.frage = null;
  sperre?.release().catch(() => {}); sperre = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (pausiert.open) pausiert.close();
  if (!feld.hidden) { feld.hidden = true; $('#menue').hidden = false; scrollTo(0, 0); }
}
const satz = (html, wer = -1) => seiten.forEach((s) => { s.satz.innerHTML = `<span>${html}</span>`; s.satz.className = `satz${wer >= 0 ? ` t${wer}` : ''}`; });
function vorhang(klein, gross, id) {
  seiten.forEach((s) => {
    const b = $('canvas', s.intro); b.hidden = !id;
    if (id) b.getContext('2d').drawImage($(`[data-id=${id}] canvas`), 0, 0);
    s.intro.hidden = !gross; $('small', s.intro).textContent = klein; $('strong', s.intro).textContent = gross; });
}

function anwenden(l) {
  LAGE.forEach((k) => { partie[k] = l[k]; });
  clearTimeout(partie.frage?.uhr);
  letzterTakt = performance.now();
  Object.assign(partie, { uhr: 0, frage: null, grenze: null, meinDruck: null, geantwortet: false });
  if (partie.phase === 'menue') { schliesseFeld(); return zeigeMenue(); }
  if (feld.hidden) oeffneFeld();
  feld.querySelectorAll('.schluss').forEach((e) => e.remove());
  feld.querySelectorAll('.taste').forEach((t) => {
    t.classList.remove('gut', 'schlecht', 'unten-ist');
    $('.punkte', t).textContent = minus(partie.punkte[t.dataset.wer] ?? 0);
  });
  feld.classList.toggle('dunkel', partie.phase === 'zeigen' && partie.erg.wer >= 0);
  const spiel = spielJetzt(), regel = `Drückt, wenn ${spiel.regel}`;
  partie.spiel = spiel;
  $('.stand').textContent = `Spiel ${partie.nr + 1} von ${partie.spiele.length}`;
  if (partie.phase === 'intro') {
    vorhang(SPRUCH[spiel.id], `${regel}!`, spiel.id); satz(`<b>${spiel.name}</b>`);
    $('#ansage').textContent = `${spiel.name}. ${regel}.`;
  } else if (partie.phase === 'halt') {
    vorhang('Pause', `${NAMEN[0]} hat das Spiel angehalten.`); satz('Gleich geht es weiter');
  } else if (partie.phase === 'laeuft') {
    vorhang('', ''); satz(`Drückt, wenn <b>${spiel.regel}</b>`);
    partie.runde = new Runde(spiel, partie.stufe, partie.saat); partie.rundeSaat = partie.saat;
  } else if (partie.phase === 'zeigen') {
    vorhang('', '');
    if (partie.rundeSaat !== partie.saat) { partie.runde = new Runde(spiel, partie.stufe, partie.saat); partie.rundeSaat = partie.saat; }
    zeigeErgebnis(spiel);
  } else if (partie.phase === 'schluss') zeigeSchluss();
  zeigeLampen(); zeigeChips();
}
function zeigeErgebnis(spiel) {
  const { wer, richtig, t } = partie.erg;
  if (wer < 0) {
    partie.runde.bei(t);
    const b = partie.runde.bilder.filter((x) => x.an && x.bis <= t).pop() || partie.runde.bei(t);
    partie.standbild = { bild: b, ms: b.dauer };
    return satz(`<b>${spruch(-1, false, partie.saat)}</b>`);
  }
  const u = partie.runde.urteil(t), ich = raum && wer === raum.ich;
  partie.standbild = { bild: u.bild, ms: u.ms };
  $(`.taste[data-wer="${wer}"]`, feld)?.classList.add(richtig ? 'gut' : 'schlecht');
  if (wahl.ton) { if (richtig) Ton.richtig(wer); else Ton.falsch(!raum || ich); }
  const grund = spiel.grund?.(u.bild, u.ms);
  satz(`<b>${spruch(wer, richtig, partie.saat)}</b>${grund ? ` ${grund}.` : ''}`, wer);
}
function zeigeLampen() {
  $('.lampen').innerHTML = partie.phase === 'schluss' ? '' : Array.from({ length: RUNDEN }, (_, i) => {
    const w = partie.sieger[i];
    return `<i class="${w >= 0 ? `voll t${w}` : w === -1 ? 'leer' : i === partie.rundeNr ? 'jetzt' : ''}"></i>`;
  }).join('');
}
// Im Raum: Punkte aller Leute, damit jeder den Stand sieht
function zeigeChips() {
  $('.chips').hidden = !raum || partie.phase === 'schluss';
  if (!raum || !partie.punkte) return;
  $('.chips').innerHTML = partie.punkte.map((p, i) => (p == null ? '' :
    `<span class="chip t${i}${dabei.includes(i) ? '' : ' weg'}${i === raum.ich ? ' ich' : ''}" aria-label="${NAMEN[i]} ${p}">${minus(p)}</span>`)).join('');
}
function zeigeSchluss() {
  if (wahl.ton) Ton.ende();
  $('.stand').textContent = 'Endstand'; vorhang('', '');
  const rang = partie.punkte.map((p, i) => ({ p, i })).filter((r) => r.p != null).sort((a, b) => b.p - a.p);
  const vorn = rang.filter((r) => r.p === rang[0].p), beste = vorn.map((r) => NAMEN[r.i]);
  const titel = beste.length === rang.length && rang.length > 1 ? 'Unentschieden!' : beste.length === 1 ? `${beste[0]} räumt ab!` : `${beste.slice(0, -1).join(', ')} und ${beste.at(-1)} räumen ab!`;
  const min = rang.at(-1).p, spanne = Math.max(1, rang[0].p - min);
  $('#ansage').textContent = titel;
  seiten.forEach(({ el }) => {
    const d = document.createElement('div');
    d.className = `schluss${rang.length > 4 ? ' viele' : ''}`;
    // Treppchen: Die Höhe der Säule zeigt die Punkte, Reihenfolge wie die Plätze
    d.innerHTML = `<h2>${titel}</h2><ol>${[...rang].sort((x, y) => x.i - y.i).map((r, n) => {
      const vornDran = r.p === rang[0].p, hinten = r.p === min && !vornDran;
      return `<li class="t${r.i}${vornDran ? ' sieger' : ''}" style="--h:${((r.p - min) / spanne).toFixed(2)};--nr:${n}"><div class="taste t${r.i}${vornDran ? ' gut' : hinten ? ' schlecht' : ''}">${kappe(r.i)}</div><div class="saeule"><b>${minus(r.p)}</b></div><span>${NAMEN[r.i]}${raum?.ich === r.i ? ' (du)' : ''}</span></li>`;
    }).join('')}</ol>`;
    const unten = document.createElement('div');
    if (chef()) {
      unten.innerHTML = '<button class="los" disabled>Noch mal</button><button class="leise" disabled>Zum Menü</button>';
      const [nochmal, menue] = unten.children;
      nochmal.onclick = () => partie.nochmal();
      menue.onclick = beende;
      // kurz warten, damit ein später Schlag auf die Taste nicht gleich weiterklickt
      setTimeout(() => { nochmal.disabled = menue.disabled = false; }, 1200);
    } else unten.innerHTML = `<p>${NAMEN[0]} entscheidet, wie es weitergeht.</p>`;
    d.append(unten); el.append(d);
  });
}

function takt(jetzt) {
  if (feld.hidden || !partie.phase) { bilder = false; return; }
  requestAnimationFrame(takt);
  // Im Raum läuft die Uhr auch weiter, wenn ein Handy kurz stockt
  const dt = Math.max(0, raum ? jetzt - letzterTakt : Math.min(100, jetzt - letzterTakt)); letzterTakt = jetzt;
  if (partie.halt || partie.phase === 'schluss') return;
  partie.uhr += dt;
  if (partie.phase === 'laeuft') {
    if (raum && !partie.geantwortet && partie.grenze != null && partie.uhr >= partie.grenze) {
      partie.geantwortet = true;
      if (raum.leitet) antwort(0); else raum.sende({ k: 'nein', saat: partie.saat });
    }
    if (chef() && partie.phase === 'laeuft' && !partie.frage && (partie.runde.vorbei(partie.uhr) || partie.runde.verpasst(partie.uhr) >= 3)) {
      if (raum) frageAlle(partie.uhr); else niemand();
    }
  } else if (chef() && partie.phase === 'intro' && partie.uhr >= INTRO) neueRunde();
  else if (chef() && partie.phase === 'zeigen' && partie.uhr >= PAUSE) weiter();
  if (partie.phase === 'laeuft' || partie.phase === 'zeigen') {
    const fertig = partie.phase === 'zeigen';
    const bild = fertig ? partie.standbild.bild : partie.runde.bei(partie.uhr);
    const ms = fertig ? partie.standbild.ms : partie.uhr - bild.start;
    seiten.forEach((s) => {
      passeAn(s.cv); male(s.cv, partie.spiel, bild, ms, fertig);
      if (fertig && partie.erg.wer >= 0) effekt(s.cv.getContext('2d'), s.cv.width, s.cv.height, partie.uhr, FIGUREN[partie.erg.wer].farbe, partie.erg.richtig);
    });
  } else seiten.forEach((s) => { passeAn(s.cv); if (s.cv.width && s.cv.height) grund(s.cv.getContext('2d'), s.cv.width, s.cv.height); });
}
function beende() {
  if (!raum) { schliesseFeld(); return zeigeMenue(); }
  if (!raum.leitet) return verlasseRaum();
  raum.raeumeAuf(); dabei = raum.da();
  setze({ phase: 'menue' });
}

// ---------- Pause und Tastatur ----------
const pausiert = $('#pausiert');
function pause() {
  if (!partie.phase || pausiert.open) return;
  if (partie.phase === 'schluss') return beende();
  const gast = !chef();
  $('h2', pausiert).textContent = gast ? 'Das Spiel läuft weiter' : 'Pause';
  $('p', pausiert).textContent = gast ? `Nur ${NAMEN[0]} kann für alle anhalten.` : raum ? 'Alle anderen warten auf dich.' : '';
  $('#abbruch').textContent = gast ? 'Raum verlassen' : 'Spiel beenden';
  if (!raum) partie.halt = true;
  else if (raum.leitet) { partie.vorher = partie.phase; setze({ phase: 'halt' }); }
  pausiert.showModal();
}
$('#pause').onclick = pause;
$('#weiter').onclick = () => pausiert.close();
$('#abbruch').onclick = () => { partie.vorher = null; beende(); if (pausiert.open) pausiert.close(); };
pausiert.onclose = () => {
  partie.halt = false; letzterTakt = performance.now();
  // Im Raum beginnt die angehaltene Runde für alle von vorn
  if (raum?.leitet && partie.phase === 'halt' && partie.vorher) { if (partie.vorher === 'intro') setze({ phase: 'intro' }); else weiter(); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && chef() && partie.phase && partie.phase !== 'schluss') pause(); });
addEventListener('pagehide', (e) => { if (raum && !e.persisted) raum.schliesse(); });
addEventListener('beforeunload', (e) => { if (raum?.leitet && dabei.length > 1) e.preventDefault(); });
addEventListener('pointerdown', () => { if (wahl.ton) Ton.wecke(); }, true);
addEventListener('keydown', (e) => {
  if (feld.hidden || partie.halt || pausiert.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { e.preventDefault(); return pause(); }
  if (raum) { if (partie.phase === 'laeuft' && /^( |Enter|[a-zäöü0-9])$/i.test(e.key)) { e.preventDefault(); druecke(raum.ich); } return; }
  const i = BUCHSTABEN[wahl.leute].indexOf(e.key.toLowerCase());
  if (i >= 0) { e.preventDefault(); druecke(i); }
});
['contextmenu', 'gesturestart', 'selectstart'].forEach((n) => feld.addEventListener(n, (e) => e.preventDefault()));

const mitCode = () => { const c = Netz.alsCode(location.hash.slice(1)); if (c && !raum) { wahl.modus = 'raum'; trittBei(c); } };
zeigeMenue();
mitCode();
addEventListener('hashchange', mitCode);
Promise.all([document.fonts.load('400 20px "Bagel Fat One"'), document.fonts.load('700 20px B612')]).finally(maleVorschau);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
