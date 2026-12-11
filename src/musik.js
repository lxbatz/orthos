// Hintergrundmusik und Jingles.
// Die Dateien liegen im Ordner Sound/. Welche Musik wo läuft:
//   - Intro-Text (Prolog):           MUSIK.intro
//   - Karten: Feld "musik" in der Kartendefinition (src/welt/*.js)
//   - Bosskampf:                     MUSIK.kampf (oder gegner.musik), Sieg: JINGLES.sieg oder gegner.siegJingle (src/ui/kampf.js)
//   - Quest abgeschlossen:           JINGLES.fanfare  (fanfare_01, über belohnung({ fanfare: true }))
//   - Neue Stufe (Levelaufstieg):    kein Jingle, sondern der Soundeffekt ton("stufe") aus src/ton.js
//   - Bossgegner besiegt:            JINGLES.sieg, MEDIAN im Finale: JINGLES.endsieg (src/ui/kampf.js, src/welt/echo.js)
//   Läuft schon ein Jingle (z. B. die Siegesfanfare oder die Glocke), warten Quest- und Stufen-Fanfare, bis er zu Ende ist.

//   - Abschluss nach dem Finale:     MUSIK.ende (src/welt/station.js)
// Alle Stücke stammen von OpenGameArt.org (CC0), Interpreten und Links in Sound/README.md und in den Credits.
// pegel gleicht die unterschiedliche Lautstärke der Aufnahmen aus (1 = unverändert).
export const MUSIK = {
  intro: { datei: "Sound/intro.mp3", pegel: 0.4 },
  station: { datei: "Sound/station.mp3", pegel: 0.9 },
  kolonios: { datei: "Sound/kolonios.ogg", pegel: 0.7 },
  orthogon: { datei: "Sound/orthogon.ogg", pegel: 1.6 },
  organon: { datei: "Sound/organon.ogg", pegel: 0.5 },
  echo: { datei: "Sound/echo.ogg", pegel: 1 },
  kampf: { datei: "Sound/kampf.ogg", pegel: 0.3 },
  endboss: { datei: "Sound/endboss.mp3", pegel: 0.6 },
  ende: { datei: "Sound/ende.ogg", pegel: 1.4 },
};

// Kurze Jingles: pausieren die Hintergrundmusik, solange sie laufen.
export const JINGLES = {
  sieg: { datei: "Sound/sieg.mp3", pegel: 1.5 },
  endsieg: { datei: "Sound/sieg_endboss.ogg", pegel: 0.9 },
};

const LAUTSTAERKE = 0.45;
const EINSTELLUNG = "orthos-ton-aus";

let stumm = false;
try { stumm = localStorage.getItem(EINSTELLUNG) === "1"; } catch { /* egal */ }

let aktuell = null;   // { id, audio }
let jingle = null;
let warteschlange = []; // Jingles, die nach dem laufenden gespielt werden
const beobachter = new Set();

function ausblenden(audio, dauer = 600) {
  const start = audio.volume;
  const t0 = performance.now();
  const schritt = (t) => {
    const anteil = Math.max(0, Math.min(1, (t - t0) / dauer)); // t von requestAnimationFrame kann vor t0 liegen
    audio.volume = start * (1 - anteil);
    if (anteil < 1) requestAnimationFrame(schritt);
    else { audio.pause(); audio.currentTime = 0; }
  };
  requestAnimationFrame(schritt);
}

function abspielen(audio) {
  audio.play().catch(() => { /* Browser erlaubt noch keinen Ton oder Datei fehlt */ });
}

/** ID der laufenden Hintergrundmusik (oder null). */
export function aktuelleMusik() {
  return aktuell?.id ?? null;
}

/**
 * Startet die Hintergrundmusik mit dieser ID (oder stoppt sie bei null).
 * sofort: true stoppt die alte Musik ohne Ausblenden.
 */
export function musik(id, { sofort = false } = {}) {
  if (aktuell?.id === id) return;
  if (aktuell && sofort) { aktuell.audio.pause(); }
  else if (aktuell) ausblenden(aktuell.audio);
  aktuell = null;
  if (!id || !MUSIK[id]) return;
  const audio = new Audio(MUSIK[id].datei);
  audio.loop = true;
  aktuell = { id, audio, pegel: MUSIK[id].pegel ?? 1 };
  audio.volume = lautstaerke();
  if (!stumm && !jingle) abspielen(audio);
}

/**
 * Spielt einen kurzen Jingle; die Hintergrundmusik pausiert so lange.
 * danach: true – läuft gerade ein Jingle, wird dieser erst zu Ende gespielt.
 * vorziehen: true – unterbricht den laufenden Jingle, aber wartende Jingles bleiben in der Schlange.
 */
