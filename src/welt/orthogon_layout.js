// Orthogon: der Tempel der rechten Winkel. Reine Daten (ohne Grafik), damit Spiellogik (welt/orthogon.js)
// und 3D-Bau (grafik3d/orthogon3d.js) dieselbe Form benutzen. 1 Kachel = 2 Welteinheiten. Norden (oben) ist kleines y.
//
// Der Tempel steigt nach Norden in fünf Terrassen an (wie eine Stufenpyramide, die an einem Hang lehnt).
// Jede Terrasse ist ein Rechteck mit eigener Bodenhöhe. Treppen führen jeweils in der Mitte nach oben,
// oben an jeder Treppe steht ein Tor, das sich nach der passenden Quest öffnet.
//
// Zeichen im Raster:
//   " " außerhalb (nicht begehbar)   "_" Boden   "#" Brüstung am Terrassenrand   "t" Treppe   "w" Treppenwange
//   "S" Säule   "W" Wasserbecken   "B" Steinquader   "R" Archivregal   "O" Obelisk   "Z" Zelt   "K" Kiste   "N" Normtafel

export const BREITE = 52;
export const HOEHE = 98;

/** Terrassen von unten (Süden) nach oben (Norden). x0..x1, y0..y1 inklusive, h = Bodenhöhe in Welteinheiten. */
export const TERRASSEN = [
  { id: "vorhof", name: "Vorhof", x0: 4, y0: 76, x1: 47, y1: 95, h: 0 },
  { id: "saeulenhof", name: "Säulenhof", x0: 6, y0: 56, x1: 45, y1: 75, h: 3 },
  { id: "brunnenhof", name: "Brunnenhof", x0: 8, y0: 38, x1: 43, y1: 55, h: 6 },
  { id: "archiv", name: "Archivterrasse", x0: 10, y0: 22, x1: 41, y1: 37, h: 9 },
  { id: "sanktum", name: "Sanktum", x0: 14, y0: 6, x1: 37, y1: 21, h: 12 },
];

/** Treppen: auf der unteren Terrasse, direkt vor der Wand der oberen. Oben steht jeweils ein Tor. */
const TREPPE_X0 = 23, TREPPE_X1 = 28, TREPPE_LAENGE = 4;
export const TREPPEN = TERRASSEN.slice(1).map((oben, i) => {
  const unten = TERRASSEN[i];
  return {
    id: `treppe_${oben.id}`, x0: TREPPE_X0, x1: TREPPE_X1,
    y0: oben.y1 + 1, y1: oben.y1 + TREPPE_LAENGE,         // Kacheln auf der unteren Terrasse
    hUnten: unten.h, hOben: oben.h,
    tor: { id: `tor_${oben.id}`, x: TREPPE_X0, y: oben.y1, breite: TREPPE_X1 - TREPPE_X0 + 1 },
  };
});

/** Deko auf den Terrassen (Kachelkoordinaten). Größere Stücke sind Rechtecke [Zeichen, x0, y0, x1, y1]. */
const DEKO = [
  // Vorhof: Lager der Archäologin, Landeplatz im Westen
  ["Z", 34, 87, 35, 88], ["Z", 39, 87, 40, 88], ["K", 33, 91, 33, 91], ["K", 37, 91, 37, 91], ["K", 42, 85, 42, 85],
  ["B", 8, 79, 8, 79], ["B", 43, 79, 43, 79], ["B", 19, 92, 19, 92],
  // Säulenhof: zwei Säulenreihen an jeder Seite (zwei Säulen hat das Rauschen schief gestellt, siehe SCHIEF)
  ...[60, 63, 66, 69, 72].flatMap((y) => [["S", 9, y, 9, y], ["S", 42, y, 42, y], ...(y === 66 ? [] : [["S", 15, y, 15, y], ["S", 36, y, 36, y]])]),
  ["B", 19, 70, 19, 70], ["B", 32, 70, 32, 70],
  // Brunnenhof: großes Becken in der Mitte, zwei kleine an den Seiten
  ["W", 19, 44, 32, 49], ["W", 11, 46, 13, 49], ["W", 38, 46, 40, 49],
  // Archivterrasse: Regalreihen mit Steintafeln
  ["R", 13, 26, 13, 31], ["R", 16, 26, 16, 31], ["R", 35, 26, 35, 31], ["R", 38, 26, 38, 31],
  // Sanktum: die Normtafel an der Nordseite
  ["N", 22, 7, 29, 8],
];

/** Die Pfeiler und Säulen der Säulenreihen (für die Balken darüber). */
export const SAEULEN_REIHEN = [9, 15, 36, 42].map((x) => ({ x, y0: 60, y1: 72 }));

/** Becken des Brunnenhofs. */
export const BECKEN = DEKO.filter((d) => d[0] === "W").map(([, x0, y0, x1, y1]) => ({ x0, y0, x1, y1 }));
/** Archivregale. */
export const REGALE = DEKO.filter((d) => d[0] === "R").map(([, x0, y0, x1, y1]) => ({ x0, y0, x1, y1 }));

