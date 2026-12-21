// Kurze Soundeffekte, direkt im Browser erzeugt (Web Audio API, ohne Dateien).
// ton("klick") spielt einen Effekt. Ist der Ton im Menü ausgeschaltet, bleibt alles still.
// Alles soll nach Raumschiff klingen: Computerpiepser, Energie, Warp – keine Glocken und Saiten.
//
//   klick      Knöpfe: Zirpen einer Computerkonsole (wechselt leicht, damit es lebendig klingt)
//   richtig    Aufgabe richtig: „Bestätigt“         falsch   Aufgabe falsch: „Zugriff verweigert“
//   skalpell   Laser-Skalpell (Wissenschaft)          blitz    Energieball (Ingenieurwesen)
//   laser      Laserpistole (Taktik)                  welle    Schockwelle (Kommunikation)
//   zauber     Scanner (Hilfsmittel benutzt)
//   treffer    ein Gegner wird getroffen              besiegt  ein Gegner wird abgeschaltet
//   schaden    man wird selbst getroffen (Alarm)      herz     Energiezelle aufgenommen
//   portal     Transporter beim Reisen                stufe    Levelaufstieg
//   gameover   alle Herzen verloren: Systeme fahren herunter
//   hyperraum  Anflug: Sprung durch den Hyperraum       austritt  Rücksturz in den Normalraum (Schlag)
//   triebwerk  Landedüsen (etwa 5 Sekunden)             aufsetzen das Shuttle setzt auf
//   alarm      Warnsignal im Cockpit (Anflug auf Echo)  herzschlag Organon: dumpfer Doppelschlag
//   abschalten Finale: MEDIANs Strahl erlischt          klarwelle Finale: eine helle Welle läuft durchs System
//   funk       Finale: Funkspruch kommt herein (Knistern, dann klar)
//   bossauftritt  ein Endgegner zeigt sich: tiefer Schlag, darüber ein schiefer, steigender Klang
//   kasi       KASI, die Roboterkatze, plappert: eine Reihe kurzer, zufälliger Piepser
//   sprung     Absprung: kurzer, leiser Luftstoß        landen   Landung: weicher, dumpfer Tritt

import { istStumm } from "./musik.js";

const LAUT = 0.75;
let kontext = null, ausgang = null;

function audio() {
  if (istStumm()) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!kontext) {
    kontext = new Ctx();
    const kompressor = kontext.createDynamicsCompressor();
    ausgang = kontext.createGain();
    ausgang.gain.value = LAUT;
    ausgang.connect(kompressor).connect(kontext.destination);
  }
  if (kontext.state === "suspended") kontext.resume().catch(() => { /* erst nach einer Eingabe erlaubt */ });
  return kontext;
}

// ---------- Bausteine ----------

/** Ein Ton mit Hüllkurve. frequenz kann [start, ende] sein (Gleiten). */
function ton1(c, { typ = "sine", frequenz = 440, start = 0, dauer = 0.15, laut = 0.5, angriff = 0.005, ziel = ausgang, filter = null }) {
  const t = c.currentTime + start;
  const o = c.createOscillator();
  o.type = typ;
  const [f0, f1] = Array.isArray(frequenz) ? frequenz : [frequenz, frequenz];
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dauer);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + angriff);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  let kette = o.connect(g);
  if (filter) { const f = c.createBiquadFilter(); Object.assign(f, { type: filter.typ }); f.frequency.value = filter.frequenz; f.Q.value = filter.q ?? 1; kette = kette.connect(f); }
  kette.connect(ziel);
  o.start(t);
  o.stop(t + dauer + 0.05);
  return o;
}

let rauschPuffer = null;
/** Gefiltertes Rauschen (Wusch, Schlag). frequenz kann [start, ende] sein. */
function rauschen(c, { start = 0, dauer = 0.2, laut = 0.5, typ = "bandpass", frequenz = 1200, q = 1, angriff = 0.01 }) {
  if (!rauschPuffer) {
    rauschPuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = rauschPuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime + start;
  const q1 = c.createBufferSource();
  q1.buffer = rauschPuffer;
  const f = c.createBiquadFilter();
  f.type = typ;
  f.Q.value = q;
  const [f0, f1] = Array.isArray(frequenz) ? frequenz : [frequenz, frequenz];
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dauer);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + angriff);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  q1.connect(f).connect(g).connect(ausgang);
  q1.loop = dauer > 0.4; // der Puffer ist eine Sekunde lang
  q1.start(t, Math.random() * 0.5);
  q1.stop(t + dauer + 0.05);
}

