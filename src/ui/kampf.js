// Bosskampf: Der Gegner stellt Fragen. Jede richtige Antwort trifft ihn,
// jede falsche Antwort kostet ein Herz. Kein zweiter Versuch pro Frage.

import { el, zeigen, knopf, fokus, portrait as holoPortrait, rahmenBlitz, rahmenFarbe, insBild } from "./fenster.js";
import { aufgabeErstellen, aufgabeAufloesen, lesetextElement, bezugElement, regelnDerAufgabe } from "./aufgaben.js";
import { hoertextElement, hoerenStoppen } from "./hoeren.js";
import { sprechenStoppen } from "./sprechen.js";
import { kampfErgebnis, herzenJetzt, herzenMax as herzenMaxWelt, herzenSetzen } from "../zustand.js";
import { hilfsmittelKnopf } from "./hilfsmittel.js";
import { mischen, zufall } from "../hilfen.js";
import { musik, aktuelleMusik, spieleJingle, leiser } from "../musik.js";
import { tonSchalter } from "./tonschalter.js";
import { ton } from "../ton.js";

// Der Rahmen des Kampffensters leuchtet in der Farbe des Gegners
const FARBEN = {
  rauschkern: "#ff6a2a", obliquus: "#ff6ad0", malformis: "#a8d83a", median: "#a07aff",
  instanz_z: "#38d0e0", instanz_r: "#ff5ac8", instanz_gr: "#f2c14e", instanz_sb: "#5ad08a",
};

/**
 * gegner: { name, bild (Data-URL), lp, schaden, einleitung, spott: [..], sieg: [..], niederlage: [..] }
 *   optional: musik (ID aus MUSIK), siegJingle (ID aus JINGLES, Standard „sieg“), lpVoll (volle Lebenskraft, wenn der Gegner schon geschwächt ist), phase (Text über dem Kampf)
 * fragen: Aufgaben (wie in aufgaben.js)
 * Liefert true bei Sieg, false bei Niederlage.
 */
