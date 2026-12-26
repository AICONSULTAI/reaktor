// Raum für mehrere Handys. Das Handy, das den Raum öffnet, leitet das Spiel, alle anderen
// verbinden sich direkt mit ihm (WebRTC über PeerJS). Nachrichten sind kleine JSON-Objekte.
export const FASSUNG = 2;
export const PLAETZE = 8;
const VORSATZ = 'aic-reaktor-', ZEICHEN = 'BCDFGHJKLMNPQRSTVWXZ';
const STILLE = 9000;

let lib = null;
function hole() {
  lib ||= new Promise((ja, nein) => {
    if (window.Peer) return ja();
    const s = document.createElement('script');
    s.src = 'lib/peerjs.min.js'; s.onload = ja;
    s.onerror = () => { lib = null; s.remove(); nein(new Error('netz')); };
    document.head.append(s);
  });
  return lib;
}
const neuerPeer = (id) => (id ? new window.Peer(id, window.REAKTOR_PEER) : new window.Peer(window.REAKTOR_PEER));
const code = () => Array.from({ length: 4 }, () => ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join('');
export const alsCode = (s) => { const c = String(s).toUpperCase().replace(/[^A-Z]/g, ''); return c.length === 4 && [...c].every((x) => ZEICHEN.includes(x)) ? c : null; };

function kennung() {
  try {
    let k = sessionStorage.getItem('reaktor-kennung');
    if (!k) sessionStorage.setItem('reaktor-kennung', (k = Math.random().toString(36).slice(2)));
    return k;
  } catch { return (kennung.fest ||= Math.random().toString(36).slice(2)); }
}

// ---------- Leitendes Handy ----------
export async function oeffne({ nachricht, wechsel }) {
  await hole();
  let peer, c;
  for (let i = 0; ; i++) {
    c = code(); peer = neuerPeer(VORSATZ + c);
    try {
      await new Promise((ja, nein) => { peer.on('open', ja); peer.on('error', nein); setTimeout(() => nein(new Error('netz')), 12000); });
      break;
    } catch (e) { peer.destroy(); if (e.type !== 'unavailable-id' || i > 4) throw new Error('netz'); }
  }
  const raum = {
    leitet: true, ich: 0, code: c,
    // Platz 0 ist dieses Handy. da: verbunden, wach: Bildschirm an
    sitze: [{ da: true, wach: true }],
    an(i, m) { const v = raum.sitze[i]?.v; if (v?.open) try { v.send(m); } catch { /* Verbindung geht gerade zu */ } },
    alle(m) { for (let i = 1; i < raum.sitze.length; i++) raum.an(i, m); },
    aktiv: () => raum.sitze.flatMap((s, i) => (s && s.da && s.wach ? [i] : [])),
    da: () => raum.sitze.flatMap((s, i) => (s && s.da ? [i] : [])),
    raeumeAuf() { raum.sitze = Array.from(raum.sitze, (s) => (s && s.da ? s : null)); },
    schliesse() { clearInterval(takt); raum.alle({ k: 'zu' }); setTimeout(() => peer.destroy(), 300); },
  };
  peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch { /* nächster Versuch im Takt */ } }, 1000); });
  peer.on('error', () => {});
  peer.on('connection', (v) => {
    let i = -1;
    const weg = () => { if (i > 0 && raum.sitze[i]?.v === v && raum.sitze[i].da) { raum.sitze[i].da = false; wechsel(i); } };
    v.on('data', (m) => {
      if (!m || typeof m !== 'object') return;
      if (m.k === 'hallo') {
        const ab = (k) => { v.send({ k }); setTimeout(() => v.close(), 500); };
        if (m.fassung !== FASSUNG) return ab('alt');
        i = raum.sitze.findIndex((s, n) => n && s && s.kennung === m.kennung);
        if (i < 0) for (let n = 1; n < PLAETZE; n++) if (!raum.sitze[n]) { i = n; break; }
        if (i < 0) for (let n = 1; n < PLAETZE; n++) if (!raum.sitze[n].da) { i = n; break; }
        if (i < 0) return ab('voll');
        const alt = raum.sitze[i];
        const neu = alt?.kennung !== m.kennung;
        raum.sitze[i] = { v, kennung: String(m.kennung), da: true, wach: true, zuletzt: Date.now() };
        if (alt?.v && alt.v !== v) alt.v.close();
        return wechsel(i, neu);
      }
      const s = raum.sitze[i];
      if (i < 1 || s?.v !== v) return;
      s.zuletzt = Date.now();
      if (m.k === 'tschuess') { weg(); return v.close(); }
      if (!s.da) { s.da = true; wechsel(i); }
      if (m.k === 'wach') { s.wach = !!m.wach; return wechsel(i); }
      nachricht(i, m);
    });
    v.on('close', weg); v.on('error', weg);
  });
  const takt = setInterval(() => {
    raum.alle({ k: 'puls' });
    raum.sitze.forEach((s, i) => { if (i && s?.da && Date.now() - s.zuletzt > STILLE) { s.da = false; wechsel(i); } });
    if (peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch { /* später wieder */ }
  }, 2000);
  return raum;
}

