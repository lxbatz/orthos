// Lernstand im Spiel (Reiter „Status“ im Bordcomputer): Die Lernenden sehen selbst, welche Bereiche und Regeln schon sitzen.
// Grundlage ist zustand.statistik (Quests: erster und letzter Durchgang, Kämpfe: alle).
// Jede Aufgabe trägt seit dieser Version ihre Regeln mit (regeln, fehlerRegeln); ältere Einträge zählen nur in den Bereichen.

import { zustand } from "../zustand.js";
import { el } from "./fenster.js";
import { QUESTS, FERTIGKEITEN } from "../inhalte/quests.js";
import { REGELN } from "../inhalte/regeln.js";
import { regelkarten } from "./aufgaben.js";

export const BEREICH_DER_REGEL = (id) => ({ Z: "z", R: "r", Gr: "gr", Sb: "sb" })[String(id).match(/^[A-Za-z]+/)?.[0]] ?? null;
const prozent = (r, n) => (n ? Math.round((100 * r) / n) : 0);

/** Alle gewerteten Aufgaben: [{ quest, bereich, ok, regeln, fehlerRegeln }] (Wiederholungen zählen nicht). */
export function aufgabenSammeln() {
  const st = zustand.statistik;
  const liste = [];
  const questBereich = Object.fromEntries(QUESTS.map((q) => [q.id, q.fertigkeit]));
  for (const [id, q] of Object.entries(st.quests ?? {})) {
    const laeufe = [q.erster, q.letzter].filter(Boolean);
    if (laeufe.length === 2 && laeufe[0].datum === laeufe[1].datum) laeufe.pop();
    for (const lauf of laeufe) {
      for (const a of lauf.aufgaben ?? []) {
        if (a.wiederholung) continue;
        liste.push({ quest: id, bereich: questBereich[id], ok: Boolean(a.ersterVersuch), regeln: a.regeln, fehlerRegeln: a.fehlerRegeln });
      }
    }
  }
  for (const k of st.kaempfe ?? []) {
    for (const f of k.fragen ?? []) liste.push({ quest: k.quest, bereich: questBereich[k.quest], ok: Boolean(f.ok), regeln: f.regeln, fehlerRegeln: f.fehlerRegeln });
  }
  return liste;
}

/** Trefferquote im ersten Versuch je Regel: { Z4: { richtig, gesamt } } */
export function regelnAuswerten(aufgaben) {
  const regeln = {};
  for (const a of aufgaben) {
    if (!a.regeln) continue;                       // alter Eintrag ohne Regeln
    const falsch = new Set(a.ok ? [] : (a.fehlerRegeln?.length ? a.fehlerRegeln : a.regeln));
    for (const id of new Set([...a.regeln, ...falsch])) {
      const r = regeln[id] ??= { richtig: 0, gesamt: 0 };
      r.gesamt++;
      if (!falsch.has(id)) r.richtig++;
    }
  }
  return regeln;
}

function balken(anteil, titel) {
  return el("div", { class: "lern-balken", title: titel },
    el("div", { class: "lern-fuellung", style: `width:${Math.round(anteil * 100)}%` }));
}

/** Baustellen: Regeln mit mindestens zwei Aufgaben und unter 70 % im ersten Versuch (schwächste zuerst). */
export function baustellenVon(regeln) {
  return Object.entries(regeln).filter(([id, r]) => REGELN[id] && r.gesamt >= 2 && r.richtig / r.gesamt < 0.7)
    .sort(([, a], [, b]) => a.richtig / a.gesamt - b.richtig / b.gesamt).map(([id]) => id);
}

/** Inhalt des Reiters „Status“: Bereiche, Regeln, Baustellen, zuletzt gespielt. */
export function lernstandInhalt() {
  const aufgaben = aufgabenSammeln();
  const regeln = regelnAuswerten(aufgaben);

  // Bereiche
  const bereiche = Object.entries(FERTIGKEITEN).map(([f, info]) => {
    const quests = QUESTS.filter((q) => q.fertigkeit === f);
    const fertig = quests.filter((q) => zustand.erledigt?.[q.id]).length;
    const a = aufgaben.filter((x) => x.bereich === f);
    const richtig = a.filter((x) => x.ok).length;
    return el("div", { class: "lern-bereich" },
      el("div", { class: "lern-kopf" }, el("b", {}, info.name), el("span", {}, quests.length ? `${fertig} von ${quests.length} Quests` : "noch keine Quests")),
      a.length
        ? el("div", { class: "lern-zeile" }, balken(richtig / a.length, "Im ersten Versuch richtig"),
            el("span", { class: "lern-wert" }, `${prozent(richtig, a.length)} %`), el("small", {}, `${richtig} von ${a.length} Aufgaben im ersten Versuch`))
        : el("small", { class: "lern-leer" }, quests.length ? "Noch keine Aufgabe gelöst." : "Kommt in einer späteren Mission."));
  });

  // Regeln
  const eintraege = Object.entries(regeln).filter(([id]) => REGELN[id])
    .sort(([a], [b]) => a.localeCompare(b, "de", { numeric: true }));
  const regelListe = eintraege.length
    ? el("div", { class: "lern-regeln" }, eintraege.map(([id, r]) => el("div", { class: "lern-regel" },
        el("span", { class: "regel-id" }, id),
        el("span", { class: "lern-regel-name" }, REGELN[id].titel),
        balken(r.richtig / r.gesamt, `${r.richtig} von ${r.gesamt} im ersten Versuch`),
        el("span", { class: "lern-wert" }, `${r.richtig}/${r.gesamt}`))))
    : el("p", { class: "lern-leer" }, "Sobald du Aufgaben löst, siehst du hier jede Regel einzeln.");

  const baustellen = baustellenVon(regeln).slice(0, 2);

  // Letzte Quests
  const titel = Object.fromEntries(QUESTS.map((q) => [q.id, q.titel]));
  const letzte = Object.entries(zustand.statistik.quests ?? {}).filter(([, q]) => q.letzter)
    .sort(([, a], [, b]) => b.letzter.datum.localeCompare(a.letzter.datum)).slice(0, 5)
    .map(([id, q]) => {
      const a = q.letzter.aufgaben.filter((x) => !x.wiederholung);
      const ok = a.filter((x) => x.ersterVersuch).length;
      return el("li", {}, el("b", {}, titel[id] ?? id), " · ",
        new Date(q.letzter.datum).toLocaleDateString("de-DE"), " · ",
        `${ok} von ${a.length} im ersten Versuch`, q.durchgaenge > 1 ? ` · ${q.durchgaenge} Durchgänge` : "");
    });

  return [
    el("p", { class: "untertitel" }, "Hier siehst du, was schon sitzt. Gezählt wird, was du im ersten Versuch richtig hast. Wiederholungen nach „Lösung zeigen“ zählen nicht mit."),
    el("h3", {}, "Bereiche"),
    el("div", { class: "lern-bereiche" }, bereiche),
    el("h3", {}, "Regeln"),
    regelListe,
    baustellen.length ? el("h3", {}, "🔧 Deine Baustellen") : null,
    baustellen.length ? el("p", {}, "Diese Regeln klappen noch nicht sicher. Lies die Karte und spiele die Quest dazu noch einmal. Im Regelarchiv kannst du sie als Karteikarten üben.") : null,
    baustellen.length ? el("div", { class: "regelkarten" }, regelkarten(baustellen)) : null,
    letzte.length ? el("h3", {}, "Zuletzt gespielt") : null,
    letzte.length ? el("ul", { class: "lern-letzte" }, letzte) : null,
  ];
}
