// Startbildschirm und Prolog – gemeinsam für alle Grafikversionen.

import { zustand, zuruecksetzen, spielzeitZaehlen, speichern } from "./zustand.js";
import { el, zeigen, knopf, fokus, schliessen, dialog, bestaetigen } from "./ui/fenster.js";
import { hudZeigen, dateiLaden, autoSicherungTakt } from "./ui/hud.js";
import "./ton.js";
import { bild } from "./ui/bilder.js";
import { musik } from "./musik.js";
import { vollbildBeimStart } from "./ui/vollbild.js";

// Rechtsklick, Kopieren, Ausschneiden, Einfügen, Bilder und Text ziehen, Strg+S, Strg+U, F12 und
// Strg+Umschalt+I/J/C sind im Spiel gesperrt. So kann niemand Aufgabentexte in die Schreibaufgaben kopieren
// (die Texte sollen selbst geschrieben werden). Erlaubt bleibt nur das Einfügen in Felder mit data-einfuegen
// (Lehrercode) und das Kopieren des eigenen Textes aus einer Schreibaufgabe.
const einfuegenErlaubt = (z) => !!z?.closest?.("[data-einfuegen]");
const eigenerText = (z) => !!z?.closest?.("textarea.freitext");
const ziel = (ev) => (ev.target?.nodeType === 1 ? ev.target : ev.target?.parentElement);
// Bei Textfeldern ist das Ereignisziel das Feld selbst, sonst zählt, wo die Markierung liegt.
const markierungIn = (ev, pruef) => {
  const z = ziel(ev);
  if (z?.matches?.("textarea, input")) return pruef(z);
  const sel = document.getSelection();
  if (!sel || sel.isCollapsed) return true;
  const knoten = (n) => (n?.nodeType === 1 ? n : n?.parentElement);
  return pruef(knoten(sel.anchorNode)) && pruef(knoten(sel.focusNode));
};
document.addEventListener("contextmenu", (ev) => { if (!einfuegenErlaubt(ziel(ev))) ev.preventDefault(); }, true);
document.addEventListener("copy", (ev) => { if (!markierungIn(ev, eigenerText)) ev.preventDefault(); }, true);
document.addEventListener("cut", (ev) => { if (!markierungIn(ev, (z) => eigenerText(z) || einfuegenErlaubt(z))) ev.preventDefault(); }, true);
document.addEventListener("paste", (ev) => { if (!einfuegenErlaubt(ziel(ev))) ev.preventDefault(); }, true);
document.addEventListener("beforeinput", (ev) => {
  if (/^insertFrom(Paste|Drop|Yank)/.test(ev.inputType) && !einfuegenErlaubt(ziel(ev))) ev.preventDefault();
}, true);
document.addEventListener("dragstart", (ev) => { if (!einfuegenErlaubt(ziel(ev))) ev.preventDefault(); }, true);
document.addEventListener("drop", (ev) => { if (!einfuegenErlaubt(ziel(ev))) ev.preventDefault(); }, true);
document.addEventListener("keydown", (ev) => {
  const taste = ev.key.toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && ["s", "u"].includes(taste)) ev.preventDefault();
  // F12 und Strg+Umschalt+I/J/C (Entwicklerwerkzeuge)
  if (ev.key === "F12" || ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && ["i", "j", "c"].includes(taste))) ev.preventDefault();
}, true);

export const PROLOG = [
  "Im Jahr 2387 liegt am Rand der Galaxis das Sprachsystem. Auf der Raumstation Orthos laufen alle Funksprüche zusammen, und hier gilt eine einfache Regel: Nur eine fehlerfreie Nachricht kommt sicher an.",
  "Draußen im Kolonios-Gürtel schürft eine kleine Kolonie Erz – auf Asteroiden, die aussehen wie riesige Satzzeichen.",
  "Auf dem Wüstenplaneten Orthogon steht ein Tempel aus lauter rechten Winkeln, älter als jede Kolonie. Seine Erbauer haben dort festgehalten, wie man richtig schreibt.",
  "Und tief im Inneren des Planeten Organon schlägt ein Herz: Der ganze Planet ist ein lebender Organismus aus Knochen, Muskeln und Nerven. Er hält die Formen der Sprache zusammen.",
  "Seit einigen Tagen liegt ein seltsames Rauschen über dem System. Es verdreht Buchstaben, verschluckt Kommas und wirft Sätze durcheinander. Schiffe verlieren den Kurs, Stationen verstummen.",
  "Heute kommst du als neues Crewmitglied auf der Station Orthos an. Kommandantin Vega wartet schon auf dich …",
];

// Spielzeit für die Statistik der Lehrkraft: alle 15 Sekunden, solange das Spiel sichtbar ist.
let zeitmessung = null;
function spielzeitMessen() {
  if (zeitmessung) return;
  let takte = 0;
  zeitmessung = setInterval(() => {
    if (document.hidden) return;
    spielzeitZaehlen(15);
    autoSicherungTakt(15);
    if (++takte % 4 === 0) speichern();
  }, 15000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) speichern(); });
}

/**
 * Zeigt den Titelbildschirm.
 * beimStart:   Funktion, die die Spielwelt startet
 * untertitel:  optionaler Zusatz (z. B. „16-Bit-Demo“)
 * titelBild:   Schlüssel des Bildes über dem Titel
 * bildGroesse: Anzeigegröße des Bildes in Pixeln
 * intro:       optional { szene(nr), ende(komplett) } – zeigt zu jeder Prolog-Tafel eine Szene im Hintergrund (3D: Flug über die Welten)
 * logo:        true = großer Titelbildschirm (3D): links Abzeichen und Schriftzug, rechts die Knöpfe,
 *              im Hintergrund Kommandantin Vega vor dem Ringplaneten, dazu funkelnde Sterne
 */
