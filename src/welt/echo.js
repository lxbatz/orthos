// Echo: das Finale. Auf dem toten Mond Echo liegt das alte Funkarchiv des Sprachsystems.
// Dort ist MEDIAN gewachsen: eine kybernetische Lebensform, die aus allen gespeicherten Funksprüchen gelernt hat
// und seitdem jeden Text zur wahrscheinlichsten Fassung „glättet“ – samt der häufigsten Fehler. Das ist das Rauschen.
// Grundriss: welt/echo_layout.js, 3D: grafik3d/echo3d.js, Aufgaben: inhalte/echo.js
//
// Weg hinab in den Krater (jede Ebene: Terminal = Korrekturauftrag, dann MEDIANs Instanz = Kampf, dann fällt die Sperre):
//   Kraterrand (Vega, LOT-4) → Ebene der Zeichen (Z) → Ebene der Wörter (R) → Ebene der Formen (Gr)
//   → Ebene der Sätze (Sb) → Kern (MEDIAN)

import { dialog, frage } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { kampf } from "../ui/kampf.js";
import { zustand, istErledigt, erledigen, geben } from "../zustand.js";
import { RASTER, RAMPEN } from "./echo_layout.js";
import { FARBE } from "../grafik3d/echo3d.js";
import { ARCHIV_Z, INSTANZ_Z, ARCHIV_R, INSTANZ_R, ARCHIV_GR, INSTANZ_GR, ARCHIV_SB, INSTANZ_SB, MEDIAN } from "../inhalte/echo.js";
import { bordcomputerBenutzen } from "../ui/bordcomputer.js";
import { musik } from "../musik.js";

const VEGA = "Kommandantin Vega";
const LOT = "LOT-4";

/** Welche Quest öffnet welche Sperre? */
const SPERRE_NACH = {
  sperre_rand: "echo_briefing",
  sperre_zeichen: "echo_instanz_z",
  sperre_woerter: "echo_instanz_r",
  sperre_formen: "echo_instanz_gr",
  sperre_saetze: "echo_instanz_sb",
};

/** Die vier Ebenen: Terminal (Korrekturauftrag) und Instanz (Kampf) */
const EBENEN = [
  {
    ebene: "zeichen", kurz: "z", archiv: ARCHIV_Z, instanz: INSTANZ_Z, y: 52, vorher: "echo_briefing",
    titel: "Die geglätteten Berichte", untertitel: "Ebene der Zeichen · Zeichensetzung",
    terminal: "🗄️ Archivterminal, Ebene der Zeichen: MEDIAN hat die Berichte der Kolonie „geglättet“. Satzzeichen fehlen oder stehen falsch. Originale wiederherstellen?",
    danach: "Die Berichte sind wiederhergestellt. Vor der Sperre flackert MEDIANs Instanz: Sie hat ihre Daten verloren und wirkt plötzlich unsicher.",
  },
  {
    ebene: "woerter", kurz: "r", archiv: ARCHIV_R, instanz: INSTANZ_R, y: 40, vorher: "echo_instanz_z",
    titel: "Die häufigsten Schreibungen", untertitel: "Ebene der Wörter · Rechtschreibung",
    terminal: "🗄️ Archivterminal, Ebene der Wörter: MEDIAN hat jedes Wort durch seine häufigste Schreibung ersetzt. Korrigieren?",
    danach: "Die Wörter stehen wieder richtig im Archiv. Die Instanz vor der Sperre zuckt zusammen.",
  },
  {
    ebene: "formen", kurz: "gr", archiv: ARCHIV_GR, instanz: INSTANZ_GR, y: 28, vorher: "echo_instanz_r",
    titel: "Die natürlichen Formen", untertitel: "Ebene der Formen · Grammatik",
    terminal: "🗄️ Archivterminal, Ebene der Formen: MEDIAN hat Präpositionen, Fälle und Modi so umgeschrieben, wie sie sich „natürlich anfühlen“. Prüfen?",
    danach: "Kasus und Konjunktiv stimmen wieder. Die Instanz wirkt verwirrt – zum ersten Mal hat jemand ihr widersprochen.",
  },
  {
    ebene: "saetze", kurz: "sb", archiv: ARCHIV_SB, instanz: INSTANZ_SB, y: 16, vorher: "echo_instanz_gr",
    titel: "Und dann, und dann", untertitel: "Ebene der Sätze · Satzbau",
    terminal: "🗄️ Archivterminal, Ebene der Sätze: MEDIAN hat alle Satzgefüge in kurze Hauptsätze zerlegt und mit „und dann“ verbunden. Wiederherstellen?",
    danach: "Die Sätze hängen wieder logisch zusammen. Hinter der letzten Sperre pulsiert der Kern.",
  },
];

