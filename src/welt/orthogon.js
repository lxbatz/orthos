// Orthogon: die Welt der Rechtschreibung.
// Ein Tempel aus rechten Winkeln, fünf Terrassen hoch. Das Rauschen hat Bauteile schief gestellt;
// jede gelöste Quest richtet sie wieder auf und öffnet das Tor zur nächsten Terrasse.
// Grundriss: welt/orthogon_layout.js, 3D: grafik3d/orthogon3d.js

import { dialog, frage } from "../ui/fenster.js";
import { bild } from "../ui/bilder.js";
import { RASTER, TREPPEN, SCHIEF } from "./orthogon_layout.js";

const CASTELL = "Dr. Mira Castell";
const LOT = "LOT-4";
const PAULSEN = "Ingenieur Paulsen";
const NAKAMURA = "Kuratorin Nakamura";

/** Welche Quest öffnet welches Tor? */
const TOR_NACH = {
  tor_saeulenhof: "orthogon_inschrift",
  tor_brunnenhof: "orthogon_diktat1",
  tor_archiv: "orthogon_wasser",
  tor_sanktum: "orthogon_diktat2",
};

async function castell() {
  await dialog(CASTELL, "Willkommen auf Orthogon. Die Inschriften am Tor sind noch nicht entziffert – kommen Sie bald wieder.", bild("npc_castell"));
}

async function shuttle(welt) {
  const wahl = await frage("Shuttle", "Das Shuttle ist startbereit. Zurück zur Station Orthos?", ["Zur Station fliegen", "Hierbleiben"]);
  if (wahl !== 0) return;
  welt.reisen("station", "schleuse");
}

export default {
  id: "orthogon",
  name: "Orthogon – Tempel der rechten Winkel",
  musik: null,
  raster: RASTER,
  spawns: { landung: [15, 86], saeulenhof: [25, 73], brunnenhof: [25, 53], archiv: [25, 35], sanktum: [25, 19] },
  aufwachen: {
    spawn: "landung", knopf: "Im Lager aufwachen ▸",
    text: "Dr. Castell hat dich ins Lager der Forschungsgruppe gebracht. Deine Herzen sind wieder voll.",
  },
  objekte: [
    {
      id: "shuttle", art: "objekt", name: "Shuttle", bild: "shuttle", x: 10, y: 87, breite: 2, hoehe: 2, aktion: shuttle,
      hinweis: "Mit dem Shuttle zurückfliegen",
    },
    {
      id: "castell", art: "npc", name: CASTELL, bild: "npc_castell", x: 30, y: 85, aktion: castell,
      hinweis: "Mit Dr. Castell sprechen",
    },
    { id: "lot4", art: "npc", name: LOT, bild: "npc_lot4", x: 20, y: 64, aktion: () => dialog(LOT, "Abweichung vom rechten Winkel festgestellt. Bitte warten."), hinweis: "Mit LOT-4 sprechen" },
    { id: "stele_bau", art: "objekt", name: "Bauinschrift", bild: "stele", farbe: "#c8402e", leucht: "#ffd890", x: 31, y: 63, hinweis: "Bauinschrift lesen", aktion: () => dialog("Bauinschrift", "Die Zeichen flimmern. Noch nicht lesbar.") },
    { id: "paulsen", art: "npc", name: PAULSEN, bild: "npc_paulsen", x: 22, y: 52, aktion: () => dialog(PAULSEN, "Das Wasser fließt wieder. Fast.", bild("npc_paulsen")), hinweis: "Mit Ingenieur Paulsen sprechen" },
    { id: "nakamura", art: "npc", name: NAKAMURA, bild: "npc_nakamura", x: 25, y: 29, aktion: () => dialog(NAKAMURA, "Willkommen im Archiv.", bild("npc_nakamura")), hinweis: "Mit Kuratorin Nakamura sprechen" },
    { id: "stele_archiv", art: "objekt", name: "Archivstele", bild: "stele", farbe: "#2b4aa6", leucht: "#9af0ff", x: 31, y: 29, hinweis: "Archivstele lesen", aktion: () => dialog("Archivstele", "Die Zeichen flimmern. Noch nicht lesbar.") },
    ...SCHIEF.map((s) => ({
      id: s.id, art: "objekt", name: "Bauteil", bild: s.bild, x: s.x, y: s.y, kipp: s.kipp,
      leuchtet: (z) => Boolean(z.erledigt[s.quest]),
    })),
    ...TREPPEN.map((t) => ({
      id: t.tor.id, art: "tor", name: "Tempeltor", x: t.tor.x, y: t.tor.y, breite: t.tor.breite,
      offen: (z) => Boolean(z.erledigt[TOR_NACH[t.tor.id]]),
    })),
  ],
};
