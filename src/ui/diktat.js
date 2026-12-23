// Aufgabentyp „diktat“: Die Sprachausgabe liest vor, man schreibt mit – mit allen Satzzeichen.
//
//   { typ: "diktat", frage, text, sprecher?, pruefe?: "zeichen" | "alles", toleranz?, regel?, erklaerung? }
//
// text: wie beim Typ „satzzeichen“ (ui/satzzeichen.js). Zeichen in {…} sind die, um die es geht;
//   hinter # steht ihre Regel (Regelkarte bei einem Fehler), {(,)} ist freigestellt.
//   Auch Zeichen ohne Klammern müssen geschrieben werden, sie haben nur keine eigene Regel.
// pruefe: "zeichen" (Standard) – alle Satzzeichen müssen stimmen, bei den Wörtern sind
//   ein paar Tippfehler erlaubt (toleranz, Standard: 1 pro 15 Wörter, mindestens 2).
//   "alles" – auch jedes Wort muss stimmen (Diktat zur Rechtschreibung).
//
// Vorgelesen wird ohne Kommas, Doppelpunkte und Anführungszeichen. So verrät keine Sprechpause,
// wo ein Komma steht: Man muss die Regeln anwenden. Satzende und Fragen sind zu hören.
// Nach dem ersten Prüfen zeigt die Auswertung nur, WO etwas nicht stimmt; ab dem zweiten auch, was richtig ist.

import { el } from "./fenster.js";
import { satzzeichenZerlegen } from "./satzzeichen.js";
import { leiser } from "../musik.js";
import { tastaturAnbinden } from "./tastatur.js";
import { hoerenStoppen } from "./hoeren.js";

const TOKEN = /\.{3}|…|[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu;
const istWort = (t) => /[\p{L}\p{N}]/u.test(t);

/** Vergleichsform: alle Anführungszeichen gleich, Striche gleich, drei Punkte gleich. */
function norm(t) {
  if (/^["„“”»«‚‘’']$/.test(t)) return '"';
  if (/^[–—-]$/.test(t)) return "–";
  if (t === "...") return "…";
  return t;
}

export function zerlegen(text) {
  return (text.match(TOKEN) ?? []).map((t) => ({ t, n: norm(t), wort: istWort(t) }));
}

/** Lösungs-Tokens mit Regel und „freigestellt“ aus der Klammer-Schreibweise. */
function loesungTokens(text) {
  const liste = [];
  const zeichen = (k, quelle) => zerlegen(k?.zeichen ?? "").forEach((x) => liste.push({ ...x, regel: k?.regel ?? null, frei: Boolean(k?.frei), quelle }));
  for (const w of satzzeichenZerlegen(text)) {
    zeichen(w.vor);
    zerlegen(w.wort).forEach((x) => liste.push({ ...x, regel: null, frei: false }));
    zeichen(w.nach);
  }
  return liste;
}

/** Der Text ohne Klammern, so wie er richtig geschrieben aussieht. */
export function diktatText(text) {
  return satzzeichenZerlegen(text).map((w) => `${w.vor?.zeichen ?? ""}${w.wort}${w.nach?.zeichen ?? ""}`).join(" ").replace(/\s+/g, " ").trim();
}

/** Text zum Vorlesen: Satzzeichen, die eine Pause verraten würden, fallen weg. */
function sprechText(satz) {
  return satz.replace(/[,;:„“”"»«–]/g, " ").replace(/\s+/g, " ").trim();
}

/** Sätze zum einzelnen Abspielen (Satzende . ? ! – aber nicht nach Abkürzungen wie „z. B.“). */
function saetze(text) {
  const teile = [];
  const re = /[.?!]["“”]?\s+(?=[„"]?[A-ZÄÖÜ])/g;
  let m, start = 0;
  while ((m = re.exec(text))) {
    const vorher = text.slice(Math.max(0, m.index - 4), m.index + 1);
    if (/\b(z\. B|d\. h|u\. a|bzw|usw|Nr|Dr|ca|vgl)\.$/.test(vorher)) continue;
    teile.push(text.slice(start, m.index + m[0].length).trim());
    start = m.index + m[0].length;
  }
  const rest = text.slice(start).trim();
  if (rest) teile.push(rest);
  return teile;
}

/** Längste gemeinsame Teilfolge der Vergleichsformen; liefert Paare [i, j]. */
function lcs(a, b) {
  const n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i].n === b[j].n ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const paare = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i].n === b[j].n) { paare.push([i, j]); i++; j++; }
    else if (d[i + 1][j] >= d[i][j + 1]) i++;
    else j++;
  }
  return paare;
}