/** FM-Ton: klingt metallisch-digital wie ein Computerpiepser. verhaeltnis = Modulator / Träger. */
function fm(c, { frequenz = 880, verhaeltnis = 2, index = 2, start = 0, dauer = 0.15, laut = 0.3, angriff = 0.004, indexEnde = null }) {
  const t = c.currentTime + start;
  const [f0, f1] = Array.isArray(frequenz) ? frequenz : [frequenz, frequenz];
  const traeger = c.createOscillator();
  const mod = c.createOscillator();
  const tiefe = c.createGain();
  traeger.frequency.setValueAtTime(f0, t);
  mod.frequency.setValueAtTime(f0 * verhaeltnis, t);
  if (f1 !== f0) {
    traeger.frequency.exponentialRampToValueAtTime(f1, t + dauer);
    mod.frequency.exponentialRampToValueAtTime(f1 * verhaeltnis, t + dauer);
  }
  tiefe.gain.setValueAtTime(f0 * index, t);
  if (indexEnde != null) tiefe.gain.exponentialRampToValueAtTime(Math.max(1, f0 * indexEnde), t + dauer);
  mod.connect(tiefe).connect(traeger.frequency);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + angriff);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  traeger.connect(g).connect(ausgang);
  traeger.start(t); mod.start(t);
  traeger.stop(t + dauer + 0.05); mod.stop(t + dauer + 0.05);
}

/** Ton mit Tremolo (schnelles Flattern der Lautstärke), z. B. für Transporter und Energie. */
function flattern(c, { typ = "sine", frequenz = 880, start = 0, dauer = 0.6, laut = 0.2, angriff = 0.1, rate = 18 }) {
  const t = c.currentTime + start;
  const o = c.createOscillator();
  o.type = typ;
  const [f0, f1] = Array.isArray(frequenz) ? frequenz : [frequenz, frequenz];
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dauer);
  const lfo = c.createOscillator(); const lg = c.createGain();
  lfo.frequency.value = rate; lg.gain.value = 0.5;
  const trem = c.createGain(); trem.gain.value = 0.5;
  lfo.connect(lg).connect(trem.gain);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + angriff);
  g.gain.setValueAtTime(laut, t + Math.max(angriff, dauer * 0.6));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(trem).connect(g).connect(ausgang);
  o.start(t); lfo.start(t);
  o.stop(t + dauer + 0.05); lfo.stop(t + dauer + 0.05);
}

const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);

// ---------- Die Effekte ----------

// Kleine Melodien für das Konsolenzirpen: je [Halbton, Startzeit]
const ZIRPEN = [
  [[96, 0], [103, 0.032]],
  [[100, 0], [96, 0.03]],
  [[98, 0], [105, 0.028], [101, 0.056]],
  [[103, 0]],
];
let zirpNr = 0;

