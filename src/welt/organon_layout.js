// Organon: der lebende Planet der Grammatik. Reine Daten (ohne Grafik) für Spiellogik (welt/organon.js)
// und 3D-Bau (grafik3d/organon3d.js). 1 Kachel = 2 Welteinheiten. Norden (oben) ist kleines y.
//
// Organon ist ein Organismus. Man landet in einer Atemhöhle und geht nach innen, Organ für Organ:
//   Landung (Atemhöhle) → Knochenhalle → Muskelstränge → Nervenbahnen → Wirbelsäule → Herz
// Die Kammern sind rund (Ellipsen), dazwischen liegen Adern. Am Ende jeder Ader sitzt eine Membran,
// die sich erst öffnet, wenn die Aufgaben der Kammer davor gelöst sind.
// Der Boden hebt und senkt sich leicht (bodenHoehe), damit nichts eben und eckig wirkt wie auf Orthogon.
//
// Zeichen im Raster:
//   " " außerhalb   "_" Boden   "#" Gewebewand   "K" Knochensäule   "M" Muskelstrang   "N" Nervenknoten
//   "B" Blase   "Z" Zelt   "X" Kiste   "H" das Herz

export const BREITE = 60;
export const HOEHE = 132;

/** Kammern von Süden (Landung) nach Norden (Herz). cx, cy, rx, ry in Kacheln. */
export const KAMMERN = [
  { id: "landung", name: "Atemhöhle", cx: 28, cy: 121, rx: 15, ry: 7 },
  { id: "knochen", name: "Knochenhalle", cx: 36, cy: 98, rx: 18, ry: 9, bereich: "gr" },
  { id: "muskel", name: "Muskelstränge", cx: 26, cy: 74, rx: 17, ry: 9, bereich: "gr" },
  { id: "nerven", name: "Nervenbahnen", cx: 38, cy: 50, rx: 17, ry: 9, bereich: "gr" },
  { id: "herz", name: "Herzkammer", cx: 32, cy: 14, rx: 15, ry: 10 },
];

/** Adern zwischen den Kammern (Rechtecke, Wände inklusive). Die Membran sitzt am nördlichen Ende. */
export const ADERN = [
  { id: "ader_knochen", x0: 26, x1: 34, y0: 106, y1: 115, nach: "knochen" },
  { id: "ader_muskel", x0: 26, x1: 34, y0: 82, y1: 90, nach: "muskel" },
  { id: "ader_nerven", x0: 28, x1: 36, y0: 58, y1: 66, nach: "nerven" },
  // Die Wirbelsäule ist ein langer Gang mit Wirbeln darüber. Sie hat eine Membran am Anfang und eine am Ende.
  { id: "wirbel", x0: 28, x1: 36, y0: 22, y1: 42, nach: "wirbel", wirbel: true },
];

/** Membranen: [id, Kachel-x, Kachel-y, Breite]. Sie liegen quer in der Ader. */
export const MEMBRANEN = [
  { id: "membran_knochen", x: 27, y: 107, breite: 7 },
  { id: "membran_muskel", x: 27, y: 83, breite: 7 },
  { id: "membran_nerven", x: 29, y: 59, breite: 7 },
  { id: "membran_wirbel", x: 29, y: 41, breite: 7 },
  { id: "membran_herz", x: 29, y: 23, breite: 7 },
];

/** Die Wirbel über der Wirbelsäule (Kachel-y). */
export const WIRBEL_Y = [26, 29, 32, 35, 38];

/** Das Herz (Rechteck im Raster, darüber das pulsierende Organ). */
export const HERZ = { x0: 28, y0: 6, x1: 36, y1: 12 };

/** Deko [Zeichen, x0, y0, x1, y1] */
const DEKO = [
  // Atemhöhle: Lager der Forschungsgruppe, ein paar Blasen
  ["Z", 34, 117, 35, 118], ["Z", 38, 120, 39, 121], ["X", 33, 122, 33, 122], ["X", 36, 124, 36, 124],
  ["B", 19, 119, 19, 119], ["B", 21, 124, 21, 124], ["B", 24, 116, 24, 116],
  // Knochenhalle: Knochensäulen in zwei Reihen
  ...[24, 30, 42, 48].flatMap((x) => [["K", x, 94, x, 94], ["K", x, 102, x, 102]]),
  // Muskelstränge: Fasern quer durch die Kammer
  ...[[14, 70], [14, 78], [20, 68], [32, 68], [38, 72], [38, 78], [20, 80]].map(([x, y]) => ["M", x, y, x, y]),
  // Nervenbahnen: Nervenknoten
  ...[[27, 46], [27, 54], [49, 46], [49, 54], [44, 50], [32, 50]].map(([x, y]) => ["N", x, y, x, y]),
  // Herzkammer: das Herz
  ["H", HERZ.x0, HERZ.y0, HERZ.x1, HERZ.y1],
];