/**
 * Vom Rauschen schief gestellte Bauteile. Sie stehen als Objekte auf der Karte und richten sich auf,
 * sobald die Quest ihrer Terrasse gelöst ist.
 */
export const SCHIEF = [
  { id: "schief_v1", bild: "obelisk", x: 21, y: 81, quest: "orthogon_inschrift", kipp: [0.32, 0.1] },
  { id: "schief_v2", bild: "obelisk", x: 30, y: 81, quest: "orthogon_inschrift", kipp: [-0.25, -0.18] },
  { id: "schief_s1", bild: "saeule", x: 15, y: 66, quest: "orthogon_saeulen", kipp: [0.22, -0.12] },
  { id: "schief_s2", bild: "saeule", x: 36, y: 66, quest: "orthogon_saeulen", kipp: [-0.2, 0.16] },
  { id: "schief_b1", bild: "obelisk", x: 17, y: 52, quest: "orthogon_wasser", kipp: [0.28, 0.2] },
  { id: "schief_b2", bild: "obelisk", x: 34, y: 52, quest: "orthogon_wasser", kipp: [-0.3, 0.08] },
  { id: "schief_a1", bild: "quader", x: 21, y: 34, quest: "orthogon_katalog", kipp: [0.4, 0.3] },
  { id: "schief_a2", bild: "quader", x: 30, y: 34, quest: "orthogon_katalog", kipp: [-0.35, 0.42] },
  { id: "schief_k1", bild: "obelisk", x: 18, y: 9, quest: "orthogon_boss", kipp: [0.3, 0.12] },
  { id: "schief_k2", bild: "obelisk", x: 33, y: 9, quest: "orthogon_boss", kipp: [-0.28, 0.2] },
  { id: "schief_k3", bild: "obelisk", x: 18, y: 18, quest: "orthogon_boss", kipp: [0.24, -0.3] },
  { id: "schief_k4", bild: "obelisk", x: 33, y: 18, quest: "orthogon_boss", kipp: [-0.22, -0.26] },
];

/** Hindernishöhe über dem Boden der Terrasse (für die Kamera). */
export const HINDERNIS = { N: 10, "#": 1.1, w: 0.9, S: 6.5, W: 0.3, B: 1.8, R: 3.2, O: 6, Z: 2.4, K: 1.1 };
export const BLOCKIERT = new Set([" ", ...Object.keys(HINDERNIS)]);

export function terrasseBei(tx, ty) {
  for (let i = TERRASSEN.length - 1; i >= 0; i--) {
    const t = TERRASSEN[i];
    if (tx >= t.x0 && tx <= t.x1 && ty >= t.y0 && ty <= t.y1) return t;
  }
  return null;
}

export function treppeBei(tx, ty) {
  return TREPPEN.find((t) => tx >= t.x0 && tx <= t.x1 && ty >= t.y0 && ty <= t.y1) ?? null;
}

/** Bodenhöhe an einer Weltposition (x, z in Welteinheiten). Auf Treppen gleitend. */
export function bodenHoehe(x, z, E = 2) {
  const tx = Math.floor(x / E), ty = Math.floor(z / E);
  const tr = treppeBei(tx, ty);
  if (tr) {
    const anteil = Math.min(1, Math.max(0, ((tr.y1 + 1) * E - z) / ((tr.y1 - tr.y0 + 1) * E)));
    return tr.hUnten + (tr.hOben - tr.hUnten) * anteil;
  }
  return terrasseBei(tx, ty)?.h ?? 0;
}

function bauen() {
  const raster = Array.from({ length: HOEHE }, () => Array(BREITE).fill(" "));
  for (const t of TERRASSEN) {
    for (let ty = t.y0; ty <= t.y1; ty++) {
      for (let tx = t.x0; tx <= t.x1; tx++) {
        // Brüstung, wo es neben der Terrasse tiefer hinuntergeht (oder ins Freie)
        const rand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
          const n = terrasseBei(tx + dx, ty + dy);
          return !n || n.h < t.h;
        });
        raster[ty][tx] = rand ? "#" : "_";
      }
    }
  }
  for (const tr of TREPPEN) {
    for (let ty = tr.y0; ty <= tr.y1; ty++) {
      for (let tx = tr.x0; tx <= tr.x1; tx++) raster[ty][tx] = "t";
      raster[ty][tr.x0 - 1] = "w";
      raster[ty][tr.x1 + 1] = "w";
    }
    // Durchgang in der Brüstung der oberen Terrasse (dort steht das Tor)
    for (let tx = tr.x0; tx <= tr.x1; tx++) raster[tr.tor.y][tx] = "_";
  }
  for (const [z, x0, y0, x1, y1] of DEKO) {
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (raster[ty][tx] !== "_") { console.warn(`Orthogon: Deko ${z} bei ${tx},${ty} liegt nicht auf freiem Boden`); continue; }
        raster[ty][tx] = z;
      }
    }
  }
  return raster.map((z) => z.join(""));
}

export const RASTER = bauen();
