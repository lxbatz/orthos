// Kopfleiste (Name, Stufe, XP) und die Fenster Aufgaben, Inventar, Code, Menü.

import { el, zeigen, knopf, fokus, schliessen, istOffen, toast, textZeigen, bestaetigen } from "./fenster.js";
import { bordcomputerAnzeigen } from "./bordcomputer.js";
import { HILFSMITTEL } from "../inhalte/hilfsmittel.js";
import {
  zustand, beobachten, stufeVon, xpGeben, geben, speichern, herzenJetzt, herzenMax, vorrat,
  zuruecksetzen, spielstandDatei, spielstandLesen, spielstandUebernehmen,
} from "../zustand.js";
import { GEGENSTAENDE } from "../inhalte/gegenstaende.js";
import { heldBild } from "../held.js";
import { CODES } from "../inhalte/codes.js";
import { codePruefen } from "../codesignatur.js";
import { SPRUNGPUNKTE, sprungZustand } from "../inhalte/sprungpunkte.js";
import { TEXTE } from "../inhalte/texte.js";
import { ziele } from "../welt/ziele.js";
import { sha256 } from "../hilfen.js";
import { vollbildMoeglich, istVollbild, vollbildUmschalten } from "./vollbild.js";
import { istStumm, stummSchalten } from "../musik.js";
import { ton } from "../ton.js";
import { alexanderBild, claudeBild } from "../grafik16/credits_bilder.js";

const hud = document.getElementById("hud");

// Name des Reichs, in dem man gerade ist (spät geladen, damit es keinen Import-Kreis gibt)
let KARTEN = null;
import("../welt/karten.js").then((m) => { KARTEN = m.KARTEN; hudAktualisieren(); });
function reichAnzeigen() {
  const feld = document.getElementById("hud-reich");
  if (!feld) return;
  const name = KARTEN?.[zustand.ort?.karte]?.name ?? "";
  const [kurz, lang] = name.split(" – ");
  feld.replaceChildren(...(name ? [el("span", { class: "reich-icon" }, "📍 "), el("b", {}, kurz), lang ? el("span", { class: "reich-lang" }, ` – ${lang}`) : ""] : []));
  feld.title = name ? `Hier bist du gerade: ${name}` : "";
}

export function hudZeigen() {
  hud.hidden = false;
  hudAktualisieren();
}

function hudAktualisieren() {
  const s = stufeVon(zustand.xp);
  const h = zustand.held;
  document.getElementById("hud-name").textContent = h?.name ?? "Unbekannter Gast";
  // Nach dem Sieg über Morgrath trägt man den Ehrentitel statt des Stufentitels
  const titel = s.titel;
  document.getElementById("hud-stufe").textContent = `Stufe ${s.stufe} · ${titel}`;
  document.getElementById("hud-bild").src = heldBild(h);
  const anteil = s.bis ? (zustand.xp - s.ab) / (s.bis - s.ab) : 1;
  document.getElementById("hud-xp-fuellung").style.width = `${Math.round(anteil * 100)}%`;
  document.getElementById("hud-xp-text").textContent = s.bis
    ? `${zustand.xp} XP · noch ${s.bis - zustand.xp} XP bis Stufe ${s.stufe + 1}`
    : `${zustand.xp} XP · höchste Stufe`;
  reichAnzeigen();
  const herzen = document.getElementById("hud-herzen");
  if (herzen && zustand.held) {
    const n = herzenJetzt(), max = herzenMax();
    herzen.textContent = "❤️".repeat(n) + "🤍".repeat(max - n);
    herzen.title = `Deine Herzen: ${n} von ${max}`;
    herzen.classList.toggle("viele", max > 6);
  }
}
beobachten(hudAktualisieren);

// ---------- Fenster ----------

function aufgabenAnzeigen() {
  // In den Welten kann man das Shuttle von überall rufen, ohne zum Landeplatz zurückzulaufen
  const unterwegs = zustand.ort?.karte !== "station" && window.orthos?.spiel3d?.shuttleRufen;
  zeigen(
    el("h2", {}, "📋 Aufgaben"),
    ziele(zustand).map((g) => el("details", { class: `ziel-gruppe${g.fertig ? " fertig" : ""}${g.hier ? " hier" : ""}`, open: g.offen },
      el("summary", {}, el("b", {}, g.hier ? "📍 " : "", g.titel), g.thema ? el("span", { class: "ziel-thema" }, g.thema) : null, el("span", { class: "ziel-stand" }, g.stand)),
      el("ul", { class: "ziel-liste" },
        g.ziele.map((z) => el("li", { class: z.erledigt ? "erledigt" : "" }, z.erledigt ? "✔ " : "◻ ", z.text))))),
    el("div", { class: "knopfleiste" },
      unterwegs ? knopf("🚀 Shuttle rufen", () => { schliessen(); window.orthos.spiel3d.shuttleRufen(); }, "knopf zweitrangig") : null,
      knopf("Schließen", schliessen)),
  );
}