/**
 * Vergleicht Eingabe und Lösung. Liefert eine Liste von Schritten:
 *   { art: "ok", soll } | { art: "fehlt", soll } | { art: "zuviel", ist } | { art: "falsch", soll, ist } | { art: "frei", soll }
 */
export function diktatVergleich(loesung, eingabe) {
  const soll = loesungTokens(loesung), ist = zerlegen(eingabe);
  const paare = lcs(soll, ist);
  const schritte = [];
  let si = 0, ii = 0;
  const luecke = (bisS, bisI) => {
    const s = soll.slice(si, bisS), e = ist.slice(ii, bisI);
    // Wörter mit Wörtern, Zeichen mit Zeichen paaren (in Reihenfolge)
    const sw = s.filter((x) => x.wort), ew = e.filter((x) => x.wort);
    const sz = s.filter((x) => !x.wort), ez = e.filter((x) => !x.wort);
    const paar = new Map();
    sw.forEach((x, k) => { if (ew[k]) paar.set(x, ew[k]); });
    sz.filter((x) => !x.frei).forEach((x, k) => { if (ez[k]) paar.set(x, ez[k]); });
    const benutzt = new Set(paar.values());
    for (const x of s) {
      if (paar.has(x)) schritte.push({ art: "falsch", soll: x, ist: paar.get(x) });
      else schritte.push({ art: x.frei ? "frei" : "fehlt", soll: x });
    }
    for (const y of e) if (!benutzt.has(y)) schritte.push({ art: "zuviel", ist: y });
  };
  for (const [a, b] of paare) {
    luecke(a, b);
    schritte.push({ art: "ok", soll: soll[a], ist: ist[b] });
    si = a + 1; ii = b + 1;
  }
  luecke(soll.length, ist.length);
  return schritte;
}

/**
 * Fügt Tokens mit natürlichen Leerzeichen zusammen (kein Leerzeichen vor , . ? ! : “ und nach „).
 * Gerade Anführungszeichen (") sind abwechselnd öffnend und schließend; zustand merkt sich das.
 */