/**
 * Wucherungen: Der Parasit hat in jeder Kammer falsche Formen wachsen lassen. Sie schrumpfen,
 * sobald die Quest der Kammer gelöst ist (wie die schiefen Bauteile auf Orthogon).
 */
export const WUCHER = [
  { id: "wucher_l1", x: 22, y: 119, quest: "organon_proben" },
  { id: "wucher_l2", x: 31, y: 116, quest: "organon_proben" },
  { id: "wucher_k1", x: 27, y: 98, quest: "organon_knochen" },
  { id: "wucher_k2", x: 45, y: 98, quest: "organon_gelenke" },
  { id: "wucher_m1", x: 17, y: 74, quest: "organon_muskel" },
  { id: "wucher_m2", x: 35, y: 76, quest: "organon_reflex" },
  { id: "wucher_n1", x: 30, y: 47, quest: "organon_nerven" },
  { id: "wucher_n2", x: 46, y: 53, quest: "organon_synapse" },
  { id: "wucher_w1", x: 29, y: 31, quest: "organon_wirbel" },
  { id: "wucher_w2", x: 35, y: 35, quest: "organon_diktat" },
  { id: "wucher_h1", x: 23, y: 10, quest: "organon_boss" },
  { id: "wucher_h2", x: 41, y: 10, quest: "organon_boss" },
  { id: "wucher_h3", x: 24, y: 18, quest: "organon_boss" },
  { id: "wucher_h4", x: 40, y: 18, quest: "organon_boss" },
];

/** Hindernishöhe über dem Boden (für die Kamera). */
export const HINDERNIS = { "#": 4.2, K: 7, M: 6, N: 3, B: 1.6, Z: 2.4, X: 1.1, H: 9 };
export const BLOCKIERT = new Set([" ", ...Object.keys(HINDERNIS)]);

function inKammer(k, tx, ty) {
  const dx = (tx - k.cx) / k.rx, dy = (ty - k.cy) / k.ry;
  return dx * dx + dy * dy <= 1;
}

/** Kammer oder Ader an einer Kachel (Adern zählen als eigener Bereich). */
export function bereichBei(tx, ty) {
  const k = KAMMERN.find((k) => inKammer(k, tx, ty));
  if (k) return k;
  const a = ADERN.find((a) => tx >= a.x0 && tx <= a.x1 && ty >= a.y0 && ty <= a.y1);
  return a ?? null;
}

/** Sanfte Wellen im Boden. x, z in Welteinheiten. */
export function bodenHoehe(x, z) {
  return 0.32 * Math.sin(x * 0.19) * Math.sin(z * 0.15) + 0.18 * Math.sin((x + z) * 0.09) + 0.18;
}

function bauen() {
  const raster = Array.from({ length: HOEHE }, () => Array(BREITE).fill(" "));
  const frei = (tx, ty) => tx >= 0 && ty >= 0 && tx < BREITE && ty < HOEHE && Boolean(bereichBei(tx, ty));
  for (let ty = 0; ty < HOEHE; ty++) {
    for (let tx = 0; tx < BREITE; tx++) {
      if (!frei(tx, ty)) continue;
      const rand = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => !frei(tx + dx, ty + dy));
      raster[ty][tx] = rand ? "#" : "_";
    }
  }
  // Adern: Seitenwände bleiben, Übergänge zu den Kammern werden frei
  for (const a of ADERN) {
    for (let ty = a.y0; ty <= a.y1; ty++) {
      for (let tx = a.x0 + 1; tx <= a.x1 - 1; tx++) raster[ty][tx] = "_";
      for (const tx of [a.x0, a.x1]) if (!KAMMERN.some((k) => inKammer(k, tx, ty))) raster[ty][tx] = "#";
    }
  }
  // Der Rand der Kammern wird dort wieder Wand, wo keine Ader hineinführt
  for (let ty = 0; ty < HOEHE; ty++) {
    for (let tx = 0; tx < BREITE; tx++) {
      if (raster[ty][tx] !== "_") continue;
      const nachbarAussen = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (raster[ty + dy]?.[tx + dx] ?? " ") === " ");
      if (nachbarAussen) raster[ty][tx] = "#";
    }
  }
  // Einzelne Wandstücke ohne Boden daneben (Spitzen der Ellipsen) fallen weg
  const ACHT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  for (let ty = 0; ty < HOEHE; ty++) {
    for (let tx = 0; tx < BREITE; tx++) {
      if (raster[ty][tx] === "#" && !ACHT.some(([dx, dy]) => raster[ty + dy]?.[tx + dx] === "_")) raster[ty][tx] = " ";
    }
  }
  for (const [z, x0, y0, x1, y1] of DEKO) {
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (raster[ty][tx] !== "_") { console.warn(`Organon: Deko ${z} bei ${tx},${ty} liegt nicht auf freiem Boden`); continue; }
        raster[ty][tx] = z;
      }
    }
  }
  return raster.map((z) => z.join(""));
}

export const RASTER = bauen();
