// Bordcomputer: ein Terminal mit Reitern – Crewakte (Ausweis), Status (Lernstand), Training, Logbuch (Verlauf, Quests,
// Fehler aus dem ersten Versuch) und Regelarchiv (Karten sammeln, üben, herunterladen). Ersetzt Ausweis und Lernstand
// in der Leiste oben und das Dashboard für Lernende: Alles liest direkt aus dem Spielstand, ohne Datei.
// Zu öffnen über den Knopf oben, die Tasten B, P und L, die Bordcomputer-Konsole auf der Station und das Shuttle.

import { el, zeigen, knopf, schliessen, beimSchliessen } from "./fenster.js";
import { zustand, stufeVon } from "../zustand.js";
import { QUESTS } from "../inhalte/quests.js";
import { crewakteInhalt } from "./heldenpass.js";
import { lernstandInhalt } from "./lernstand.js";
import { trainingInhalt, trainingStarten } from "./training.js";
import { regelarchivInhalt, regelarchivZuruecksetzen } from "./regelarchiv.js";

const REITER = [
  { id: "crew", symbol: "🪪", name: "Crewakte" },
  { id: "status", symbol: "📊", name: "Status" },
  { id: "training", symbol: "🎯", name: "Training" },
  { id: "logbuch", symbol: "📈", name: "Logbuch" },
  { id: "regeln", symbol: "🗂️", name: "Regelarchiv" },
];
let aktuell = "status";
let offen = false;
let wartende = [];
beimSchliessen(() => {
  offen = false;
  regelarchivZuruecksetzen();
  const w = wartende; wartende = [];
  w.forEach((fertig) => fertig());
});

/**
 * Für Objekte in der Welt (Konsole auf der Station, Shuttle): öffnet den Bordcomputer und wartet, bis er geschlossen ist.
 * Sonst schließt das Spiel das Fenster sofort wieder, weil es nach jeder Interaktion aufräumt.
 */
export function bordcomputerBenutzen(reiter) {
  return new Promise((fertig) => {
    bordcomputerAnzeigen(reiter);
    wartende.push(fertig);
  });
}

/** Reiter wechseln und oben anfangen. */
function wechseln(reiter) {
  bordcomputerAnzeigen(reiter);
  document.getElementById("fenster").scrollTop = 0;
}
/** Startet eine Trainingsrunde (gemischt oder zu einer Regel); danach geht es zurück in den Reiter „Training“. */
const ueben = (ziel) => trainingStarten(ziel, () => wechseln("training"));

/** Öffnet den Bordcomputer (oder wechselt den Reiter). */
export function bordcomputerAnzeigen(reiter = aktuell) {
  const neu = !offen;
  if (reiter !== aktuell) regelarchivZuruecksetzen();
  aktuell = REITER.some((r) => r.id === reiter) ? reiter : "status";
  const fensterEl = document.getElementById("fenster");
  const scroll = neu ? 0 : fensterEl.scrollTop;
  const name = zustand.held?.name;
  const s = stufeVon(zustand.xp);

  const leiste = el("div", { class: "terminal-reiter", role: "tablist", "aria-label": "Bereiche des Bordcomputers" },
    REITER.map((r) => el("button", {
      type: "button", role: "tab", class: `terminal-tab${r.id === aktuell ? " aktiv" : ""}`, "aria-selected": r.id === aktuell ? "true" : "false",
      onclick: () => { if (r.id !== aktuell) wechseln(r.id); },
    }, el("span", { "aria-hidden": "true" }, r.symbol), " ", r.name)));

  const inhalt = aktuell === "crew" ? crewakteInhalt({ zurueck: () => bordcomputerAnzeigen("crew") })
    : aktuell === "status" ? lernstandInhalt(() => wechseln("training"))
    : aktuell === "training" ? trainingInhalt(ueben)
    : aktuell === "logbuch" ? logbuchInhalt()
    : regelarchivInhalt(() => bordcomputerAnzeigen("regeln"), ueben);

  zeigen(el("div", { class: `terminal${neu ? " terminal-start" : ""}` },
    el("div", { class: "terminal-kopf" },
      el("div", { class: "terminal-titel" }, "Bordcomputer", el("span", {}, " · Station Orthos")),
      el("div", { class: "terminal-zeile" }, "> Zugriff auf Crewakte", name ? ` ${name.toUpperCase()}` : "", " … ", el("b", {}, "OK"),
        name ? el("span", { class: "terminal-rang" }, ` · ${s.titel} · ${zustand.xp} XP`) : null)),
    leiste,
    el("div", { class: "terminal-inhalt", role: "tabpanel" }, inhalt),
    el("div", { class: "knopfleiste" }, knopf("Schließen", schliessen))));
  fensterEl.classList.add("terminal-fenster");
  fensterEl.scrollTop = scroll;
  offen = true;
}

