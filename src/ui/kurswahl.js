// Kurswahl im Shuttle: eine Sternenkarte mit den drei Übungswelten, der Station und (am Ende) Echo.
// Sie öffnet sich an der Luftschleuse der Station, an jedem Shuttle und über „Shuttle rufen“ im Fenster „Aufgaben“.
// Vor dem ersten Flug zu einer Welt erklärt Kommandantin Vega im Funk, worum es dort geht.

import { el, zeigen, knopf, fokus, dialog } from "./fenster.js";
import { bild } from "./bilder.js";
import { bordcomputerBenutzen } from "./bordcomputer.js";
import { zustand, istErledigt, erledigen } from "../zustand.js";
import { WELTEN, ECHO, weltStand, offeneWelten, offeneBerichte, weltenOffen, bereitFuerEcho } from "../welt/weltstand.js";

/** Vegas Einweisung im Funk vor dem ersten Flug. */
const EINWEISUNG = {
  kolonios: [
    "Vega im Funk: „Kurs auf den Kolonios-Gürtel, den Asteroidenring um den Gasriesen Kolonios. Dort arbeitet eine kleine Bergbaukolonie.“",
    "„Seit Tagen schickt sie nur noch Satzfetzen: Kommas fehlen, Anführungszeichen hängen in der Luft, aus Fragen werden Befehle. Pilotin Moreno erwartet Sie am Landeplatz.“",
  ],
  orthogon: [
    "Vega im Funk: „Kurs auf Orthogon, einen Wüstenplaneten am Rand unseres Systems. Dort steht ein Tempel, älter als jede Kolonie. Seine Erbauer haben auf einer Normtafel festgehalten, wie man richtig schreibt. Unsere Bordcomputer gleichen bis heute jedes Wort damit ab – daher hat die Station ihren Namen.“",
    "„Seit ein paar Tagen verschieben sich im Tempel Steine, und in unseren Funksprüchen tauchen Rechtschreibfehler auf, die vorher keiner gemacht hat. Dr. Castell erwartet Sie im Lager vor dem Tempel.“",
  ],
  organon: [
    "Vega im Funk: „Kurs auf Organon. Das ist kein gewöhnlicher Planet: Er lebt. Ein einziger Organismus, so groß wie eine Welt – mit Knochen, Muskeln, Nerven und einem Herz.“",
    "„Seit Wochen kommen die Funksprüche der Forschungsgruppe seltsam an. Die Wörter stimmen, aber die Formen nicht: ‚wegen dem‘, ‚er frägt‘, ‚die Daten zeigt‘. Dort trifft es die Grammatik, das Gerüst der Sprache. Dr. Haddad erwartet Sie in der Atemhöhle.“",
    "„Ein Rat: Im Sprachlabor bei Dr. Lind erfahren Sie, wie Wortarten, Satzglieder und Zeitformen funktionieren. Das hilft auf Organon. Sie können jederzeit zur Station zurückkommen.“",
  ],
};

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** Eine Karte der Sternenkarte. knoepfe: [[Text, Ziel]], der erste ist der wichtigste. */
function karte({ id, name, thema, inhalt, status, stand, knoepfe = [], klasse = "" }, waehlen) {
  return el("section", { class: `kurs-karte kurs-${id} ${klasse}`, "aria-label": `${name}: ${thema}` },
    el("div", { class: "kurs-planet", "aria-hidden": "true" }, el("i", { class: "kein-weltwort" })),
    el("div", { class: "kurs-text" },
      el("h3", {}, name),
      el("div", { class: "kurs-thema" }, thema),
      inhalt ? el("div", { class: "kurs-inhalt" }, inhalt) : null,
      stand ? el("div", { class: "kurs-balken", "aria-hidden": "true" }, el("b", { style: `width:${Math.round((stand.fertig / stand.gesamt) * 100)}%` })) : null,
      el("div", { class: "kurs-status" }, status)),
    knoepfe.length ? el("div", { class: "kurs-knoepfe" },
      knoepfe.map(([text, ziel], i) => knopf(text, () => waehlen(ziel), i ? "knopf zweitrangig" : "knopf"))) : null);
}