const EFFEKTE = {
  klick(c) {
    // Kurze, helle FM-Piepser wie auf einer Brückenkonsole; jeder Klick klingt ein wenig anders
    const muster = ZIRPEN[zirpNr++ % ZIRPEN.length];
    for (const [n, start] of muster) fm(c, { frequenz: NOTE(n), verhaeltnis: 1.5, index: 0.6, indexEnde: 0.05, start, dauer: 0.045, laut: 0.11, angriff: 0.002 });
    rauschen(c, { dauer: 0.012, laut: 0.08, typ: "highpass", frequenz: 7000, angriff: 0.001 });
  },
  richtig(c) {
    // „Bestätigt“: drei schnelle, steigende Computertöne und ein heller Nachklang
    [84, 88, 91].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.8, indexEnde: 0.1, start: i * 0.07, dauer: i === 2 ? 0.4 : 0.09, laut: 0.22 }));
    flattern(c, { frequenz: NOTE(103), start: 0.14, dauer: 0.45, laut: 0.04, angriff: 0.05, rate: 24 });
  },
  falsch(c) {
    // „Zugriff verweigert“: zwei tiefe, gefilterte Summer
    [0, 0.16].forEach((start) => {
      ton1(c, { typ: "square", frequenz: 196, start, dauer: 0.12, laut: 0.22, angriff: 0.004, filter: { typ: "lowpass", frequenz: 1100 } });
      ton1(c, { typ: "square", frequenz: 207, start, dauer: 0.12, laut: 0.12, angriff: 0.004, filter: { typ: "lowpass", frequenz: 1100 } });
    });
  },
  zauber(c) {
    // Scanner: ein Ton fährt hoch, darüber digitales Glitzern
    fm(c, { frequenz: [NOTE(72), NOTE(96)], verhaeltnis: 3, index: 1.5, indexEnde: 0.2, dauer: 0.35, laut: 0.12 });
    [91, 96, 98, 103].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 1.5, index: 0.5, start: 0.08 + i * 0.05, dauer: 0.08, laut: 0.07 }));
    rauschen(c, { dauer: 0.4, laut: 0.06, typ: "highpass", frequenz: [4000, 9000], angriff: 0.1 });
  },
  skalpell(c) {
    // Summen der Laserklinge, die schnell durch die Luft gezogen wird
    ton1(c, { typ: "sawtooth", frequenz: [140, 260], dauer: 0.24, laut: 0.18, filter: { typ: "lowpass", frequenz: 1400 } });
    ton1(c, { typ: "sawtooth", frequenz: [146, 270], dauer: 0.24, laut: 0.12, filter: { typ: "lowpass", frequenz: 1400 } });
    rauschen(c, { dauer: 0.22, laut: 0.6, frequenz: [900, 3600], q: 2, angriff: 0.03 });
  },
  blitz(c) {
    // Aufladen, dann knisternde Entladung
    ton1(c, { typ: "sine", frequenz: [300, 1400], dauer: 0.18, laut: 0.22 });
    for (let i = 0; i < 5; i++) rauschen(c, { start: 0.08 + i * 0.045 + Math.random() * 0.02, dauer: 0.04, laut: 0.7, typ: "highpass", frequenz: 2500 + Math.random() * 3000 });
    ton1(c, { typ: "square", frequenz: [900, 120], start: 0.06, dauer: 0.3, laut: 0.06, filter: { typ: "bandpass", frequenz: 1800, q: 3 } });
  },
  laser(c) {
    // Klassisches „Piu“: fallender Ton mit etwas Rauschen
    ton1(c, { typ: "square", frequenz: [1800, 220], dauer: 0.16, laut: 0.12, filter: { typ: "lowpass", frequenz: 3500 } });
    ton1(c, { typ: "sine", frequenz: [2400, 300], dauer: 0.14, laut: 0.25 });
    rauschen(c, { dauer: 0.06, laut: 0.25, typ: "highpass", frequenz: 4000 });
  },
  welle(c) {
    // Tiefer Druckstoß mit aufsteigendem Rauschen, dazu ein kurzer Funkpieps
    ton1(c, { typ: "sine", frequenz: [90, 40], dauer: 0.45, laut: 0.9 });
    rauschen(c, { dauer: 0.5, laut: 0.5, typ: "lowpass", frequenz: [300, 2400], angriff: 0.02 });
    ton1(c, { typ: "triangle", frequenz: NOTE(93), start: 0.02, dauer: 0.08, laut: 0.15 });
  },
  treffer(c) {
    // Energietreffer: dumpfer Schlag mit metallischem Zischen
    ton1(c, { typ: "sine", frequenz: [200, 55], dauer: 0.16, laut: 0.8 });
    fm(c, { frequenz: [900, 300], verhaeltnis: 1.41, index: 3, indexEnde: 0.5, dauer: 0.12, laut: 0.1 });
    rauschen(c, { dauer: 0.08, laut: 0.35, typ: "bandpass", frequenz: [4000, 1200], q: 1.5 });
  },
  besiegt(c) {
    // Abgeschaltet: fallender Ton, kurzes Knistern, dann drei digitale Piepser nach unten
    fm(c, { frequenz: [700, 90], verhaeltnis: 0.5, index: 2, dauer: 0.35, laut: 0.16 });
    for (let i = 0; i < 4; i++) rauschen(c, { start: 0.05 + i * 0.05, dauer: 0.03, laut: 0.3, typ: "highpass", frequenz: 3000 + Math.random() * 3000 });
    [91, 86, 79].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.5, start: 0.3 + i * 0.07, dauer: 0.08, laut: 0.12 }));
  },
  schaden(c) {
    // Treffer am eigenen Anzug: tiefer Stoß und ein kurzer Warnton
    ton1(c, { typ: "sine", frequenz: [140, 45], dauer: 0.28, laut: 0.75 });
    ton1(c, { typ: "sawtooth", frequenz: [380, 120], dauer: 0.22, laut: 0.18, filter: { typ: "lowpass", frequenz: 1400 } });
    [0.05, 0.17].forEach((start) => ton1(c, { typ: "square", frequenz: 988, start, dauer: 0.08, laut: 0.06, filter: { typ: "lowpass", frequenz: 3000 } }));
  },
  herz(c) {
    // Energiezelle: schnelles Aufladen nach oben
    fm(c, { frequenz: [NOTE(72), NOTE(91)], verhaeltnis: 2, index: 1, indexEnde: 0.2, dauer: 0.22, laut: 0.16 });
    [88, 91, 96].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.6, start: 0.12 + i * 0.05, dauer: i === 2 ? 0.25 : 0.06, laut: 0.12 }));
  },
  portal(c) {
    // Transporter: flirrender Klangvorhang, der langsam aufsteigt, darunter ein tiefes Summen
    [76, 83, 88, 95].forEach((n, i) => flattern(c, { frequenz: [NOTE(n), NOTE(n + 5)], start: i * 0.06, dauer: 1.5, laut: 0.06, angriff: 0.35, rate: 14 + i * 5 }));
    rauschen(c, { dauer: 1.6, laut: 0.12, typ: "bandpass", frequenz: [1500, 8000], q: 3, angriff: 0.6 });
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(36), NOTE(48)], dauer: 1.5, laut: 0.06, angriff: 0.5, filter: { typ: "lowpass", frequenz: 500 } });
  },
  stufe(c) {
    // Levelaufstieg: schnelle Synth-Treppe nach oben, dann ein heller Dur-Akkord, der aufblüht
    [72, 76, 79, 84, 88, 91, 96].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 1.2, indexEnde: 0.2, start: i * 0.055, dauer: 0.14, laut: 0.16 }));
    const t = 0.42;
    for (const n of [72, 76, 79, 84]) {
      ton1(c, { typ: "sawtooth", frequenz: NOTE(n), start: t, dauer: 1.5, laut: 0.07, angriff: 0.06, filter: { typ: "lowpass", frequenz: 2600 } });
      ton1(c, { typ: "sawtooth", frequenz: NOTE(n) * 1.006, start: t, dauer: 1.5, laut: 0.05, angriff: 0.06, filter: { typ: "lowpass", frequenz: 2600 } });
    }
    ton1(c, { typ: "sine", frequenz: NOTE(48), start: t, dauer: 1.3, laut: 0.35, angriff: 0.02 });
    flattern(c, { frequenz: NOTE(100), start: t + 0.05, dauer: 1.2, laut: 0.05, angriff: 0.2, rate: 22 });
    [103, 108, 106, 110].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 1.5, index: 0.4, start: t + 0.15 + i * 0.12, dauer: 0.1, laut: 0.05 }));
    rauschen(c, { start: t - 0.1, dauer: 0.9, laut: 0.08, typ: "highpass", frequenz: [3000, 10000], angriff: 0.08 });
  },
  gameover(c) {
    // Systeme fahren herunter: ein Summen sinkt ab und erstirbt, am Ende ein letztes Klicken
    ton1(c, { typ: "sawtooth", frequenz: [420, 32], dauer: 1.8, laut: 0.22, angriff: 0.02, filter: { typ: "lowpass", frequenz: 1500 } });
    ton1(c, { typ: "square", frequenz: [210, 16], dauer: 1.8, laut: 0.08, angriff: 0.02, filter: { typ: "lowpass", frequenz: 800 } });
    [79, 74, 67].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.5, start: i * 0.3, dauer: 0.22, laut: 0.12 }));
    rauschen(c, { start: 1.75, dauer: 0.03, laut: 0.4, typ: "lowpass", frequenz: 1800, angriff: 0.002 });
  },
  hyperraum(c) {
    // Hyperraum: ein Sog, der immer höher und dichter wird, darunter tiefes Dröhnen
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(31), NOTE(43)], dauer: 2.8, laut: 0.12, angriff: 0.4, filter: { typ: "lowpass", frequenz: 700 } });
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(31) * 1.01, NOTE(43) * 1.01], dauer: 2.8, laut: 0.1, angriff: 0.4, filter: { typ: "lowpass", frequenz: 700 } });
    rauschen(c, { dauer: 2.8, laut: 0.22, typ: "bandpass", frequenz: [400, 5200], q: 2, angriff: 0.5 });
    flattern(c, { frequenz: [NOTE(79), NOTE(96)], dauer: 2.6, laut: 0.04, angriff: 0.9, rate: 26 });
  },
  austritt(c) {
    // Rücksturz in den Normalraum: Schlag, Nachhall, abklingendes Rauschen
    ton1(c, { typ: "sine", frequenz: [120, 28], dauer: 1.4, laut: 0.9, angriff: 0.004 });
    ton1(c, { typ: "triangle", frequenz: [300, 60], dauer: 0.6, laut: 0.25, angriff: 0.004 });
    rauschen(c, { dauer: 1.8, laut: 0.4, typ: "lowpass", frequenz: [6000, 300], angriff: 0.004 });
    flattern(c, { frequenz: [NOTE(88), NOTE(70)], start: 0.05, dauer: 1.1, laut: 0.05, angriff: 0.01, rate: 30 });
  },
  triebwerk(c) {
    // Landedüsen: anschwellendes Fauchen, tiefes Brummen, am Ende leiser
    rauschen(c, { dauer: 5.2, laut: 0.32, typ: "lowpass", frequenz: [900, 500], q: 0.7, angriff: 0.8 });
    rauschen(c, { dauer: 5, laut: 0.08, typ: "bandpass", frequenz: [2400, 1600], q: 1.5, angriff: 1 });
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(28), NOTE(26)], dauer: 5.2, laut: 0.1, angriff: 1, filter: { typ: "lowpass", frequenz: 260 } });
  },
  sprung(c) {
    rauschen(c, { dauer: 0.16, laut: 0.07, typ: "bandpass", frequenz: [700, 1800], q: 1.2 });
    ton1(c, { typ: "sine", frequenz: [180, 320], dauer: 0.12, laut: 0.06 });
  },
  landen(c) {
    ton1(c, { typ: "sine", frequenz: [110, 55], dauer: 0.14, laut: 0.16 });
    rauschen(c, { dauer: 0.12, laut: 0.06, typ: "lowpass", frequenz: 900 });
  },
  aufsetzen(c) {
    // Aufsetzen: dumpfer Stoß, Zischen der Hydraulik, zwei Bestätigungspiepser
    ton1(c, { typ: "sine", frequenz: [90, 40], dauer: 0.5, laut: 0.8 });
    rauschen(c, { start: 0.15, dauer: 1.3, laut: 0.2, typ: "highpass", frequenz: [2500, 5000], angriff: 0.05 });
    [84, 91].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.6, start: 0.9 + i * 0.14, dauer: 0.1, laut: 0.1 }));
  },
  alarm(c) {
    // Warnsignal: dreimal zweitönig, leicht verzerrt
    for (let i = 0; i < 3; i++) {
      ton1(c, { typ: "square", frequenz: [660, 520], start: i * 0.62, dauer: 0.28, laut: 0.07, filter: { typ: "lowpass", frequenz: 2200 } });
      ton1(c, { typ: "square", frequenz: [520, 440], start: i * 0.62 + 0.3, dauer: 0.28, laut: 0.07, filter: { typ: "lowpass", frequenz: 2200 } });
    }
  },
  abschalten(c) {
    // MEDIANs Strahl erlischt: ein hohes Summen sinkt ab, ein dumpfer Schlag, dann Stille
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(76), NOTE(40)], dauer: 1.6, laut: 0.12, angriff: 0.02, filter: { typ: "lowpass", frequenz: 1800 } });
    ton1(c, { typ: "sine", frequenz: [NOTE(64), NOTE(28)], dauer: 1.6, laut: 0.25, angriff: 0.02 });
    ton1(c, { typ: "sine", frequenz: [80, 30], start: 1.4, dauer: 0.9, laut: 0.7, angriff: 0.004 });
    rauschen(c, { start: 1.4, dauer: 1.2, laut: 0.18, typ: "lowpass", frequenz: [2000, 200], angriff: 0.004 });
  },
  klarwelle(c) {
    // Eine helle Welle: schimmerndes Aufsteigen, weiter Nachhall
    rauschen(c, { dauer: 2.4, laut: 0.2, typ: "bandpass", frequenz: [300, 4200], q: 1.2, angriff: 0.6 });
    [67, 71, 74, 79].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.4, start: 0.5 + i * 0.12, dauer: 1.6, laut: 0.06, angriff: 0.08 }));
    flattern(c, { frequenz: [NOTE(84), NOTE(91)], start: 0.4, dauer: 1.8, laut: 0.03, angriff: 0.5, rate: 18 });
  },
  bossauftritt(c) {
    // Endgegner: Schlag, Dröhnen, zwei schiefe Töne steigen gegeneinander
    ton1(c, { typ: "sine", frequenz: [110, 26], dauer: 1.6, laut: 0.95, angriff: 0.004 });
    rauschen(c, { dauer: 1.4, laut: 0.35, typ: "lowpass", frequenz: [5000, 200], angriff: 0.004 });
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(38), NOTE(50)], start: 0.1, dauer: 2.2, laut: 0.12, angriff: 0.3, filter: { typ: "lowpass", frequenz: 900 } });
    ton1(c, { typ: "sawtooth", frequenz: [NOTE(39), NOTE(49)], start: 0.1, dauer: 2.2, laut: 0.1, angriff: 0.3, filter: { typ: "lowpass", frequenz: 900 } });
    flattern(c, { frequenz: [NOTE(70), NOTE(82)], start: 0.3, dauer: 1.8, laut: 0.03, angriff: 0.6, rate: 11 });
  },
  funk(c) {
    // Funkspruch: kurzes Knistern, dann zwei klare Piepser
    rauschen(c, { dauer: 0.55, laut: 0.2, typ: "bandpass", frequenz: [2400, 900], q: 3, angriff: 0.01 });
    [88, 95].forEach((n, i) => fm(c, { frequenz: NOTE(n), verhaeltnis: 2, index: 0.5, start: 0.5 + i * 0.1, dauer: 0.08, laut: 0.09 }));
  },
  kasi(c) {
    // Roboterkatze: 6 bis 10 kurze Piepser mit zufälliger Tonhöhe, jeder rutscht ein wenig ab
    const n = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) {
      const f = 700 + Math.random() * 900;
      fm(c, { frequenz: [f, f * (0.6 + Math.random() * 0.3)], verhaeltnis: 1.5, index: 0.4, indexEnde: 0.05, start: i * 0.11, dauer: 0.08, laut: 0.07, angriff: 0.005 });
    }
  },
  herzschlag(c) {
    // Organon: tiefer Doppelschlag wie ein riesiges Herz
    [0, 0.26].forEach((start, i) => ton1(c, { typ: "sine", frequenz: [70 - i * 8, 34], start, dauer: 0.32, laut: 0.75 - i * 0.2, angriff: 0.01 }));
  },
};

