// Raumstation Orthos – Kommandodeck (Platzhalter für das Grundgerüst).
// Kommandantin Vega begrüßt die neue Crew und stellt den Crewausweis aus (Heldenpass).
// An der Funkkonsole und bei Funkoffizier Tarek gibt es je eine Beispiel-Quest.

import { dialog, frage } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { heldenpassFormular } from "../ui/heldenpass.js";
import { zustand, istErledigt, erledigen, heldSetzen, geben } from "../zustand.js";
import { FUNKSPRUCH, LOGBUCH } from "../inhalte/station.js";

const VEGA = "Kommandantin Vega";
const TAREK = "Funkoffizier Tarek";

export const RASTER = [
  "##########FFFFFFFFFF##########",
  "#K..........................K#",
  "#K..........................K#",
  "#............................#",
  "#....L..................L....#",
  "#............................#",
  "#............................#",
  "#..KK....................KK..#",
  "#............................#",
  "#............................#",
  "#....L..................L....#",
  "#............................#",
  "#CC........................CC#",
  "#C..........................C#",
  "#............................#",
  "#............................#",
  "#C..........................C#",
  "#CC.........................C#",
  "#............................#",
  "##############################",
];

async function vega(welt) {
  const B = bild("npc_vega");
  if (!istErledigt("station_ausweis")) {
    await dialog(VEGA, [
      "Willkommen an Bord der Station Orthos. Ich bin Kommandantin Vega – und ich hätte Sie unter ruhigeren Umständen begrüßen wollen.",
      "Seit sechs Tagen liegt ein Rauschen über dem gesamten System. Was bei uns ankommt, ist verstümmelt: vertauschte Wörter, verschluckte Kommas, Sätze, die mitten im Gedanken abbrechen.",
      "Das klingt harmlos, ist es aber nicht. Ein falsch gesetztes Komma in einer Kursanweisung, und ein Frachter landet im Asteroidenfeld statt im Dock.",
      "Ich brauche also Leute, die Fehler nicht nur finden, sondern erklären können, warum es ein Fehler ist. Zuerst aber die Formalitäten: Ihr Crewausweis.",
    ], B);
    if (!zustand.held) {
      const neuerHeld = await heldenpassFormular();
      if (!neuerHeld) {
        await dialog(VEGA, "In Ordnung. Sehen Sie sich in Ruhe auf dem Deck um und melden Sie sich, wenn Sie so weit sind.", B);
        return;
      }
      heldSetzen(neuerHeld);
      geben("heldenpass");
    }
    erledigen("station_ausweis");
    welt.aktualisieren();
    await belohnung({ xp: 20, grund: "Willkommen in der Crew!" });
    await dialog(VEGA, [
      `Offiziell eingetragen. Willkommen in der Crew, ${zustand.held.name}.`,
      "Ihr erster Einsatz: An der Funkkonsole im Nordwesten hängt ein verrauschter Funkspruch in der Warteschleife. Außerdem kämpft Funkoffizier Tarek mit einem Logbuch, das das Rauschen ziemlich zerlegt hat.",
      "Ihre offenen Aufträge sehen Sie jederzeit mit Q.",
    ], B);
    return;
  }
  if (istErledigt("kolonios_boss")) {
    if (!istErledigt("kolonios_bericht")) {
      await dialog(VEGA, [
        "Ich habe Kades Meldung gelesen. Ein Rauschkern – mitten im Gürtel, und gebaut von niemandem, den wir kennen.",
        "Sie haben die Kolonie wieder auf Sendung gebracht. Okafors Schichtberichte kommen fehlerfrei an, Sorells Daten auch. Gute Arbeit.",
        "Aber wenn jemand diese Maschine absichtlich dort abgestellt hat, dann war sie nicht die einzige.",
      ], B);
      erledigen("kolonios_bericht");
      welt.aktualisieren();
      await belohnung({ xp: 30, grund: "Bericht erstattet: Der Kolonios-Gürtel" });
    }
    if (istErledigt("orthogon_boss")) {
      if (!istErledigt("orthogon_bericht")) {
        await dialog(VEGA, [
          "Castell hat mir alles geschickt. Die Normtafel ist stabil, und unsere Bordcomputer schreiben wieder fehlerfrei.",
          "Aber LOT-4 hat recht: Obliquus und der Rauschkern tragen dieselbe Signatur. Wer auch immer sie gebaut hat, will nicht, dass Sprache kaputtgeht. Nur, dass sie ungenau wird. Ein bisschen schief, überall.",
          "Ich lasse die Signale peilen. Bis dahin: Sehr gute Arbeit.",
        ], B);
        erledigen("orthogon_bericht");
        welt.aktualisieren();
        await belohnung({ xp: 30, grund: "Bericht erstattet: Orthogon" });
        return;
      }
      await dialog(VEGA, "Die Peilung läuft. Sobald wir wissen, woher die Signale kommen, melde ich mich bei Ihnen.", B);
      return;
    }
    if (!istErledigt("orthogon_auftrag")) {
      await dialog(VEGA, [
        "Sorell hat den Speicher des Rauschkerns ausgelesen. Darin war eine Liste mit Zielen. Das nächste heißt Orthogon.",
        "Orthogon ist ein Wüstenplanet am Rand unseres Systems. Dort steht ein Tempel, älter als jede Kolonie. Seine Erbauer haben auf einer Normtafel festgehalten, wie man richtig schreibt. Unsere Bordcomputer gleichen bis heute jedes Wort damit ab – daher hat die Station ihren Namen.",
        "Seit ein paar Tagen meldet die Forschungsgruppe von Dr. Castell, dass sich im Tempel Steine verschieben. Und in unseren Funksprüchen tauchen Rechtschreibfehler auf, die vorher keiner gemacht hat.",
        "Fliegen Sie hin. Das Shuttle ist bereit, die Schleuse kennen Sie.",
      ], B);
      erledigen("orthogon_auftrag");
      welt.aktualisieren();
      return;
    }
    await dialog(VEGA, "Orthogon wartet. Dr. Castell erwartet Sie im Lager vor dem Tempel.", B);
    return;
  }
  if (istErledigt("station_ende")) {
    await dialog(VEGA, "Das Shuttle wartet im Hangar – die Luftschleuse ist an der Südwand. Der Kolonios-Gürtel braucht Sie.", B);
    return;
  }
  if (istErledigt("station_funkspruch") && istErledigt("station_logbuch")) {
    await dialog(VEGA, [
      "Saubere Arbeit. Die ersten Nachrichten kommen wieder klar herein – zum ersten Mal seit Tagen.",
      "Aber das Rauschen kommt von draußen, nicht von uns. Die Peilung zeigt in den Kolonios-Gürtel – den Asteroidenring um den Gasriesen Kolonios.",
      "Dort arbeitet eine kleine Bergbaukolonie. Seit Tagen schickt sie nur noch Satzfetzen: Kommas fehlen, Anführungszeichen hängen in der Luft, aus Fragen werden Befehle.",
      "Das Shuttle steht im Hangar bereit, die Schleuse ist an der Südwand. Finden Sie heraus, was dort draußen sendet.",
    ], B);
    if (!istErledigt("station_ende")) { erledigen("station_ende"); welt.aktualisieren(); }
    return;
  }
  await dialog(VEGA, "Die Funkkonsole im Nordwesten und Tareks Logbuch warten noch. Je schneller die Verbindung steht, desto besser.", B);
}

