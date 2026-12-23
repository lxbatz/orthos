// Abschlussklausur: ein langer Text mit gemischten Fehlern. Man überarbeitet ihn wie den eigenen Aufsatz,
// ohne Hilfsmittel und mit nur einer Abgabe. Danach kommt die Auswertung nach Korrekturzeichen (R, Gr, Z, Sb) wie am Klausurrand.
// Geprüft wird nur im Browser (ui/korrektur.js). Der Entwurf liegt im Spielstand auf dem Gerät, nichts wird verschickt.

import { el, zeigen, knopf, fokus } from "./fenster.js";
import { korrekturFeld, BEREICHE, BEREICH_NAMEN } from "./korrektur.js";
import { bezugElement } from "./aufgaben.js";
import { KLAUSUREN } from "../inhalte/klausur.js";
import { regelnZu } from "../inhalte/regeln.js";
import { zustand, speichern, questErgebnis } from "../zustand.js";

const ID = "station_klausur";
const BEREICH_KURZ = { R: "r", Gr: "gr", Z: "z", Sb: "sb" };
/** Ab so vielen verbesserten Fehlern (Anteil) gilt die Klausur als geschafft. */
const GESCHAFFT_AB = 0.5;

/** Die Fassung, die jetzt dran ist: der angefangene Entwurf, sonst abwechselnd A und B. */
function fassungWaehlen() {
  const k = zustand.klausur ??= { laeufe: [], entwurf: null };
  return KLAUSUREN.find((x) => x.id === k.entwurf?.fassung) ?? KLAUSUREN[k.laeufe.length % KLAUSUREN.length];
}
export const klausurAngefangen = () => Boolean(zustand.klausur?.entwurf);

