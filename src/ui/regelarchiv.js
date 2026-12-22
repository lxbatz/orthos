// Regelarchiv im Bordcomputer: Regelkarten sammeln, nachlesen, als Karteikarten üben und herunterladen.
// Eine Karte gilt als gesammelt, sobald man eine Aufgabe zu ihrer Regel bearbeitet hat (zustand.statistik).
// Noch nicht gefundene Karten erscheinen gesperrt. Druckbogen und App-Datei enthalten nur gesammelte Karten.

import { el, knopf } from "./fenster.js";
import { REGELN } from "../inhalte/regeln.js";
import { QUESTS, FERTIGKEITEN } from "../inhalte/quests.js";
import { zustand } from "../zustand.js";
import { aufgabenSammeln, regelnAuswerten, baustellenVon, BEREICH_DER_REGEL } from "./lernstand.js";

const BEREICHE = ["z", "r", "gr", "sb"];
const kurzName = (b) => FERTIGKEITEN[b]?.name.replace(/\s*\(.*\)$/, "") ?? b;
// Reihenfolge wie im Spiel: Zeichensetzung, Rechtschreibung, Grammatik, Satzbau – darin nach Nummer
const sortiert = (ids) => [...ids].sort((a, b) => (BEREICHE.indexOf(BEREICH_DER_REGEL(a)) - BEREICHE.indexOf(BEREICH_DER_REGEL(b))) || a.localeCompare(b, "de", { numeric: true }));

/** Stand aller Regeln: { id: { gesammelt, richtig, gesamt, quests: Set } } */
export function regelStand() {
  const aufgaben = aufgabenSammeln();
  const quote = regelnAuswerten(aufgaben);
  const stand = Object.fromEntries(Object.keys(REGELN).map((id) => [id, { gesammelt: false, richtig: 0, gesamt: 0, quests: new Set() }]));
  for (const a of aufgaben) {
    for (const id of [...(a.regeln ?? []), ...(a.fehlerRegeln ?? [])]) {
      if (!stand[id]) continue;
      stand[id].gesammelt = true;
      if (a.quest) stand[id].quests.add(a.quest);
    }
  }
  for (const [id, r] of Object.entries(quote)) if (stand[id]) Object.assign(stand[id], { richtig: r.richtig, gesamt: r.gesamt });
  return { stand, baustellen: new Set(baustellenVon(quote)) };
}

const zustandUi = { filter: "alle", karte: null, ueben: null };

