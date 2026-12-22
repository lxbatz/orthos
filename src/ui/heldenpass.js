import { el, zeigen, knopf, fokus } from "./fenster.js";
import { bild } from "./bilder.js";
import { KLASSEN } from "../inhalte/klassen.js";
import { zustand, stufeVon } from "../zustand.js";
import { heldBild, klassenName } from "../held.js";
import { aussehenEditor, aussehenAendern } from "./aussehen.js";

const FELDER = [
  ["name", "Rufname an Bord", "z. B. Mira", true],
  ["alter", "Alter", "z. B. 19"],
  ["land", "Herkunft (Planet, Land, Stadt – wie du willst)", "z. B. Erde, Dortmund"],
  ["wohnort", "Quartier auf der Station", "z. B. Deck 4"],
  ["sprachen", "Sprachen", "z. B. Deutsch, Englisch, Türkisch"],
  ["hobbys", "Interessen", "z. B. Basketball, Gaming"],
  ["beruf", "Berufsziel", "z. B. Elektronikerin, Studium Maschinenbau"],
];

/** Formular zum Ausfüllen des Crewausweises (intern: Heldenpass). Liefert das Held-Objekt oder null („Später“). */
export function heldenpassFormular() {
  return new Promise((fertig) => {
    let klasse = "kommunikation";
    const eingaben = {};
    const meldung = el("div", { class: "feedback schlecht", hidden: true });
    const editor = aussehenEditor({ klasse });

    const klassenKnoepfe = Object.entries(KLASSEN).map(([id, k]) => {
      const b = el("button", { type: "button", class: "klasse" + (id === klasse ? " gewaehlt" : "") },
        el("img", { src: bild(k.textur), alt: "" }), el("b", {}, k.kurz ?? k.name), el("br"), el("small", {}, k.text), el("br"), el("small", { class: "klasse-waffe" }, `⚡ ${k.waffe}`));
      b.addEventListener("click", () => {
        klasse = id;
        klassenKnoepfe.forEach((x) => x.classList.remove("gewaehlt"));
        b.classList.add("gewaehlt");
        editor.klasseSetzen(id);
      });
      return b;
    });

    const felder = FELDER.map(([id, label, platzhalter]) => {
      const input = el("input", { type: "text", placeholder: platzhalter, maxlength: 60, autocomplete: "off" });
      eingaben[id] = input;
      return el("label", {}, label, input);
    });

    const ok = knopf("Crewausweis ausstellen ✔", () => {
      const held = { klasse };
      for (const [id] of FELDER) held[id] = eingaben[id].value.trim();
      const aussehen = editor.wert();
      if (Object.keys(aussehen).length) held.aussehen = aussehen;
      if (!held.name) {
        meldung.textContent = "Bitte schreib deinen Vornamen in den Crewausweis.";
        meldung.hidden = false;
        eingaben.name.focus();
        return;
      }
      fertig(held);
    });

    zeigen(
      el("h2", {}, "🪪 Crewausweis"),
      el("div", { class: "untertitel" }, "Fülle deinen Crewausweis aus. Nur der Vorname ist Pflicht."),
      el("div", { class: "formular" }, felder),
      el("h3", {}, "Wähle deine Laufbahn"),
      el("div", { class: "klassen" }, klassenKnoepfe),
      el("h3", {}, "Gestalte deine Figur"),
      editor.element,
      meldung,
      el("div", { class: "knopfleiste" }, knopf("Später", () => fertig(null), "knopf zweitrangig"), ok),
    );
    fokus(eingaben.name);
  });
}

/** Inhalt des Reiters „Crewakte“ im Bordcomputer: der Crewausweis. zurueck: Rückweg nach „Aussehen ändern“. */
export function crewakteInhalt({ zurueck } = {}) {
  const h = zustand.held;
  if (!h) return [el("p", {}, "Du hast noch keinen Crewausweis. Melde dich bei Kommandantin Vega auf dem Kommandodeck.")];
  const s = stufeVon(zustand.xp);
  return [
    el("div", { class: "dialog" },
      el("div", { class: "holo" }, el("img", { class: "portrait", src: heldBild(h), alt: "" })),
      el("div", {},
        el("h2", {}, h.name),
        el("div", { class: "untertitel" }, `${klassenName(h)} · Stufe ${s.stufe}: ${s.titel} · ${zustand.xp} XP`),
        knopf("🎨 Aussehen ändern", () => aussehenAendern({ zurueck }), "knopf zweitrangig"))),
    el("dl", { class: "pass-ansicht" },
      FELDER.slice(1).map(([id, label]) => el("div", {}, el("dt", {}, label), el("dd", {}, h[id] || "–")))),
  ];
}

