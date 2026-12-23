// Training im Bordcomputer: übt gezielt die Regeln, die noch nicht sitzen.
// Auswahl: zuerst Baustellen, dann Regeln mit einem Fehler in letzter Zeit, zum Schluss Regeln, die man lange nicht geübt hat.
// Nach einem Fehler kommt am Ende eine andere Aufgabe zur selben Regel dazu. Der Vorrat besteht aus inhalte/training.js
// und den Aufgaben aus geschafften Quests. Ergebnisse stehen in zustand.statistik.training und zählen im Lernstand mit.

import { el, zeigen, knopf, fokus, beimSchliessen } from "./fenster.js";
import { aufgabenFolge, regelnDerAufgabe, regelkarten } from "./aufgaben.js";
import { aufgabenSammeln, regelnAuswerten, baustellenVon, istBaustelle, fehlenBisBehoben } from "./lernstand.js";
import { zustand, trainingsrunde, trainingMerken, xpGeben, speichern } from "../zustand.js";
import { mischen } from "../hilfen.js";
import { ton } from "../ton.js";
import { REGELN } from "../inhalte/regeln.js";
import { TRAINING } from "../inhalte/training.js";
import * as station from "../inhalte/station.js";
import * as kolonios from "../inhalte/kolonios.js";
import * as orthogon from "../inhalte/orthogon.js";
import * as organon from "../inhalte/organon.js";
import * as sprachlabor from "../inhalte/sprachlabor.js";

const RUNDE = 8;            // Aufgaben in einer gemischten Runde
const RUNDE_REGEL = 4;      // Aufgaben, wenn man eine einzelne Regel übt
const NACHSCHUB = 3;        // höchstens so viele Zusatzaufgaben
const XP_RICHTIG = 2, XP_TAG = 30;
const EINSTIEG = ["Z4", "R1", "Gr1", "R10", "Z7", "R2", "Sb1", "Gr4"]; // häufige Fehler, solange es noch keinen Lernstand gibt

// Aufgaben aus diesen Quests kommen dazu, sobald die Quest geschafft ist
const QUEST_AUFGABEN = {
  station_funkspruch: station.FUNKSPRUCH, station_logbuch: station.LOGBUCH,
  kolonios_landung: kolonios.LANDUNG, kolonios_schicht: kolonios.SCHICHT, kolonios_labor: kolonios.LABOR,
  kolonios_infinitiv: kolonios.INFINITIV, kolonios_funk: kolonios.FUNK,
  orthogon_inschrift: orthogon.INSCHRIFT, orthogon_saeulen: orthogon.SAEULEN, orthogon_wasser: orthogon.WASSER, orthogon_katalog: orthogon.KATALOG, orthogon_fugen: orthogon.FUGEN,
  organon_proben: organon.PROBEN, organon_artikel: organon.ARTIKEL, organon_knochen: organon.KNOCHEN, organon_gelenke: organon.GELENKE,
  organon_muskel: organon.MUSKEL, organon_reflex: organon.REFLEX, organon_nerven: organon.NERVEN, organon_synapse: organon.SYNAPSE, organon_wirbel: organon.WIRBEL,
  station_wortarten: sprachlabor.WORTARTEN, station_satzglieder: sprachlabor.SATZGLIEDER, station_tempus: sprachlabor.TEMPUS,
  station_passiv: sprachlabor.PASSIV, station_modi: sprachlabor.MODI, station_redewiedergabe: sprachlabor.REDEWIEDERGABE, station_adverbial: sprachlabor.ADVERBIAL, station_zitate: sprachlabor.ZITATE,
};
const GEEIGNET = new Set(["auswahl", "luecke", "ordnen", "zuordnen", "richtigfalsch", "satzzeichen", "umschalten", "datenstrom", "fehlerfinden", "verbessern"]);