/** Inhalt des Reiters „Regelarchiv“. neuZeichnen() zeichnet den Reiter neu (nach Klicks), ueben(id) startet das Training zu einer Regel. */
export function regelarchivInhalt(neuZeichnen, ueben) {
  const { stand, baustellen } = regelStand();
  if (zustandUi.ueben) return uebenAnsicht(stand, neuZeichnen);
  if (zustandUi.karte && REGELN[zustandUi.karte]) return kartenAnsicht(zustandUi.karte, stand, baustellen, neuZeichnen, ueben);

  const alle = sortiert(Object.keys(REGELN));
  const gesammelt = alle.filter((id) => stand[id].gesammelt);
  const sichtbar = alle.filter((id) => zustandUi.filter === "alle" || BEREICH_DER_REGEL(id) === zustandUi.filter);

  const chip = (wert, text) => el("button", {
    type: "button", class: `archiv-chip${zustandUi.filter === wert ? " aktiv" : ""}`, "aria-pressed": zustandUi.filter === wert ? "true" : "false",
    onclick: () => { zustandUi.filter = wert; neuZeichnen(); },
  }, text);

  const kachel = (id) => {
    const s = stand[id];
    if (!s.gesammelt) {
      return el("div", { class: "archiv-karte gesperrt", title: "Noch nicht gefunden: Spiele die Quests, um diese Karte freizuschalten." },
        el("span", { class: "regel-id" }, id), el("span", { class: "archiv-titel" }, "🔒 noch nicht gefunden"));
    }
    const anteil = s.gesamt ? s.richtig / s.gesamt : null;
    return el("button", { type: "button", class: `archiv-karte${baustellen.has(id) ? " baustelle" : ""}`, onclick: () => { zustandUi.karte = id; neuZeichnen(); } },
      el("span", { class: "regel-id" }, id),
      el("span", { class: "archiv-titel" }, REGELN[id].titel),
      el("span", { class: "archiv-quote" }, baustellen.has(id) ? "🔧 Baustelle · " : "", anteil == null ? "noch ohne Wertung" : `${s.richtig} von ${s.gesamt} im 1. Versuch richtig`));
  };

  return [
    el("p", { class: "untertitel" }, "Jede Regel, der du in einer Aufgabe begegnest, landet hier als Karte. Tippe eine Karte an, um sie nachzulesen."),
    el("div", { class: "archiv-zaehler" },
      el("b", {}, `${gesammelt.length} von ${alle.length}`), " Regelkarten gesammelt",
      el("div", { class: "lern-balken" }, el("div", { class: "lern-fuellung", style: `width:${Math.round((100 * gesammelt.length) / alle.length)}%` }))),
    el("div", { class: "archiv-chips", role: "group", "aria-label": "Bereich wählen" },
      chip("alle", "Alle"), BEREICHE.map((b) => chip(b, kurzName(b)))),
    BEREICHE.filter((b) => zustandUi.filter === "alle" || zustandUi.filter === b).map((b) => {
      const ids = sichtbar.filter((id) => BEREICH_DER_REGEL(id) === b);
      return ids.length ? [
        el("h3", { class: "archiv-bereich" }, kurzName(b), el("span", {}, ` · ${ids.filter((id) => stand[id].gesammelt).length} von ${ids.length}`)),
        el("div", { class: "archiv-raster" }, ids.map(kachel)),
      ] : null;
    }),
    el("h3", {}, "🃏 Lernen mit Karteikarten"),
    gesammelt.length
      ? [
          el("p", {}, "Üben: Du siehst den Namen der Regel, erinnerst dich und drehst die Karte um."),
          el("div", { class: "knopfleiste", style: "justify-content:flex-start;margin-top:6px" },
            knopf(`Alle gesammelten üben (${gesammelt.length})`, () => { zustandUi.ueben = uebenStarten(gesammelt); neuZeichnen(); }),
            baustellen.size ? knopf(`Nur Baustellen üben (${baustellen.size})`, () => { zustandUi.ueben = uebenStarten(sortiert(baustellen)); neuZeichnen(); }, "knopf zweitrangig") : null),
          el("p", { style: "margin-top:14px" }, "Mitnehmen: als Bogen zum Ausdrucken (Vorder- und Rückseite, doppelseitig drucken und ausschneiden) oder als Datei für Lern-Apps wie Anki oder Quizlet."),
          el("div", { class: "knopfleiste", style: "justify-content:flex-start;margin-top:6px" },
            knopf("🖨️ Druckbogen öffnen", () => druckbogen(gesammelt), "knopf zweitrangig"),
            knopf("📥 Datei für Lern-Apps", () => appDatei(gesammelt), "knopf zweitrangig"),
            baustellen.size ? knopf("🖨️ Nur Baustellen drucken", () => druckbogen(sortiert(baustellen)), "knopf zweitrangig") : null),
          el("p", { class: "untertitel", style: "margin-top:8px" }, "Anki: Datei über „Importieren“ öffnen. Quizlet: Datei öffnen, den Text kopieren und bei „Importieren“ einfügen (Trennzeichen: Tab)."),
        ]
      : el("p", { class: "lern-leer" }, "Sobald du die erste Aufgabe gelöst hast, kannst du hier mit Karteikarten üben."),
  ];
}

function regelKarte(id) {
  const r = REGELN[id];
  return el("div", { class: "regelkarte" },
    el("div", { class: "regel-kopf" }, el("span", { class: "regel-id" }, id), " ", r.titel),
    el("p", {}, r.regel),
    el("p", { class: "regel-probe" }, el("b", {}, "Probe: "), r.probe),
    el("p", { class: "regel-beispiel" }, el("b", {}, "Beispiel: "), r.beispiel));
}

