import { el, zeigen, knopf, fokus, schliessen } from "./fenster.js";
import { bild } from "./bilder.js";
import { KLASSEN } from "../inhalte/klassen.js";
import { zustand, stufeVon, speichern } from "../zustand.js";
import { TEXT_NAMEN } from "../inhalte/quests.js";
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
  ["kennung", "Klasse und Nummer (für deine Lehrkraft)", "z. B. FOS13-07"],
];

/** Fragt nach der Kennung für die Lehrkraft (Klasse und Nummer), falls sie fehlt. Liefert true, wenn vorhanden. */
export function kennungErfragen() {
  if (!zustand.held || zustand.held.kennung) return Promise.resolve(true);
  return new Promise((fertig) => {
    const eingabe = el("input", { type: "text", class: "code-eingabe", placeholder: "z. B. FOS13-07", maxlength: 30, autocomplete: "off" });
    const ok = () => {
      const wert = eingabe.value.trim();
      if (!wert) { eingabe.focus(); return; }
      zustand.held.kennung = wert;
      speichern();
      fertig(true);
    };
    eingabe.addEventListener("keydown", (ev) => { if (ev.key === "Enter") ok(); });
    zeigen(
      el("h2", {}, "🪪 Für deine Lehrkraft"),
      el("p", {}, "Damit deine Lehrkraft deinen Spielstand zuordnen kann: Schreib deine Klasse und deine Nummer in der Klassenliste."),
      eingabe,
      el("div", { class: "knopfleiste" }, knopf("Ohne Angabe weiter", () => fertig(false), "knopf zweitrangig"), knopf("Speichern ✔", ok)),
    );
    fokus(eingabe);
  });
}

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
      el("div", { class: "untertitel" }, "Fülle deinen Crewausweis aus. Nur der Vorname ist Pflicht. Klasse und Nummer sieht nur deine Lehrkraft."),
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

/** Ergebnisse einer Probeprüfung, falls es später eine gibt (für Schülerin, Schüler und Lehrkraft) */
function probepruefung() {
  const p = zustand.pruefung ?? {};
  if (!Object.keys(p).length) return null;
  const zeile = (teil, name) => {
    const e = p[teil];
    if (!e) return el("tr", {}, el("td", {}, name), el("td", {}, "–"));
    const wert = e.max ? `${e.punkte} / ${e.max} Punkte ${e.bestanden ? "✔" : "✘"}` : "abgegeben ✔ (bewertet die Lehrkraft)";
    return el("tr", {}, el("td", {}, name), el("td", {}, `${wert} · ${e.versuche} ${e.versuche === 1 ? "Versuch" : "Versuche"}`));
  };
  return [
    el("h3", {}, "🏁 Probeprüfung"),
    el("table", { class: "auswertung" }, el("tbody", {},
      zeile("hoeren", "Hörverstehen"), zeile("lesen", "Leseverstehen"), zeile("schreiben", "Schriftliche Kommunikation"), zeile("sprechen", "Mündliche Kommunikation"))),
  ];
}

/** Zeigt den Crewausweis und die eigenen Texte. */
export function heldenpassAnzeigen() {
  const h = zustand.held;
  if (!h) {
    zeigen(el("h2", {}, "🪪 Crewausweis"),
      el("p", {}, "Du hast noch keinen Crewausweis. Melde dich bei Kommandantin Vega auf dem Kommandodeck."),
      el("div", { class: "knopfleiste" }, knopf("Schließen", schliessen)));
    return;
  }
  const s = stufeVon(zustand.xp);
  const texte = Object.entries(zustand.texte);
  zeigen(
    el("div", { class: "dialog" },
      el("img", { class: "portrait", src: heldBild(h), alt: "" }),
      el("div", {},
        el("h2", {}, h.name),
        el("div", { class: "untertitel" }, `${klassenName(h)} · Stufe ${s.stufe}: ${s.titel} · ${zustand.xp} XP`),
        null)),
    el("dl", { class: "pass-ansicht" },
      FELDER.slice(1).map(([id, label]) => el("div", {}, el("dt", {}, label), el("dd", {}, h[id] || "–")))),
    probepruefung(),
    el("h3", {}, "📝 Meine Texte"),
    texte.length
      ? texte.map(([id, t]) => el("details", { style: "margin-bottom:8px" },
          el("summary", {}, `${TEXT_NAMEN[id] ?? id} (${new Date(t.datum).toLocaleDateString("de-DE")})`),
          el("div", { class: "lesetext" }, t.text)))
      : el("p", {}, "Noch keine Texte."),
    el("div", { class: "knopfleiste" },
      knopf("🎨 Aussehen ändern", () => aussehenAendern({ zurueck: heldenpassAnzeigen }), "knopf zweitrangig"),
      knopf("Schließen", schliessen)),
  );
}

export { TEXT_NAMEN };