export function spieleJingle(id, { danach = false, vorziehen = false } = {}) {
  if (stumm || !JINGLES[id]) return;
  if (danach && jingle) { if (!warteschlange.includes(id)) warteschlange.push(id); return; }
  jingle?.pause();
  if (!danach && !vorziehen) warteschlange = [];
  const audio = new Audio(JINGLES[id].datei);
  audio.volume = Math.min(1, (LAUTSTAERKE + 0.2) * (JINGLES[id].pegel ?? 1));
  jingle = audio;
  aktuell?.audio.pause();
  const weiter = () => {
    if (jingle !== audio) return;
    jingle = null;
    if (warteschlange.length) { spieleJingle(warteschlange.shift(), { danach: true }); return; }
    if (aktuell && !stumm) abspielen(aktuell.audio);
  };
  audio.addEventListener("ended", weiter);
  audio.addEventListener("error", weiter);
  abspielen(audio);
}

let stilleBeimHoeren = false, hoertextLaeuft = false, mikrofonAn = false;

/** Lautstärke der Hintergrundmusik aus allen Gründen zusammen (Hörtext, Mikrofon) */
function lautstaerke() {
  if (mikrofonAn) return 0;
  const basis = Math.min(1, LAUTSTAERKE * (aktuell?.pegel ?? 1));
  if (hoertextLaeuft) return stilleBeimHoeren ? 0 : basis * 0.15;
  return basis;
}

let wache = null;

/**
 * Musik leiser stellen, solange ein Hörtext läuft (in der Probeprüfung ganz still).
 * Manche Browser melden das Ende der Sprachausgabe nicht (Chrome bricht lange Texte nach etwa 15 Sekunden
 * ohne Ereignis ab). Damit die Musik danach nicht für immer leise bleibt, prüft eine Wache jede Sekunde,
 * ob die Stimme noch spricht. Für Hörtexte aus Dateien: wache: false.
 */
export function leiser(an, { wache: mitWache = true } = {}) {
  hoertextLaeuft = Boolean(an);
  clearInterval(wache);
  wache = null;
  if (hoertextLaeuft && mitWache) {
    let still = 0;
    wache = setInterval(() => {
      const s = globalThis.speechSynthesis;
      still = s && (s.speaking || s.pending) ? 0 : still + 1;
      if (still >= 3) leiser(false); // drei Sekunden Stille (auch Gong oder Piepton vorher sind kürzer)
    }, 1000);
  }
  if (aktuell) aktuell.audio.volume = lautstaerke();
}

/** Solange das Mikrofon (Stimmkristall) an ist, schweigt die Musik, damit sie nicht mitgemessen oder mit aufgenommen wird. */
export function mikrofonStille(an) {
  mikrofonAn = Boolean(an);
  if (aktuell) aktuell.audio.volume = lautstaerke();
}

/** In der Probeprüfung Hören: Während ein Hörtext läuft, schweigt die Musik ganz. */
export function stilleBeiHoertexten(an) {
  stilleBeimHoeren = Boolean(an);
}

export function istStumm() {
  return stumm;
}

export function stummSchalten(wert = !stumm) {
  stumm = wert;
  try { localStorage.setItem(EINSTELLUNG, stumm ? "1" : "0"); } catch { /* egal */ }
  if (stumm) {
    aktuell?.audio.pause();
    jingle?.pause();
    jingle = null;
    warteschlange = [];
  } else if (aktuell) {
    abspielen(aktuell.audio);
  }
  beobachter.forEach((fn) => fn(stumm));
}

export function beimStummschalten(fn) {
  beobachter.add(fn);
}

// ---------- Grollen (Erdbeben) ----------
// Tiefes Rauschen aus der Web-Audio-API (ohne Datei). Die Stärke 0–1 wird jedes Bild gesetzt.
let grollKontext = null, grollGain = null, grollStaerke = 0;

function grollenBauen() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return false;
  grollKontext = new Ctx();
  const laenge = grollKontext.sampleRate * 3;
  const puffer = grollKontext.createBuffer(1, laenge, grollKontext.sampleRate);
  const d = puffer.getChannelData(0);
  let letzter = 0;
  for (let i = 0; i < laenge; i++) {
    // braunes Rauschen: tief und dumpf
    letzter = (letzter + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = letzter * 3.5;
  }
  const quelle = grollKontext.createBufferSource();
  quelle.buffer = puffer;
  quelle.loop = true;
  const filter = grollKontext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 140;
  grollGain = grollKontext.createGain();
  grollGain.gain.value = 0;
  quelle.connect(filter).connect(grollGain).connect(grollKontext.destination);
  quelle.start();
  return true;
}

/** Stärke des Grollens (0 = still). Wird jedes Bild aufgerufen; schweigt, wenn der Ton aus ist. */
export function grollen(staerke) {
  const ziel = stumm ? 0 : Math.max(0, Math.min(1, staerke));
  if (Math.abs(ziel - grollStaerke) < 0.01) return;
  grollStaerke = ziel;
  if (!grollKontext) {
    if (ziel <= 0.01 || !grollenBauen()) return;
  }
  if (grollKontext.state === "suspended") grollKontext.resume().catch(() => { /* egal */ });
  grollGain.gain.setTargetAtTime(ziel * 0.9, grollKontext.currentTime, 0.15);
}