function inventarAnzeigen() {
  const ids = zustand.gegenstaende;
  zeigen(
    el("h2", {}, "🎒 Inventar"),
    ids.length
      ? el("div", { class: "gegenstaende" }, ids.map((id) => {
          const g = GEGENSTAENDE[id];
          if (!g) return null;
          return el("div", { class: "gegenstand" },
            el("div", { class: "icon" }, g.icon),
            el("b", {}, g.name),
            el("small", {}, g.text),
            g.lesen ? el("div", {}, knopf("Lesen", async () => {
              const t = TEXTE[g.lesen];
              await textZeigen(t.titel, t.text, t.quelle);
              inventarAnzeigen();
            })) : null);
        }))
      : el("p", {}, "Dein Inventar ist noch leer."),
    el("h3", {}, "Hilfsmittel"),
    el("div", { class: "gegenstaende" }, Object.entries(HILFSMITTEL).map(([id, h]) => el("div", { class: "gegenstand" + (vorrat(id) ? "" : " leer") },
      el("div", { class: "icon" }, h.icon),
      el("b", {}, `${h.name} × ${vorrat(id)}`),
      el("small", {}, h.text),
      id === "heiltrank" && vorrat(id) && window.orthos?.spiel3d ? el("div", {}, knopf("Trinken", () => { window.orthos.spiel3d.heiltrankTrinken(); inventarAnzeigen(); })) : null))),
    el("p", { class: "untertitel" }, "Hilfsmittel bekommst du von besiegten Gegnern, in Nebenquests und bei jeder neuen Stufe. In Aufgaben benutzt du sie mit „🎒 Hilfsmittel einsetzen“ (eins pro Aufgabe)."),
    el("div", { class: "knopfleiste" }, knopf("Schließen", schliessen)),
  );
}

// ---------- Sprungcodes für Lehrkräfte ----------

function springen(punkt) {
  spielstandUebernehmen(sprungZustand(punkt, zustand));
  try { sessionStorage.setItem("orthos-direkt-weiter", "1"); } catch { /* egal */ }
  location.reload();
}

async function sprungAnbieten(ziel, zurueck) {
  const warnung = el("p", { class: "klein" },
    "Der jetzige Spielstand auf diesem Gerät wird überschrieben (Held und Statistik bleiben). ",
    "Er gilt danach als Testspielstand und ist im Lehrerzimmer mit 🧪 markiert. ",
    "Tipp: Vorher über Menü → „Als Datei speichern“ sichern.");
  if (ziel === "menue") {
    zeigen(
      el("h2", {}, "🧭 Sprungmenü für Lehrkräfte"),
      el("div", { class: "untertitel" }, "Wähle die Stelle, an die du springen willst."),
      warnung,
      el("div", { class: "auswahl-liste sprung-liste" }, SPRUNGPUNKTE.map((p) => knopf(p.name, () => springen(p), "knopf zweitrangig"))),
      el("div", { class: "knopfleiste" }, knopf("Abbrechen", zurueck ?? schliessen, "knopf zweitrangig")),
    );
    return;
  }
  const punkt = SPRUNGPUNKTE.find((p) => p.id === ziel);
  if (!punkt) return;
  const ja = await bestaetigen("🧭 Sprungcode", `Springen zu: ${punkt.name}?\n\n${warnung.textContent}`, "Ja, springen");
  if (ja) springen(punkt);
  else (zurueck ?? schliessen)();
}

