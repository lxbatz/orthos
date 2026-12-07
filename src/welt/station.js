// Raumstation Orthos – Kommandodeck (Platzhalter für das Grundgerüst).
// Kommandantin Vega begrüßt die neue Crew und stellt den Crewausweis aus (Heldenpass).
// An der Funkkonsole und bei Funkoffizier Tarek gibt es je eine Beispiel-Quest.

import { dialog } from "../ui/fenster.js";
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
      "Willkommen auf der Station Orthos! Ich bin Kommandantin Vega.",
      "Seit ein paar Tagen liegt ein Rauschen über dem ganzen System. Unsere Funksprüche kommen nur noch verstümmelt an: falsche Wörter, fehlende Kommas, durcheinandergeratene Sätze.",
      "Wer eine Nachricht wieder fehlerfrei macht, bringt die Verbindung zurück. Dafür brauche ich Leute wie dich.",
      "Zuerst bekommst du deinen Crewausweis. Bitte füll ihn aus.",
    ], B);
    if (!zustand.held) {
      const neuerHeld = await heldenpassFormular();
      if (!neuerHeld) {
        await dialog(VEGA, "Kein Problem. Sieh dich ruhig auf dem Deck um und komm zu mir, wenn du bereit bist.", B);
        return;
      }
      heldSetzen(neuerHeld);
      geben("heldenpass");
    }
    erledigen("station_ausweis");
    welt.aktualisieren();
    await belohnung({ xp: 20, grund: "Willkommen in der Crew!" });
    await dialog(VEGA, [
      `Willkommen in der Crew, ${zustand.held.name}!`,
      "An der Funkkonsole im Nordwesten wartet der erste verrauschte Funkspruch. Und Funkoffizier Tarek braucht Hilfe mit dem Logbuch.",
      "Drück Q, dann siehst du deine Aufgaben.",
    ], B);
    return;
  }
  if (istErledigt("station_funkspruch") && istErledigt("station_logbuch")) {
    await dialog(VEGA, [
      "Hervorragend! Die ersten Nachrichten sind wieder klar.",
      "Bald brechen wir zu den Planeten auf. Dort wartet noch viel mehr Arbeit auf dich.",
    ], B);
    if (!istErledigt("station_ende")) { erledigen("station_ende"); welt.aktualisieren(); }
    return;
  }
  await dialog(VEGA, "Die Funkkonsole im Nordwesten und Tareks Logbuch warten auf dich.", B);
}

async function funkkonsole(welt) {
  const geschafft = await questStarten({
    sprecher: "Funkkonsole", bild: null,
    frageText: "📡 Eingehender Funkspruch – stark verrauscht. Willst du ihn reparieren?",
    ja: "Ja, Funkspruch reparieren",
    spaeter: "Der Funkspruch bleibt im Speicher. Du kannst später wiederkommen.",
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
    await dialog(TAREK, "Hallo! Melde dich bitte zuerst bei Kommandantin Vega.", B);
    return;
  }
  const geschafft = await questStarten({
    sprecher: TAREK, bild: B,
    frageText: "Im Logbuch sind durch das Rauschen die Kommas durcheinandergeraten. Kannst du die Einträge prüfen?",
    ja: "Ja, ich prüfe das Logbuch",
    spaeter: "Alles klar, das Logbuch läuft nicht weg.",
    folge: { id: "station_logbuch", titel: "Quest: Das Logbuch", untertitel: "Kommandodeck · Komma beim Nebensatz", aufgaben: LOGBUCH },
  });
  if (!geschafft) return;
  if (!istErledigt("station_logbuch")) {
    erledigen("station_logbuch");
    await belohnung({ xp: 40, grund: "Quest abgeschlossen: Das Logbuch", fanfare: true });
  }
  await dialog(TAREK, "Danke! Jetzt kann man die Einträge wieder lesen.", B);
  welt.aktualisieren();
}

export default {
  id: "station",
  name: "Station Orthos – Kommandodeck",
  musik: null,
  raster: RASTER,
  spawns: { start: [15, 16] },
  objekte: [
    {
      id: "vega", art: "npc", name: VEGA, bild: "npc_vega", x: 15, y: 8, aktion: vega,
      hinweis: "Mit Kommandantin Vega sprechen",
      marker: (z) => !z.erledigt.station_ausweis || (z.erledigt.station_funkspruch && z.erledigt.station_logbuch && !z.erledigt.station_ende),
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
  ],
};
