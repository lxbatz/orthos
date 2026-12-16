// Einstieg: Orthos in 3D (Three.js)
import * as THREE from "../vendor/three.module.min.js";
import { Spiel3D } from "./grafik3d/spiel.js";
import { zustand } from "./zustand.js";
import { titelZeigen } from "./start.js";
import { weltwoerterBeobachten } from "./ui/weltwoerter.js";

// Namen der Spielwelt kursiv, damit Lernende sie als Namen erkennen
weltwoerterBeobachten();

const spiel = new Spiel3D(document.getElementById("spiel"));
window.orthos = { spiel3d: spiel, zustand };
spiel.vorbereiten();

// Intro: Zu jeder Prolog-Tafel fliegt die Kamera über eine Welt des Sprachsystems
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const INTRO = [
  // Station Orthos: weiter Kreis über dem Kommandodeck
  ["station", (s) => ({ pos: V(30 + Math.sin(s * 0.07 + 0.6) * 28, 15, 20 + Math.cos(s * 0.07 + 0.6) * 24), blick: V(30, 1, 18) })],
  // Kolonios-Gürtel: Flug von Süden über die Satzzeichen-Asteroiden
  ["kolonios", (s) => { const z = 190 - Math.min(s, 40) * 3; return { pos: V(64 + Math.sin(s * 0.12) * 18, 32, z), blick: V(64, 0, z - 50) }; }],
  // Orthogon: Anflug auf den Tempel, die Terrassen hinauf
  ["orthogon", (s) => { const k = Math.min(s, 40); return { pos: V(52 + Math.sin(s * 0.09) * 16, 30 - k * 0.25, 222 - k * 2.6), blick: V(52, 9, 30) }; }],
  // Organon: durch die Wirbelsäule auf das pulsierende Herz zu
  ["organon", (s) => { const k = Math.min(s, 30); return { pos: V(65 + Math.sin(s * 0.1) * 4, 7, 96 - k * 1.6), blick: V(64, 6, 20) }; }],
  // Das Rauschen: der Rauschkern auf dem Ausrufezeichen
  ["kolonios", (s) => ({ pos: V(64 + Math.sin(s * 0.16) * 20, 14, 20 + Math.cos(s * 0.16) * 20), blick: V(64, 4, 18) })],
  // Zurück zur Station: Kommandantin Vega wartet
  ["station", (s) => { const k = Math.min(s, 12); return { pos: V(31 + Math.sin(s * 0.1) * 6, 13 - k * 0.7, 17 + 22 - k * 1.2), blick: V(31, 1.6, 17) }; }],
];

titelZeigen({
  beimStart: () => spiel.starten(),
  intro: {
    szene: (nr) => { const [id, fahrt] = INTRO[Math.min(nr, INTRO.length - 1)]; spiel.introSzene(id, fahrt); },
    ende: (komplett) => { spiel.introEnde(); spiel.andockenNachStart = komplett; },
  },
  logo: true,
});
