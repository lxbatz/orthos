// Das Overlay-Fenster für Dialoge, Aufgaben, Inventar usw.
// Es sieht aus wie ein Hologramm: Beim Öffnen spannt es sich aus einer Lichtlinie auf, beim Schließen fällt
// es wieder zusammen, Gesprochenes läuft Wort für Wort ein.

import { weltwoerterMarkieren } from "./weltwoerter.js";

const overlay = document.getElementById("overlay");
const fenster = document.getElementById("fenster");
const huelle = document.getElementById("huelle"); // Rahmen, Leuchtecken und Kanalzeile um das Fenster (css/funkfenster.css)
const mehr = document.getElementById("mehr");
let offen = false;
const schliessHoerer = new Set();

export function el(tag, attrs = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (k === "value") e.value = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const kind of kinder.flat(Infinity)) {
    if (kind === null || kind === undefined || kind === false) continue;
    e.append(kind instanceof Node ? kind : String(kind));
  }
  return e;
}

export function istOffen() {
  return offen;
}

export function beimSchliessen(fn) {
  schliessHoerer.add(fn);
}

// ---------- Bewegung ----------

const SCHLUESSEL = "orthos-fenster-ruhig";
const wenigBewegung = matchMedia("(prefers-reduced-motion: reduce)");

/** Sollen die Fenster ohne Animation erscheinen? (Schalter im Menü oder Einstellung des Geräts) */
export function fensterRuhig() {
  try { return localStorage.getItem(SCHLUESSEL) === "1"; } catch { return false; }
}
export function fensterRuhigSetzen(an) {
  try { if (an) localStorage.setItem(SCHLUESSEL, "1"); else localStorage.removeItem(SCHLUESSEL); } catch { /* egal */ }
  document.documentElement.classList.toggle("ruhig", an);
}
fensterRuhigSetzen(fensterRuhig());
const ruhig = () => fensterRuhig() || wenigBewegung.matches;

/** Startet eine CSS-Animation neu, auch wenn die Klasse schon gesetzt war. */
function anstossen(element, klasse) {
  element.classList.remove(klasse);
  void element.offsetWidth;
  element.classList.add(klasse);
}

/** Der Rahmen leuchtet kurz auf: "gut" (grün) oder "schlecht" (rot, mit Störung). */
export function rahmenBlitz(art) {
  huelle.classList.remove("blitz-gut", "blitz-schlecht");
  anstossen(huelle, `blitz-${art}`);
}

/** Farbe des Rahmens, z. B. im Kampf die Farbe des Gegners. Gilt bis zum nächsten Schließen. */
export function rahmenFarbe(farbe) {
  if (farbe) huelle.style.setProperty("--holo", farbe); else huelle.style.removeProperty("--holo");
}

// Welche Art Fenster ist es? Danach richten sich Kanalzeile und Farbe.
const ARTEN = [
  [".kampf-kopf", "kampf", "Störsignal"],
  [".dialog", "funk", "Funkkanal offen"],
  [".terminal", "terminal", "Bordcomputer"],
  [".kurswahl", "terminal", "Navigation"],
  [".frage", "aufgabe", "Reparaturkonsole"],
];
function artSetzen() {
  const [, art, name] = ARTEN.find(([such]) => fenster.querySelector(such)) ?? ["", "system", "Bordsystem"];
  for (const k of [...huelle.classList]) if (k.startsWith("art-")) huelle.classList.remove(k);
  huelle.classList.add(`art-${art}`);
  huelle.querySelector(".h-kanal b").textContent = name;
}

