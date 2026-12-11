// Aufgabentyp „umschalten“: Wörter im Text antippen und zwischen Schreibweisen wechseln.
// Aus dem Fehlerkatalog („Streichen Sie die falsche Schreibung durch“): groß ↔ klein, das ↔ dass,
// s ↔ ss ↔ ß, einfacher ↔ doppelter Konsonant, d ↔ t am Wortende …
//
//   { typ: "umschalten", frage, text, regel?, erklaerung? }
//
// text: Wörter in {…} kann man antippen. Die Schreibweisen stehen mit | getrennt, die richtige trägt einen *.
//   Die erste Schreibweise steht am Anfang im Text (so hat das Rauschen sie hinterlassen).
//   Hinter # steht die Regel (Regelkarte bei einem Fehler), sonst gilt die Regel der Aufgabe.
//   Beispiel: "Beim {reparieren|*Reparieren#R2} hat sie {*etwas|Etwas#R2} {neues|*Neues#R2} entdeckt."
//   Auch richtig geschriebene Wörter sind antippbar – man muss also jedes Wort selbst prüfen.
//
// Oft gibt es mehr als zwei Schreibweisen (typische Fehler). Ihre Reihenfolge beim Durchschalten wird gemischt.
//
// Nach dem ersten Prüfen wird nur gezählt, wie viele Wörter noch falsch sind; ab dem zweiten sind sie markiert.

import { el } from "./fenster.js";
import { ton } from "../ton.js";

/** Zerlegt den Text in Textstücke und Stellen: [{ text } | { varianten, richtig, regel }] */
export function umschaltenZerlegen(text) {
  const teile = [];
  const re = /\{([^}]+)\}/g;
  let letzte = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > letzte) teile.push({ text: text.slice(letzte, m.index) });
    const [inhalt, regel] = m[1].split("#");
    const roh = inhalt.split("|");
    const varianten = roh.map((v) => v.replace(/^\*/, ""));
    const richtig = Math.max(0, roh.findIndex((v) => v.startsWith("*")));
    teile.push({ varianten, richtig, regel: regel || null });
    letzte = m.index + m[0].length;
  }
  if (letzte < text.length) teile.push({ text: text.slice(letzte) });
  return teile;
}

/** Der Text in richtiger Schreibung (z. B. zum Vorlesen oder für Tests). */
export function umschaltenLoesung(text) {
  return umschaltenZerlegen(text).map((t) => t.text ?? t.varianten[t.richtig]).join("");
}

/** Mischt die Schreibweisen hinter der ersten (die erste bleibt, so steht sie im Text). Sonst wäre „einmal tippen“ immer richtig. */
function mischen(t) {
  const rest = t.varianten.slice(1).map((v, i) => ({ v, i: i + 1 }));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const reihe = [{ v: t.varianten[0], i: 0 }, ...rest];
  return { ...t, varianten: reihe.map((r) => r.v), richtig: reihe.findIndex((r) => r.i === t.richtig) };
}

export function umschalten(a) {
  const teile = umschaltenZerlegen(a.text).map((t) => (t.varianten ? mischen(t) : t));
  const stellen = teile.filter((t) => t.varianten);
  const stand = stellen.map(() => 0);
  const knoepfe = [];
  let gesperrt = false, versuche = 0;
  const zaehler = el("div", { class: "fortschritt sz-zaehler", hidden: true });

  const text = el("div", { class: "sz-text um-text" });
  let k = 0;
  for (const t of teile) {
    if (t.text != null) { text.append(t.text); continue; }
    const i = k++;
    const b = el("button", { type: "button", class: "um-wort", "aria-label": `Wort ${i + 1}: Schreibweise wechseln` }, t.varianten[0]);
    b.addEventListener("click", () => {
      if (gesperrt) return;
      stand[i] = (stand[i] + 1) % t.varianten.length;
      b.textContent = t.varianten[stand[i]];
      b.classList.remove("richtig", "falsch");
      b.classList.add("geaendert");
      ton("klick");
    });
    knoepfe.push(b);
    text.append(b);
  }

  const falsch = () => stellen.map((s, i) => stand[i] !== s.richtig);

  return {
    element: el("div", {},
      el("div", { class: "fortschritt" }, "Tippe ein unterstrichenes Wort an, um durch die Schreibweisen zu schalten. Manche Wörter haben mehrere falsche Formen – und nicht jedes Wort ist falsch!"),
      text, zaehler),
    erstesFeld: knoepfe[0],
    pruefen() {
      versuche++;
      const f = falsch();
      const n = f.filter(Boolean).length;
      knoepfe.forEach((b, i) => {
        b.classList.remove("richtig", "falsch", "geaendert");
        if (versuche >= 2 && f[i]) b.classList.add("falsch");
      });
      if (!n) {
        knoepfe.forEach((b) => b.classList.add("richtig"));
        return { ok: true, meldung: "" };
      }
      const meldung = (n === 1 ? "Ein Wort ist noch falsch." : `${n} Wörter sind noch falsch.`)
        + (versuche >= 2 ? " Sie sind rot markiert." : "");
      const regeln = stellen.filter((s, i) => f[i]).map((s) => s.regel ?? a.regel);
      return { ok: false, meldung, regeln: regeln.flat().filter(Boolean) };
    },
    loesungZeigen() {
      stellen.forEach((s, i) => {
        stand[i] = s.richtig;
        knoepfe[i].textContent = s.varianten[s.richtig];
        knoepfe[i].classList.remove("falsch", "geaendert");
        knoepfe[i].classList.add("richtig");
      });
    },
    hilfen: {
      // Störfilter: korrigiert ein falsches Wort
      feder() {
        const i = falsch().findIndex(Boolean);
        if (i < 0) return false;
        stand[i] = stellen[i].richtig;
        knoepfe[i].textContent = stellen[i].varianten[stand[i]];
        knoepfe[i].classList.add("richtig", "geholfen");
        return true;
      },
      // Scanner: sagt, wie viele Wörter das Rauschen verdreht hat
      lupe() {
        const n = stellen.filter((s) => s.richtig !== 0).length;
        zaehler.textContent = `🔍 Scanner: Das Rauschen hat ${n} von ${stellen.length} markierten Wörtern verdreht.`;
        zaehler.hidden = false;
        return true;
      },
    },
    punkte() {
      const f = falsch();
      return { punkte: f.filter((x) => !x).length, max: stellen.length };
    },
    sperren() { gesperrt = true; knoepfe.forEach((b) => { b.disabled = true; }); },
  };
}
