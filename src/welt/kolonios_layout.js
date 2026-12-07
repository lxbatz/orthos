// Der Kolonios-Gürtel: begehbare Asteroiden in Form von Satzzeichen, verbunden durch Laserbrücken.
// Reine Daten (ohne Grafik), damit Spiellogik (welt/kolonios.js) und 3D-Bau (grafik3d/kolonios3d.js)
// dieselbe Form benutzen. 1 Kachel = 2 Welteinheiten. Norden (oben) ist kleines y.
//
// Ein Asteroid besteht aus Formteilen:
//   { kreis: [x, y, r] }                       runder Teil (Punkt, Kopf des Kommas)
//   { linie: [[x, y], …], r: [r0, r1] }        Schweif oder Balken, Radius verläuft von r0 nach r1
//
// Zeichen im Raster:
//   " " All (nicht begehbar)   "_" Asteroidenboden   "b" Laserbrücke (gesperrt, solange sie aus ist)
//   "R" Felsbrocken   "K" Kristall   "C" Frachtcontainer   "A" Antenne

export const BREITE = 64;
export const HOEHE = 82;

/** Die Asteroiden vom Landeplatz (unten) bis zum Ausrufezeichen (oben). */
export const ASTEROIDEN = [
  { id: "punkt", name: "Punkt-Asteroid", zeichen: ".", farbe: "#7ae4f4", teile: [{ kreis: [32, 71, 7] }] },
  {
    id: "komma", name: "Komma-Asteroid", zeichen: ",", farbe: "#ffb347",
    teile: [{ kreis: [32, 49, 6.6] }, { linie: [[35.6, 52.5], [36.4, 56], [34.8, 59.2], [31.6, 61.4]], r: [2.6, 0.9] }],
  },
  {
    id: "frage", name: "Fragezeichen-Asteroid", zeichen: "?", farbe: "#b48aff",
    teile: [
      { kreis: [11, 50, 3.4] },
      { linie: [[11, 41], [11, 39], [13.6, 35.4], [16.2, 31.4], [15.6, 26.8], [12, 24.2], [7.6, 25], [5.4, 28.6]], r: [2.6, 2.4] },
    ],
  },
  {
    id: "doppelpunkt", name: "Doppelpunkt-Asteroiden", zeichen: ":", farbe: "#7aff9a",
    teile: [{ kreis: [52, 48, 5.2] }, { kreis: [52, 30, 5.2] }],
  },
  {
    id: "ausruf", name: "Ausrufezeichen-Asteroid", zeichen: "!", farbe: "#ff6a5a",
    teile: [{ kreis: [32, 29, 3.6] }, { linie: [[32, 24.6], [32, 8]], r: [2.2, 4.4] }],
  },
];

/**
 * Laserbrücken: gerade, zwei Kacheln breit, senkrecht (x fest) oder waagerecht (y fest).
 * von/nach: Asteroiden-Ids; spalte bzw. zeile: linke bzw. obere Kachel der Brücke.
 */
export const BRUECKEN_PLAN = [
  { id: "b_komma", von: "punkt", nach: "komma", senkrecht: true, spalte: 28 },
  { id: "b_frage", von: "komma", nach: "frage", senkrecht: false, zeile: 48 },
  { id: "b_haken", von: "frage", nach: "frage", senkrecht: true, spalte: 10, y0: 44, y1: 46 },
  { id: "b_doppel", von: "komma", nach: "doppelpunkt", senkrecht: false, zeile: 47 },
  { id: "b_doppel2", von: "doppelpunkt", nach: "doppelpunkt", senkrecht: true, spalte: 51 },
  { id: "b_ausruf", von: "doppelpunkt", nach: "ausruf", senkrecht: false, zeile: 29 },
];

// ---------- Geometrie ----------

function abstandZuStrecke(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
}

/** Kleinster „Abstand minus Radius“ zu einem Formteil (< 0: innen). */
export function teilMass(teil, x, y) {
  if (teil.kreis) {
    const [cx, cy, r] = teil.kreis;
    return Math.hypot(x - cx, y - cy) - r;
  }
  const p = teil.linie;
  const laengen = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  const gesamt = laengen.reduce((s, l) => s + l, 0);
  let best = Infinity, weg = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const { d, t } = abstandZuStrecke(x, y, p[i], p[i + 1]);
    const u = (weg + t * laengen[i]) / gesamt;
    best = Math.min(best, d - (teil.r[0] + (teil.r[1] - teil.r[0]) * u));
    weg += laengen[i];
  }
  return best;
}