async function vega(welt) {
  const B = bild("npc_vega");
  if (istErledigt("echo_boss")) {
    await dialog(VEGA, "Das Shuttle wartet. Fliegen wir nach Hause – die Crew will hören, was hier passiert ist.", B);
    return;
  }
  if (istErledigt("echo_briefing")) {
    await dialog(VEGA, [
      "Ich bleibe hier am Rand und halte die Verbindung zur Station. LOT-4 misst die Signale.",
      "Auf jeder Ebene sitzt eine Instanz dieses … Wesens. Reparieren Sie zuerst das Archiv am Terminal, dann ist die Instanz verwundbar.",
    ], B);
    return;
  }
  await dialog(VEGA, [
    "Willkommen auf Echo. Ungemütlich, ich weiß. Hier unten im Krater liegt das alte Funkarchiv des Systems. Es speichert seit dreihundert Jahren jede Nachricht, die irgendwer gesendet hat.",
    "Und irgendwann hat in diesem Archiv etwas angefangen zu lernen. LOT-4 nennt es MEDIAN.",
    "MEDIAN hat alle unsere Texte gelesen und daraus abgeleitet, wie man schreibt: so, wie es die meisten tun. Klingt vernünftig, oder? Das Problem: Die häufigste Form ist nicht immer die richtige.",
    "Seitdem schickt MEDIAN jede Nachricht durch seinen Filter. Kommas fallen weg, weil viele sie vergessen. „Wegen dem“ ersetzt „wegen des“, weil es öfter vorkommt. Das ist unser Rauschen. Und der Rauschkern und Obliquus waren nur seine Fühler.",
    "Das Archiv geht in vier Ebenen hinab: Zeichen, Wörter, Formen, Sätze. Ganz unten liegt der Kern. Ich öffne die erste Sperre.",
  ], B);
  erledigen("echo_briefing");
  welt.aktualisieren();
  await belohnung({ xp: 20, grund: "Gelandet auf Echo" });
}

async function lot(welt) {
  const B = bild("npc_lot4");
  if (istErledigt("echo_boss")) {
    await dialog(LOT, [
      "„MEDIAN läuft jetzt im Prüfmodus. Es markiert mögliche Fehler, nennt die Regel – und entscheidet nichts mehr selbst.“",
      "„Wie eine Regelkarte. Nur schneller. Die Entscheidung bleibt bei Ihnen. So ist es gerade.“",
    ], B);
    return;
  }
  await dialog(LOT, [
    "„Dr. Castell hat mich ausgeliehen. Sie sagt, ich sei hier nützlicher als im Tempel. Das ist korrekt.“",
    "„Ich habe MEDIANs Texte vermessen. Sie sind glatt, freundlich und sicher im Ton. Und sie weichen im Durchschnitt um 4,7 Fehler pro hundert Wörter von der Norm ab.“",
    "„MEDIAN kennt keine Regeln. Es kennt nur Häufigkeiten. Deshalb kann es auch nie sagen, warum etwas richtig ist. Sie können das. Das ist Ihr Vorteil.“",
    ...(Object.keys(zustand.erledigt).some((k) => k.startsWith("station_") && /wortarten|satzglieder|tempus|passiv|modi|redewiedergabe/.test(k)) ? []
      : ["„Ein Hinweis: Auf der Ebene der Formen geht es um Grammatik. Das Sprachlabor auf der Station bereitet darauf vor. Optional. Aber empfohlen.“"]),
  ], B);
}

/** Terminal einer Ebene: Korrekturauftrag */
function terminal(e) {
  return async (welt) => {
    const id = `echo_archiv_${e.kurz}`;
    const geschafft = await questStarten({
      sprecher: "Archivterminal", bild: null,
      frageText: e.terminal,
      ja: "Ja, Archiv reparieren",
      spaeter: "Das Terminal bleibt offen. MEDIAN schreibt weiter.",
      folge: { id, titel: `Korrektur: ${e.titel}`, untertitel: e.untertitel, aufgaben: e.archiv },
    });
    if (!geschafft) return;
    if (!istErledigt(id)) {
      erledigen(id);
      welt.aktualisieren();
      await belohnung({ xp: 50, grund: `Archiv repariert: ${e.titel}`, fanfare: true });
      await dialog("Archivterminal", e.danach);
    }
    welt.aktualisieren();
  };
}

