// Oberflächen mit Struktur: Farbe, Normal Map (Licht und Schatten auf Fugen, Nieten, Gewebe) und Glanz.
// Alles wird beim Laden aus Rauschen und Formen berechnet – nichts muss heruntergeladen werden.
//
// Zwei Arten:
//   1. Kachel-Sätze für Flächen mit Texturkoordinaten (Böden, Wände): map + normalMap + roughnessMap/metalnessMap.
//   2. Detail-Texturen für Objekte ohne Texturkoordinaten (Blender-Objekte, Figuren): werden „triplanar“ aufgelegt,
//      also von den drei Achsen her projiziert. Sie verändern nur Licht, Glanz und Helligkeit; die Farbe bleibt.
//
// Nur auf den Grafikstufen „Hoch“ und „Mittel“. Auf „Niedrig“ schaltet detailsSetzen(false) alles ab.

import * as THREE from "../../vendor/three.module.min.js";
import { hash } from "../grafik16/pinsel.js";

// ---------- Rauschen (kachelbar) ----------

const kurve = (t) => t * t * (3 - 2 * t);

/** Wertrauschen mit Wiederholung nach `periode` Gitterzellen – passt nahtlos an den Kachelrand. */
function rauschen(x, y, zelle, periode, s) {
  const gx = x / zelle, gy = y / zelle, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = kurve(gx - x0), fy = kurve(gy - y0);
  const m = (v) => ((v % periode) + periode) % periode;
  const a = hash(m(x0), m(y0), s), b = hash(m(x0 + 1), m(y0), s), c = hash(m(x0), m(y0 + 1), s), d = hash(m(x0 + 1), m(y0 + 1), s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Mehrere Oktaven Rauschen, Ergebnis etwa 0…1. `groesse` = Kantenlänge der Kachel in Pixeln. */
function fbm(x, y, groesse, zelle, s, oktaven = 4) {
  let summe = 0, gewicht = 0, a = 1;
  for (let o = 0; o < oktaven; o++) {
    summe += rauschen(x, y, zelle, Math.round(groesse / zelle), s + o * 17) * a;
    gewicht += a; a *= 0.5; zelle /= 2;
  }
  return summe / gewicht;
}

/** Langsames Rauschen nur auf jedem `teiler`-ten Pixel berechnen und dazwischen weich auffüllen (spart Ladezeit). */
function grobFeld(N, teiler, fn) {
  const M = N / teiler, werte = new Float32Array(M * M);
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) werte[y * M + x] = fn(x * teiler, y * teiler);
  return (x, y) => {
    const gx = x / teiler, gy = y / teiler, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const x1 = (x0 + 1) % M, y1 = (y0 + 1) % M;
    const a = werte[y0 * M + x0], b = werte[y0 * M + x1], c = werte[y1 * M + x0], d = werte[y1 * M + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

// ---------- Malfläche ----------

class Flaeche {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.farbe = new Float32Array(w * h * 3);
    this.hoehe = new Float32Array(w * h);
    this.rau = new Float32Array(w * h);
    this.metall = new Float32Array(w * h);
  }

  setzen(x, y, r, g, b, hoehe, rau, metall) {
    const i = y * this.w + x;
    this.farbe[i * 3] = r; this.farbe[i * 3 + 1] = g; this.farbe[i * 3 + 2] = b;
    this.hoehe[i] = hoehe; this.rau[i] = rau; this.metall[i] = metall;
  }

  /** Kratzer: dünne Linie, etwas heller, glatter und minimal tiefer. */
  kratzer(x0, y0, laenge, winkel, { hell = 0.05, tiefe = 0.04, glatt = 0.18 } = {}) {
    const dx = Math.cos(winkel), dy = Math.sin(winkel);
    for (let t = 0; t < laenge; t += 0.5) {
      const krumm = Math.sin(t * 0.05 + x0) * 2;
      const x = Math.round(x0 + dx * t - dy * krumm), y = Math.round(y0 + dy * t + dx * krumm);
      const i = (((y % this.h) + this.h) % this.h) * this.w + (((x % this.w) + this.w) % this.w);
      const k = Math.sin((t / laenge) * Math.PI); // an den Enden auslaufend
      this.farbe[i * 3] += hell * k; this.farbe[i * 3 + 1] += hell * k; this.farbe[i * 3 + 2] += hell * k;
      this.hoehe[i] -= tiefe * k; this.rau[i] = Math.max(0.08, this.rau[i] - glatt * k);
    }
  }

  /** Farbkarte (sRGB), Normal Map aus der Höhe und Glanzkarte (G = Rauheit, B = Metall) als Leinwände. */
  karten(normalStaerke) {
    const { w, h } = this;
    const leinwand = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
    const cf = leinwand(), cn = leinwand(), cr = leinwand();
    const bf = cf.getContext("2d").createImageData(w, h), bn = cn.getContext("2d").createImageData(w, h), br = cr.getContext("2d").createImageData(w, h);
    const hh = this.hoehe, fa = this.farbe, ra = this.rau, me = this.metall;
    const d = bf.data, n = bn.data, g = br.data, s = normalStaerke * 0.5;
    const zu8 = (v) => (v <= 0 ? 0 : v >= 1 ? 255 : v * 255);
    for (let y = 0; y < h; y++) {
      const oben = ((y + h - 1) % h) * w, unten = ((y + 1) % h) * w, zeile = y * w;
      for (let x = 0; x < w; x++) {
        const i = zeile + x, j = i * 4;
        d[j] = zu8(fa[i * 3]); d[j + 1] = zu8(fa[i * 3 + 1]); d[j + 2] = zu8(fa[i * 3 + 2]); d[j + 3] = 255;
        // Bildzeile nach unten = v nach unten (Textur wird beim Hochladen gespiegelt)
        const nx = -(hh[zeile + (x + 1) % w] - hh[zeile + (x + w - 1) % w]) * s;
        const ny = (hh[unten + x] - hh[oben + x]) * s;
        const l = 1 / Math.sqrt(nx * nx + ny * ny + 1);
        n[j] = (nx * l * 0.5 + 0.5) * 255; n[j + 1] = (ny * l * 0.5 + 0.5) * 255; n[j + 2] = (l * 0.5 + 0.5) * 255; n[j + 3] = 255;
        g[j] = 255; g[j + 1] = zu8(ra[i]); g[j + 2] = zu8(me[i]); g[j + 3] = 255;
      }
    }
    cf.getContext("2d").putImageData(bf, 0, 0);
    cn.getContext("2d").putImageData(bn, 0, 0);
    cr.getContext("2d").putImageData(br, 0, 0);
    return { farbe: cf, normal: cn, glanz: cr };
  }
}

function texturAus(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const hsl = new THREE.Color();
function grundfarbe(h, s, l) { hsl.setHSL(h, s, l, THREE.SRGBColorSpace); hsl.convertLinearToSRGB(); return [hsl.r, hsl.g, hsl.b]; }

// Profil einer Kante: 0 in der Fuge, steigt über die Fase auf 1
const fase = (e, fuge, breite) => (e < fuge ? 0 : e < fuge + breite ? kurve((e - fuge) / breite) : 1);

/** Kuppel einer Niete oder Schraube: 0…1 */
const kuppel = (dx, dy, r) => { const d2 = (dx * dx + dy * dy) / (r * r); return d2 < 1 ? Math.sqrt(1 - d2) : 0; };

// ---------- Station: Bodenplatten ----------

/**
 * Bodenplatten der Station: 4 × 4 Platten auf 8 × 8 m, jede Platte mit Fase, Nieten und eigenem Muster
 * (glatt, Riffelblech, Lüftungsgitter oder Wartungsklappe), dazu Flecken, Kratzer und blank gelaufene Kanten.
 */
export function stationBoden() {
  const N = 1024, P = 256, F = new Flaeche(N, N);
  const [r0, g0, b0] = grundfarbe(0.6, 0.1, 0.36);
  const flecken = grobFeld(N, 4, (x, y) => fbm(x, y, N, 128, 7));
  const NIETEN = [[14, 14], [P / 2, 14], [P - 15, 14], [14, P / 2], [P - 15, P / 2], [14, P - 15], [P / 2, P - 15], [P - 15, P - 15]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = Math.floor(x / P), py = Math.floor(y / P), u = x - px * P, v = y - py * P;
    const art = hash(px, py, 31), hell = hash(px, py, 3);
    const e = Math.min(u, v, P - 1 - u, P - 1 - v);
    let hoehe = fase(e, 3, 7), rau = 0.5, metall = 0.45;
    let f = 0.86 + hell * 0.2;
    // Muster der Platte
    if (art < 0.3 && e > 16) {
      // Riffelblech: versetzte, schräge Rauten
      const zx = u / 22, zy = v / 22, ix = Math.floor(zx), iy = Math.floor(zy);
      const qx = zx - ix - 0.5, qy = zy - iy - 0.5, w = (ix + iy) % 2 ? 1 : -1;
      const a = (qx + w * qy) * 0.7071, b = (qx - w * qy) * 0.7071;
      const t = Math.max(0, 1 - (a * a) / 0.11 - (b * b) / 0.006);
      hoehe += Math.sqrt(t) * 0.35; rau -= t * 0.12; f += t * 0.05;
    } else if (art < 0.42 && e > 30) {
      // Lüftungsgitter: tiefe Schlitze
      const innen = e > 36;
      if (!innen) hoehe -= 0.25;
      else if ((v % 14) < 7) { hoehe -= 0.85; f *= 0.35; rau = 0.85; metall = 0.2; }
    } else if (art < 0.58) {
      // Wartungsklappe: eingelassene Fuge, vier Schrauben mit Schlitz
      const ek = Math.min(Math.abs(u - 44), Math.abs(v - 44), Math.abs(P - 45 - u), Math.abs(P - 45 - v));
      const innerhalb = u > 44 && v > 44 && u < P - 45 && v < P - 45;
      if (ek < 2 && (innerhalb || ek < 2) && u >= 42 && v >= 42 && u <= P - 43 && v <= P - 43) { hoehe -= 0.7; f *= 0.55; rau = 0.85; }
      for (const [sx, sy] of [[60, 60], [P - 61, 60], [60, P - 61], [P - 61, P - 61]]) {
        const k = kuppel(u - sx, v - sy, 5.5);
        if (k) { hoehe += k * 0.35; f += 0.06; rau = 0.32; if (Math.abs(u - sx + (v - sy)) < 1.1) { hoehe -= 0.4; f *= 0.6; } }
      }
    }
    // Nieten an Ecken und Kantenmitte
    if (e < 21) for (const [nx, ny] of NIETEN) {
      const k = kuppel(u - nx, v - ny, 5.5);
      if (k) { hoehe += k * 0.45; f += 0.08 * k; rau = 0.3; }
    }
    // Flecken und gebürstete Oberfläche
    const fleck = flecken(x, y);
    const buerste = hash(x >> 1, y >> 4, 9); // gebürstet: feine Längsstreifen
    f *= 0.82 + fleck * 0.3 + (buerste - 0.5) * 0.05;
    rau += (0.5 - fleck) * 0.25 + (buerste - 0.5) * 0.05;
    // Blank gelaufene Kanten
    if (e >= 3 && e < 12) { const k = 1 - (e - 3) / 9; f += k * 0.12; rau -= k * 0.18; metall += k * 0.2; }
    // Fuge: dunkel, Schmutz
    if (e < 3) { f *= 0.28; rau = 0.95; metall = 0.1; }
    F.setzen(x, y, r0 * f, g0 * f, b0 * f, hoehe, rau, metall);
  }
  // Kratzer, vor allem auf den Laufwegen
  for (let i = 0; i < 130; i++) {
    F.kratzer(hash(i, 1, 41) * N, hash(i, 2, 41) * N, 12 + hash(i, 3, 41) * 60, hash(i, 4, 41) * Math.PI * 2, { hell: 0.03 + hash(i, 5, 41) * 0.05 });
  }
  return F.karten(4);
}

// ---------- Station: Wandpaneele ----------

/**
 * Wandpaneele (eine Wandkachel, 2 m breit): vier Felder übereinander – Schrauben, Lüftungsschlitze,
 * der Kanal mit dem Leuchtstreifen und eine dunklere Sockelplatte. Das Raster passt zu den Leuchtkarten (128 × 256).
 */
export function stationWand() {
  const W = 256, H = 512, F = new Flaeche(W, H);
  const [r0, g0, b0] = grundfarbe(0.6, 0.09, 0.43);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const feld = Math.floor(y / 128), v = y - feld * 128;
    const e = Math.min(x, v, W - 1 - x, 127 - v);
    let hoehe = fase(e, 3, 5) * 0.9, rau = 0.55, metall = 0.5;
    let f = feld % 2 ? 0.88 : 1.0;
    if (feld === 0) {
      // Senkrechte Teilung und Schrauben
      const mitte = Math.abs(x - W / 2);
      if (mitte < 2 && e > 3) { hoehe -= 0.5; f *= 0.5; }
      for (const sx of [16, W / 2 - 14, W / 2 + 14, W - 17]) for (const sy of [16, 111]) {
        const k = kuppel(x - sx, v - sy, 4.5);
        if (k) { hoehe += k * 0.35; f += 0.07; rau = 0.3; }
      }
    } else if (feld === 1) {
      // Lüftungsschlitze in einem eingelassenen Feld
      if (x > 40 && x < W - 41 && v > 30 && v < 98) {
        hoehe -= 0.3;
        if ((v - 30) % 10 < 5 && x > 48 && x < W - 49) { hoehe -= 0.6; f *= 0.3; rau = 0.85; metall = 0.2; }
      }
    } else if (feld === 2) {
      // Kanal mit dem Leuchtstreifen (y 300…328), darüber und darunter Leisten
      if (y >= 300 && y < 328) { hoehe = 0.1; f *= 0.42; rau = 0.4; }
      else if ((y >= 294 && y < 300) || (y >= 328 && y < 334)) { hoehe = 1.1; f *= 1.08; rau = 0.35; metall = 0.7; }
    } else {
      // Sockelplatte: dunkler, abgestoßen
      f *= 0.8; rau = 0.62;
      for (const sx of [20, W - 21]) for (const sy of [20, 107]) {
        const k = kuppel(x - sx, v - sy, 4.5);
        if (k) { hoehe += k * 0.35; f += 0.06; rau = 0.3; }
      }
    }
    const fleck = fbm(x, y, W, 64, 13);
    f *= 0.86 + fleck * 0.24;
    rau += (0.5 - fleck) * 0.2;
    if (feld === 3) { const schmutz = fbm(x, y, W, 32, 19) * (v / 128); f *= 1 - schmutz * 0.35; rau += schmutz * 0.2; }
    if (e >= 3 && e < 8) { const k = 1 - (e - 3) / 5; f += k * 0.08; rau -= k * 0.12; }
    if (e < 3) { f *= 0.3; rau = 0.9; metall = 0.1; hoehe = 0; }
    F.setzen(x, y, r0 * f, g0 * f, b0 * f, hoehe, rau, metall);
  }
  for (let i = 0; i < 50; i++) {
    F.kratzer(hash(i, 1, 43) * W, 384 + hash(i, 2, 43) * 128, 6 + hash(i, 3, 43) * 30, hash(i, 4, 43) * Math.PI, { hell: 0.08 });
  }
  return F.karten(3);
}

/** Kachel-Satz als Material-Eigenschaften. Glanzkarte: G = Rauheit, B = Metall. */
export function kachelMaterial(satz, { wiederholen = [1, 1], normalStaerke = 1, ...weitere } = {}) {
  const map = texturAus(satz.farbe, true), normalMap = texturAus(satz.normal, false), glanz = texturAus(satz.glanz, false);
  for (const t of [map, normalMap, glanz]) t.repeat.set(wiederholen[0], wiederholen[1]);
  const m = new THREE.MeshStandardMaterial({
    map, normalMap, roughnessMap: glanz, metalnessMap: glanz, roughness: 1, metalness: 1,
    normalScale: new THREE.Vector2(normalStaerke, normalStaerke), ...weitere,
  });
  registrieren(m, (an) => {
    m.normalMap = an ? normalMap : null;
    m.roughnessMap = an ? glanz : null; m.metalnessMap = an ? glanz : null;
    m.roughness = an ? 1 : 0.55; m.metalness = an ? 1 : 0.5;
    m.needsUpdate = true;
  });
  return m;
}

// ---------- Detail-Texturen für Objekte und Figuren ----------
// Kanäle: R = Höhe, G = Rauheit (0,5 = unverändert), B = Helligkeit (0,5 = unverändert)

function detailKarte(N, malen) {
  const c = document.createElement("canvas"); c.width = c.height = N;
  const x = c.getContext("2d"), bild = x.createImageData(N, N);
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const [h, r, b] = malen(px, py);
    const j = (py * N + px) * 4;
    bild.data[j] = Math.max(0, Math.min(1, h)) * 255; bild.data[j + 1] = Math.max(0, Math.min(1, r)) * 255;
    bild.data[j + 2] = Math.max(0, Math.min(1, b)) * 255; bild.data[j + 3] = 255;
  }
  x.putImageData(bild, 0, 0);
  return texturAus(c, false);
}

/** Abgenutztes Metall: kleine Dellen, gebürstete Streifen, Kratzer, Flecken. */
function metallDetail() {
  const N = 256;
  const kratzer = new Float32Array(N * N);
  for (let i = 0; i < 70; i++) {
    const x0 = hash(i, 1, 51) * N, y0 = hash(i, 2, 51) * N, l = 10 + hash(i, 3, 51) * 50, w = hash(i, 4, 51) * Math.PI * 2;
    for (let t = 0; t < l; t += 0.5) {
      const x = Math.round(x0 + Math.cos(w) * t), y = Math.round(y0 + Math.sin(w) * t);
      kratzer[(((y % N) + N) % N) * N + (((x % N) + N) % N)] = Math.sin((t / l) * Math.PI);
    }
  }
  return detailKarte(N, (x, y) => {
    const delle = fbm(x, y, N, 32, 61, 2), fleck = fbm(x, y, N, 64, 67, 3), buerste = rauschen(x, y * 0.1, 2, N / 2, 71);
    const k = kratzer[y * N + x];
    return [0.5 + (delle - 0.5) * 0.7 + (buerste - 0.5) * 0.12 - k * 0.15, 0.5 + (0.5 - fleck) * 0.6 - k * 0.35, 0.5 + (fleck - 0.5) * 0.35 + k * 0.18];
  });
}

/** Stoff: Köperbindung (schräge Rippen) und weiche Falten. */
function stoffDetail() {
  const N = 256, Z = 4;
  return detailKarte(N, (x, y) => {
    const ix = Math.floor(x / Z), iy = Math.floor(y / Z), fx = (x % Z) / Z, fy = (y % Z) / Z;
    const kette = (ix + iy) % 4 < 2; // Köper 2/2
    const faden = kette ? Math.sin(fx * Math.PI) * (0.7 + 0.3 * Math.sin(fy * Math.PI)) : Math.sin(fy * Math.PI) * (0.7 + 0.3 * Math.sin(fx * Math.PI));
    const falte = fbm(x * 2, y * 0.5, N, 64, 81, 3);
    return [0.25 + faden * 0.3 + (falte - 0.5) * 0.8, 0.5 + (0.5 - faden) * 0.2, 0.5 + (faden - 0.5) * 0.14 + (falte - 0.5) * 0.15];
  });
}

const DETAILS = {
  metall: { karte: metallDetail, skala: 0.8, hoehe: 2.2, rau: 0.5, farbe: 0.9 },
  stoff: { karte: stoffDetail, skala: 1.6, hoehe: 1.6, rau: 0.25, farbe: 0.6 },
};
const karten = new Map();

/**
 * Detail-Textur auf ein bestehendes Material legen (triplanar, ohne Texturkoordinaten).
 * maske: Name eines Vertex-Attributs (1 = keine Details, etwa Haut auf der Körperhülle).
 */
export function detailAuflegen(material, art, { maske = null } = {}) {
  const d = DETAILS[art];
  if (!karten.has(art)) karten.set(art, d.karte());
  const uniforms = {
    detailKarte: { value: karten.get(art) },
    detailSkala: { value: d.skala }, detailHoehe: { value: d.hoehe }, detailRau: { value: d.rau }, detailFarbe: { value: d.farbe },
  };
  material.defines = { ...(material.defines ?? {}) };
  if (maske) material.defines.DETAIL_MASKE = "";
  const an = () => "DETAIL" in material.defines;
  material.customProgramCacheKey = () => `detail-${art}-${an() ? 1 : 0}-${maske ?? ""}`;
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
#ifdef DETAIL
varying vec3 vDetailPos; varying vec3 vDetailNor;
#ifdef DETAIL_MASKE
attribute float ${maske}; varying float vDetailMaske;
#endif
#endif`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
#ifdef DETAIL
vDetailPos = position; vDetailNor = normal;
#ifdef DETAIL_MASKE
vDetailMaske = 1.0 - ${maske};
#endif
#endif`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
#ifdef DETAIL
uniform sampler2D detailKarte; uniform float detailSkala, detailHoehe, detailRau, detailFarbe;
varying vec3 vDetailPos; varying vec3 vDetailNor;
#ifdef DETAIL_MASKE
varying float vDetailMaske;
#endif
vec4 detailProbe(vec3 p, vec3 w) {
  return texture2D(detailKarte, p.zy) * w.x + texture2D(detailKarte, p.xz) * w.y + texture2D(detailKarte, p.xy) * w.z;
}
vec3 detailNormal(vec3 pos, vec3 n, vec2 dH, float seite) {
  vec3 sx = normalize(dFdx(pos)), sy = normalize(dFdy(pos));
  vec3 r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1) * seite;
  return normalize(abs(det) * n - sign(det) * (dH.x * r1 + dH.y * r2));
}
#endif`)
      .replace("#include <color_fragment>", `#include <color_fragment>
#ifdef DETAIL
vec3 dW = pow(abs(normalize(vDetailNor)), vec3(4.0)); dW /= dW.x + dW.y + dW.z;
vec3 dP = vDetailPos * detailSkala;
vec4 d0 = detailProbe(dP, dW);
vec3 dPx = dFdx(dP), dPy = dFdy(dP);
// In der Ferne ausblenden: Sonst flimmern Details, die kleiner als ein Bildpunkt sind
float dM = 1.0 - smoothstep(0.006, 0.03, max(length(dPx), length(dPy)));
#ifdef DETAIL_MASKE
dM *= vDetailMaske;
#endif
diffuseColor.rgb *= 1.0 + (d0.b - 0.5) * 2.0 * detailFarbe * dM;
#endif`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
#ifdef DETAIL
roughnessFactor = clamp(roughnessFactor + (d0.g - 0.5) * 2.0 * detailRau * dM, 0.05, 1.0);
#endif`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
#ifdef DETAIL
if (dM > 0.0) {
  float hx = detailProbe(dP + dPx, dW).r - d0.r, hy = detailProbe(dP + dPy, dW).r - d0.r;
  normal = detailNormal(-vViewPosition, normal, vec2(hx, hy) * detailHoehe * dM, faceDirection);
}
#endif`);
  };
  registrieren(material, (an) => {
    if (an) material.defines.DETAIL = ""; else delete material.defines.DETAIL;
    material.needsUpdate = true;
  });
  return material;
}

// ---------- An- und Abschalten nach Grafikstufe ----------

let detailsAn = true;
const registriert = new Set();

function registrieren(material, schalter) {
  registriert.add(schalter);
  schalter(detailsAn);
}

/** Aufgerufen beim Start und bei jedem Wechsel der Grafikstufe. */
export function detailsSetzen(an) {
  detailsAn = Boolean(an);
  for (const s of registriert) s(detailsAn);
}