export function asteroidMass(a, x, y) {
  return Math.min(...a.teile.map((t) => teilMass(t, x, y)));
}

const innen = (a, tx, ty) => asteroidMass(a, tx + 0.5, ty + 0.5) < 0;
const aufAsteroid = (tx, ty) => ASTEROIDEN.find((a) => innen(a, tx, ty)) ?? null;

/** Plätze für Deko und Figuren (Kachelkoordinaten). */
const PLAETZE = {
  punkt: { deko: [["R", 26, 67], ["R", 38, 73], ["C", 35, 67], ["C", 36, 67], ["A", 27, 74]] },
  komma: { deko: [["K", 28, 46], ["K", 35, 45], ["R", 34, 58], ["C", 27, 51], ["C", 27, 52]] },
  frage: { deko: [["K", 14, 34], ["K", 7, 27], ["R", 12, 51], ["A", 16, 29]] },
  doppelpunkt: { deko: [["R", 55, 51], ["K", 49, 45], ["A", 55, 27], ["R", 48, 32]] },
  ausruf: { deko: [["K", 29, 10], ["K", 35, 10], ["R", 29, 30]] },
};

function bauen() {
  const raster = Array.from({ length: HOEHE }, () => Array(BREITE).fill(" "));
  for (let ty = 0; ty < HOEHE; ty++) for (let tx = 0; tx < BREITE; tx++) if (aufAsteroid(tx, ty)) raster[ty][tx] = "_";

  // Brücken: vom Rand des einen Asteroiden bis zum Rand des anderen (alle Kacheln dazwischen sind „b“)
  const bruecken = [];
  for (const p of BRUECKEN_PLAN) {
    const kacheln = [];
    if (p.senkrecht) {
      for (const tx of [p.spalte, p.spalte + 1]) {
        // Abschnitt zwischen den Asteroiden suchen (von unten nach oben die erste Lücke)
        const y0 = p.y0 ?? 0, y1 = p.y1 ?? HOEHE - 1;
        if (p.y0 != null) { for (let ty = y0; ty <= y1; ty++) kacheln.push([tx, ty]); continue; }
        const von = ASTEROIDEN.find((a) => a.id === p.von), nach = ASTEROIDEN.find((a) => a.id === p.nach);
        let ty = HOEHE - 1;
        while (ty > 0 && !innen(von, tx, ty)) ty--;     // unterer Asteroid (von)
        while (ty > 0 && innen(von, tx, ty)) ty--;      // dessen Nordrand
        for (; ty > 0 && !(von !== nach ? innen(nach, tx, ty) : innen(von, tx, ty)); ty--) kacheln.push([tx, ty]);
      }
    } else {
      for (const ty of [p.zeile, p.zeile + 1]) {
        const von = ASTEROIDEN.find((a) => a.id === p.von), nach = ASTEROIDEN.find((a) => a.id === p.nach);
        // Richtung: zum anderen Asteroiden hin
        const vonX = von.teile[0].kreis?.[0] ?? 32, nachX = nach.teile.find((t) => t.kreis)?.kreis[0] ?? 32;
        const schritt = nachX > vonX ? 1 : -1;
        let tx = Math.round(vonX);
        while (tx > 0 && tx < BREITE - 1 && innen(von, tx, ty)) tx += schritt;
        for (; tx > 0 && tx < BREITE - 1 && !innen(nach, tx, ty); tx += schritt) kacheln.push([tx, ty]);
      }
    }
    for (const [tx, ty] of kacheln) if (raster[ty][tx] === " ") raster[ty][tx] = "b";
    const xs = kacheln.map((k) => k[0]), ys = kacheln.map((k) => k[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    bruecken.push({ ...p, x, y, breite: Math.max(...xs) - x + 1, hoehe: Math.max(...ys) - y + 1 });
  }

  for (const [id, p] of Object.entries(PLAETZE)) {
    for (const [z, tx, ty] of p.deko) {
      if (raster[ty]?.[tx] !== "_") { console.warn(`Kolonios: Deko ${z} bei ${tx},${ty} liegt nicht auf ${id}`); continue; }
      raster[ty][tx] = z;
    }
  }
  return { raster: raster.map((z) => z.join("")), bruecken };
}

export const LAYOUT = bauen();

/** Hindernishöhe für die Kamera (0 = frei; über dem All kann die Kamera schweben). */
export const HINDERNIS = { R: 1.6, K: 2.4, C: 2.2, A: 4.5 };
export const BLOCKIERT = new Set([" ", ...Object.keys(HINDERNIS)]);