async function schleuse(welt) {
  if (!istErledigt("station_ende")) {
    await dialog("Luftschleuse", "Zugang gesperrt. Für einen Shuttleflug ist eine Freigabe der Kommandantin nötig.");
    return;
  }
  if (istErledigt("orthogon_auftrag")) {
    const ziel = await frage("Luftschleuse", "Shuttle startbereit. Wohin soll es gehen?", ["Nach Orthogon", "In den Kolonios-Gürtel", "Noch nicht"]);
    if (ziel === 0) {
      if (!istErledigt("orthogon_start")) erledigen("orthogon_start");
      welt.reisen("orthogon", "landung");
    } else if (ziel === 1) {
      welt.reisen("kolonios", "landung");
    }
    return;
  }
  const wahl = await frage("Luftschleuse", "Shuttle startbereit. Kurs: Kolonios-Gürtel, Landeplatz auf dem Punkt-Asteroiden. Starten?", ["Starten", "Noch nicht"]);
  if (wahl !== 0) return;
  if (!istErledigt("kolonios_start")) erledigen("kolonios_start");
  welt.reisen("kolonios", "landung");
}

async function funkkonsole(welt) {
  const geschafft = await questStarten({
    sprecher: "Funkkonsole", bild: null,
    frageText: "📡 Eingehender Funkspruch – stark verrauscht. Willst du ihn reparieren?",
    ja: "Ja, Funkspruch reparieren",
    spaeter: "Der Funkspruch bleibt im Puffer. Sie können ihn später bearbeiten.",
    folge: { id: "station_funkspruch", titel: "Quest: Der erste Funkspruch", untertitel: "Kommandodeck · das oder dass", aufgaben: FUNKSPRUCH },
  });
  if (!geschafft) return;
  if (!istErledigt("station_funkspruch")) {
    erledigen("station_funkspruch");
    await belohnung({ xp: 40, grund: "Quest abgeschlossen: Der erste Funkspruch", fanfare: true });
  }
  welt.aktualisieren();
}

