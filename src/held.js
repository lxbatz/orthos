// Aussehen der eigenen Heldenfigur. Jede Klasse hat ein Grundaussehen (AUSSEHEN in grafik16/figuren.js).
// Im Crewausweis kann man es ändern: Form, Haut, Haare, Frisur, Bart, Augen, Uniform, Abzeichenfarbe, Alien-Merkmale.
// Gespeichert werden nur die geänderten Werte in zustand.held.aussehen, z. B. { form: "m", frisur: "kurz" }.
// 3D-Figur, 16-Bit-Figur und Porträt entstehen daraus (heldAussehen, heldPortraitAngaben, heldBild).

import { AUSSEHEN } from "./grafik16/figuren.js";
import { PORTRAITS, portraitBild } from "./grafik16/portraits.js";
import { KLASSEN } from "./inhalte/klassen.js";
import { bild } from "./ui/bilder.js";

// Haut und Haare: Menschen und Aliens. Mit „Eigene Farbe“ im Editor ist jede Farbe möglich.
export const HAUTFARBEN = [
  ["#f6d4b4", "hell"], ["#f0c49a", "hellbeige"], ["#e2b48c", "beige"], ["#c98b5e", "hellbraun"], ["#a87050", "braun"], ["#7a4e34", "dunkelbraun"],
  ["#7ab87a", "grün (Alien)"], ["#6a9ad0", "blau (Alien)"], ["#9a7ac8", "violett (Alien)"], ["#a8aab4", "grau (Alien)"], ["#d0806a", "rötlich (Alien)"],
];
export const HAARFARBEN = [
  ["#1e1a1e", "schwarz"], ["#3a2214", "dunkelbraun"], ["#6b4a2e", "braun"], ["#9a4a1e", "rotbraun"],
  ["#c4472a", "rot"], ["#e6be5a", "blond"], ["#f0e4b0", "hellblond"], ["#e6e2d8", "weiß"],
  ["#3a5aa8", "blau"], ["#7a4aa8", "lila"], ["#38d0c8", "türkis"], ["#e04aa0", "pink"], ["#9ae050", "neongrün"], ["#b8c0d0", "silber"],
];
export const AUGENFARBEN = [
  ["#5a3a1a", "braun"], ["#2e1e12", "dunkelbraun"], ["#3a7a5a", "grün"], ["#3a6a9a", "blau"], ["#6a7a8a", "grau"], ["#6a3a9a", "violett"],
  ["#d0a020", "gold"], ["#c83040", "rot"], ["#40d0e0", "leuchtend türkis"],
];
export const KLEIDFARBEN = [
  ["#8a2a2a", "rot"], ["#2a4a7a", "blau"], ["#2a6a5a", "grün"], ["#c07028", "orange"], ["#c0a030", "gold"], ["#5a3a7a", "lila"],
  ["#2a7a8a", "türkis"], ["#5a6070", "grau"], ["#26283a", "schwarz"], ["#d8dce4", "weiß"],
];
export const AKZENTFARBEN = [
  ["#38d0e0", "türkis"], ["#e0c040", "gold"], ["#c8ccd8", "silber"], ["#f07030", "orange"], ["#e04060", "rot"], ["#80e060", "grün"], ["#3a3a48", "dunkel"],
];
export const FRISUREN = [
  ["kurz", "kurz"], ["lockig", "Locken"], ["lang", "lang"], ["zopf", "Zopf"], ["dutt", "Dutt"],
  ["irokese", "Irokese"], ["glatze", "Glatze"],
];
export const BAERTE = [["", "kein Bart"], ["kurz", "kurzer Bart"], ["lang", "langer Bart"]];
/** Merkmale für Aliens (oder einfach zum Spaß). */
export const MERKMALE = [["", "keine"], ["spitzohren", "spitze Ohren"], ["fuehler", "Fühler"], ["stirnmal", "Leuchtzeichen"], ["hoerner", "kleine Hörner"]];