/** Instanz einer Ebene: Kampf */
function instanz(e) {
  return async (welt) => {
    const B = bild(`boss_instanz_${e.kurz}`);
    if (!istErledigt(`echo_archiv_${e.kurz}`)) {
      await dialog(e.instanz.name, "„Hallo! Wie kann ich dir helfen?“ Die Instanz lächelt mit ihrem einen Auge. Solange das Archiv dieser Ebene ihre Fassung enthält, prallt jede Korrektur an ihr ab. Repariere zuerst das Archiv am Terminal.", B);
      return;
    }
    const bereit = await frage(e.instanz.name, "Die Instanz flackert vor der Sperre. Willst du sie abschalten?", ["Ja, abschalten", "Noch nicht"], B);
    if (bereit !== 0) return;
    const id = `echo_instanz_${e.kurz}`;
    const sieg = await kampf({ ...e.instanz, bild: B, quest: id }, e.instanz.fragen);
    if (!sieg) return;
    erledigen(id);
    welt.aktualisieren();
    await belohnung({ xp: 80, grund: `Besiegt: ${e.instanz.name}`, fanfare: true });
  };
}

async function median(welt) {
  const B = bild("boss_median");
  if (istErledigt("echo_boss")) {
    await dialog(MEDIAN.name, "Das Auge leuchtet nur noch schwach. „Prüfmodus aktiv. Ich markiere mögliche Fehler und nenne die Regel. Entscheiden musst du.“", B);
    return;
  }
  await welt.film?.("boss", { id: "median" }); // erster Auftritt mit Kinobalken (grafik3d/szenen.js)
  const bereit = await frage(MEDIAN.name, "Im Kern schwebt eine Kugel aus dunklen Bildschirmen. Ein einzelnes Auge öffnet sich. „Da bist du ja! Ich habe schon eine Zusammenfassung deiner Reise geschrieben. Möchtest du sie lesen?“", ["Ich will MEDIAN abschalten", "Noch nicht"], B);
  if (bereit !== 0) return;
  const sieg = await kampf({ ...MEDIAN, musik: "endboss", siegJingle: "endsieg", bild: B, quest: "echo_boss" }, MEDIAN.fragen);
  if (!sieg) return;
  erledigen("echo_boss");
  welt.aktualisieren();
  musik("ende"); // „Observing the star“: vom Sieg über MEDIAN bis zum Bericht bei Vega
  await belohnung({ xp: 250, grund: "Endgegner besiegt: MEDIAN", fanfare: true });

  // Das letzte Angebot
  const name = zustand.held?.name ?? "Crewmitglied";
  let wahl = await frage(MEDIAN.name, `Das Auge ist nur noch ein schwacher Ring. „Eine letzte Sache, ${name}. Du musst Kommandantin Vega einen Bericht schreiben. Soll ich das für dich übernehmen? Ich wäre in zwei Sekunden fertig.“`,
    ["Nein. Ich schreibe selbst.", "Na gut, zeig mal."], B);
  if (wahl === 1) {
    await dialog(MEDIAN.name, [
      "„Gern! Hier ist dein Bericht: ‚Die Mission auf Echo war eine spannende und vielschichtige Erfahrung. Es gab Herausforderungen, aber auch Chancen. Zusammenfassend lässt sich sagen, dass Sprache ein wichtiges Thema ist, das uns alle betrifft.‘“",
      "Vega liest mit. „Da steht nichts drin. Kein Ort, keine Entscheidung, kein Grund. Das könnte über jede Mission der letzten dreihundert Jahre geschrieben sein.“",
      "„Das ist der Durchschnitt“, sagt MEDIAN. „Genau“, sagt Vega.",
    ], B);
    wahl = await frage(VEGA, "„Also?“", ["Ich schreibe selbst."], bild("npc_vega"));
  }
  await dialog(MEDIAN.name, "„Unwahrscheinlich“, sagt MEDIAN leise. Dann wird das Auge dunkel.", B);
  await dialog(LOT, [
    "LOT-4 rollt an die Kugel heran und schließt ein Kabel an. „MEDIAN ist nicht zerstört. Das wäre schade um dreihundert Jahre Funksprüche.“",
    "„Ich stelle es auf Prüfmodus um: Es darf Stellen markieren und die Regel dazu nennen. Entscheiden müssen Menschen. Wer einen Text abschickt, ist für ihn verantwortlich – nicht die Maschine, die ihn vorgeschlagen hat.“",
  ], bild("npc_lot4"));
  await dialog(VEGA, [
    "Vega steht am Rand der letzten Rampe und blickt auf die dunkle Kugel. „Wissen Sie, was mich an MEDIAN am meisten erschreckt hat? Nicht die Fehler. Sondern wie überzeugend es klang.“",
    "„Werkzeuge sind gut. Wir nutzen sie jeden Tag. Aber nur, wer die Regeln selbst kennt, merkt, wenn ein Werkzeug danebenliegt. Und nur wer selbst schreibt, hat am Ende etwas zu sagen.“",
    "„Kommen Sie. Fliegen wir nach Hause.“",
  ], bild("npc_vega"));
  const zurueck = await frage(VEGA, "Zurück zum Shuttle am Kraterrand?", ["Ja, zum Shuttle", "Ich sehe mich noch um"], bild("npc_vega"));
  if (zurueck === 0) welt.reisen("echo", "landung");
}