function weltKarte(w, waehlen) {
  const s = weltStand(zustand, w);
  const hier = zustand.ort?.karte === w.id;
  const landung = { karte: w.id, spawn: "landung" };
  const knoepfe = [];
  if (hier) { /* schon da: kein Flug nötig */ }
  else if (s.weiter && istErledigt(`${w.id}_start`)) knoepfe.push([`Weiter: ${s.weiter[1]}`, { karte: w.id, spawn: s.weiter[0] }], ["Zum Landeplatz", landung]);
  else knoepfe.push([s.geschafft ? "Noch einmal besuchen" : s.begonnen ? "Weiterfliegen" : "Hinfliegen", landung]);
  return karte({
    ...w, stand: s, knoepfe,
    klasse: `${s.geschafft ? "geschafft" : ""} ${hier ? "hier" : ""}`,
    status: `${hier ? "📍 Hier bist du. " : ""}${s.geschafft ? "✔ Geschafft" : s.fertig ? `${s.fertig} von ${s.gesamt} Aufträgen erledigt` : "Noch nicht begonnen"}`,
  }, waehlen);
}

/** Echo erscheint erst als unbekanntes Signal und wird mit Vegas letztem Auftrag freigeschaltet. */
function echoKarte(waehlen) {
  if (istErledigt("echo_auftrag")) return weltKarte(ECHO, waehlen);
  const offen = offeneWelten(zustand).length;
  return karte({
    id: "gesperrt", name: "Unbekannter Ursprung", thema: "🔒 Noch nicht geortet",
    status: offen ? `Zum Orten ${offen === 1 ? "fehlt" : "fehlen"} noch ${plural(offen, "Welt", "Welten")}.`
      : bereitFuerEcho(zustand) ? "Die Peilung ist fertig: Sprich mit Kommandantin Vega auf der Station."
      : "Alle Störer schweigen: Erstatte Kommandantin Vega auf der Station Bericht.",
  }, waehlen);
}

/** Zeigt die Sternenkarte. Liefert { karte, spawn }, "bordcomputer" oder null. */
function sternenkarte(aufStation, bordcomputer) {
  return new Promise((waehlen) => {
    const berichte = offeneBerichte(zustand).length || (istErledigt("echo_boss") && !istErledigt("echo_bericht"));
    const vegaRuft = berichte || (bereitFuerEcho(zustand) && !istErledigt("echo_auftrag"));
    const bleiben = knopf(aufStation ? "Noch nicht" : "Hierbleiben", () => waehlen(null), "knopf zweitrangig");
    zeigen(el("div", { class: "kurswahl" },
      el("h2", {}, "Kurs wählen"),
      el("p", { class: "untertitel" }, "Du entscheidest, was du üben möchtest. Dein Stand bleibt in jeder Welt gespeichert."),
      el("div", { class: "kurs-karten" },
        WELTEN.map((w) => weltKarte(w, waehlen)),
        echoKarte(waehlen),
        aufStation ? null : karte({
          id: "station", name: "Station Orthos", thema: "Kommandodeck und Sprachlabor",
          klasse: vegaRuft ? "ruft" : "",
          status: berichte ? "❗ Kommandantin Vega wartet auf deinen Bericht." : vegaRuft ? "❗ Kommandantin Vega hat einen neuen Auftrag." : "Grundlagen: Wortarten, Satzglieder, Zeitformen",
          knoepfe: [["Zur Station", { karte: "station", spawn: "schleuse" }]],
        }, waehlen)),
      el("div", { class: "knopfleiste" },
        bordcomputer ? knopf("🖥️ Bordcomputer", () => waehlen("bordcomputer"), "knopf zweitrangig") : null, bleiben)));
    fokus(bleiben);
  });
}

/**
 * Kurs wählen und losfliegen (Aktion für Luftschleuse und Shuttles).
 * bordcomputer: true zeigt im Shuttle auch den Weg zum Bordcomputer.
 */
export async function kurswahl(welt, { bordcomputer = false } = {}) {
  if (!weltenOffen(zustand) && zustand.ort?.karte === "station") return;
  const ziel = await sternenkarte(zustand.ort?.karte === "station", bordcomputer);
  if (!ziel) return;
  if (ziel === "bordcomputer") { await bordcomputerBenutzen(); return; }
  if (ziel.karte !== "station" && !istErledigt(`${ziel.karte}_start`)) {
    if (EINWEISUNG[ziel.karte]) await dialog("Kommandantin Vega", EINWEISUNG[ziel.karte], bild("npc_vega"));
    erledigen(`${ziel.karte}_start`);
  }
  welt.reisen(ziel.karte, ziel.spawn);
}

/** Das Shuttle auf dem Landeplatz jeder Welt. */
export const shuttleBenutzen = (welt) => kurswahl(welt, { bordcomputer: true });