/** Kurze Kennung einer Aufgabe, damit das Training sich merken kann, was schon dran war. */
function kennung(a) {
  const text = [a.frage, a.text, a.falsch, a.optionen?.[0], a.teile?.[0], a.aussagen?.[0]?.[0], a.paare?.[0]?.[0]].join("|");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (h * 33 + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Aufgaben zu einer Regel, die passendste zuerst: neue Trainingsaufgaben, Aufgaben aus Quests, dann die am längsten nicht geübten. */
function vorratZu(regel) {
  const zuletzt = new Map();
  let n = 0;
  for (const r of zustand.statistik.training.runden) for (const a of r.aufgaben) zuletzt.set(a.k, ++n);
  const quests = Object.entries(QUEST_AUFGABEN).filter(([id]) => zustand.erledigt?.[id]).flatMap(([, liste]) => liste)
    .filter((a) => GEEIGNET.has(a.typ) && !a.lesetext && !a.hoertext && [a.regel].flat()[0] === regel && regelnDerAufgabe(a).length <= 2);
  const rang = (a, quest) => (zuletzt.has(kennung(a)) ? 1 + zuletzt.get(kennung(a)) : quest ? 1 : 0);
  return mischen([
    ...TRAINING.filter((a) => [a.regel].flat()[0] === regel).map((a) => ({ a, rang: rang(a, false) })),
    ...quests.map((a) => ({ a, rang: rang(a, true) })),
  ]).sort((x, y) => x.rang - y.rang).map((x) => x.a);
}

const auswertung = () => regelnAuswerten(aufgabenSammeln());

/** Welche Regeln heute dran sind: [{ id, grund: "baustelle"|"fehler"|"auffrischen"|"einstieg", anzahl }] */
export function trainingsplan() {
  const regeln = Object.fromEntries(Object.entries(auswertung()).filter(([id]) => REGELN[id]));
  if (!Object.keys(regeln).length) return EINSTIEG.map((id) => ({ id, grund: "einstieg", anzahl: 1 }));
  const plan = [];
  let frei = RUNDE;
  const dazu = (id, grund, anzahl) => { const k = Math.min(anzahl, frei); if (k > 0) { plan.push({ id, grund, anzahl: k }); frei -= k; } };
  baustellenVon(regeln).slice(0, 3).forEach((id) => dazu(id, "baustelle", 2));
  const alt = (a, b) => String(regeln[a].datum ?? "").localeCompare(String(regeln[b].datum ?? ""));
  const rest = Object.keys(regeln).filter((id) => !istBaustelle(regeln[id].letzte));
  const fehler = rest.filter((id) => regeln[id].letzte.includes(false)).sort((a, b) => alt(b, a));
  const sitzt = rest.filter((id) => !regeln[id].letzte.includes(false)).sort(alt);
  // Mindestens eine Regel zum Auffrischen, damit Gelerntes nicht verschwindet
  fehler.slice(0, Math.max(0, frei - (sitzt.length ? 1 : 0))).forEach((id) => dazu(id, "fehler", 1));
  sitzt.forEach((id) => dazu(id, "auffrischen", 1));
  // Am Anfang kennt man erst wenige Regeln: dann bis zu drei Aufgaben je Regel
  for (let k = 0; k < 2; k++) for (const p of plan) if (frei > 0 && p.anzahl < 3) { p.anzahl++; frei--; }
  return plan;
}

/** Aufgaben zum Plan, reihum gemischt: Gleiche Regeln stehen nicht direkt hintereinander, wenn es anders geht. */
function aufgabenZu(plan) {
  const stapel = plan.map((p) => vorratZu(p.id).slice(0, p.anzahl));
  const liste = [];
  for (let k = 0; stapel.some((s) => s.length > k); k++) liste.push(...stapel.filter((s) => s.length > k).map((s) => s[k]));
  return liste;
}

// ---------- Runde ----------

let laufend = null; // { runde, vorher, xp }

/** XP einmal je Runde: 2 XP für jede Aufgabe im ersten Versuch, höchstens 30 am Tag. */
function abrechnen() {
  const l = laufend;
  laufend = null;
  if (!l?.runde) return { xp: 0, ergebnis: null };
  const t = zustand.statistik.training;
  const tag = new Date().toLocaleDateString("sv-SE");
  if (t.xpTag?.tag !== tag) t.xpTag = { tag, xp: 0 };
  const verdient = l.runde.aufgaben.filter((a) => a.ok).length * XP_RICHTIG;
  const xp = Math.max(0, Math.min(verdient, XP_TAG - t.xpTag.xp));
  t.xpTag.xp += xp;
  const ergebnis = xp ? xpGeben(xp, "Training") : null;
  speichern();
  return { xp, ergebnis, gedeckelt: xp < verdient };
}
// Fenster mitten in der Runde geschlossen (Esc): Das Geübte zählt trotzdem
beimSchliessen(() => { if (laufend) abrechnen(); });

/** Startet eine Runde. ziel: Kennung einer Regel oder null (gemischt). zurueck(): zurück in den Bordcomputer. */
export async function trainingStarten(ziel, zurueck) {
  const plan = ziel ? [{ id: ziel, grund: "regel", anzahl: RUNDE_REGEL }] : trainingsplan();
  const aufgaben = aufgabenZu(plan);
  const benutzt = new Set(aufgaben.map(kennung));
  let nachgelegt = 0;
  const meine = laufend = { runde: null, vorher: auswertung() };
  const e = await aufgabenFolge({
    titel: ziel ? `Training: Regel ${ziel}` : "Training",
    untertitel: ziel ? REGELN[ziel].titel : "Deine Regeln gemischt",
    aufgaben,
    training: {
      nachschub(a) {
        if (nachgelegt >= NACHSCHUB) return null;
        const neu = vorratZu([a.regel].flat()[0]).find((x) => !benutzt.has(kennung(x)));
        if (!neu) return null;
        nachgelegt++;
        benutzt.add(kennung(neu));
        return neu;
      },
      gemerkt(p, a) {
        if (p.wiederholung || laufend !== meine) return;
        meine.runde ??= trainingsrunde(ziel ?? null);
        trainingMerken(meine.runde, { k: kennung(a), ok: p.ersterVersuch, regeln: p.regeln, fehlerRegeln: p.fehlerRegeln });
      },
    },
  });
  if (laufend !== meine) return;
  if (!meine.runde) { laufend = null; zurueck(); return; }
  berichtZeigen(meine, Boolean(e.abgebrochen), ziel, zurueck);
}

const letzteZeichen = (letzte) => el("span", { class: "tr-letzte", role: "img", "aria-label": `Zuletzt: ${letzte.map((x) => (x ? "richtig" : "falsch")).join(", ")}` },
  letzte.map((x) => el("i", { class: x ? "ok" : "nein", "aria-hidden": "true" }, x ? "✓" : "✗")));

const nochRichtige = (letzte) => { const n = fehlenBisBehoben(letzte); return `noch ${n} ${n === 1 ? "richtige Aufgabe" : "richtige in Folge"}`; };

function berichtZeigen(l, abgebrochen, ziel, zurueck) {
  const { runde, vorher } = l;
  const { xp, ergebnis, gedeckelt } = abrechnen();
  const nachher = auswertung();
  const jetzt = regelnAuswerten(runde.aufgaben);
  const richtig = runde.aufgaben.filter((a) => a.ok).length;
  const war = (id) => Boolean(vorher[id] && istBaustelle(vorher[id].letzte));
  const ist = (id) => istBaustelle(nachher[id].letzte);
  const ids = Object.keys(jetzt).filter((id) => REGELN[id]);
  const behoben = ids.filter((id) => war(id) && !ist(id));
  const falsch = ids.filter((id) => jetzt[id].richtig < jetzt[id].gesamt);
  const urteil = (id) => behoben.includes(id) ? ["gut", "🎉 Baustelle behoben"]
    : ist(id) ? ["offen", `🔧 Baustelle, ${nochRichtige(nachher[id].letzte)}`]
    : falsch.includes(id) ? ["offen", "↻ kommt bald wieder dran"] : ["gut", nachher[id].letzte.length >= 3 && nachher[id].letzte.slice(-3).every(Boolean) ? "✓ sitzt" : "✓ richtig"];
  if (ergebnis?.aufgestiegen) ton("stufe");
  else if (behoben.length) ton("richtig");

  const weiter = knopf(ziel ? "Regel noch einmal üben" : "Nächste Runde ▸", () => trainingStarten(ziel, zurueck));
  zeigen(
    el("h2", {}, abgebrochen ? "Training beendet" : "Training geschafft"),
    el("p", {}, el("b", {}, `${richtig} von ${runde.aufgaben.length}`), " Aufgaben im ersten Versuch richtig",
      xp ? [" · ", el("b", { class: "tr-xp" }, `+${xp} XP`)] : null,
      gedeckelt ? el("small", { class: "untertitel" }, ` (Training bringt höchstens ${XP_TAG} XP am Tag. Üben kannst du weiter.)`) : null),
    ergebnis?.aufgestiegen ? el("div", { class: "feedback gut" }, `⭐ Neue Stufe! Du bist jetzt Stufe ${ergebnis.stufe.stufe}: ${ergebnis.stufe.titel}`) : null,
    el("div", { class: "tr-liste" }, ids.map((id) => {
      const [art, text] = urteil(id);
      return el("div", { class: `tr-regel ${art}` },
        el("span", { class: "regel-id" }, id),
        el("span", { class: "tr-name" }, REGELN[id].titel),
        letzteZeichen(nachher[id].letzte),
        el("span", { class: "tr-urteil" }, text));
    })),
    falsch.length ? el("h3", {}, "Schau dir das noch einmal an") : null,
    falsch.length ? el("div", { class: "regelkarten" }, regelkarten(falsch)) : null,
    el("div", { class: "knopfzeile" }, knopf("Zum Bordcomputer", zurueck, "knopf zweitrangig"), el("div", { class: "knopfleiste" }, weiter)),
  );
  fokus(weiter);
}

// ---------- Reiter im Bordcomputer ----------

const GRUND = {
  baustelle: "🔧 Baustelle",
  fehler: "Fehler in letzter Zeit",
  auffrischen: "zum Auffrischen",
  einstieg: "häufige Fehlerquelle",
};

/** Inhalt des Reiters „Training“. ueben(ziel) startet eine Runde (ziel: Regel oder null). */
export function trainingInhalt(ueben) {
  const regeln = auswertung();
  const plan = trainingsplan();
  const baustellen = baustellenVon(regeln);
  const einstieg = plan[0]?.grund === "einstieg";
  const anzahl = aufgabenZu(plan).length;
  const runden = zustand.statistik.training.runden.filter((r) => r.aufgaben.length).slice(-5).reverse();

  return [
    el("p", { class: "untertitel" }, einstieg
      ? "Noch gibt es keinen Lernstand von dir. Diese Runde prüft acht häufige Fehlerquellen. Danach richtet sich das Training nach deinen Fehlern."
      : "Der Bordcomputer wählt Aufgaben zu den Regeln aus, die bei dir noch nicht sicher sitzen. Nach einem Fehler bekommst du am Ende eine andere Aufgabe zur selben Regel."),
    el("div", { class: "tr-runde" },
      el("h3", {}, "Deine nächste Runde"),
      el("ul", { class: "tr-plan" }, plan.map((p) => el("li", { class: p.grund },
        el("span", { class: "regel-id" }, p.id), el("span", { class: "tr-name" }, REGELN[p.id].titel), el("small", {}, GRUND[p.grund])))),
      el("div", { class: "knopfleiste", style: "justify-content:flex-start" }, knopf(`🎯 Training starten (${anzahl} Aufgaben)`, () => ueben(null)))),
    baustellen.length ? el("h3", {}, `Deine Baustellen (${baustellen.length})`) : null,
    baustellen.length ? el("p", {}, "Drei richtige Aufgaben in Folge beheben eine Baustelle.") : null,
    baustellen.length ? el("div", { class: "tr-liste" }, baustellen.map((id) => el("div", { class: "tr-regel offen" },
      el("span", { class: "regel-id" }, id),
      el("span", { class: "tr-name" }, REGELN[id].titel),
      letzteZeichen(regeln[id].letzte),
      el("span", { class: "tr-urteil" }, nochRichtige(regeln[id].letzte)),
      knopf("Üben", () => ueben(id), "knopf zweitrangig tr-ueben")))) : null,
    !baustellen.length && !einstieg ? el("p", {}, "✅ Im Moment hast du keine Baustelle. Das Training frischt auf, was du schon kannst.") : null,
    runden.length ? el("h3", {}, "Letzte Runden") : null,
    runden.length ? el("ul", { class: "lern-letzte" }, runden.map((r) => el("li", {},
      new Date(r.datum).toLocaleDateString("de-DE"), " · ", r.ziel ? `Regel ${r.ziel}` : "gemischt", " · ",
      `${r.aufgaben.filter((a) => a.ok).length} von ${r.aufgaben.length} im ersten Versuch`))) : null,
    einstieg ? null : el("p", { class: "untertitel" }, "Eine andere Regel üben? Öffne ihre Karte im Regelarchiv."),
  ];
}
