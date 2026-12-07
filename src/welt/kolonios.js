// Der Kolonios-Gürtel: die Welt der Zeichensetzung.
// Begehbare Asteroiden in Form von Satzzeichen im Ring des Gasriesen Kolonios, verbunden durch Laserbrücken.
// Form und Raster: welt/kolonios_layout.js, 3D: grafik3d/kolonios3d.js.

import { frage } from "../ui/fenster.js";
import { LAYOUT } from "./kolonios_layout.js";

/** Welche Brücke öffnet sich wann? (Etappe 6 koppelt die Brücken an die Quests.) */
const BRUECKE_OFFEN = {
  b_komma: () => true,
  b_frage: () => true,
  b_haken: () => true,
  b_doppel: () => true,
  b_doppel2: () => true,
  b_ausruf: () => true,
};

async function shuttle(welt) {
  const wahl = await frage("Shuttle", "Das Shuttle ist startbereit. Zurück zur Station Orthos?", ["Zur Station fliegen", "Hierbleiben"]);
  if (wahl !== 0) return;
  welt.reisen("station", "schleuse");
}

export default {
  id: "kolonios",
  name: "Kolonios-Gürtel",
  musik: null,
  raster: LAYOUT.raster,
  spawns: { landung: [31, 74] },
  objekte: [
    {
      id: "shuttle", art: "objekt", name: "Shuttle", bild: "shuttle", x: 33, y: 71, breite: 2, hoehe: 2, aktion: shuttle,
      hinweis: "Mit dem Shuttle zurückfliegen",
      marker: () => false,
    },
    ...LAYOUT.bruecken.map((b) => ({
      id: b.id, art: "bruecke", name: "Laserbrücke", x: b.x, y: b.y, breite: b.breite, hoehe: b.hoehe,
      offen: BRUECKE_OFFEN[b.id] ?? (() => true),
    })),
  ],
};