const zuletzt = new Map();
/** Spielt einen Effekt. Derselbe Effekt höchstens alle 40 ms (sonst klingt es übersteuert). */
export function ton(name) {
  const fx = EFFEKTE[name];
  if (!fx) return;
  const jetzt = performance.now();
  if (jetzt - (zuletzt.get(name) ?? 0) < 40) return;
  zuletzt.set(name, jetzt);
  const c = audio();
  if (!c) return;
  try { fx(c); } catch { /* Ton ist nicht wichtig */ }
}

export const TOENE = Object.keys(EFFEKTE);

/** Für Tests und die Vorschau: rendert einen Effekt ohne Lautsprecher. Liefert Float32Array (Mono). */
export async function tonRendern(name, rate = 44100) {
  const off = new OfflineAudioContext(1, rate * 2.5, rate);
  const alt = ausgang;
  ausgang = off.createGain();
  ausgang.gain.value = LAUT;
  ausgang.connect(off.destination);
  const altPuffer = rauschPuffer; rauschPuffer = null;
  try { EFFEKTE[name](off); } finally { ausgang = alt; rauschPuffer = altPuffer; }
  return (await off.startRendering()).getChannelData(0);
}

// Klick bei allen Knöpfen in Fenstern, Menüs und der Kopfleiste
document.addEventListener("click", (e) => {
  const k = e.target.closest?.("button, .knopf, .option");
  if (k && !k.disabled && !k.dataset.stumm) ton("klick");
}, true);