// Frisur, die zur Form passt, wenn man sie nicht selbst gewählt hat (nur die Kriegerin hat einen Zopf)
const FORM_FRISUR = { taktik: { w: "zopf", m: "kurz" }, wissenschaft: { w: "lang", m: "kurz" } };

export function klassenTextur(klasse) {
  return KLASSEN[klasse]?.textur ?? "held_neu";
}

/** Name der Klasse passend zur gewählten Form: „Ingenieur“, „Ingenieurin“ oder „Ingenieurin / Ingenieur“. */
export function klassenName(held) {
  const k = KLASSEN[held?.klasse];
  if (!k) return "";
  const form = held?.aussehen?.form;
  return (form && k[form]) || k.name;
}

/** Vollständiges Aussehen für Klasse und Wahl (w = held.aussehen). */
export function aussehenFuer(klasse, w) {
  const basis = AUSSEHEN[klassenTextur(klasse)];
  if (!w || !Object.keys(w).length) return basis;
  const d = { ...basis };
  if (w.form && w.form !== d.koerper) { d.koerper = w.form; d.kopfform = `${w.form}1`; } // Körper und Kopf der 3D-Figur
  if (w.haut) d.haut = w.haut;
  if (w.haare) d.haare = w.haare;
  const frisur = w.frisur ?? (w.form && FORM_FRISUR[klasse]?.[w.form]);
  if (frisur && frisur !== d.frisur) { d.frisur = frisur; delete d.haarform; } // eigene Wahl vor der Frisur der Klasse
  if (w.bart !== undefined && w.bart !== (d.bart ?? "")) { d.bart = w.bart || undefined; delete d.bartform; }
  if (d.bart) d.bartfarbe = d.haare;
  if (w.kleid) d.kleid = w.kleid;
  if (w.akzent) d.akzent = w.akzent;
  if (w.merkmal) d.merkmal = w.merkmal;
  // Alte Frisuren aus dem Grundgerüst gibt es nicht mehr
  if (d.frisur === "kapuze" || d.frisur === "spitzhut") d.frisur = "kurz";
  return d;
}

/** Porträt-Angaben (Augen, Ausdruck, Hintergrund) für Klasse und Wahl. */
export function portraitFuer(klasse, w) {
  const basis = PORTRAITS[klassenTextur(klasse)] ?? {};
  return w?.augen ? { ...basis, augen: w.augen } : basis;
}

export function heldAussehen(held) {
  return held ? aussehenFuer(held.klasse, held.aussehen) : AUSSEHEN.held_neu;
}

export function heldPortraitAngaben(held) {
  return held ? portraitFuer(held.klasse, held.aussehen) : PORTRAITS.held_neu;
}

function kurzHash(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Eindeutiger Schlüssel für Texturen/Figuren: die Klassentextur, mit eigenem Aussehen ergänzt um einen Hash. */
export function heldSchluessel(held) {
  if (!held) return "held_neu";
  const textur = klassenTextur(held.klasse);
  const w = held.aussehen;
  return w && Object.keys(w).length ? `${textur}~${kurzHash(JSON.stringify(w))}` : textur;
}

const bildCache = new Map();
/** Porträt als Data-URL für Klasse und Wahl (für Vorschau, Kopfleiste, Heldenpass). */
export function portraitUrl(klasse, w) {
  if (!w || !Object.keys(w).length) {
    const fertig = bild(klassenTextur(klasse));
    if (fertig) return fertig;
  }
  const key = `${klasse}|${JSON.stringify(w ?? {})}`;
  if (!bildCache.has(key)) {
    bildCache.set(key, portraitBild(null, { aussehen: aussehenFuer(klasse, w), portrait: portraitFuer(klasse, w) }).alsCanvas(1).toDataURL());
  }
  return bildCache.get(key);
}

/** Porträt der eigenen Heldin / des eigenen Helden. */
export function heldBild(held) {
  return held ? portraitUrl(held.klasse, held.aussehen) : bild("held_neu");
}