/** Schreiben und auswerten. Liefert { richtig, gesamt, geschafft, ueben } oder { abgebrochen: true }. */
export async function klausurSchreiben() {
  const fassung = fassungWaehlen();
  const k = zustand.klausur;
  const start = performance.now(), vorher = k.entwurf?.sekunden ?? 0;
  const sekunden = () => Math.round(vorher + (performance.now() - start) / 1000);
  let gewarnt = false;
  const stand = el("span", { class: "kl-stand", "aria-live": "polite" });
  const meldung = el("div", { class: "feedback info", hidden: true });
  const feld = korrekturFeld(fassung.text, { aendern: () => { merken(); meldung.hidden = true; gewarnt = false; } });
  const zaehlen = () => { const n = feld.geaendert(); stand.textContent = n === 1 ? "1 Wort geändert" : `${n} Wörter geändert`; };
  function merken() {
    k.entwurf = { fassung: fassung.id, woerter: feld.woerter.length, aenderungen: feld.stand(), sekunden: sekunden() };
    speichern();
    zaehlen();
  }
  if (k.entwurf?.woerter === feld.woerter.length) feld.setzen(k.entwurf.aenderungen);
  zaehlen();

  const abgegeben = await new Promise((fertig) => {
    const abgeben = knopf("Abgeben ✔", () => {
      feld.abschliessen();
      if (!gewarnt) {
        gewarnt = true;
        const n = feld.geaendert();
        meldung.textContent = n < 10
          ? `Du hast erst ${n === 1 ? "ein Wort" : `${n} Wörter`} geändert. In fast jedem Absatz steckt mehr als ein Fehler. Lies den Text lieber noch einmal. Wenn du trotzdem abgeben willst, klicke noch einmal auf „Abgeben“.`
          : "Hast du den Text noch einmal ganz gelesen? Du kannst nur einmal abgeben. Wenn du fertig bist, klicke noch einmal auf „Abgeben“.";
        meldung.hidden = false;
        return;
      }
      fertig(true);
    });
    zeigen(
      el("h2", {}, "Abschlussklausur"),
      el("div", { class: "fortschritt" }, `Stellungnahme für den Systemrat · Fassung ${fassung.id.toUpperCase()} · ${feld.woerter.length} Wörter`),
      bezugElement(ID),
      el("p", { class: "kl-auftrag" }, "Überarbeite den Text wie deinen eigenen Aufsatz. Tippe ein Wort an, um es neu zu schreiben, ein Satzzeichen zu ergänzen oder es zu löschen. Hilfsmittel gibt es hier nicht, und du kannst nur einmal abgeben. Unterbrechen darfst du jederzeit: Dein Entwurf bleibt auf diesem Gerät gespeichert."),
      el("details", { class: "kl-tipp" }, el("summary", {}, "So gehst du beim Überarbeiten vor"),
        el("ol", {},
          el("li", {}, "Satzbau: Steht das gebeugte Verb richtig? Ist jeder Satz vollständig?"),
          el("li", {}, "Kommas: Wo beginnt und endet jeder Nebensatz? Gibt es Einschübe oder Infinitivgruppen?"),
          el("li", {}, "Grammatik: Passt das Verb zum Subjekt? Stimmen die Fälle nach den Präpositionen?"),
          el("li", {}, "Rechtschreibung: Lies den Text zum Schluss Satz für Satz von hinten nach vorn. So siehst du Wörter statt Inhalt."))),
      el("h3", { class: "kl-titel" }, fassung.titel),
      feld.element,
      meldung,
      el("div", { class: "knopfzeile" }, knopf("Unterbrechen", () => { feld.abschliessen(); merken(); fertig(false); }, "knopf zweitrangig abbrechen"),
        el("div", { class: "knopfmitte" }, stand), el("div", { class: "knopfleiste" }, abgeben)),
    );
    fokus(feld.erstesFeld);
  });
  if (!abgegeben) return { abgebrochen: true };

  const e = feld.auswerten();
  const gesamt = e.fehler.length;
  const versatz = KLAUSUREN.indexOf(fassung) * gesamt; // Nummern der Fassung B schließen an A an (für das Lehrerzimmer)
  const dauer = sekunden();
  // Jeder Fehler ist ein Eintrag im Lernstand: So zählt er bei seinem Bereich, bei seiner Regel und für das Training
  questErgebnis(ID, e.fehler.map((s, i) => {
    const ok = e.art.get(s) === "richtig";
    return {
      nr: versatz + i + 1, frage: `${s.falsch} → ${s.richtig[0]}`, typ: "klausur", bereich: BEREICH_KURZ[s.zeichen], fehler: ok ? 0 : 1, ersterVersuch: ok,
      loesungGezeigt: false, regeln: [s.regel], fehlerRegeln: ok ? [] : [s.regel], sekunden: Math.round(dauer / gesamt),
    };
  }));
  k.laeufe.push({ fassung: fassung.id, datum: new Date().toISOString(), richtig: e.richtig, gesamt, schlimmer: e.schlimmer.length, sekunden: dauer });
  k.entwurf = null;
  speichern();
  const geschafft = e.richtig >= gesamt * GESCHAFFT_AB;
  const ueben = await auswertungZeigen(fassung, feld, e, geschafft);
  return { richtig: e.richtig, gesamt, geschafft, ueben };
}

function urteil(e, gesamt) {
  const a = (e.richtig - e.schlimmer.length) / gesamt;
  if (a >= 0.95) return "Fehlerfrei überarbeitet: Besser geht es kaum.";
  if (a >= 0.8) return "Sehr sicher. Nur an wenigen Stellen ist dir etwas entgangen.";
  if (a >= 0.65) return "Gut. Die meisten Fehler hast du gefunden.";
  if (a >= GESCHAFFT_AB) return "Die Grundlage sitzt. Einige Regeln lohnen sich noch.";
  return "Hier ist noch Luft nach oben. Übe zuerst deine Baustellen und nimm dir dann die nächste Fassung vor.";
}