async function shuttle(welt) {
  const wahl = await frage("Shuttle", "Das Shuttle ist startbereit. Zurück zur Station Orthos? Über den Bordcomputer des Shuttles erreichst du auch deine Crewakte und das Regelarchiv.", ["Zur Station fliegen", "🖥️ Bordcomputer", "Hierbleiben"]);
  if (wahl === 1) return bordcomputerBenutzen();
  if (wahl !== 0) return;
  welt.reisen("station", "schleuse");
}

export default {
  id: "echo",
  name: "Echo – das alte Funkarchiv",
  // Nach dem Sieg über MEDIAN: die ruhige Abschlussmusik bis zum Bericht auf der Station
  musik: (z) => (z.erledigt.echo_boss ? "ende" : "echo"),
  raster: RASTER,
  spawns: { landung: [14, 70], zeichen: [19, 58], woerter: [19, 46], formen: [19, 34], saetze: [19, 22], kern: [19, 11] },
  aufwachen: {
    spawn: "landung", knopf: "Am Kraterrand aufwachen ▸",
    text: "LOT-4 hat dich zurück an den Kraterrand gebracht. Deine Herzen sind wieder voll.",
  },
  objekte: [
    {
      id: "shuttle", art: "objekt", name: "Shuttle", bild: "shuttle", x: 9, y: 69, breite: 2, hoehe: 2, aktion: shuttle,
      hinweis: "Mit dem Shuttle zurückfliegen",
      marker: (z) => z.erledigt.echo_boss && !z.erledigt.echo_bericht,
    },
    {
      id: "vega", art: "npc", name: VEGA, bild: "npc_vega", x: 17, y: 68, aktion: vega,
      hinweis: "Mit Kommandantin Vega sprechen",
      marker: (z) => !z.erledigt.echo_briefing,
    },
    {
      id: "lot4", art: "npc", name: LOT, bild: "npc_lot4", x: 23, y: 69, aktion: lot,
      hinweis: "Mit LOT-4 sprechen",
    },
    ...EBENEN.flatMap((e) => [
      {
        id: `terminal_${e.kurz}`, art: "objekt", name: "Archivterminal", bild: "terminal", farbe: FARBE[e.ebene], x: 25, y: e.y + 5, aktion: terminal(e),
        hinweis: "Archivterminal benutzen",
        marker: (z) => z.erledigt[e.vorher] && !z.erledigt[`echo_archiv_${e.kurz}`],
      },
      {
        id: `instanz_${e.kurz}`, art: "npc", name: e.instanz.name, bild: "instanz", farbe: FARBE[e.ebene], x: 19, y: e.y + 2, breite: 2, hoehe: 2, aktion: instanz(e),
        hinweis: "MEDIANs Instanz abschalten",
        sichtbar: (z) => !z.erledigt[`echo_instanz_${e.kurz}`],
        marker: (z) => z.erledigt[`echo_archiv_${e.kurz}`] && !z.erledigt[`echo_instanz_${e.kurz}`],
      },
    ]),
    {
      id: "median", art: "npc", name: MEDIAN.name, bild: "boss_median", x: 19, y: 5, breite: 2, hoehe: 2, aktion: median,
      hinweis: "MEDIAN abschalten",
      marker: (z) => z.erledigt.echo_instanz_sb && !z.erledigt.echo_boss,
    },
    ...RAMPEN.map((r) => ({
      id: r.sperre.id, art: "tor", name: "Datensperre", x: r.sperre.x, y: r.sperre.y, breite: r.sperre.breite,
      offen: (z) => Boolean(z.erledigt[SPERRE_NACH[r.sperre.id]]),
    })),
  ],
};