// ---------- Logbuch ----------

const SVG = "http://www.w3.org/2000/svg";
function svg(tag, attrs = {}, ...kinder) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const k of kinder) e.append(k instanceof Node ? k : String(k));
  return e;
}
const titel = (text) => svg("title", {}, text);
const datumKurz = (t) => new Date(t).toLocaleDateString("de-DE", { day: "numeric", month: "numeric" });
const datumLang = (t) => new Date(t).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
const minuten = (sek) => (sek >= 3600 ? `${Math.floor(sek / 3600)} h ${Math.round((sek % 3600) / 60)} min` : `${Math.round(sek / 60)} min`);
const prozent = (x) => (x == null ? "–" : `${Math.round(x * 100)} %`);

/** XP über die Zeit als Treppenlinie (jeder Punkt hat einen Tooltip). */
function xpVerlauf() {
  const punkte = [];
  let summe = 0;
  for (const p of [...(zustand.protokoll ?? [])].sort((a, b) => new Date(a.datum) - new Date(b.datum))) {
    summe += p.xp;
    punkte.push({ t: new Date(p.datum).getTime(), xp: summe, grund: p.grund });
  }
  if (!punkte.length) return el("p", { class: "lern-leer" }, "Noch keine XP gesammelt.");
  const W = 420, H = 170, L = 42, R = 14, O = 14, U = 24;
  const t0 = punkte[0].t, t1 = Math.max(punkte.at(-1).t, t0 + 864e5);
  const ymax = Math.max(100, Math.ceil(punkte.at(-1).xp / 100) * 100);
  const x = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - R);
  const y = (v) => O + (1 - v / ymax) * (H - O - U);
  const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "terminal-diagramm", role: "img", "aria-label": `XP-Verlauf, zuletzt ${summe} XP` });
  for (let v = 0; v <= ymax; v += ymax / 4) {
    g.append(svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "achse" }), svg("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end", class: "achsentext" }, Math.round(v)));
  }
  g.append(svg("text", { x: L, y: H - 6, class: "achsentext" }, datumKurz(t0)), svg("text", { x: W - R, y: H - 6, "text-anchor": "end", class: "achsentext" }, datumKurz(t1)));
  let d = `M${x(punkte[0].t)},${y(0)}`;
  for (const p of punkte) d += ` H${x(p.t)} V${y(p.xp)}`;
  d += ` H${x(t1)}`;
  g.append(svg("path", { d: d + ` V${y(0)} Z`, class: "flaeche" }), svg("path", { d, class: "linie" }));
  const letzte = punkte.at(-1);
  g.append(svg("circle", { cx: x(t1), cy: y(letzte.xp), r: 4.5, class: "punkt" }),
    svg("text", { x: x(t1) - 8, y: y(letzte.xp) - 9, "text-anchor": "end", class: "wertetext" }, `${letzte.xp} XP`));
  for (const p of punkte) {
    g.append(svg("rect", { x: x(p.t) - 6, y: O, width: 12, height: H - O - U, fill: "transparent" }, titel(`${p.xp} XP · ${p.grund} · ${datumLang(p.t)}`)));
  }
  return g;
}

/** Spielzeit pro Tag, letzte vier Wochen (Balken mit Tooltip). */
function spielzeitTage() {
  const W = 420, H = 150, L = 34, R = 6, O = 18, U = 22, tage = 28;
  const heute = new Date();
  const werte = [];
  for (let i = tage - 1; i >= 0; i--) {
    const t = new Date(heute); t.setDate(heute.getDate() - i);
    werte.push({ t, min: (zustand.statistik.tage?.[t.toLocaleDateString("sv-SE")] ?? 0) / 60 });
  }
  if (!werte.some((w) => w.min > 0)) return el("p", { class: "lern-leer" }, "In den letzten vier Wochen noch keine Spielzeit.");
  const ymax = Math.max(15, Math.ceil(Math.max(...werte.map((w) => w.min)) / 15) * 15);
  const bw = (W - L - R) / tage;
  const y = (v) => O + (1 - v / ymax) * (H - O - U);
  const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "terminal-diagramm", role: "img", "aria-label": "Spielzeit pro Tag in den letzten vier Wochen" });
  for (let v = 0; v <= ymax; v += ymax / 3) {
    g.append(svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "achse" }), svg("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end", class: "achsentext" }, Math.round(v)));
  }
  werte.forEach((w, i) => {
    const xx = L + i * bw;
    if (w.min > 0) {
      const h = Math.max(2, (w.min / ymax) * (H - O - U));
      g.append(svg("rect", { x: xx + 1, y: y(0) - h, width: Math.max(2, bw - 2), height: h, rx: 2, class: "balken" }));
    }
    g.append(svg("rect", { x: xx, y: O, width: bw, height: H - O - U, fill: "transparent" }, titel(`${Math.round(w.min)} min · ${datumLang(w.t)}`)));
    if (i % 7 === 0 || i === tage - 1) g.append(svg("text", { x: xx + bw / 2, y: H - 6, "text-anchor": "middle", class: "achsentext" }, datumKurz(w.t)));
  });
  g.append(svg("text", { x: L - 6, y: 10, "text-anchor": "end", class: "achsentext" }, "min"));
  return g;
}