function kartenAnsicht(id, stand, baustellen, neuZeichnen, ueben) {
  const s = stand[id];
  const titel = Object.fromEntries(QUESTS.map((q) => [q.id, q.titel]));
  const quests = [...s.quests].map((q) => titel[q]).filter(Boolean);
  return [
    el("div", { class: "knopfleiste", style: "justify-content:flex-start;margin:0 0 10px" },
      knopf("◂ Zurück zum Archiv", () => { zustandUi.karte = null; neuZeichnen(); }, "knopf zweitrangig")),
    regelKarte(id),
    el("p", { style: "margin-top:12px" },
      el("b", {}, "Bereich: "), kurzName(BEREICH_DER_REGEL(id)), el("br"),
      el("b", {}, "Im ersten Versuch: "), s.gesamt ? `${s.richtig} von ${s.gesamt} richtig` : "noch ohne Wertung",
      baustellen.has(id) ? " · 🔧 Baustelle" : "", el("br"),
      quests.length ? [el("b", {}, "Geübt in: "), quests.join(", ")] : null),
    el("div", { class: "knopfleiste", style: "justify-content:flex-start" }, knopf("🎯 Diese Regel trainieren", () => ueben(id))),
  ];
}

// ---------- Karteikarten üben ----------

function uebenStarten(ids) {
  const stapel = [...ids];
  for (let i = stapel.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [stapel[i], stapel[j]] = [stapel[j], stapel[i]]; }
  return { stapel, gesamt: ids.length, gewusst: 0, nochmal: 0, umgedreht: false };
}

function uebenAnsicht(stand, neuZeichnen) {
  const u = zustandUi.ueben;
  const beenden = knopf("Üben beenden", () => { zustandUi.ueben = null; neuZeichnen(); }, "knopf zweitrangig");
  if (!u.stapel.length) {
    return [
      el("h3", {}, "✅ Stapel geschafft"),
      el("p", {}, `${u.gesamt} ${u.gesamt === 1 ? "Karte" : "Karten"} geübt. Beim ersten Umdrehen gewusst: ${u.gewusst}. Karten, die du noch einmal sehen wolltest, kamen am Ende wieder.`),
      el("div", { class: "knopfleiste", style: "justify-content:flex-start" }, beenden),
    ];
  }
  const id = u.stapel[0];
  const r = REGELN[id];
  const weiter = (gewusst) => {
    u.stapel.shift();
    if (gewusst) u.gewusst += u.zurueck?.has(id) ? 0 : 1;
    else { (u.zurueck ??= new Set()).add(id); u.stapel.push(id); u.nochmal++; }
    u.umgedreht = false;
    neuZeichnen();
  };
  return [
    el("div", { class: "ueben-kopf" }, el("span", {}, `Noch ${u.stapel.length} ${u.stapel.length === 1 ? "Karte" : "Karten"} im Stapel`), beenden),
    u.umgedreht
      ? el("div", { class: "karteikarte rueckseite" }, regelKarte(id))
      : el("div", { class: "karteikarte vorderseite" },
          el("span", { class: "regel-id" }, id),
          el("div", { class: "karteikarte-titel" }, r.titel),
          el("p", { class: "untertitel" }, "Wie lautet die Regel, und mit welcher Probe prüfst du sie? Denk kurz nach.")),
    u.umgedreht
      ? el("div", { class: "knopfleiste", style: "justify-content:center" },
          knopf("↻ Noch unsicher", () => weiter(false), "knopf zweitrangig"),
          knopf("✓ Gewusst", () => weiter(true)))
      : el("div", { class: "knopfleiste", style: "justify-content:center" },
          knopf("Karte umdrehen", () => { u.umgedreht = true; neuZeichnen(); })),
  ];
}

/** Beim Schließen oder Reiterwechsel: Übungsstapel und offene Karte vergessen. */
export function regelarchivZuruecksetzen() {
  zustandUi.karte = null;
  zustandUi.ueben = null;
}

// ---------- Herunterladen ----------