function abstand(vorher, jetzt, zustand) {
  const gerade = (t) => /^["']$/.test(t);
  let oeffnetJetzt = false;
  if (gerade(jetzt)) { oeffnetJetzt = !zustand.offen; zustand.offen = oeffnetJetzt; }
  const vorherOeffnet = zustand.letztesOeffnete;
  zustand.letztesOeffnete = /^[„([]$/.test(jetzt) || oeffnetJetzt;
  if (!vorher) return "";
  if (/^[,.?!:;…“”)\]]$/.test(jetzt) || (gerade(jetzt) && !oeffnetJetzt)) return "";
  if (vorherOeffnet) return "";
  return " ";
}

/** Auswertung eines Vergleichs zum Anzeigen: der eigene Text mit markierten Stellen und Legende (auch für ui/verbessern.js). */
export function auswertungTeile(schritte, mitLoesung) {
  const teileHtml = [];
  let vorher = null;
  const zustand = { offen: false, letztesOeffnete: false };
  for (const s of schritte) {
    const zeige = (s.ist ?? s.soll).t;
    const sp = abstand(vorher, zeige, zustand);
    if (sp) teileHtml.push(sp);
    vorher = zeige;
    if (s.art === "ok") teileHtml.push(s.ist.t);
    else if (s.art === "frei") teileHtml.push(el("span", { class: "dk-frei", title: "freigestellt" }, mitLoesung ? `(${s.soll.t})` : ""));
    else if (s.art === "zuviel") teileHtml.push(el("del", { class: "dk-zuviel", title: "zu viel" }, s.ist.t));
    else if (s.art === "fehlt") teileHtml.push(el("ins", { class: "dk-fehlt", title: "fehlt" }, mitLoesung ? s.soll.t : "▴"));
    else teileHtml.push(el("span", { class: "dk-falsch" }, el("del", {}, s.ist.t), mitLoesung ? el("ins", {}, s.soll.t) : null));
  }
  return [
    el("div", { class: "dk-titel" }, mitLoesung ? "Auswertung mit Lösung" : "Auswertung: Hier stimmt etwas nicht"),
    el("div", {}, teileHtml),
    el("div", { class: "dk-legende" },
      el("span", {}, el("ins", { class: "dk-fehlt" }, mitLoesung ? "," : "▴"), " fehlt"), " ",
      el("span", {}, el("del", { class: "dk-zuviel" }, ","), " zu viel"), " ",
      el("span", {}, el("span", { class: "dk-falsch" }, el("del", {}, "Wort")), " falsch")),
  ];
}

export function diktat(a) {
  const loesung = diktatText(a.text);
  const ziel = zerlegen(loesung);
  const wortZahl = ziel.filter((x) => x.wort).length;
  const toleranz = a.pruefe === "alles" ? 0 : (a.toleranz ?? Math.max(2, Math.floor(wortZahl / 15)));
  const teile = saetze(loesung);
  let versuche = 0;

  // ----- Vorlesen -----
  let spielt = null;
  const knoepfe = [];
  function stopp() {
    window.speechSynthesis?.cancel();
    if (spielt) { spielt.classList.remove("spielt"); spielt = null; }
    leiser(false);
  }
  function vorlesen(text, knopf, tempo) {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
      hinweis.textContent = "Dein Browser kann nicht vorlesen. Bitte eine Mitschülerin, einen Mitschüler oder die Lehrkraft, dir den Text zu diktieren.";
      hinweis.hidden = false;
      return;
    }
    const warSelbst = spielt === knopf;
    hoerenStoppen();
    stopp();
    if (warSelbst) return;
    const stimmen = synth.getVoices?.() ?? [];
    const stimme = stimmen.find((v) => /^de(-|_)DE/i.test(v.lang) && /google|microsoft|natural/i.test(v.name)) ?? stimmen.find((v) => /^de/i.test(v.lang)) ?? null;
    const u = new SpeechSynthesisUtterance(sprechText(text));
    u.lang = "de-DE";
    if (stimme) u.voice = stimme;
    u.rate = tempo;
    u.onend = u.onerror = () => { if (spielt === knopf) stopp(); };
    spielt = knopf;
    knopf.classList.add("spielt");
    leiser(true);
    synth.speak(u);
  }
  const ganz = el("button", { type: "button", class: "knopf hoer-knopf" }, "🔊 Ganzer Text");
  ganz.addEventListener("click", () => vorlesen(loesung, ganz, 0.92));
  knoepfe.push(ganz);
  const einzeln = teile.map((t, i) => {
    const b = el("button", { type: "button", class: "knopf zweitrangig diktat-satz", title: "Langsam vorlesen" }, `▶ Satz ${i + 1}`);
    b.addEventListener("click", () => vorlesen(t, b, 0.72));
    knoepfe.push(b);
    return b;
  });
  const hinweis = el("div", { class: "fortschritt", hidden: true });

  // ----- Eingabe -----
  // Ohne Wortvorschläge, Autokorrektur und automatische Großschreibung (auf Touchgeräten mit eigener Tastatur)
  const feld = tastaturAnbinden(el("textarea", { class: "diktat-feld", rows: Math.min(10, 3 + Math.ceil(wortZahl / 14)), "aria-label": "Dein Diktat" }));
  const einfuegen = (z) => {
    const s = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? s;
    feld.value = feld.value.slice(0, s) + z + feld.value.slice(e);
    feld.selectionStart = feld.selectionEnd = s + z.length;
    feld.focus();
  };
  const zeichenLeiste = el("div", { class: "umlaute diktat-zeichen" },
    ["„", "“", "ä", "ö", "ü", "ß", "Ä", "Ö", "Ü", "–"].map((z) => el("button", { type: "button", onmousedown: (ev) => ev.preventDefault(), onclick: () => einfuegen(z) }, z)));
  const auswertung = el("div", { class: "diktat-auswertung", hidden: true });
  const scanner = el("div", { class: "fortschritt", hidden: true });

  function auswerten(schritte, mitLoesung) {
    auswertung.replaceChildren(...auswertungTeile(schritte, mitLoesung));
    auswertung.hidden = false;
  }

  function zaehlen(schritte) {
    const zeichenFehler = schritte.filter((s) => s.art !== "ok" && s.art !== "frei" && !((s.soll ?? s.ist).wort));
    const wortFehler = schritte.filter((s) => s.art !== "ok" && s.art !== "frei" && (s.soll ?? s.ist).wort);
    return { zeichenFehler, wortFehler };
  }

  return {
    element: el("div", { class: "diktat" },
      el("div", { class: "hoertext" },
        el("div", { class: "hoer-kopf" }, el("b", {}, `🎧 ${a.sprecher ?? "Diktat"}`), el("span", { class: "hoer-zaehler" }, "Hör erst den ganzen Text, dann Satz für Satz.")),
        el("div", { class: "knopfleiste hoer-knoepfe diktat-knoepfe" }, ganz, einzeln),
        hinweis),
      el("div", { class: "fortschritt" }, a.pruefe === "alles"
        ? "Schreib genau mit – jedes Wort und jedes Satzzeichen zählt."
        : `Schreib mit und setze alle Satzzeichen. Bei den Wörtern sind ${toleranz} Tippfehler erlaubt, bei den Satzzeichen keiner.`),
      zeichenLeiste, feld, scanner, auswertung),
    erstesFeld: feld,
    pruefen() {
      stopp();
      if (!feld.value.trim()) return { ok: false, leer: true, meldung: "Bitte schreib den Text erst auf." };
      versuche++;
      const schritte = diktatVergleich(a.text, feld.value);
      const { zeichenFehler, wortFehler } = zaehlen(schritte);
      const ok = !zeichenFehler.length && wortFehler.length <= toleranz;
      auswerten(schritte, ok || versuche >= 2);
      const gross = wortFehler.some((s) => s.art === "falsch" && s.soll.t.toLowerCase() === s.ist.t.toLowerCase());
      const t = [];
      if (zeichenFehler.length) t.push(zeichenFehler.length === 1 ? "Ein Satzzeichen stimmt nicht." : `${zeichenFehler.length} Satzzeichen stimmen nicht.`);
      if (wortFehler.length) t.push(`${wortFehler.length === 1 ? "Ein Wort" : `${wortFehler.length} Wörter`} ${wortFehler.length === 1 ? "ist" : "sind"} anders geschrieben${toleranz && wortFehler.length <= toleranz ? " (noch im erlaubten Rahmen)" : ""}.`);
      if (gross) t.push("Achte auf Groß- und Kleinschreibung.");
      if (!ok && versuche < 2) t.push("Die Auswertung zeigt, wo etwas nicht stimmt. Verbessere deinen Text im Feld.");
      const regeln = zeichenFehler.map((s) => s.soll?.regel ?? a.regel).filter(Boolean);
      return { ok, meldung: ok ? (t.length ? `Satzzeichen alle richtig! ${t.join(" ")}` : "Fehlerfrei!") : t.join(" "), regeln: regeln.length ? regeln : null };
    },
    loesungZeigen() {
      stopp();
      feld.value = loesung;
      auswerten(diktatVergleich(a.text, loesung), true);
    },
    hilfen: {
      // Scanner: verrät, wie viele Kommas und andere Satzzeichen der Text hat
      lupe() {
        const kommas = ziel.filter((x) => x.t === ",").length;
        const andere = ziel.filter((x) => !x.wort && x.t !== ",").length;
        scanner.textContent = `🔍 Scanner: Der Text hat ${kommas} ${kommas === 1 ? "Komma" : "Kommas"} und ${andere} andere Satzzeichen.`;
        scanner.hidden = false;
        return true;
      },
    },
    punkte() {
      const schritte = diktatVergleich(a.text, feld.value);
      const { zeichenFehler, wortFehler } = zaehlen(schritte);
      const max = ziel.filter((x) => !x.wort).length + (a.pruefe === "alles" ? wortZahl : 0);
      const fehler = zeichenFehler.length + (a.pruefe === "alles" ? wortFehler.length : 0);
      return { punkte: Math.max(0, max - fehler), max: max || 1 };
    },
    sperren() {
      stopp();
      feld.readOnly = true;
      zeichenLeiste.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    },
    stopp,
  };
}
