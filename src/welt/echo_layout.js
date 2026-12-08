// Echo: der tote Mond mit dem alten Funkarchiv des Orthos-Systems. Dort ist MEDIAN gewachsen.
// Reine Daten (ohne Grafik) für Spiellogik (welt/echo.js) und 3D-Bau (grafik3d/echo3d.js).
// 1 Kachel = 2 Welteinheiten. Norden (oben) ist kleines y.
//
// Das Archiv ist in einen Krater gebaut: Vom Landeplatz am Kraterrand (Süden) führen Rampen
// über vier Ebenen hinab bis zum Kern (Norden, ganz unten). Jede Ebene ist durch eine Datensperre
// gesichert, die sich erst öffnet, wenn MEDIANs Instanz auf dieser Ebene abgeschaltet ist.
//
// Zeichen im Raster:
//   " " außerhalb   "_" Boden   "#" Geländer am Rand   "t" Rampe   "w" Rampenwange
//   "S" Serverschrank   "K" Kiste   "L" Lichtsäule

export const BREITE = 40;
export const HOEHE = 78;

/** Ebenen von oben (Süden, Kraterrand) nach unten (Norden, Kern). h = Bodenhöhe in Welteinheiten. */
export const EBENEN = [
  { id: "rand", name: "Kraterrand", x0: 6, y0: 64, x1: 33, y1: 75, h: 15 },
  { id: "zeichen", name: "Ebene der Zeichen", x0: 6, y0: 52, x1: 33, y1: 63, h: 12, bereich: "z" },
  { id: "woerter", name: "Ebene der Wörter", x0: 6, y0: 40, x1: 33, y1: 51, h: 9, bereich: "r" },
  { id: "formen", name: "Ebene der Formen", x0: 6, y0: 28, x1: 33, y1: 39, h: 6, bereich: "gr" },
  { id: "saetze", name: "Ebene der Sätze", x0: 6, y0: 16, x1: 33, y1: 27, h: 3, bereich: "sb" },
  { id: "kern", name: "Der Kern", x0: 4, y0: 2, x1: 35, y1: 15, h: 0 },
];

/** Rampen: jeweils auf der unteren (nördlichen) Ebene, direkt an der Kante der oberen. Oben steht die Sperre. */
const RAMPE_X0 = 17, RAMPE_X1 = 22, RAMPE_LAENGE = 4;
export const RAMPEN = EBENEN.slice(1).map((unten, i) => {
  const oben = EBENEN[i];
  return {
    id: `rampe_${unten.id}`, x0: RAMPE_X0, x1: RAMPE_X1,
    y0: unten.y1 - RAMPE_LAENGE + 1, y1: unten.y1,     // Kacheln auf der unteren Ebene
    hUnten: unten.h, hOben: oben.h,
    sperre: { id: `sperre_${oben.id}`, x: RAMPE_X0, y: oben.y0, breite: RAMPE_X1 - RAMPE_X0 + 1 },
  };
});

/** Deko-Rechtecke [Zeichen, x0, y0, x1, y1] */
const DEKO = [
  // Kraterrand: Lager der Crew
  ["K", 27, 70, 27, 70], ["K", 29, 71, 29, 71], ["K", 28, 73, 28, 73],
  ["L", 8, 66, 8, 66], ["L", 31, 66, 31, 66],
  // Serverreihen auf allen Ebenen (links und rechts der Mitte)
  ...[52, 40, 28, 16].flatMap((y0) => [["S", 9, y0 + 2, 9, y0 + 6], ["S", 30, y0 + 2, 30, y0 + 6], ["L", 13, y0 + 1, 13, y0 + 1], ["L", 26, y0 + 1, 26, y0 + 1]]),
  // Kern: zwei Ringe aus Serverschränken
  ["S", 7, 5, 7, 12], ["S", 32, 5, 32, 12], ["L", 11, 4, 11, 4], ["L", 28, 4, 28, 4], ["L", 11, 13, 11, 13], ["L", 28, 13, 28, 13],
];

export const HINDERNIS = { "#": 1.1, w: 0.9, S: 3.6, K: 1.1, L: 4.5 };
export const BLOCKIERT = new Set([" ", ...Object.keys(HINDERNIS)]);

export function ebeneBei(tx, ty) {
  return EBENEN.find((t) => tx >= t.x0 && tx <= t.x1 && ty >= t.y0 && ty <= t.y1) ?? null;
}

export function rampeBei(tx, ty) {
  return RAMPEN.find((t) => tx >= t.x0 && tx <= t.x1 && ty >= t.y0 && ty <= t.y1) ?? null;
}

/** Bodenhöhe an einer Weltposition (x, z in Welteinheiten). Auf Rampen gleitend: im Süden hoch, im Norden tief. */
export function bodenHoehe(x, z, E = 2) {
  const tx = Math.floor(x / E), ty = Math.floor(z / E);
  const r = rampeBei(tx, ty);
  if (r) {
    const anteil = Math.min(1, Math.max(0, (z - r.y0 * E) / ((r.y1 - r.y0 + 1) * E)));
    return r.hUnten + (r.hOben - r.hUnten) * anteil;
  }
  return ebeneBei(tx, ty)?.h ?? 0;
}

function bauen() {
  const raster = Array.from({ length: HOEHE }, () => Array(BREITE).fill(" "));
  for (const t of EBENEN) {
    for (let ty = t.y0; ty <= t.y1; ty++) {
      for (let tx = t.x0; tx <= t.x1; tx++) {
        const rand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
          const n = ebeneBei(tx + dx, ty + dy);
          return !n || n.h < t.h;
        });
        raster[ty][tx] = rand ? "#" : "_";
      }
    }
  }
  for (const r of RAMPEN) {
    for (let ty = r.y0; ty <= r.y1; ty++) {
      for (let tx = r.x0; tx <= r.x1; tx++) raster[ty][tx] = "t";
      raster[ty][r.x0 - 1] = "w";
      raster[ty][r.x1 + 1] = "w";
    }
    for (let tx = r.x0; tx <= r.x1; tx++) raster[r.sperre.y][tx] = "_";
  }
  for (const [z, x0, y0, x1, y1] of DEKO) {
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (raster[ty][tx] !== "_") { console.warn(`Echo: Deko ${z} bei ${tx},${ty} liegt nicht auf freiem Boden`); continue; }
        raster[ty][tx] = z;
      }
    }
  }
  return raster.map((z) => z.join(""));
}

export const RASTER = bauen();