function herunterladen(name, inhalt, typ) {
  const url = URL.createObjectURL(new Blob([inhalt], { type: typ }));
  const a = el("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const flach = (t) => String(t).replace(/[\t\r\n]+/g, " ").trim();

/** Tab-getrennte Textdatei: Vorderseite (Kennung und Titel) – Rückseite (Regel, Probe, Beispiel). Für Anki und Quizlet. */
function appDatei(ids) {
  const zeilen = ids.map((id) => {
    const r = REGELN[id];
    return `${flach(`${id} · ${r.titel}`)}\t${flach(`${r.regel} Probe: ${r.probe} Beispiel: ${r.beispiel}`)}`;
  });
  herunterladen("Orthos_Regelkarten.txt", "﻿" + zeilen.join("\n") + "\n", "text/plain;charset=utf-8");
}

const html = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/**
 * Druckbogen in einem neuen Tab: je Seite acht Karten (2 × 4). Auf jede Vorderseite folgt die passende Rückseite,
 * gespiegelt, damit beim doppelseitigen Druck (lange Kante) Vorder- und Rückseite übereinanderliegen.
 */
function druckbogen(ids) {
  const name = zustand.held?.name ? ` von ${zustand.held.name}` : "";
  const seiten = [];
  for (let i = 0; i < ids.length; i += 8) {
    const teil = ids.slice(i, i + 8);
    while (teil.length < 8) teil.push(null);
    const vorne = teil.map((id) => (id
      ? `<div class="karte vorne"><span class="id">${html(id)}</span><div class="titel">${html(REGELN[id].titel)}</div><div class="frage">Wie lautet die Regel? Welche Probe hilft?</div><div class="fuss">Orthos · Regelarchiv</div></div>`
      : `<div class="karte leer"></div>`));
    // Rückseite: Spalten tauschen (links ↔ rechts)
    const hinten = [];
    for (let z = 0; z < 4; z++) {
      for (const sp of [1, 0]) {
        const id = teil[z * 2 + sp];
        const r = id ? REGELN[id] : null;
        hinten.push(r
          ? `<div class="karte hinten"><div class="kopf"><span class="id">${html(id)}</span> ${html(r.titel)}</div><p>${html(r.regel)}</p><p><b>Probe:</b> ${html(r.probe)}</p><p class="bsp"><b>Beispiel:</b> ${html(r.beispiel)}</p></div>`
          : `<div class="karte leer"></div>`);
      }
    }
    seiten.push(`<section class="seite">${vorne.join("")}</section><section class="seite">${hinten.join("")}</section>`);
  }
  const doc = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Orthos – Regelkarten${html(name)}</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", system-ui, sans-serif; color: #10202c; background: #e8eef2; }
  .leiste { position: sticky; top: 0; background: #0e1a26; color: #e8f0f5; padding: 10px 16px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
  .leiste button { font: inherit; font-weight: 600; background: #7ae4f4; color: #0b0f16; border: 0; border-radius: 4px; padding: 8px 16px; cursor: pointer; }
  .leiste span { font-size: 14px; color: #a9b8c4; }
  .seite { width: 190mm; height: 277mm; margin: 12px auto; background: #fff; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); }
  .karte { border: 0.3mm dashed #9aa8b4; padding: 5mm 6mm; overflow: hidden; display: flex; flex-direction: column; font-size: 10.5pt; line-height: 1.35; }
  .karte.leer { background: #fff; }
  .id { display: inline-block; background: #1f7f94; color: #fff; border-radius: 1mm; padding: 0.3mm 1.6mm; font-weight: 700; font-size: 9pt; }
  .vorne { justify-content: center; align-items: center; text-align: center; gap: 3mm; }
  .vorne .titel { font-size: 15pt; font-weight: 700; }
  .vorne .frage { color: #45586a; font-size: 10pt; }
  .vorne .fuss { color: #8a9aa6; font-size: 8pt; margin-top: auto; }
  .vorne .id { margin-top: auto; }
  .hinten .kopf { font-weight: 700; margin-bottom: 1.5mm; }
  .hinten p { margin: 0 0 1.5mm; }
  .hinten .bsp { font-style: italic; color: #33495a; }
  @media print { body { background: #fff; } .leiste { display: none; } .seite { margin: 0; break-after: page; } }
  @media (max-width: 800px) { .seite { width: 100%; height: auto; min-height: 120vw; } }
</style></head><body>
<div class="leiste"><button onclick="print()">🖨️ Drucken</button><span>Doppelseitig drucken (an der langen Kante spiegeln), dann an den gestrichelten Linien ausschneiden. ${ids.length} Karten${html(name)}.</span></div>
${seiten.join("\n")}
</body></html>`;
  const url = URL.createObjectURL(new Blob([doc], { type: "text/html;charset=utf-8" }));
  const fenster = window.open(url, "_blank");
  if (!fenster) herunterladen("Orthos_Regelkarten.html", doc, "text/html;charset=utf-8"); // Popup gesperrt: als Datei
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