/** Beim Schließen fällt ein leeres Abbild des Fensters zu einer Lichtlinie zusammen. */
let geist = null, geschlossenUm = -1e9;
function geistZeigen() {
  geist?.remove(); geist = null;
  if (ruhig() || overlay.classList.contains("titelseite")) return;
  const r = huelle.getBoundingClientRect();
  if (!r.width) return;
  geist = el("div", { class: "h-geist", "aria-hidden": "true", style: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` });
  geist.style.setProperty("--holo", getComputedStyle(huelle).getPropertyValue("--holo"));
  const g = geist;
  document.body.append(g);
  setTimeout(() => g.remove(), 320);
}

/**
 * Lässt einen Text Wort für Wort einlaufen. Der ganze Text steht sofort im Dokument (Vorlesehilfen lesen ihn),
 * nur die Sichtbarkeit wandert. Liefert eine Funktion: zeigt sofort alles und sagt, ob der Text noch lief.
 */
function einlaufen(feld) {
  if (ruhig()) return () => false;
  weltwoerterMarkieren(feld); // zuerst: Namen aus mehreren Wörtern bleiben zusammen
  const worte = [], gaenger = document.createTreeWalker(feld, NodeFilter.SHOW_TEXT), knoten = [];
  while (gaenger.nextNode()) knoten.push(gaenger.currentNode);
  for (const k of knoten) {
    if (k.parentElement !== feld) { // z. B. ein kursiver Name
      const e = k.parentElement;
      if (!worte.includes(e)) { e.classList.add("wort"); worte.push(e); }
      continue;
    }
    const teile = document.createDocumentFragment();
    for (const t of k.data.split(/(\s+)/)) {
      if (!t) continue;
      if (/^\s/.test(t)) { teile.append(t); continue; }
      const w = el("span", { class: "wort" }, t);
      worte.push(w); teile.append(w);
    }
    k.replaceWith(teile);
  }
  const takt = Math.min(42, 1900 / Math.max(1, worte.length));
  // Nach einem Satzende kurz Luft holen
  let t = 160;
  for (const w of worte) { w.style.animationDelay = `${Math.round(t)}ms`; t += takt * (/[.!?:…]["“”]?$/.test(w.textContent) ? 3.2 : 1); }
  huelle.classList.add("spricht");
  let laeuft = true;
  const ende = () => {
    if (!laeuft) return false;
    laeuft = false;
    clearTimeout(uhr);
    feld.classList.add("fertig");
    if (feld.isConnected) huelle.classList.remove("spricht");
    return true;
  };
  const uhr = setTimeout(ende, t + 200);
  feld.addEventListener("click", ende);
  return ende;
}

// ---------- Hinweis „weiter lesen“, wenn unten noch Text kommt ----------

let mehrGeplant = false, aufUhr = 0;
function mehrPruefen() {
  if (mehrGeplant) return;
  mehrGeplant = true;
  requestAnimationFrame(() => {
    mehrGeplant = false;
    const rest = fenster.scrollHeight - fenster.scrollTop - fenster.clientHeight;
    mehr.hidden = !offen || overlay.classList.contains("titelseite") || rest < 28;
  });
}
fenster.addEventListener("scroll", mehrPruefen, { passive: true });
mehr.addEventListener("click", () => fenster.scrollBy({ top: fenster.clientHeight * 0.75, behavior: ruhig() ? "auto" : "smooth" }));
new ResizeObserver(mehrPruefen).observe(fenster);
new MutationObserver(mehrPruefen).observe(fenster, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

/**
 * Rollt das Fenster so, dass ein Element ganz zu sehen ist. Ist es zusammen mit dem Rest darunter zu hoch,
 * bleibt sein Anfang oben im Bild (sonst läse man von der Mitte an).
 */
export function insBild(element, bis = element) {
  requestAnimationFrame(() => {
    if (!element.isConnected) return;
    const f = fenster.getBoundingClientRect(), a = element.getBoundingClientRect(), b = bis.getBoundingClientRect();
    const oben = a.top - f.top - 14, unten = b.bottom - f.bottom + 16;
    const weg = Math.min(Math.max(unten, 0), oben);
    if (weg > 1 || oben < 0) fenster.scrollBy({ top: oben < 0 ? oben : weg, behavior: ruhig() ? "auto" : "smooth" });
  });
}

/** Zeigt Inhalt im Fenster (öffnet es, falls nötig). */
export function zeigen(...knoten) {
  overlay.classList.remove("gespraech", "titelseite");
  fenster.classList.remove("terminal-fenster"); // Bordcomputer setzt die Klasse nach dem Zeigen wieder
  fenster.replaceChildren(...knoten.flat().filter((k) => k !== null && k !== undefined && k !== false));
  const neu = !offen;
  geist?.remove(); geist = null;
  huelle.classList.remove("spricht", "blitz-gut", "blitz-schlecht");
  artSetzen();
  overlay.hidden = false;
  offen = true;
  fenster.scrollTop = 0;
  // Neu geöffnet: aufspannen. Nur neuer Inhalt: ein Lichtstreifen fährt darüber.
  huelle.classList.remove("auf", "wechsel");
  clearTimeout(aufUhr);
  aufUhr = setTimeout(() => huelle.classList.remove("auf", "wechsel"), 1100); // spätere Meldungen erscheinen ohne Verzögerung
  mehr.firstChild.data = huelle.classList.contains("art-funk") ? "weiter lesen " : "mehr ";
  if (neu && performance.now() - geschlossenUm > 120) anstossen(huelle, "auf");
  else anstossen(huelle, "wechsel");
  mehrPruefen();
}

export function schliessen() {
  if (!offen) return;
  geistZeigen();
  geschlossenUm = performance.now();
  overlay.hidden = true;
  overlay.classList.remove("gespraech", "titelseite");
  fenster.classList.remove("terminal-fenster");
  offen = false;
  rahmenFarbe(null);
  mehr.hidden = true;
  fenster.replaceChildren();
  document.activeElement?.blur?.();
  schliessHoerer.forEach((fn) => fn());
}

export function knopf(text, onclick, klasse = "knopf") {
  return el("button", { class: klasse, type: "button", onclick }, text);
}

/**
 * Setzt den Fokus nach dem Rendern (damit Enter/Leertaste den Knopf auslösen).
 * Ohne Rollen: Sonst springt ein langes Fenster zum Knopf, und der Anfang des Textes ist nicht zu sehen.
 */
export function fokus(element) {
  requestAnimationFrame(() => element?.focus?.({ preventScroll: true }));
}

/** Porträt im Hologramm-Rahmen */
export function portrait(bildUrl, attrs = {}) {
  if (!bildUrl) return null;
  const gemalt = /\.webp$/.test(bildUrl) ? " gemalt" : ""; // bewegte Bilder der Gegner: nicht als Pixelbild zeichnen
  return el("div", { class: "holo" }, el("img", { class: `portrait${gemalt}`, src: bildUrl, alt: "", ...attrs }));
}

/**
 * Zeigt eine oder mehrere Dialogzeilen nacheinander.
 * zeilen: Array von Strings.
 */
/**
 * Zeigt Sprechtext Seite für Seite. Optionen:
 *   weiter:        Text des Knopfs auf der letzten Seite (Standard „OK“)
 *   ueberspringen: Text eines zweiten Knopfs, der alles überspringt (dann liefert dialog false)
 */
export async function dialog(sprecher, zeilen, bildUrl, { weiter: weiterText = "OK", ueberspringen = null } = {}) {
  const liste = Array.isArray(zeilen) ? zeilen : [zeilen];
  let abgebrochen = false;
  for (let i = 0; i < liste.length && !abgebrochen; i++) {
    await new Promise((weiter) => {
      const letzte = i === liste.length - 1;
      const rede = el("div", { class: "rede" }, liste[i]);
      let sofort = () => false;
      // Läuft der Text noch ein, zeigt der erste Druck auf „Weiter“ alles; erst der zweite blättert um.
      const k = knopf(letzte ? weiterText : "Weiter ▸", () => { if (!sofort()) weiter(); });
      const ueber = ueberspringen ? knopf(ueberspringen, () => { abgebrochen = true; weiter(); }, "knopf zweitrangig") : null;
      zeigen(
        el("div", { class: "dialog" },
          portrait(bildUrl),
          el("div", {},
            el("div", { class: "sprecher" }, sprecher),
            rede,
          ),
        ),
        el("div", { class: "knopfleiste" }, ueber, k),
      );
      overlay.classList.add("gespraech");
      sofort = einlaufen(rede);
      fokus(k);
    });
  }
  return !abgebrochen;
}

/** Stellt eine Frage mit Antwortknöpfen und liefert den Index der Antwort. */
export function frage(sprecher, text, optionen, bildUrl) {
  return new Promise((antwort) => {
    const knoepfe = optionen.map((o, i) => knopf(o, () => antwort(i)));
    const rede = el("div", { class: "rede" }, text);
    zeigen(
      el("div", { class: "dialog" },
        portrait(bildUrl),
        el("div", { style: "flex:1" },
          el("div", { class: "sprecher" }, sprecher),
          rede,
          el("div", { class: "auswahl-liste" }, knoepfe),
        ),
      ),
    );
    overlay.classList.add("gespraech");
    einlaufen(rede);
    fokus(knoepfe[0]);
  });
}

/** Fragt nach einer Bestätigung im Spielfenster (statt confirm()). Liefert true/false. */
export function bestaetigen(titel, text, ja, nein = "Abbrechen") {
  return new Promise((antwort) => {
    const n = knopf(nein, () => antwort(false), "knopf zweitrangig");
    const j = knopf(ja, () => antwort(true));
    zeigen(el("h2", {}, titel), el("p", {}, text), el("div", { class: "knopfleiste" }, n, j));
    fokus(n);
  });
}

/** Zeigt einen Lesetext mit Titel. */
export function textZeigen(titel, text, quelle) {
  return new Promise((weiter) => {
    const k = knopf("Schließen", weiter);
    zeigen(
      el("h2", {}, titel),
      el("div", { class: "lesetext", style: "max-height:none" }, text, quelle ? el("span", { class: "quelle" }, quelle) : null),
      el("div", { class: "knopfleiste" }, k),
    );
    fokus(k);
  });
}

export function toast(text, dauer = 3500) {
  const t = el("div", { class: "toast" }, text);
  document.getElementById("toasts").append(t);
  setTimeout(() => t.remove(), dauer);
}

const hinweisEl = document.getElementById("hinweis");
let hinweisJetzt = null;
export function hinweis(taste, text) {
  if (!text) {
    hinweisEl.hidden = true;
    hinweisJetzt = null;
    return;
  }
  // Nur bei Änderung neu setzen (wird in jedem Bild aufgerufen)
  if (hinweisJetzt !== `${taste}|${text}` || hinweisEl.hidden) {
    hinweisEl.replaceChildren(el("kbd", {}, taste), text);
    hinweisJetzt = `${taste}|${text}`;
  }
  hinweisEl.hidden = false;
}