/** Je Quest: Stand, Trefferquote im ersten Durchgang, Datum. Dazu die Aufgaben, die im ersten Versuch nicht geklappt haben. */
function questDaten() {
  const st = zustand.statistik;
  const zeilen = [], falsch = [];
  for (const q of QUESTS) {
    const erledigt = Boolean(zustand.erledigt?.[q.id]);
    let rate = null, datum = null;
    if (q.kampf) {
      const k = (st.kaempfe ?? []).filter((x) => x.quest === q.id);
      if (k[0]) {
        rate = k[0].richtig / Math.max(1, k[0].richtig + k[0].falsch);
        datum = (k.find((x) => x.sieg) ?? k[0]).datum;
        k[0].fragen.forEach((f) => { if (!f.ok) falsch.push({ q, frage: f.frage, regeln: f.regeln }); });
      }
    } else {
      const e = st.quests?.[q.id]?.erster;
      if (e) {
        const a = e.aufgaben.filter((x) => !x.wiederholung);
        rate = a.length ? a.filter((x) => x.ersterVersuch).length / a.length : null;
        datum = e.datum;
        a.forEach((x) => { if (!x.ersterVersuch && x.typ !== "freitext") falsch.push({ q, frage: x.frage, regeln: x.fehlerRegeln?.length ? x.fehlerRegeln : x.regeln }); });
      }
    }
    if (erledigt || datum) zeilen.push({ q, erledigt, rate, datum });
  }
  return { zeilen, falsch };
}

function logbuchInhalt() {
  const { zeilen, falsch } = questDaten();
  const st = zustand.statistik;
  const heute = new Date();
  let woche = 0;
  for (let i = 0; i < 7; i++) { const t = new Date(heute); t.setDate(heute.getDate() - i); woche += st.tage?.[t.toLocaleDateString("sv-SE")] ?? 0; }
  const fertig = QUESTS.filter((q) => zustand.erledigt?.[q.id]).length;

  return [
    el("div", { class: "terminal-kennzahlen" },
      el("div", {}, el("b", {}, `${zustand.xp}`), "XP"),
      el("div", {}, el("b", {}, `${fertig}/${QUESTS.length}`), "Quests erledigt"),
      el("div", {}, el("b", {}, minuten(st.spielzeit ?? 0)), "Spielzeit gesamt"),
      el("div", {}, el("b", {}, minuten(woche)), "in den letzten 7 Tagen")),
    el("div", { class: "terminal-diagramme" },
      el("div", {}, el("h3", {}, "XP-Verlauf"), xpVerlauf()),
      el("div", {}, el("h3", {}, "Spielzeit pro Tag"), spielzeitTage())),
    el("h3", {}, "Quests"),
    zeilen.length
      ? el("div", { class: "tabelle-rahmen" }, el("table", { class: "terminal-tabelle" },
          el("thead", {}, el("tr", {}, el("th", {}, "Quest"), el("th", {}, "Stand"), el("th", { class: "r" }, "1. Versuch"), el("th", { class: "r" }, "Datum"))),
          el("tbody", {}, zeilen.map(({ q, erledigt, rate, datum }) => el("tr", {},
            el("td", {}, q.titel, el("div", { class: "klein" }, q.thema)),
            el("td", {}, erledigt ? "✓" : "…", el("span", { class: "stand-wort" }, erledigt ? " erledigt" : " begonnen")),
            el("td", { class: "r" }, prozent(rate)),
            el("td", { class: "r" }, datum ? datumKurz(datum) : "–"))))))
      : el("p", { class: "lern-leer" }, "Noch keine Quest begonnen."),
    el("h3", {}, `Im ersten Versuch nicht geklappt (${falsch.length})`),
    falsch.length
      ? el("ul", { class: "terminal-liste" }, falsch.map(({ q, frage, regeln }) => el("li", {},
          el("b", {}, q.titel), ": ", frage ?? "Aufgabe",
          regeln?.length ? el("span", { class: "klein" }, " · Regel ", regeln.join(", ")) : null)))
      : el("p", { class: "lern-leer" }, "Nichts – alles im ersten Versuch richtig oder noch keine Aufgaben."),
  ];
}
