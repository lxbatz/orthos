// Stellen zum Ansehen: kurze Texte an Dingen der Spielwelt (Konsolen, Fenster, Kisten …).
// Sie bringen die Quests nicht weiter, erzählen aber von der Welt.
//
// STELLEN[karte]: unsichtbare Objekte auf Deko, die im Raster ohnehin gesperrt ist (siehe welt/stellen.js).
// TEXTE_OBJEKTE[karte][objektId]: Texte für vorhandene Objekte ohne eigene Aufgabe.

import { stelle } from "../welt/stellen.js";

export const STELLEN = {
  station: [
    stelle({
      id: "fenster", name: "Panoramafenster", x: 14, y: 0, breite: 2, hinweis: "Aus dem Fenster schauen",
      texte: [
        "Draußen dreht sich langsam der Planet Orthos. Seine Ringe glitzern im Licht der fernen Sonne.",
        "Irgendwo dort draußen sind die anderen Stationen und Schiffe. Seit dem Rauschen hört man kaum noch etwas von ihnen.",
      ],
    }),
  ],
};

export const TEXTE_OBJEKTE = {};