async function tarek(welt) {
  const B = bild("npc_tarek");
  if (!istErledigt("station_ausweis")) {
    await dialog(TAREK, "Neu hier? Dann melden Sie sich zuerst bei Kommandantin Vega. Ohne Ausweis lässt mich das System Ihnen nicht einmal einen Kaffee ausgeben.", B);
    return;
  }
  const geschafft = await questStarten({
    sprecher: TAREK, bild: B,
    frageText: "Das Rauschen hat mein Logbuch erwischt. Die Kommas stehen überall, nur nicht da, wo sie hingehören. Würden Sie die Einträge prüfen? Ich sehe inzwischen nur noch Punkte.",
    ja: "Ja, ich prüfe das Logbuch",
    spaeter: "Kein Stress. Das Logbuch läuft nicht weg – leider.",
    folge: { id: "station_logbuch", titel: "Quest: Das Logbuch", untertitel: "Kommandodeck · Komma beim Nebensatz", aufgaben: LOGBUCH },
  });
  if (!geschafft) return;
  if (!istErledigt("station_logbuch")) {
    erledigen("station_logbuch");
    await belohnung({ xp: 40, grund: "Quest abgeschlossen: Das Logbuch", fanfare: true });
  }
  await dialog(TAREK, "Danke. Jetzt ergeben die Einträge wieder Sinn – und ich muss mich nicht vor der Kommandantin rechtfertigen.", B);
  welt.aktualisieren();
}

export default {
  id: "station",
  name: "Station Orthos – Kommandodeck",
  musik: null,
  raster: RASTER,
  spawns: { start: [15, 16], schleuse: [15, 16] },
  objekte: [
    {
      id: "vega", art: "npc", name: VEGA, bild: "npc_vega", x: 15, y: 8, aktion: vega,
      hinweis: "Mit Kommandantin Vega sprechen",
      marker: (z) => !z.erledigt.station_ausweis || (z.erledigt.station_funkspruch && z.erledigt.station_logbuch && !z.erledigt.station_ende) || (z.erledigt.kolonios_boss && !z.erledigt.kolonios_bericht)
        || (z.erledigt.kolonios_bericht && !z.erledigt.orthogon_auftrag) || (z.erledigt.orthogon_boss && !z.erledigt.orthogon_bericht),
    },
    {
      id: "tarek", art: "npc", name: TAREK, bild: "npc_tarek", x: 22, y: 5, aktion: tarek,
      hinweis: "Mit Funkoffizier Tarek sprechen",
      marker: (z) => z.erledigt.station_ausweis && !z.erledigt.station_logbuch,
    },
    {
      id: "funkkonsole", art: "objekt", name: "Funkkonsole", bild: "funkkonsole", x: 4, y: 3, breite: 2, aktion: funkkonsole,
      hinweis: "Funkkonsole benutzen",
      marker: (z) => z.erledigt.station_ausweis && !z.erledigt.station_funkspruch,
    },
    {
      id: "schleuse", art: "objekt", name: "Luftschleuse", bild: "schleuse", x: 14, y: 18, breite: 2, aktion: schleuse,
      hinweis: "Zum Shuttle-Hangar",
      leuchtet: (z) => Boolean(z.erledigt.station_ende),
      marker: (z) => (z.erledigt.station_ende && !z.erledigt.kolonios_start) || (z.erledigt.orthogon_auftrag && !z.erledigt.orthogon_start),
    },
  ],
};