export function titelZeigen({ beimStart, untertitel = null, titelBild = "npc_vega", bildGroesse = 96, intro = null, logo = false }) {
  const starten = () => {
    schliessen();
    hudZeigen();
    beimStart();
    spielzeitMessen();
  };

  const neuesSpiel = async () => {
    vollbildBeimStart();
    zuruecksetzen();
    musik("intro");
    if (intro) {
      // Zu jeder Tafel eine kurze Szene; das Intro lässt sich überspringen
      let komplett = true;
      for (let i = 0; i < PROLOG.length; i++) {
        await intro.szene(i);
        const weiter = await dialog("Orthos", PROLOG[i], null,
          { weiter: i < PROLOG.length - 1 ? "Weiter ▸" : "Los geht's!", ueberspringen: i < PROLOG.length - 1 ? "Intro überspringen" : null });
        if (!weiter) { komplett = false; break; }
      }
      intro.ende(komplett); // komplett: Der Prolog wurde ganz gelesen (3D: danach dockt das Shuttle an)
    } else {
      await dialog("Orthos", PROLOG);
    }
    starten();
  };

  // Nach einem Sprungcode (Lehrkraft) direkt weiterspielen
  let direkt = false;
  try { direkt = sessionStorage.getItem("orthos-direkt-weiter") === "1"; sessionStorage.removeItem("orthos-direkt-weiter"); } catch { /* egal */ }
  if (direkt) { starten(); return; }

  const hatSpielstand = Boolean(zustand.held) || zustand.xp > 0;
  const meldung = el("div", { class: "feedback", hidden: true });
  const zurueck = () => titelZeigen({ beimStart, untertitel, titelBild, bildGroesse, intro, logo });
  const ladeKnopf = knopf("📂 Spiel laden", () => dateiLaden(meldung, { direkt: true, zurueck }), "knopf zweitrangig");
  const knoepfe = hatSpielstand
    ? [knopf("▶ Weiterspielen", () => { vollbildBeimStart(); starten(); }), knopf("Neues Spiel", async () => {
        const ja = await bestaetigen("Neues Spiel?", "Dein bisheriger Fortschritt auf diesem Gerät wird gelöscht.", "Ja, neu beginnen");
        if (ja) neuesSpiel();
        else zurueck();
      }, "knopf zweitrangig"), ladeKnopf]
    : [knopf("▶ Mission starten", neuesSpiel), ladeKnopf];

  if (logo) {
    // Funkelnde Sterne: Lage in Prozent des Hintergrundbildes, nur im Himmel über der Station
    const STERNE = [[8, 12], [17, 31], [24, 8], [31, 22], [12, 44], [38, 6], [44, 17], [61, 9], [69, 24], [76, 13], [84, 30], [91, 8], [95, 21], [56, 27], [27, 40], [88, 44]];
    const sterne = STERNE.map(([x, y], i) => el("i", { class: "titel-stern", style: `left:${x}%;top:${y}%;animation-delay:${(i * 0.73) % 5}s` }));
    zeigen(
      el("div", { class: "titel-hg", "aria-hidden": "true" }, sterne),
      el("div", { class: "titel-seite" },
        el("div", { class: "titel-logo" },
          el("img", { src: "bilder/abzeichen.svg", alt: "" }),
          el("h1", { class: "kein-weltwort", "data-text": "Orthos" }, "Orthos"),
          el("p", { class: "titel-unterzeile kein-weltwort" }, "Funkstille im Sprachsystem")),
        el("div", { class: "titel-menue" },
          el("p", { class: "titel-motto" }, "Nur eine fehlerfreie Nachricht kommt an."),
          untertitel ? el("p", { class: "titel-version" }, untertitel) : null,
          hatSpielstand && zustand.held ? el("p", { class: "titel-willkommen" }, `Willkommen zurück, ${zustand.held.name}! (${zustand.xp} XP)`) : null,
          el("div", { class: "titel-knoepfe" }, knoepfe),
          meldung,
          el("p", { class: "titel-steuerung" }, "Steuerung: Pfeiltasten oder WASD · Leertaste springen · Shift sprinten · E zum Sprechen"))),
    );
    document.getElementById("overlay").classList.add("titelseite");
    fokus(knoepfe[0]);
    return;
  }

  zeigen(
    el("div", { class: "titelbild" },
      el("img", {
        src: bild(titelBild), alt: "",
        style: `width:${bildGroesse}px;height:${bildGroesse}px;image-rendering:pixelated`,
      }),
      el("h1", {}, "Orthos"),
      el("p", {}, "Funkstille im Sprachsystem"),
      untertitel ? el("p", { class: "titel-version" }, untertitel) : null,
      hatSpielstand && zustand.held ? el("p", {}, `Willkommen zurück, ${zustand.held.name}! (${zustand.xp} XP)`) : null),
    el("div", { class: "knopfleiste", style: "justify-content:center" }, knoepfe),
    meldung,
    el("p", { class: "titel-steuerung" }, "Steuerung: Pfeiltasten oder WASD · Leertaste springen · Shift sprinten · E zum Sprechen"),
  );
  fokus(knoepfe[0]);
}
