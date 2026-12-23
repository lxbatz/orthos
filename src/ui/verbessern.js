// Aufgabentyp „verbessern“: einen fehlerhaften Satz richtig neu schreiben.
//
//   { typ: "verbessern", frage, falsch, loesung, loesungen?, ueberschrift?, regel, erklaerung? }
//
// falsch:    der Satz, wie ihn das Rauschen hinterlassen hat (steht über dem Schreibfeld)
// loesung:   der richtige Satz. Gleichwertige Formen stehen in {…}, getrennt mit |:
//            "Trotz {des Aufwands|des Aufwandes} lohnt sich der Umbau{,|} und alle sind zufrieden."
// loesungen: weitere richtige Sätze (z. B. mit anderer Wortstellung), gleiche Schreibweise
//
// Geprüft wird nur im Browser: Die Eingabe wird Wort für Wort und Zeichen für Zeichen mit allen richtigen
// Fassungen verglichen, die ähnlichste zählt. Die Auswertung zeigt, WO etwas nicht stimmt, nie die Lösung.

import { el } from "./fenster.js";
import { tastaturAnbinden } from "./tastatur.js";
import { diktatVergleich, auswertungTeile, zerlegen } from "./diktat.js";

/** Löst alle {a|b} auf und liefert jede richtige Fassung (höchstens 200). */
export function fassungen(muster) {
  let liste = [""];
  for (const teil of muster.split(/(\{[^}]*\})/)) {
    const wahl = teil.startsWith("{") ? teil.slice(1, -1).split("|") : [teil];
    liste = liste.flatMap((anfang) => wahl.map((w) => anfang + w)).slice(0, 200);
  }
  return liste.map((s) => s.replace(/\s+/g, " ").trim());
}

const FEHLER = (s) => s.art !== "ok" && s.art !== "frei";

export function verbessern(a) {
  const richtig = [a.loesung, ...(a.loesungen ?? [])].flatMap(fassungen);
  const max = zerlegen(richtig[0]).length;
  const feld = tastaturAnbinden(el("textarea", {
    class: "diktat-feld", rows: Math.max(2, Math.ceil(a.falsch.length / 55)), "aria-label": "Dein verbesserter Satz",
    spellcheck: "false", autocomplete: "off", autocapitalize: "off", autocorrect: "off", placeholder: "Schreib den Satz hier richtig auf …",
  }));
  const zeichen = ["„", "“", "ä", "ö", "ü", "ß", "Ä", "Ö", "Ü", "–", ...(/[[\]]/.test(richtig[0]) ? ["[", "]", "…"] : [])];
  const leiste = el("div", { class: "umlaute diktat-zeichen" }, zeichen.map((z) => el("button", {
    type: "button", title: `${z} einfügen`, onmousedown: (ev) => ev.preventDefault(),
    onclick: () => { feld.setRangeText(z, feld.selectionStart, feld.selectionEnd, "end"); feld.focus(); },
  }, z)));
  const auswertung = el("div", { class: "diktat-auswertung", hidden: true });
  const scanner = el("div", { class: "fortschritt sz-zaehler", hidden: true });

  /** Vergleich mit der ähnlichsten richtigen Fassung. */
  function vergleich(text) {
    let beste = null;
    for (const r of richtig) {
      const schritte = diktatVergleich(r, text);
      const fehler = schritte.filter(FEHLER).length;
      if (!beste || fehler < beste.fehler) beste = { schritte, fehler };
      if (!fehler) break;
    }
    return beste;
  }

  return {
    element: el("div", { class: "verbessern" },
      el("div", { class: "vb-falsch" }, el("div", { class: "dk-titel" }, a.ueberschrift ?? "So kam es an"), el("div", { class: "kein-weltwort" }, a.falsch)),
      el("div", { class: "fortschritt" }, "Schreib den ganzen Satz neu. Ändere nur, was falsch ist: Jedes Wort und jedes Satzzeichen zählt."),
      feld, leiste, scanner, auswertung),
    erstesFeld: feld,
    pruefen() {
      if (!feld.value.trim()) return { ok: false, leer: true, meldung: "Bitte schreib den Satz erst auf." };
      const { schritte, fehler } = vergleich(feld.value);
      auswertung.hidden = !fehler;
      if (!fehler) return { ok: true, meldung: "" };
      auswertung.replaceChildren(...auswertungTeile(schritte, false));
      if (zerlegen(feld.value).map((x) => x.n).join(" ") === zerlegen(a.falsch).map((x) => x.n).join(" ")) {
        return { ok: false, meldung: "Das ist noch der Satz von oben. Die Auswertung zeigt, wo etwas nicht stimmt." };
      }
      const gross = schritte.some((s) => s.art === "falsch" && s.soll.t !== s.ist.t && s.soll.t.toLowerCase() === s.ist.t.toLowerCase());
      return { ok: false, meldung: [fehler === 1 ? "Fast! Eine Stelle stimmt noch nicht." : `${fehler} Stellen stimmen noch nicht.`, gross ? "Achte auf Groß- und Kleinschreibung." : ""].filter(Boolean).join(" ") };
    },
    loesungZeigen() { feld.value = richtig[0]; auswertung.hidden = true; },
    hilfen: {
      // Scanner: zeigt, wo der Fehler im Satz oben steckt
      lupe() {
        const n = vergleich(a.falsch).fehler;
        scanner.textContent = `🔍 Scanner: Im Satz oben ${n === 1 ? "stimmt eine Stelle" : `stimmen ${n} Stellen`} nicht.`;
        scanner.hidden = false;
        return true;
      },
    },
    punkte: () => ({ punkte: feld.value.trim() ? Math.max(0, max - vergleich(feld.value).fehler) : 0, max }),
    sperren() { feld.readOnly = true; leiste.querySelectorAll("button").forEach((b) => { b.disabled = true; }); },
  };
}