/** Zeigt die Auswertung. Liefert true, wenn man direkt üben will. */
function auswertungZeigen(fassung, feld, e, geschafft) {
  const gesamt = e.fehler.length, uebrig = e.offen.length + e.schlimmer.length;
  const quotient = ((uebrig * 100) / feld.woerter.length).toLocaleString("de-DE", { maximumFractionDigits: 1 });
  const neu = feld.stand();
  const jetzt = (nummern) => nummern.map((i) => neu[i] ?? feld.woerter[i].text).filter(Boolean).join(" ");
  const schlimmer = new Set(e.schlimmer);

  const zeile = (nummern) => {
    const text = [], rand = [];
    for (const i of nummern) {
      const s = feld.woerter[i].stelle;
      if (s && !s.frei) {
        if (s.woerter[0] !== i) continue;
        const ok = e.art.get(s) === "richtig", ist = jetzt(s.woerter);
        text.push(ok ? el("span", { class: "kl-gut" }, ist) : el("span", { class: "kl-offen" }, el("del", {}, ist || s.falsch), " ", el("ins", {}, s.richtig[0])), " ");
        rand.push(el("span", { class: `kr-am-rand${ok ? " ok" : ""}`, title: `${BEREICH_NAMEN[s.zeichen]} (${s.regel}): ${ok ? "verbessert" : "nicht verbessert"}` }, ok ? `${s.zeichen}✓` : s.zeichen));
        continue;
      }
      const wort = neu[i] ?? feld.woerter[i].text;
      if (schlimmer.has(i)) {
        text.push(el("span", { class: "kl-offen" }, el("del", {}, wort || "–"), " ", el("ins", {}, feld.woerter[i].text)), " ");
        rand.push(el("span", { class: "kr-am-rand", title: "Das war vorher richtig" }, "↺"));
      } else if (wort) text.push(wort, " ");
    }
    return el("div", { class: "kr-zeile" }, el("div", { class: "kr-satz" }, text), el("div", { class: "kr-rand" }, rand));
  };

  const regeln = new Map();
  for (const s of e.offen) regeln.set(s.regel, (regeln.get(s.regel) ?? 0) + 1);

  return new Promise((weiter) => {
    const fertig = knopf("Weiter ▸", () => weiter(false));
    zeigen(
      el("h2", {}, "Auswertung der Klausur"),
      el("div", { class: `feedback ${geschafft ? "gut" : "info"}` }, el("b", {}, `${e.richtig} von ${gesamt} Fehlern verbessert. `), urteil(e, gesamt),
        e.schlimmer.length ? el("div", {}, e.schlimmer.length === 1 ? "Ein Wort war vorher richtig und ist jetzt falsch (↺)." : `${e.schlimmer.length} Wörter waren vorher richtig und sind jetzt falsch (↺).`) : null),
      el("table", { class: "kl-tabelle" },
        el("thead", {}, el("tr", {}, el("th", {}, "Zeichen"), el("th", {}, "Bereich"), el("th", {}, "verbessert"), el("th", { class: "kl-breit" }, ""))),
        el("tbody", {}, BEREICHE.map((b) => {
          const alle = e.fehler.filter((s) => s.zeichen === b), ok = alle.filter((s) => e.art.get(s) === "richtig").length;
          return el("tr", {}, el("td", { class: "kl-zeichen" }, b), el("td", {}, BEREICH_NAMEN[b]), el("td", {}, `${ok} von ${alle.length}`),
            el("td", { class: "kl-breit" }, el("div", { class: "lern-balken" }, el("div", { class: "lern-fuellung", style: `width:${Math.round((100 * ok) / alle.length)}%` }))));
        }))),
      el("p", { class: "kl-quotient" }, el("b", {}, `Fehlerquotient: ${quotient}`), ` (${uebrig} übrige Fehler × 100 : ${feld.woerter.length} Wörter). Je kleiner, desto besser.`),
      el("h3", { class: "kl-titel" }, "Dein Text mit Korrekturrand"),
      el("div", { class: "kr-blatt kein-weltwort kl-blatt" }, feld.zeilen.map(zeile)),
      el("div", { class: "fortschritt" }, "Grün: von dir verbessert. Rot am Rand: noch offen, daneben steht die richtige Form."),
      regeln.size ? el("h3", { class: "kl-titel" }, "Diese Regeln lohnen sich") : null,
      regeln.size ? el("div", { class: "kl-regeln" }, regelnZu([...regeln.keys()]).map((r) => el("details", {},
        el("summary", {}, el("span", { class: "regel-id" }, r.id), ` ${r.titel}`, regeln.get(r.id) > 1 ? ` (${regeln.get(r.id)}×)` : ""),
        el("p", {}, r.regel), el("p", {}, el("b", {}, "Probe: "), r.probe), el("p", {}, el("b", {}, "Beispiel: "), r.beispiel)))) : null,
      el("div", { class: "knopfleiste" }, regeln.size ? knopf("🎯 Im Training üben", () => weiter(true), "knopf zweitrangig") : null, fertig),
    );
    fokus(fertig);
    document.getElementById("fenster").scrollTop = 0;
  });
}