// ---------- Mitspielendes Handy ----------
// ende(grund): 'fehlt', 'voll', 'alt', 'zu' (Raum geschlossen), 'weg' (Verbindung verloren), 'netz'
export async function tritt(c, { nachricht, ende, status }) {
  await hole();
  let peer = null, v = null, aus = false, drin = false, zuletzt = Date.now(), verloren = 0, versuche = 0;
  const raum = {
    leitet: false, ich: -1, code: c,
    sende(m) { if (v?.open) try { v.send(m); } catch { /* wird gleich neu verbunden */ } },
    schliesse() { raum.sende({ k: 'tschuess' }); stopp(); },
  };
  const stopp = () => { aus = true; clearInterval(takt); document.removeEventListener('visibilitychange', wach); const p = peer; setTimeout(() => p?.destroy(), 300); };
  const schluss = (grund) => { if (!aus) { stopp(); ende(grund); } };
  const verbinde = () => {
    peer?.destroy();
    const p = (peer = neuerPeer());
    zuletzt = Date.now();
    p.on('open', () => {
      if (p !== peer || aus) return;
      if (!drin) zuletzt = Date.now() + 7000; // Server ist da, der direkte Weg darf länger dauern
      const w = (v = p.connect(VORSATZ + c, { reliable: true, serialization: 'json' }));
      w.on('open', () => w.send({ k: 'hallo', kennung: kennung(), fassung: FASSUNG }));
      w.on('data', (m) => {
        if (w !== v || aus || !m) return;
        zuletzt = Date.now();
        if (['voll', 'alt', 'zu'].includes(m.k)) return schluss(m.k);
        if (m.k === 'puls') return raum.sende({ k: 'puls' });
        if (m.k === 'raum') { raum.ich = m.du; if (!drin || verloren) status('verbunden'); drin = true; verloren = 0; }
        nachricht(m);
      });
      w.on('close', () => { if (w === v) zuletzt = 0; });
    });
    p.on('error', (e) => {
      if (p !== peer || aus) return;
      if (!drin) return schluss(e.type === 'peer-unavailable' ? 'fehlt' : 'netz');
      zuletzt = Math.min(zuletzt, Date.now() - STILLE + 1500); // gleich noch mal versuchen
    });
  };
  const takt = setInterval(() => {
    if (document.hidden || Date.now() - zuletzt < (drin ? STILLE : 5000)) return;
    // Beim Beitreten hängt der Vermittlungsserver manchmal: bis zu dreimal neu anklopfen
    if (!drin) { if (++versuche > 3) return schluss('netz'); return verbinde(); }
    verloren ||= Date.now();
    if (Date.now() - verloren > 180000) return schluss('weg');
    status('sucht'); verbinde();
  }, 1000);
  const wach = () => {
    // Beim Aufwachen erst dem leitenden Handy Zeit für ein Lebenszeichen geben
    if (!document.hidden) zuletzt = Math.max(zuletzt, Date.now() - STILLE + 4000);
    raum.sende({ k: 'wach', wach: !document.hidden });
  };
  document.addEventListener('visibilitychange', wach);
  verbinde();
  return raum;
}
