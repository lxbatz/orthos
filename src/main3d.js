// Einstieg: Orthos in 3D (Three.js)
import { Spiel3D } from "./grafik3d/spiel.js";
import { zustand } from "./zustand.js";
import { titelZeigen } from "./start.js";
import { weltwoerterBeobachten } from "./ui/weltwoerter.js";

// Namen der Spielwelt kursiv, damit Lernende sie als Namen erkennen
weltwoerterBeobachten();

const spiel = new Spiel3D(document.getElementById("spiel"));
window.orthos = { spiel3d: spiel, zustand };
spiel.vorbereiten();

titelZeigen({
  beimStart: () => spiel.starten(),
  titelBild: "npc_vega",
  bildGroesse: 128,
});