export function codeAnzeigen({ zurueck } = {}) {
  const eingabe = el("input", { class: "code-eingabe", placeholder: "ORT-XXXX-XXXX", maxlength: 20, autocomplete: "off", "data-einfuegen": true });
  const meldung = el("div", { class: "feedback", hidden: true });
  const einloesen = async () => {
    let code = eingabe.value.trim().toUpperCase();
    if (!code) return;
    // Schreibweise vereinheitlichen: „ort abcd efgh“ → „ORT-ABCD-EFGH“
    const roh = code.replace(/[^A-Z0-9]/g, "");
    if (/^(ORT|SPR)[A-Z0-9]{8}$/.test(roh)) code = `${roh.slice(0, 3)}-${roh.slice(3, 7)}-${roh.slice(7)}`;
    const hash = await sha256(code);
    // Zuerst die Liste in codes.js (ältere Codes, Sprungcodes), dann Codes mit eingebauter Prüfsumme
    const eintrag = CODES[hash] ?? (await codePruefen(code));
    meldung.hidden = false;
    if (!eintrag) {
      meldung.className = "feedback schlecht";
      meldung.textContent = "Diesen Code kann der Bordcomputer nicht kompilieren. Prüfe die Schreibweise.";
      return;
    }
    if (eintrag.sprung) {
      await sprungAnbieten(eintrag.sprung, zurueck);
      return;
    }
    if (zustand.codes.includes(hash)) {
      meldung.className = "feedback schlecht";
      meldung.textContent = "Diesen Code hast du schon eingelöst.";
      return;
    }
    zustand.codes.push(hash);
    if (eintrag.gegenstand) geben(eintrag.gegenstand);
    const e = xpGeben(eintrag.xp ?? 0, `Lehrercode: ${eintrag.grund}`);
    if (e.aufgestiegen) ton("stufe");
    speichern();
    meldung.className = "feedback gut";
    meldung.textContent = `✔ +${eintrag.xp} XP für „${eintrag.grund}“` +
      (eintrag.gegenstand ? ` und ${GEGENSTAENDE[eintrag.gegenstand]?.name}` : "") +
      (e.aufgestiegen ? ` · Neue Stufe: ${e.stufe.stufe} (${e.stufe.titel})!` : "");
    eingabe.value = "";
    toast(`+${eintrag.xp} XP – ${eintrag.grund}`);
  };
  eingabe.addEventListener("keydown", (ev) => { if (ev.key === "Enter") einloesen(); });
  zeigen(
    el("h2", {}, "🔑 Lehrercode einlösen"),
    el("div", { class: "untertitel" }, "Für Teamarbeit, mündliche Beiträge und Texte bekommst du von deiner Lehrkraft Codes."),
    eingabe, meldung,
    el("div", { class: "knopfleiste" }, knopf("Schließen", zurueck ?? schliessen, "knopf zweitrangig"), knopf("Einlösen", einloesen)),
  );
  fokus(eingabe);
}

// Die Grafikversion kann eigene Steuerungstexte und Einstellungen beisteuern.
let einstellungen = { steuerung: null, zusatz: null };
export function hudEinstellungen(e) { einstellungen = { ...einstellungen, ...e }; }

async function dateiSpeichern(meldung) {
  // In einer Artefakt-Ansicht ist das Speichern nur über die Plattform erlaubt (dort als .json).
  const plattform = window.claude?.use ? await window.claude.use("downloads").catch(() => null) : null;
  const { name, inhalt } = spielstandDatei(plattform ? "json" : "sav");
  if (plattform) {
    try {
      await plattform.save({ filename: name, data: inhalt });
      gesichert();
      toast("💾 Spielstand gespeichert");
    } catch (e) {
      if (e?.code !== "declined") { meldung.hidden = false; meldung.className = "feedback schlecht"; meldung.textContent = "Speichern ist hier leider nicht möglich."; }
    }
    return;
  }
  herunterladen(name, inhalt);
  toast(`💾 ${name} wird heruntergeladen`);
}