export async function kampf(gegner, roheFragen) {
  rahmenFarbe(FARBEN[gegner.bild?.match(/([a-z_]+)\.webp$/)?.[1]] ?? "#ff5a4a");
  const fragen = roheFragen.map(aufgabeAufloesen);
  // Die Herzen kommen aus der Welt: Wer vorher Herzen sammelt, geht gestärkt in den Kampf.
  const herzenMax = herzenMaxWelt();
  let herzen = Math.max(1, herzenJetzt());
  let lp = gegner.lp;
  const schaden = gegner.schaden ?? 20;
  // Der Stapel enthält nur so viele Fragen, wie Treffer nötig sind. Falsch beantwortete Fragen kommen
  // hinten wieder dazu – so tauchen sie sicher noch einmal auf, bevor der Gegner fällt.
  const treffer = () => Math.max(1, Math.ceil(lp / schaden));
  let stapel = mischen(fragen).slice(0, treffer());
  let runde = 0;
  const verlauf = [];
  const musikVorher = aktuelleMusik();
  window.speechSynthesis?.cancel(); // ein noch laufender Hörtext soll die Kampfmusik nicht dämpfen
  leiser(false);
  musik(gegner.musik ?? "kampf");

  await new Promise((los) => {
    const k = knopf("⚔️ Kampf beginnen", los);
    zeigen(
      el("div", { class: "kampf-kopf" },
        holoPortrait(gegner.bild),
        el("div", { style: "flex:1" }, el("h2", {}, gegner.name), el("div", { class: "rede" }, gegner.einleitung)),
        tonSchalter()),
      bezugElement(gegner.quest),
      el("div", { class: "feedback info" },
        `So funktioniert der Kampf: Jede richtige Antwort trifft den Gegner (−${schaden} Lebenspunkte). `,
        `Bei einer falschen Antwort verlierst du ein Herz. Du hast ${herzen} von ${herzenMax} Herzen.`,
        herzen < herzenMax ? " Tipp: Du kannst vorher in der Welt Herzen sammeln oder im Kampf ein Medipack benutzen." : ""),
      el("div", { class: "knopfleiste" }, k));
    fokus(k);
  });

  while (lp > 0 && herzen > 0) {
    if (!stapel.length) stapel = mischen(fragen).slice(0, treffer()); // nur, falls der Gegner mehr Treffer braucht, als es Fragen gibt
    const a = stapel.shift();
    runde++;

    await new Promise((weiter) => {
      const r = aufgabeErstellen(a);
      const halter = holoPortrait(gegner.bild), portrait = halter.firstChild;
      const voll = gegner.lpVoll ?? gegner.lp;
      const balken = el("div", { style: `width:${(lp / voll) * 100}%` });
      const herzAnzeige = el("div", { class: "herzen", title: "Deine Herzen" });
      const zeichneHerzen = () => { herzAnzeige.textContent = "❤️".repeat(herzen) + "🖤".repeat(herzenMax - herzen); };
      zeichneHerzen();
      const lpText = el("div", { class: "fortschritt" }, `${gegner.name}: ${lp} / ${voll} Lebenspunkte`);
      const feedback = el("div", { class: "feedback", hidden: true });
      const leiste = el("div", { class: "knopfleiste" });

      const pruef = knopf("⚔️ Angreifen", () => {
        const e = r.pruefen();
        if (e.leer) {
          feedback.className = "feedback info";
          feedback.textContent = e.meldung;
          feedback.hidden = false;
          return;
        }
        r.sperren();
        verlauf.push({ frage: a.frage, typ: a.typ, ok: Boolean(e.ok), regeln: regelnDerAufgabe(a), fehlerRegeln: e.ok ? [] : [e.regeln?.length ? e.regeln : a.regel].flat().filter(Boolean) });
        if (e.ok) {
          lp = Math.max(0, lp - schaden);
          balken.style.width = `${(lp / voll) * 100}%`;
          lpText.textContent = `${gegner.name}: ${lp} / ${voll} Lebenspunkte`;
          portrait.classList.remove("treffer");
          void portrait.offsetWidth;
          portrait.classList.add("treffer");
          window.dispatchEvent(new CustomEvent("orthos:treffer"));
          ton("treffer");
          rahmenBlitz("gut");
          feedback.className = "feedback gut";
          feedback.textContent = ["Treffer! 💥", a.erklaerung].filter(Boolean).join(" ");
        } else {
          herzen--;
          zeichneHerzen();
          window.dispatchEvent(new CustomEvent("orthos:schaden"));
          ton("schaden");
          rahmenBlitz("schlecht");
          r.loesungZeigen();
          feedback.className = "feedback schlecht";
          feedback.textContent = ["Der Gegner wehrt ab! Du verlierst ein Herz.", a.erklaerung, "Diese Frage kommt später noch einmal."].filter(Boolean).join(" ");
          // Falsch beantwortete Fragen kommen am Ende wieder; richtig beantwortete nicht
          stapel.push(a);
        }
        feedback.hidden = false;
        const w = knopf(lp <= 0 || herzen <= 0 ? "Weiter ▸" : "Nächste Runde ▸", weiter);
        leiste.replaceChildren(w);
        fokus(w);
        insBild(feedback, leiste);
      });
      leiste.append(pruef);
      const hilfe = hilfsmittelKnopf(r, {
        ort: "kampf",
        heilen: () => { if (herzen >= herzenMax) return false; herzen++; zeichneHerzen(); return true; },
      });
      if (hilfe) leiste.prepend(hilfe);

      zeigen(
        el("div", { class: "kampf-kopf" },
          halter,
          el("div", { style: "flex:1" },
            el("h2", {}, gegner.name),
            gegner.phase ? el("div", { class: "fortschritt" }, gegner.phase) : null,
            el("div", { class: "lp-balken" }, balken),
            lpText,
            herzAnzeige),
          tonSchalter()),
        el("div", { class: "spott" }, `Runde ${runde}: „${zufall(gegner.spott)}“`),
        lesetextElement(a.lesetext),
        hoertextElement(a.hoertext),
        el("div", { class: "frage" }, a.frage),
        r.element,
        feedback,
        leiste);
      fokus(r.erstesFeld);
    });
    hoerenStoppen();
    sprechenStoppen();
  }

  const sieg = lp <= 0;
  // Übrige Herzen zurück in die Welt (nach einer Niederlage bleibt eins)
  herzenSetzen(Math.max(1, herzen));
  kampfErgebnis({
    gegner: gegner.name, quest: gegner.quest ?? null, sieg,
    richtig: verlauf.filter((f) => f.ok).length, falsch: verlauf.filter((f) => !f.ok).length,
    herzen, herzenMax, fragen: verlauf,
  });
  // Nach dem Kampf wieder die Musik der Karte; bei einem Sieg vorher die Siegesfanfare.
  if (sieg) spieleJingle(gegner.siegJingle ?? "sieg");
  musik(musikVorher, { sofort: sieg });
  await new Promise((weiter) => {
    const k = knopf("Weiter", weiter);
    zeigen(
      el("div", { class: "kampf-kopf" },
        holoPortrait(gegner.bild, { style: sieg ? "opacity:.5;filter:grayscale(1)" : "" }),
        el("div", { style: "flex:1" },
          el("h2", {}, sieg ? "🏆 Sieg!" : "Niederlage …"),
          el("div", { class: "rede" }, (sieg ? gegner.sieg : gegner.niederlage).join("\n"))),
        tonSchalter()),
      el("div", { class: "knopfleiste" }, k));
    fokus(k);
  });
  rahmenFarbe(null);
  return sieg;
}