function herunterladen(name, inhalt) {
  const url = URL.createObjectURL(new Blob([inhalt], { type: "application/octet-stream" }));
  const a = el("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  gesichert();
}

// ---------- Automatische Sicherung ----------
// Viele vergessen das Speichern und spielen beim nächsten Mal an einem anderen Gerät.
// Deshalb lädt das Spiel alle 30 Minuten Spielzeit die Spielstand-Datei von selbst herunter,
// wenn es seit der letzten Datei Fortschritt gab. Beim Schließen der Seite warnt der Browser.
const AUTO_SEKUNDEN = 30 * 60;
let seitSicherung = 0;
const fortschritt = () => `${zustand.xp}|${Object.keys(zustand.erledigt ?? {}).length}|${Object.keys(zustand.texte ?? {}).length}|${(zustand.gegenstaende ?? []).length}`;
let stand = fortschritt();
const ungesichert = () => Boolean(zustand.held) && fortschritt() !== stand;
function gesichert() { stand = fortschritt(); seitSicherung = 0; }

/** Wird regelmäßig mit der gespielten Zeit aufgerufen (siehe start.js). */
export function autoSicherungTakt(sekunden) {
  seitSicherung += sekunden;
  if (seitSicherung < AUTO_SEKUNDEN || !ungesichert() || window.claude?.use) return;
  const { name, inhalt } = spielstandDatei("sav");
  herunterladen(name.replace(/\.sav$/, "_auto.sav"), inhalt);
  toast("💾 Automatisch gesichert! Die Datei liegt in deinem Download-Ordner. Am anderen Gerät: Menü → Spielstand laden.", 9000);
}
/** Für Tests: tut so, als wären 30 Minuten vergangen. */
export function autoSicherungJetzt() { seitSicherung = AUTO_SEKUNDEN; autoSicherungTakt(0); }

window.addEventListener("beforeunload", (e) => {
  if (!ungesichert() || window.claude?.use) return;
  e.preventDefault();
  e.returnValue = "Du hast deinen Spielstand noch nicht als Datei gespeichert.";
});

/**
 * Lädt einen Spielstand aus einer .sav-Datei.
 * zurueck: was beim Abbrechen gezeigt wird; direkt: nach dem Laden ohne Titelbildschirm weiterspielen
 */
export function dateiLaden(meldung, { zurueck = menueAnzeigen, direkt = false } = {}) {
  const eingabe = el("input", { type: "file", accept: ".sav,.json,.txt", style: "display:none" });
  document.body.append(eingabe);
  eingabe.addEventListener("change", async () => {
    const datei = eingabe.files?.[0];
    eingabe.remove();
    if (!datei) return;
    try {
      const daten = spielstandLesen(await datei.text());
      const wer = daten.held?.name ? `${daten.held.name} (${daten.xp} XP)` : `${daten.xp} XP`;
      const hatFortschritt = Boolean(zustand.held) || zustand.xp > 0;
      const ja = await bestaetigen("Spielstand laden?",
        hatFortschritt ? `Gefunden: ${wer}. Dein jetziger Fortschritt auf diesem Gerät wird dadurch ersetzt.` : `Gefunden: ${wer}.`, "Ja, laden");
      if (!ja) return zurueck();
      spielstandUebernehmen(daten);
      if (direkt) try { sessionStorage.setItem("orthos-direkt-weiter", "1"); } catch { /* egal */ }
      location.reload();
    } catch (e) {
      meldung.hidden = false;
      meldung.className = "feedback schlecht";
      meldung.textContent = e.message;
    }
  });
  eingabe.click();
}

// Schalter im Menü; die Beschriftung folgt dem Zustand (auch wenn man Vollbild mit Esc verlässt)
function vollbildKnopf() {
  const text = () => (istVollbild() ? "⛶ Vollbild aus" : "⛶ Vollbild an");
  const k = knopf(text(), async () => { await vollbildUmschalten(); k.textContent = text(); }, "knopf zweitrangig");
  const anpassen = () => { if (!k.isConnected) document.removeEventListener("fullscreenchange", anpassen); else k.textContent = text(); };
  document.addEventListener("fullscreenchange", anpassen);
  return k;
}

function menueAnzeigen() {
  const meldung = el("div", { class: "feedback", hidden: true });
  const steuerung = einstellungen.steuerung?.() ?? "Laufen: Pfeiltasten oder W A S D · Springen: Leertaste · Sprinten: Shift · Sprechen/Benutzen: E · Aufgaben: Q · Inventar: I · Bordcomputer: B (Crewakte: P, Status: L) · Musik an/aus: M · Menü: Esc";

  const tonKnopf = knopf(tonText(), () => { stummSchalten(); tonKnopf.textContent = tonText(); }, "knopf zweitrangig");
  zeigen(
    el("h2", {}, "☰ Menü"),
    el("div", { class: "knopfleiste menue-schnell", style: "justify-content:flex-start" },
      tonKnopf,
      vollbildMoeglich() ? vollbildKnopf() : null,
      knopf("🔑 Lehrercode einlösen", () => codeAnzeigen({ zurueck: menueAnzeigen }), "knopf zweitrangig"),
      knopf("🎬 Credits", creditsAnzeigen, "knopf zweitrangig")),
    el("h3", {}, "Steuerung"),
    el("p", {}, steuerung),
    el("h3", {}, "Spielstand"),
    el("p", {}, "Dein Spiel wird automatisch in diesem Browser gespeichert. Für ein anderes Gerät speicherst du deinen Spielstand als Datei und lädst ihn dort wieder."),
    el("div", { class: "knopfleiste", style: "justify-content:flex-start;margin-top:6px" },
      knopf("💾 Als Datei speichern", () => dateiSpeichern(meldung)),
      knopf("📂 Datei laden", () => dateiLaden(meldung), "knopf zweitrangig")),
    meldung,
    einstellungen.zusatz?.() ?? null,
    el("h3", {}, "Neues Spiel"),
    knopf("Alles löschen und neu beginnen", async () => {
      const ja = await bestaetigen("Wirklich alles löschen?", "Dein ganzer Fortschritt auf diesem Gerät geht verloren. Tipp: Speichere vorher eine Datei.", "Ja, alles löschen");
      if (!ja) return menueAnzeigen();
      zuruecksetzen();
      location.reload();
    }, "knopf zweitrangig"),
    el("div", { class: "knopfleiste" }, knopf("Schließen", schliessen)),
  );
}

const tonText = () => (istStumm() ? "🔇 Musik einschalten (M)" : "🔊 Musik ausschalten (M)");

// ---------- Credits ----------

// [Rolle, Name, Pixel-Avatar (optional): Malfunktion aus credits_bilder.js oder Pfad zu einer Bilddatei]
const CREDITS = [
  ["Idee, Game Direction und fachliche Leitung", "Alexander Batzke", alexanderBild],
  ["Programmierung, Grafik, Questdesign, Texte", "Claude Code", claudeBild],
  ["Musik (OpenGameArt.org, CC0)", "cynicmusic · Tozan · Centurion_of_war · yd · Brandon Morris · Nikke · Ville Nousiainen (mutkanto) · Adiutorium · celestialghost8 · Spring Spring (Julie Damsgaard)"],
];
const creditBilder = new Map();
const creditBild = (fn) => {
  if (typeof fn === "string") return fn;     // fertiges Bild (Datei)
  if (!creditBilder.has(fn)) creditBilder.set(fn, fn().alsCanvas(1).toDataURL());
  return creditBilder.get(fn);
};

function creditsAnzeigen() {
  zeigen(
    el("h2", {}, "🎬 Credits"),
    el("div", { class: "untertitel" }, "Orthos"),
    el("div", { class: "credits" }, CREDITS.map(([rolle, name, bildFn]) => el("div", { class: "credit" },
      bildFn ? el("img", { class: "portrait credit-bild", src: creditBild(bildFn), alt: `Pixel-Avatar: ${name}` }) : null,
      el("div", { class: "credit-rolle" }, rolle),
      el("div", { class: "credit-name" }, name)))),
    el("div", { class: "knopfleiste" }, knopf("Zurück zum Menü", menueAnzeigen, "knopf zweitrangig"), knopf("Schließen", schliessen)),
  );
}

const AKTIONEN = {
  ziele: aufgabenAnzeigen,
  inventar: inventarAnzeigen,
  bordcomputer: () => bordcomputerAnzeigen(),
  menue: menueAnzeigen,
};
const OHNE_FENSTER = {};

let hudGesperrt = () => false;
/** Die Spielszene meldet hier, wann gerade eine Interaktion läuft. */
export function hudSperreSetzen(fn) { hudGesperrt = fn; }

hud.addEventListener("click", (ev) => {
  const b = ev.target.closest("button[data-aktion]");
  if (!b) return;
  b.blur();
  if (OHNE_FENSTER[b.dataset.aktion]) return OHNE_FENSTER[b.dataset.aktion]();
  if (istOffen() || hudGesperrt()) return;
  AKTIONEN[b.dataset.aktion]?.();
});

document.addEventListener("keydown", (ev) => {
  if (hud.hidden) return;
  const tag = ev.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (ev.key.toLowerCase() === "m") { stummSchalten(); return toast(istStumm() ? "🔇 Musik aus" : "🔊 Musik an"); }
  if (ev.key === "Escape") {
    // Den Bordcomputer darf Esc immer schließen, auch wenn er über die Konsole oder das Shuttle geöffnet wurde
    const bordcomputer = document.getElementById("fenster")?.classList.contains("terminal-fenster");
    if (istOffen() && (!hudGesperrt() || bordcomputer)) schliessen();
    else if (!istOffen()) menueAnzeigen();
    return;
  }
  if (istOffen() || hudGesperrt()) return;
  const taste = ev.key.toLowerCase();
  if (taste === "q") aufgabenAnzeigen();
  else if (taste === "i") inventarAnzeigen();
  else if (taste === "b") bordcomputerAnzeigen();
  else if (taste === "p") bordcomputerAnzeigen("crew");
  else if (taste === "l") bordcomputerAnzeigen("status");
});
