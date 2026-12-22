// Orthogon: der Tempel der rechten Winkel (Welt der Rechtschreibung).
// Eine Stufenpyramide aus fünf Terrassen, bunt bemalt wie die Tempel der Antike (die waren nämlich nie weiß).
// Alles steht im rechten Winkel: Wände, Säulen, Becken, sogar die Tafelberge am Horizont.
// Nur was das Rauschen erwischt hat, steht schief – und richtet sich auf, wenn die Quests gelöst sind.
// Grundriss: welt/orthogon_layout.js

import * as THREE from "../../vendor/three.module.min.js";
import { blenderObjekt } from "./blenderobjekte.js";
import { kachelMaterial, reliefKarten, sandBoden } from "./oberflaechen.js";
import { Teile, KASTEN, ZYL, KEGEL, KUGEL_K } from "./figuren.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { wasserMaterial, wasserFlaeche, schleierMaterial, spritzer } from "./wasser.js";
import { E } from "./raster.js";
import { shuttleBauen } from "./kolonios3d.js";
import { zustand } from "../zustand.js";
import {
  RASTER, TERRASSEN, TREPPEN, SAEULEN_REIHEN, BECKEN, REGALE, HINDERNIS, BLOCKIERT, terrasseBei, treppeBei, bodenHoehe,
} from "../welt/orthogon_layout.js";

// ---------- Farben ----------

// Die Farben der antiken Tempelmalerei: Zinnoberrot, Ultramarin, Ocker, Malachitgrün, Gold – dazu etwas Türkis.
const ROT = "#c8402e", BLAU = "#1f4e9a", OCKER = "#e0a832", GRUEN = "#1f8a5a", GOLD = "#f2c14e", TUERKIS = "#2aa6a0", WEISS = "#f4efe2", SCHWARZ = "#1b1b24";

const STIL = {
  vorhof: { boden: ["#e6c79c", "#d6b07c"], einlage: [TUERKIS, "#e76f51", GOLD], wand: "#c99a68", fries: [TUERKIS, WEISS], kante: ["#d9b380", "#b98a58"] },
  saeulenhof: { boden: ["#f1e3c8", "#d9b58c"], einlage: [ROT, BLAU, GOLD], wand: ROT, fries: [BLAU, GOLD], kante: [ROT, GOLD] },
  brunnenhof: { boden: ["#e9f1ee", "#bfe0da"], einlage: [TUERKIS, GOLD, BLAU], wand: OCKER, fries: [GRUEN, WEISS], kante: [OCKER, GRUEN] },
  archiv: { boden: ["#efe6f5", "#d8c8e8"], einlage: ["#7b4bb0", GOLD, TUERKIS], wand: "#2b4aa6", fries: [GOLD, ROT], kante: ["#2b4aa6", GOLD] },
  sanktum: { boden: [WEISS, "#e4ddd0"], einlage: [ROT, BLAU, GOLD, SCHWARZ], wand: "#ece6d8", fries: [SCHWARZ, GOLD], kante: [WEISS, GOLD] },
};
const BUNT = [ROT, BLAU, OCKER, GRUEN, TUERKIS, "#7b4bb0"];

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  // Auf dem Prozessor zeichnen: Die Bilder werden für das Relief wieder ausgelesen (oberflaechen.js), das wäre auf der Grafikkarte sehr langsam
  return [c, c.getContext("2d", { willReadFrequently: true })];
}

// ---------- Texturen ----------

/** Mäander (laufender Hund): das rechtwinklige Muster der antiken Friese. */
function maeander(x, x0, y0, breite, hoehe, farbe) {
  const s = hoehe;
  x.strokeStyle = farbe; x.lineWidth = Math.max(2, s * 0.13); x.lineCap = "square";
  x.beginPath();
  for (let px = x0; px < x0 + breite; px += s) {
    const p = (a, b) => [px + a * s, y0 + b * s];
    x.moveTo(...p(0, 0.9)); x.lineTo(...p(0, 0.1)); x.lineTo(...p(0.8, 0.1)); x.lineTo(...p(0.8, 0.7));
    x.lineTo(...p(0.35, 0.7)); x.lineTo(...p(0.35, 0.4)); x.lineTo(...p(0.55, 0.4));
    x.moveTo(...p(0, 0.9)); x.lineTo(...p(1, 0.9));
  }
  x.stroke();
}

/** Bodenfliesen: helle Platten mit farbigen Einlagen (eine Textur = 4 × 4 Kacheln). */
function fliesenTextur(stil, saat) {
  const [c, x] = leinwand(512, 512);
  const k = 128;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      x.fillStyle = stil.boden[(i + j) % 2];
      x.fillRect(i * k, j * k, k, k);
      // Platten in sich noch einmal geteilt
      x.fillStyle = "rgba(0,0,0,0.05)";
      if (hash(i, j, saat) > 0.5) x.fillRect(i * k + k / 2, j * k, 2, k); else x.fillRect(i * k, j * k + k / 2, k, 2);
      const h = hash(i + 7, j + 3, saat);
      if (h > 0.55) {
        // Farbige Einlage: Quadrat im Quadrat
        const f = stil.einlage[Math.floor(hash(i, j + 11, saat) * stil.einlage.length)];
        x.fillStyle = f;
        const r = h > 0.8 ? 30 : 44;
        x.fillRect(i * k + r, j * k + r, k - 2 * r, k - 2 * r);
        x.fillStyle = "rgba(255,255,255,0.35)";
        x.fillRect(i * k + r + 6, j * k + r + 6, k - 2 * r - 12, 3);
      }
    }
  }
  // Fugen
  x.fillStyle = "rgba(40,30,20,0.35)";
  for (let i = 0; i <= 4; i++) { x.fillRect(i * k - 2, 0, 4, 512); x.fillRect(0, i * k - 2, 512, 4); }
  // Etwas Staub und Abnutzung
  for (let n = 0; n < 900; n++) {
    const px = hash(n, 1, saat) * 512, py = hash(n, 2, saat) * 512;
    x.fillStyle = `rgba(90,60,30,${0.03 + hash(n, 3, saat) * 0.05})`;
    x.fillRect(px, py, 3, 3);
  }
  return c;
}

/** Wand: Quadermauerwerk mit Mäanderfries oben (eine Textur = 8 Einheiten breit, 3 hoch). */
function wandTextur(stil, saat) {
  const [c, x] = leinwand(512, 192);
  x.fillStyle = stil.wand; x.fillRect(0, 0, 512, 192);
  // Quader
  const reihe = 34;
  for (let r = 0, y = 46; y < 192; r++, y += reihe) {
    for (let bx = (r % 2) * -64; bx < 512; bx += 128) {
      const v = hash(bx, r, saat) * 0.14 - 0.07;
      x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`;
      x.fillRect(bx + 2, y + 2, 124, reihe - 4);
    }
    x.fillStyle = "rgba(0,0,0,0.22)";
    x.fillRect(0, y, 512, 2);
    for (let bx = (r % 2) * -64; bx < 512; bx += 128) x.fillRect(bx, y, 2, reihe);
  }
  // Fries
  x.fillStyle = stil.fries[0]; x.fillRect(0, 0, 512, 40);
  maeander(x, 4, 5, 512, 30, stil.fries[1]);
  x.fillStyle = stil.fries[1]; x.fillRect(0, 40, 512, 4);
  x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(0, 44, 512, 2);
  return c;
}

/** Archivregal: Fächer mit bunten Steintafeln und eingeritzten Zeilen. */
function regalTextur(saat) {
  const [c, x] = leinwand(512, 128);
  x.fillStyle = "#3a2a4a"; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 3; j++) {
      const f = BUNT[Math.floor(hash(i, j, saat) * BUNT.length)];
      const px = i * 42 + 4, py = j * 42 + 4;
      x.fillStyle = f; x.fillRect(px, py, 36, 36);
      x.fillStyle = "rgba(255,255,255,0.55)";
      for (let z = 0; z < 4; z++) x.fillRect(px + 6, py + 7 + z * 7, 10 + hash(i, j + z, saat) * 16, 2);
    }
  }
  return c;
}

/** Tafel der Stele: helle Schriftzeilen auf dunklem Stein. */
function steleTextur(farbe) {
  const [c, x] = leinwand(128, 256);
  x.fillStyle = "#14121c"; x.fillRect(0, 0, 128, 256);
  x.strokeStyle = farbe; x.lineWidth = 4; x.strokeRect(8, 8, 112, 240);
  x.fillStyle = farbe;
  x.font = "bold 44px 'Exo 2', sans-serif"; x.textAlign = "center";
  x.fillText("Aa", 64, 62);
  for (let z = 0; z < 9; z++) {
    let px = 18;
    while (px < 104) {
      const w = 6 + hash(z, px, 3) * 16;
      x.fillRect(px, 90 + z * 17, Math.min(w, 110 - px), 5);
      px += w + 5;
    }
  }
  return c;
}

function torTextur(stil) {
  const [c, x] = leinwand(512, 256);
  x.fillStyle = stil.wand; x.fillRect(0, 0, 512, 256);
  x.fillStyle = stil.fries[0]; x.fillRect(0, 0, 512, 34); x.fillRect(0, 222, 512, 34);
  maeander(x, 4, 4, 512, 26, stil.fries[1]);
  maeander(x, 4, 226, 512, 26, stil.fries[1]);
  // Großes rechtwinkliges Ornament in der Mitte
  x.strokeStyle = GOLD; x.lineWidth = 8;
  for (const r of [70, 48, 26]) x.strokeRect(256 - r * 1.6, 128 - r, r * 3.2, r * 2);
  x.fillStyle = GOLD; x.fillRect(248, 120, 16, 16);
  return c;
}

function sandTextur() {
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#d89a6a"; x.fillRect(0, 0, 256, 256);
  for (let n = 0; n < 2400; n++) {
    const px = hash(n, 7, 2) * 256, py = hash(n, 8, 2) * 256;
    const h = hash(n, 9, 2);
    x.fillStyle = h > 0.5 ? `rgba(255,220,180,${h * 0.25})` : `rgba(120,50,40,${h * 0.3})`;
    x.fillRect(px, py, 2 + h * 3, 2);
  }
  return c;
}

function himmelTextur() {
  const [c, x] = leinwand(8, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#1c1650");
  g.addColorStop(0.28, "#4a2c7a");
  g.addColorStop(0.42, "#c0508a");
  g.addColorStop(0.5, "#ffa070");
  g.addColorStop(0.53, "#f6c890");
  g.addColorStop(1, "#c88060");
  x.fillStyle = g; x.fillRect(0, 0, 8, 512);
  return c;
}

function landeplatzTextur() {
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#3a3a46"; x.fillRect(0, 0, 256, 256);
  x.fillStyle = GOLD;
  for (let i = 0; i < 16; i++) { x.fillRect(i * 16, 0, 8, 10); x.fillRect(i * 16, 246, 8, 10); x.fillRect(0, i * 16, 10, 8); x.fillRect(246, i * 16, 10, 8); }
  x.strokeStyle = TUERKIS; x.lineWidth = 6; x.strokeRect(36, 36, 184, 184);
  x.fillStyle = WEISS; x.fillRect(84, 70, 20, 116); x.fillRect(152, 70, 20, 116); x.fillRect(84, 118, 88, 20);
  return c;
}

// ---------- Hilfen ----------

const stilVon = (t) => STIL[t?.id] ?? STIL.vorhof;
const matCache = new Map();
let mitDetails = false; // Hoch und Mittel: Relief (Normal Map) zu den gemalten Texturen, gesetzt in orthogonBauen
function texMat(name, bauen, opt = {}, relief = null) {
  if (!matCache.has(name)) {
    if (mitDetails && relief) matCache.set(name, kachelMaterial(reliefKarten(bauen(), relief), opt));
    else matCache.set(name, new THREE.MeshStandardMaterial({ map: textur(bauen(), { wiederholen: true }), roughness: 0.85, metalness: 0, ...opt }));
  }
  return matCache.get(name);
}

// Relief der Bodenfliesen (4 × 4 Platten je 128 px): Fugen vertieft, Kanten leicht gefast,
// farbige Einlagen (kräftige Farben) etwas tiefer und glatter poliert.
const kurve = (t) => t * t * (3 - 2 * t);
const saettigung = (f) => Math.max(f[0], f[1], f[2]) - Math.min(f[0], f[1], f[2]);
const FLIESEN_RELIEF = {
  hoehe: (x, y, f) => {
    const e = Math.min(x % 128, 127 - (x % 128), y % 128, 127 - (y % 128));
    const kante = e < 2 ? 0 : e < 7 ? kurve((e - 2) / 5) : 1;
    return kante - (saettigung(f) > 0.28 ? 0.12 : 0);
  },
  rau: (x, y, f) => (saettigung(f) > 0.28 ? 0.42 : 0.72),
  koernung: 0.16, normalStaerke: 3,
};
// Relief der Wände: Quader (Reihen ab y = 46, 34 px hoch, 128 px breit, versetzt) mit Fugen; Fries oben mit erhabenem Mäander.
function wandRelief(stil) {
  const maeander = new THREE.Color(stil.fries[1]);
  maeander.convertLinearToSRGB();
  return {
    hoehe: (x, y, f) => {
      if (y < 40) return 0.6 + (Math.abs(f[0] - maeander.r) + Math.abs(f[1] - maeander.g) + Math.abs(f[2] - maeander.b) < 0.18 ? 0.35 : 0);
      if (y < 44) return 0.9;
      if (y < 46) return 0.2;
      const r = Math.floor((y - 46) / 34), v = (y - 46) % 34, u = (((x + (r % 2) * 64) % 128) + 128) % 128;
      const e = Math.min(u, 127 - u, v, 33 - v);
      return e < 2 ? 0 : e < 8 ? 0.25 + 0.75 * kurve((e - 2) / 6) : 1;
    },
    rau: (x, y) => (y < 46 ? 0.55 : 0.8),
    koernung: 0.22, normalStaerke: 3,
  };
}

/** Senkrechte Wandfläche mit gekachelter Textur. richtung: "s" (zeigt nach +z), "n", "w", "o". */
function wandFlaeche(gruppe, mat, richtung, a, b, fest, y0, y1) {
  const laenge = Math.abs(b - a), hoehe = y1 - y0;
  if (laenge < 0.01 || hoehe < 0.01) return;
  const geo = new THREE.PlaneGeometry(laenge, hoehe);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (laenge / 8), (y0 + uv.getY(i) * hoehe) / 3);
  const m = new THREE.Mesh(geo, mat);
  const mitte = (a + b) / 2, ym = (y0 + y1) / 2;
  if (richtung === "s") { m.position.set(mitte, ym, fest); }
  if (richtung === "n") { m.position.set(mitte, ym, fest); m.rotation.y = Math.PI; }
  if (richtung === "o") { m.position.set(fest, ym, mitte); m.rotation.y = Math.PI / 2; }
  if (richtung === "w") { m.position.set(fest, ym, mitte); m.rotation.y = -Math.PI / 2; }
  m.receiveShadow = true;
  gruppe.add(m);
}

// ---------- Terrassen ----------

function terrassenBauen(szene) {
  const g = new THREE.Group();
  TERRASSEN.forEach((t, i) => {
    const stil = stilVon(t);
    const x0 = t.x0 * E, x1 = (t.x1 + 1) * E, z0 = t.y0 * E, z1 = (t.y1 + 1) * E;
    // Boden
    const bodenMat = texMat(`boden_${t.id}`, () => fliesenTextur(stil, 10 + i), {}, FLIESEN_RELIEF);
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * ((x1 - x0) / 8), uv.getY(k) * ((z1 - z0) / 8));
    const boden = new THREE.Mesh(geo, bodenMat);
    boden.position.set((x0 + x1) / 2, t.h + 0.01, (z0 + z1) / 2);
    boden.receiveShadow = true;
    g.add(boden);
    if (t.h <= 0) return;
    // Wände (die Südseite beginnt auf der Höhe der Terrasse darunter)
    const wandMat = texMat(`wand_${t.id}`, () => wandTextur(stil, 20 + i), {}, wandRelief(stil));
    const unten = TERRASSEN[i - 1];
    wandFlaeche(g, wandMat, "s", x0, x1, z1, unten?.h ?? 0, t.h);
    wandFlaeche(g, wandMat, "w", z0, z1, x0, 0, t.h);
    wandFlaeche(g, wandMat, "o", z0, z1, x1, 0, t.h);
    wandFlaeche(g, wandMat, "n", x0, x1, z0, 0, t.h);
  });
  szene.add(g);
}

/** Brüstungen, Treppen, Säulen, Quader, Obelisken, Zelte und Kisten aus dem Raster. */
function rasterDekoBauen(szene, animationen) {
  const t = new Teile();
  const gold = new Teile();
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      const z = RASTER[ty][tx];
      const ter = terrasseBei(tx, ty);
      const h = ter?.h ?? 0;
      const stil = stilVon(ter);
      const cx = tx * E + E / 2, cz = ty * E + E / 2;
      const wechsel = (tx + ty) % 2;
      if (z === "#") {
        // Brüstung: würfelförmige Zinnen in zwei Farben
        t.add(KASTEN(), stil.kante[wechsel], [cx, h + 0.5, cz], [0, 0, 0], [1.72, 1.0, 1.72]);
        t.add(KASTEN(), stil.kante[1 - wechsel], [cx, h + 1.06, cz], [0, 0, 0], [1.86, 0.12, 1.86]);
      } else if (z === "w") {
        const tr = treppeBei(tx + 1, ty) ?? treppeBei(tx - 1, ty);
        const oben = bodenHoehe(cx, ty * E) + 0.9;
        const st = stilVon(terrasseBei(tx, tr ? tr.y0 - 1 : ty));
        t.add(KASTEN(), st.wand, [cx, oben / 2, cz], [0, 0, 0], [1.9, oben, 2.0]);
        t.add(KASTEN(), GOLD, [cx, oben + 0.05, cz], [0, 0, 0], [2.0, 0.1, 2.0]);
      } else if (z === "S") {
        // Säule: Basis, bemalter Schaft mit Goldringen, Kapitell und Deckplatte
        const f = BUNT[Math.floor(hash(tx, ty, 5) * 4)];
        t.add(KASTEN(), WEISS, [cx, h + 0.2, cz], [0, 0, 0], [1.7, 0.4, 1.7]);
        t.add(KASTEN(), f, [cx, h + 2.9, cz], [0, 0, 0], [1.1, 5.0, 1.1]);
        for (const y of [1.2, 4.6]) gold.add(KASTEN(), GOLD, [cx, h + y, cz], [0, 0, 0], [1.16, 0.14, 1.16]);
        t.add(KASTEN(), stil.fries[0], [cx, h + 5.6, cz], [0, 0, 0], [1.5, 0.4, 1.5]);
        t.add(KASTEN(), WEISS, [cx, h + 5.95, cz], [0, 0, 0], [1.8, 0.3, 1.8]);
      } else if (z === "B") {
        const f = BUNT[Math.floor(hash(tx, ty, 6) * BUNT.length)];
        t.add(KASTEN(), f, [cx, h + 0.8, cz], [0, 0, 0], [1.6, 1.6, 1.6]);
        gold.add(KASTEN(), GOLD, [cx, h + 1.64, cz], [0, 0, 0], [1.66, 0.08, 1.66]);
      } else if (z === "K") {
        const k = blenderObjekt("kiste_orange", { oberflaeche: "metall" }); k.position.set(cx, h, cz); k.rotation.y = 0.2 + (hash(tx, ty, 9) - 0.5) * 0.5; szene.add(k);
      }
    }
  }
  // Treppen: Stufen in Weiß und Gold
  for (const tr of TREPPEN) {
    const x0 = tr.x0 * E, x1 = (tr.x1 + 1) * E, zOben = tr.y0 * E, zUnten = (tr.y1 + 1) * E;
    const stufen = 10, tiefe = (zUnten - zOben) / stufen, dh = (tr.hOben - tr.hUnten) / stufen;
    for (let k = 0; k < stufen; k++) {
      const hoehe = dh * (k + 1);
      const z = zUnten - tiefe * (k + 0.5);
      t.add(KASTEN(), k % 2 ? WEISS : "#e8dcc4", [(x0 + x1) / 2, tr.hUnten + hoehe / 2, z], [0, 0, 0], [x1 - x0, hoehe, tiefe]);
      gold.add(KASTEN(), GOLD, [(x0 + x1) / 2, tr.hUnten + hoehe + 0.01, z + tiefe / 2 - 0.08], [0, 0, 0], [x1 - x0, 0.03, 0.16]);
    }
  }
  // Balken über den Säulenreihen
  const sh = TERRASSEN.find((x) => x.id === "saeulenhof");
  for (const r of SAEULEN_REIHEN) {
    const z0 = r.y0 * E, z1 = (r.y1 + 1) * E, cx = r.x * E + E / 2;
    t.add(KASTEN(), STIL.saeulenhof.fries[0], [cx, sh.h + 6.45, (z0 + z1) / 2], [0, 0, 0], [1.8, 0.7, z1 - z0]);
    gold.add(KASTEN(), GOLD, [cx, sh.h + 6.86, (z0 + z1) / 2], [0, 0, 0], [1.9, 0.12, z1 - z0 + 0.1]);
  }
  const g = new THREE.Group();
  t.in(g, { oberflaeche: "stein" });
  gold.in(g);
  szene.add(g);
}

/** Wasserbecken mit Rand, bewegtem Wasser und (im großen Becken) einem Stufenbrunnen mit Wasserschleier und Spritzern. */
function beckenBauen(szene, animationen, sonnenRichtung, qualitaet) {
  const h = TERRASSEN.find((x) => x.id === "brunnenhof").h;
  const gross = BECKEN[0];
  const bx = ((gross.x0 + gross.x1 + 1) / 2) * E, bz = ((gross.y0 + gross.y1 + 1) / 2) * E;
  const wasserMat = wasserMaterial({ zentren: [[bx, bz]], sonne: sonnenRichtung, sonnenFarbe: "#ffe6c0", flach: "#48c4c0", tief: "#0c5a78", himmel: "#ffc4a0" });
  const t = new Teile();
  for (const b of BECKEN) {
    const x0 = b.x0 * E, x1 = (b.x1 + 1) * E, z0 = b.y0 * E, z1 = (b.y1 + 1) * E;
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const r = 0.5;
    t.add(KASTEN(), WEISS, [cx, h + 0.3, z0 + r / 2], [0, 0, 0], [w, 0.6, r]);
    t.add(KASTEN(), WEISS, [cx, h + 0.3, z1 - r / 2], [0, 0, 0], [w, 0.6, r]);
    t.add(KASTEN(), WEISS, [x0 + r / 2, h + 0.3, cz], [0, 0, 0], [r, 0.6, d]);
    t.add(KASTEN(), WEISS, [x1 - r / 2, h + 0.3, cz], [0, 0, 0], [r, 0.6, d]);
    // Farbiges Band am Rand
    t.add(KASTEN(), GRUEN, [cx, h + 0.62, z0 + r / 2], [0, 0, 0], [w + 0.02, 0.06, r + 0.02]);
    t.add(KASTEN(), GRUEN, [cx, h + 0.62, z1 - r / 2], [0, 0, 0], [w + 0.02, 0.06, r + 0.02]);
    // Dunkler Beckengrund, damit das Wasser Tiefe bekommt
    t.add(KASTEN(), "#0e4a5a", [cx, h + 0.12, cz], [0, 0, 0], [w - 2 * r, 0.04, d - 2 * r]);
    const wasser = wasserFlaeche(w - 2 * r, d - 2 * r, wasserMat);
    wasser.position.set(cx, h + 0.42, cz);
    szene.add(wasser);
  }
  animationen.push((zeit) => { wasserMat.uniforms.zeit.value = zeit; });
  // Stufenbrunnen im großen Becken
  const stufen = [[5, 0.8, BLAU], [3.4, 1.0, OCKER], [2.0, 1.2, ROT]];
  let y = h + 0.4;
  for (const [s, hoehe, f] of stufen) {
    t.add(KASTEN(), f, [bx, y + hoehe / 2, bz], [0, 0, 0], [s, hoehe, s]);
    t.add(KASTEN(), GOLD, [bx, y + hoehe + 0.04, bz], [0, 0, 0], [s + 0.1, 0.08, s + 0.1]);
    y += hoehe;
  }
  const g = new THREE.Group();
  t.in(g, { oberflaeche: "stein" });
  szene.add(g);
  // Wasserschleier an allen vier Seiten jeder Stufe: Streifen, die nach unten ziehen
  const schleier = schleierMaterial("#c8f8ff");
  let oben = h + 0.4;
  for (const [s, hoehe] of stufen) oben += hoehe;
  const kanten = [[5, h + 0.4, h + 1.2], [3.4, h + 1.2, h + 2.2], [2.0, h + 2.2, h + 3.4]];
  for (const [s, , y1] of kanten) {
    for (let k = 0; k < 4; k++) {
      const hoeheSchleier = y1 - (h + 0.42);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.9, hoeheSchleier), schleier);
      const w = (k * Math.PI) / 2;
      const abstand = s / 2 + 0.06 + (5 - s) * 0.02;
      p.position.set(bx + Math.sin(w) * abstand, h + 0.42 + hoeheSchleier / 2, bz + Math.cos(w) * abstand);
      p.rotation.y = w;
      p.renderOrder = 2;
      szene.add(p);
    }
  }
  animationen.push((zeit) => { schleier.uniforms.zeit.value = zeit; });
  // Spritzer am Fuß des Brunnens
  const tropfen = spritzer({ x: bx, y: h + 0.45, z: bz, radius: 2.65, anzahl: Math.round(180 * (qualitaet?.partikel ?? 1)) });
  szene.add(tropfen.punkte);
  let vorher = 0;
  animationen.push((zeit) => { tropfen.animieren(zeit, zeit - vorher); vorher = zeit; });
  // Leuchten über der Quelle
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(120,240,255,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.position.set(bx, oben + 0.6, bz);
  schein.scale.setScalar(4);
  szene.add(schein);
  animationen.push((zeit) => { schein.material.opacity = 0.8 + Math.sin(zeit * 2.2) * 0.2; });
}

function regaleBauen(szene) {
  const h = TERRASSEN.find((x) => x.id === "archiv").h;
  const tex = new THREE.MeshStandardMaterial({ map: textur(regalTextur(4)), roughness: 0.8 });
  const rahmen = new THREE.MeshStandardMaterial({ color: "#2b4aa6", roughness: 0.7 });
  for (const r of REGALE) {
    const z0 = r.y0 * E, z1 = (r.y1 + 1) * E, cx = r.x0 * E + E / 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, z1 - z0 - 0.4), [tex, tex, rahmen, rahmen, rahmen, rahmen]);
    m.position.set(cx, h + 1.6, (z0 + z1) / 2);
    m.castShadow = m.receiveShadow = true;
    szene.add(m);
    const deckel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, z1 - z0), new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.35, metalness: 0.7 }));
    deckel.position.set(cx, h + 3.3, (z0 + z1) / 2);
    szene.add(deckel);
  }
}

/** Zelte der Forschungsgruppe im Vorhof (je 2 × 2 Kacheln). */
function zelteBauen(szene) {
  const t = new Teile();
  const gesehen = new Set();
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      if (RASTER[ty][tx] !== "Z" || gesehen.has(`${tx},${ty}`)) continue;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) gesehen.add(`${tx + dx},${ty + dy}`);
      const cx = (tx + 1) * E, cz = (ty + 1) * E;
      const zelt = blenderObjekt("zelt_orthogon", { oberflaeche: "zelt" }); zelt.position.set(cx, 0, cz); szene.add(zelt);
    }
  }
  const g = new THREE.Group();
  t.in(g);
  szene.add(g);
}

// ---------- Umgebung ----------

/** Himmel, zwei Sonnen, ein blasser Mond, rechteckige Tafelberge und schwebende Quader. */
function umgebungBauen(szene, mitte, animationen) {
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(840, 32, 16),
    new THREE.MeshBasicMaterial({ map: textur(himmelTextur()), side: THREE.BackSide, fog: false, depthWrite: false }));
  himmel.position.copy(mitte);
  himmel.renderOrder = -10;
  szene.add(himmel);

  // Zwei Sonnen: eine große orangefarbene, eine kleine türkisfarbene
  const sonnen = [
    { richtung: new THREE.Vector3(-0.55, 0.32, -0.77), farbe: "rgba(255,170,90,1)", groesse: 210, kern: "#fff0d0", r: 22 },
    { richtung: new THREE.Vector3(0.7, 0.42, -0.58), farbe: "rgba(120,240,230,1)", groesse: 110, kern: "#e8fffc", r: 9 },
  ];
  // Am Himmel stehen die Sonnen tiefer als die Lichtrichtung (Abendstimmung, im Bild gut zu sehen)
  const sichtbar = (r) => new THREE.Vector3(r.x, r.y * 0.4, r.z).normalize();
  for (const s of sonnen) {
    const p = sichtbar(s.richtung).multiplyScalar(760).add(mitte);
    const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur(s.farbe)), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    schein.position.copy(p); schein.scale.setScalar(s.groesse);
    const kern = new THREE.Mesh(new THREE.CircleGeometry(s.r, 32), new THREE.MeshBasicMaterial({ color: s.kern, fog: false, toneMapped: false }));
    kern.position.copy(p); kern.lookAt(mitte);
    szene.add(schein, kern);
  }
  const mond = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), new THREE.MeshStandardMaterial({ color: "#d8c8f0", roughness: 1, fog: false }));
  mond.position.copy(new THREE.Vector3(0.2, 0.55, -0.8).normalize().multiplyScalar(700).add(mitte));
  szene.add(mond);

  // Boden: weite Sandebene
  let sandMat;
  if (mitDetails) sandMat = kachelMaterial(sandBoden(), { wiederholen: [90, 90], normalStaerke: 1 });
  else {
    const sand = textur(sandTextur(), { wiederholen: true });
    sand.repeat.set(90, 90);
    sandMat = new THREE.MeshStandardMaterial({ map: sand, roughness: 1 });
  }
  const ebene = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), sandMat);
  ebene.position.set(mitte.x, -0.03, mitte.z);
  ebene.receiveShadow = true;
  szene.add(ebene);

  // Tafelberge: gestufte Quader in Schichten (auch die Landschaft hält sich an den rechten Winkel)
  const t = new Teile();
  const farben = ["#c8553d", "#e07a5f", "#d4a373", "#7b4b8a", "#f2a65a", "#b5654a", "#9a5a8a"];
  for (let i = 0; i < 34; i++) {
    const w = (i / 34) * Math.PI * 2 + hash(i, 1, 77) * 0.15;
    const r = 170 + hash(i, 2, 77) * 380;
    const cx = mitte.x + Math.sin(w) * r, cz = mitte.z + Math.cos(w) * r;
    // Nicht in die Blickachse nach Süden (vom Landeplatz aus soll man den Tempel frei sehen)
    let bx = 26 + hash(i, 3, 77) * 70, bz = 26 + hash(i, 4, 77) * 70, y = 0;
    const schichten = 2 + Math.floor(hash(i, 5, 77) * 3);
    for (let s = 0; s < schichten; s++) {
      const hoehe = 8 + hash(i, 6 + s, 77) * 22;
      const f = farben[Math.floor(hash(i, 10 + s, 77) * farben.length)];
      t.add(KASTEN(), f, [cx, y + hoehe / 2, cz], [0, 0, 0], [bx, hoehe, bz], { verlauf: 0.25 });
      t.add(KASTEN(), farben[(farben.indexOf(f) + 2) % farben.length], [cx, y + hoehe - 0.6, cz], [0, 0, 0], [bx + 0.4, 1.2, bz + 0.4]);
      y += hoehe;
      bx *= 0.62 + hash(i, 20 + s, 77) * 0.2; bz *= 0.62 + hash(i, 30 + s, 77) * 0.2;
    }
  }
  const berge = new THREE.Group();
  t.in(berge, { schatten: false });
  szene.add(berge);

  // Schwebende Quader: Das Rauschen hat sie verkippt. Mit jeder gelösten Quest richtet sich einer mehr auf.
  const quader = [];
  const kanteMat = new THREE.LineBasicMaterial({ color: "#ffe8a0", transparent: true, opacity: 0.8 });
  for (let i = 0; i < 9; i++) {
    const s = 7 + hash(i, 1, 55) * 11;
    const w = (i / 9) * Math.PI * 2 + 0.3;
    const r = 110 + hash(i, 2, 55) * 120;
    const geo = new THREE.BoxGeometry(s, s, s);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: BUNT[i % BUNT.length], roughness: 0.5, metalness: 0.2, emissive: BUNT[i % BUNT.length], emissiveIntensity: 0.15 }));
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), kanteMat));
    m.position.set(mitte.x + Math.sin(w) * r, 45 + hash(i, 3, 55) * 70, mitte.z + Math.cos(w) * r);
    m.userData = { kipp: new THREE.Euler(0.4 + hash(i, 4, 55) * 0.5, 0, -0.5 + hash(i, 5, 55)), schwebe: hash(i, 6, 55) * 6, y: m.position.y, gerade: 0 };
    szene.add(m);
    quader.push(m);
  }
  const ORTHOGON_QUESTS = ["orthogon_inschrift", "orthogon_saeulen", "orthogon_diktat1", "orthogon_wasser", "orthogon_katalog", "orthogon_diktat2", "orthogon_boss"];
  animationen.push((zeit, dt = 0.016) => {
    const geschafft = ORTHOGON_QUESTS.filter((id) => zustand.erledigt?.[id]).length;
    const anzahl = geschafft >= ORTHOGON_QUESTS.length ? quader.length : Math.round((geschafft / ORTHOGON_QUESTS.length) * quader.length);
    quader.forEach((m, i) => {
      const d = m.userData;
      d.gerade += ((i < anzahl ? 1 : 0) - d.gerade) * Math.min(1, dt * 1.5);
      const wackel = (1 - d.gerade) * Math.sin(zeit * 0.7 + d.schwebe) * 0.08;
      m.rotation.set(d.kipp.x * (1 - d.gerade) + wackel, zeit * 0.05 + d.schwebe, d.kipp.z * (1 - d.gerade));
      m.position.y = d.y + Math.sin(zeit * 0.4 + d.schwebe) * 2.5;
    });
  });
  return { sonnenRichtung: sonnen[0].richtung.clone().normalize(), sonnenPos: sichtbar(sonnen[0].richtung).multiplyScalar(760).add(mitte) };
}

// ---------- Objekte ----------

/** Schiefes Bauteil (Obelisk, Säule, Quader): steht schief, bis setzeLeuchten(true) es aufrichtet. */
function schiefBauen(o, animationen) {
  const g = new THREE.Group();
  const kipp = new THREE.Group();
  g.add(kipp);
  const t = new Teile();
  const f = BUNT[Math.floor(hash(o.x, o.y, 8) * BUNT.length)];
  if (o.bild === "obelisk") {
    t.add(KASTEN(), WEISS, [0, 0.25, 0], [0, 0, 0], [1.7, 0.5, 1.7]);
    t.add(ZYL(0.42, 0.66, 4), f, [0, 3.1, 0], [0, Math.PI / 4, 0], [1, 5.2, 1]);
    t.add(KEGEL(4), GOLD, [0, 6.1, 0], [0, Math.PI / 4, 0], [0.5, 0.8, 0.5]);
    for (const y of [1.4, 2.6, 3.8]) t.add(KASTEN(), GOLD, [0, y, 0], [0, 0, 0], [0.9 - y * 0.05, 0.1, 0.9 - y * 0.05]);
  } else if (o.bild === "saeule") {
    t.add(KASTEN(), WEISS, [0, 0.2, 0], [0, 0, 0], [1.7, 0.4, 1.7]);
    t.add(KASTEN(), f, [0, 2.9, 0], [0, 0, 0], [1.1, 5.0, 1.1]);
    for (const y of [1.2, 4.6]) t.add(KASTEN(), GOLD, [0, y, 0], [0, 0, 0], [1.16, 0.14, 1.16]);
    t.add(KASTEN(), BLAU, [0, 5.6, 0], [0, 0, 0], [1.5, 0.4, 1.5]);
    t.add(KASTEN(), WEISS, [0, 5.95, 0], [0, 0, 0], [1.8, 0.3, 1.8]);
  } else {
    t.add(KASTEN(), f, [0, 0.9, 0], [0, 0, 0], [1.8, 1.8, 1.8]);
    t.add(KASTEN(), GOLD, [0, 1.84, 0], [0, 0, 0], [1.86, 0.08, 1.86]);
  }
  t.in(kipp);
  // Störflimmern, solange das Bauteil schief steht
  const flimmer = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,80,120,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flimmer.position.y = o.bild === "quader" ? 1 : 3;
  flimmer.scale.setScalar(3);
  g.add(flimmer);
  const [kx, kz] = o.kipp ?? [0.3, 0];
  let ziel = 0, wert = 0;
  g.userData.setzeLeuchten = (gerade, sofort) => {
    ziel = gerade ? 1 : 0;
    if (sofort) wert = ziel;
  };
  animationen.push((zeit, dt = 0.016) => {
    wert += (ziel - wert) * Math.min(1, dt * 2.2);
    const zittern = (1 - wert) * Math.sin(zeit * 31 + o.x) * 0.012;
    kipp.rotation.set(kx * (1 - wert) + zittern, 0, kz * (1 - wert));
    flimmer.material.opacity = (1 - wert) * (0.35 + (Math.sin(zeit * 17 + o.y) > 0.5 ? 0.4 : 0));
  });
  return g;
}

/** Tor oben an jeder Treppe: zwei Pfeiler, ein Balken, eine Steinplatte, die im Boden versinkt. */
function torBauen(o, animationen) {
  const ter = terrasseBei(o.x, o.y);
  const stil = stilVon(ter);
  const g = new THREE.Group();
  const t = new Teile();
  const breite = (o.breite ?? 6) * E;
  for (const s of [-1, 1]) {
    t.add(KASTEN(), stil.wand, [s * (breite / 2 + 1), 3.75, 0], [0, 0, 0], [1.8, 7.5, 2.0]);
    t.add(KASTEN(), GOLD, [s * (breite / 2 + 1), 7.0, 0], [0, 0, 0], [1.9, 0.2, 2.1]);
  }
  t.add(KASTEN(), stil.fries[0], [0, 8.0, 0], [0, 0, 0], [breite + 4.4, 1.2, 2.2]);
  t.add(KASTEN(), GOLD, [0, 8.68, 0], [0, 0, 0], [breite + 4.6, 0.16, 2.3]);
  t.in(g, { oberflaeche: "stein" });
  const platte = new THREE.Mesh(new THREE.BoxGeometry(breite, 7.2, 0.6),
    [stil.wand, stil.wand, stil.wand, stil.wand].map((f) => new THREE.MeshStandardMaterial({ color: f, roughness: 0.8 }))
      .concat([new THREE.MeshStandardMaterial({ map: textur(torTextur(stil)), roughness: 0.7 }), new THREE.MeshStandardMaterial({ map: textur(torTextur(stil)), roughness: 0.7 })]));
  platte.castShadow = platte.receiveShadow = true;
  g.add(platte);
  let ziel = 3.6, y = 3.6;
  platte.position.y = y;
  animationen.push((zeit, dt = 0.016) => {
    y += (ziel - y) * Math.min(1, dt * 1.6);
    platte.position.y = y;
    platte.visible = y > -3.4;
  });
  return {
    modell: g,
    setzeOffen: (offen, sofort) => {
      ziel = offen ? -3.7 : 3.6;
      if (sofort) { y = ziel; platte.position.y = y; platte.visible = y > -3.4; }
    },
  };
}

/** Stele mit Inschrift (Diktat-Aufgaben). */
function steleBauen(o, animationen) {
  const g = new THREE.Group();
  const t = new Teile();
  t.add(KASTEN(), WEISS, [0, 0.2, 0], [0, 0, 0], [1.9, 0.4, 1.2]);
  t.add(KASTEN(), o.farbe ?? BLAU, [0, 2.0, 0], [0, 0, 0], [1.5, 3.4, 0.55]);
  t.add(KASTEN(), GOLD, [0, 3.8, 0], [0, 0, 0], [1.7, 0.2, 0.7]);
  t.in(g, { oberflaeche: "stein" });
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ map: textur(steleTextur(o.leucht ?? "#9af0ff")), toneMapped: false }));
  schirm.position.set(0, 2.0, 0.29);
  g.add(schirm);
  animationen.push((zeit) => { schirm.material.color.setScalar(0.8 + Math.sin(zeit * 2 + o.x) * 0.2); });
  return g;
}

/** LOT-4: Wartungsroboter des Tempels. Ein Würfel mit Visier, zwei Winkelmaß-Armen und einem Lot darunter. */
export function lotBauen(animationen) {
  const g = new THREE.Group();
  const k = new THREE.Group();
  g.add(k);
  const t = new Teile();
  t.add(KASTEN(), "#d8d2c4", [0, 1.35, 0], [0, 0, 0], [0.9, 0.9, 0.9], { art: "glanz" });
  t.add(KASTEN(), BLAU, [0, 1.35, 0], [0, 0, 0], [0.94, 0.16, 0.94]);
  t.add(KASTEN(), "#d8d2c4", [0, 2.05, 0], [0, 0, 0], [0.62, 0.48, 0.62], { art: "glanz" });
  t.add(KASTEN(), "#14121c", [0, 2.08, 0.3], [0, 0, 0], [0.5, 0.14, 0.04], { art: "glanz" });
  t.add(ZYL(0.03, 0.03, 6), "#8a8e9a", [0, 2.45, 0], [0, 0, 0], [1, 0.32, 1], { art: "glanz" });
  for (const s of [-1, 1]) {
    // Winkelmaß als Arm
    t.add(KASTEN(), GOLD, [s * 0.62, 1.35, 0.1], [0, 0, 0], [0.1, 0.7, 0.1]);
    t.add(KASTEN(), GOLD, [s * 0.62, 1.0, 0.3], [0, 0, 0], [0.1, 0.1, 0.5]);
  }
  // Lot an einer Schnur
  t.add(ZYL(0.01, 0.01, 4), "#3a3a44", [0, 0.68, 0], [0, 0, 0], [1, 0.45, 1]);
  t.add(KEGEL(4), GOLD, [0, 0.3, 0], [Math.PI, Math.PI / 4, 0], [0.16, 0.3, 0.16]);
  t.in(k);
  const leuchte = new Teile();
  leuchte.add(KASTEN(), "#7af0ff", [0, 2.08, 0.33], [0, 0, 0], [0.4, 0.06, 0.02], { art: "leucht" });
  leuchte.add(KUGEL_K(), ROT, [0, 2.62, 0], [0, 0, 0], 0.06, { art: "leucht" });
  leuchte.in(k, { schatten: false });
  animationen.push((zeit) => { k.position.y = Math.sin(zeit * 1.8) * 0.08; });
  return g;
}

/**
 * Die Normtafel im Sanktum: eine riesige Steinplatte, auf der die Orthogonen die Schreibung festgehalten haben.
 * Solange der Endgegner lebt, flackert sie; danach leuchtet sie ruhig.
 */
function normtafelBauen(szene, animationen) {
  const ter = TERRASSEN.find((x) => x.id === "sanktum");
  const t = new Teile();
  const cx = 26 * E, cz = 7.5 * E, h = ter.h;
  t.add(KASTEN(), WEISS, [cx, h + 0.4, cz], [0, 0, 0], [17, 0.8, 3.6]);
  t.add(KASTEN(), SCHWARZ, [cx, h + 5.2, cz], [0, 0, 0], [14, 8.8, 1.2]);
  t.add(KASTEN(), GOLD, [cx, h + 9.75, cz], [0, 0, 0], [15, 0.5, 1.6]);
  for (const s of [-1, 1]) t.add(KASTEN(), ROT, [cx + s * 7.4, h + 5.2, cz], [0, 0, 0], [0.9, 9.4, 1.6]);
  const g = new THREE.Group();
  t.in(g);
  szene.add(g);
  const [c, x] = leinwand(1024, 640);
  x.fillStyle = "#14121c"; x.fillRect(0, 0, 1024, 640);
  x.strokeStyle = GOLD; x.lineWidth = 10; x.strokeRect(20, 20, 984, 600);
  maeander(x, 40, 36, 944, 40, GOLD);
  x.fillStyle = "#ffe8a0"; x.textAlign = "center";
  x.font = "bold 92px 'Exo 2', sans-serif";
  x.fillText("Aa  ß  ss  ck  tz", 512, 230);
  x.font = "bold 64px 'Exo 2', sans-serif";
  x.fillText("das Neue · beim Lesen", 512, 350);
  x.fillText("lustig · freundlich · Sand", 512, 450);
  const farben = [ROT, BLAU, OCKER, GRUEN, TUERKIS];
  for (let i = 0; i < 20; i++) { x.fillStyle = farben[i % 5]; x.fillRect(60 + i * 46, 540, 36, 36); }
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(13, 8.1), new THREE.MeshBasicMaterial({ map: textur(c), toneMapped: false }));
  tafel.position.set(cx, h + 5.2, cz + 0.62);
  szene.add(tafel);
  animationen.push((zeit) => {
    const ruhig = Boolean(zustand.erledigt?.orthogon_boss);
    const f = ruhig ? 0.95 + Math.sin(zeit * 1.5) * 0.05 : (Math.sin(zeit * 29) > 0.3 ? 0.35 : 0.8);
    tafel.material.color.setScalar(f);
    tafel.position.x = cx + (ruhig ? 0 : (Math.sin(zeit * 41) > 0.85 ? 0.12 : 0));
  });
}

/**
 * Obliquus: ein Wesen aus bunten Würfeln, die um einen flackernden Kern kreisen – keiner davon gerade.
 * Um ihn fliegen Schreibweisen, die er verdreht hat (ss, ß, groß, klein).
 */
function obliquusBauen(animationen) {
  const g = new THREE.Group();
  const koerper = new THREE.Group();
  koerper.position.y = 3.2;
  g.add(koerper);
  const wuerfel = [];
  const plaetze = [
    [0, 1.5, 0, 1.3], [-1.4, 0.3, 0.2, 1.1], [1.4, 0.4, -0.1, 1.1], [0, -0.9, 0.3, 1.2],
    [-0.9, -2.0, 0, 0.8], [0.9, -2.0, 0, 0.8], [-2.4, 1.2, 0, 0.7], [2.4, 1.3, 0, 0.7], [0, 2.9, 0, 0.8],
  ];
  plaetze.forEach(([x, y, z, s], i) => {
    const geo = new THREE.BoxGeometry(s, s, s);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: BUNT[i % BUNT.length], roughness: 0.45, metalness: 0.2, emissive: BUNT[i % BUNT.length], emissiveIntensity: 0.2 }));
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: "#ffe8a0" })));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.userData = { basis: new THREE.Vector3(x, y, z), kipp: [hash(i, 1, 31) - 0.5, hash(i, 2, 31) - 0.5, hash(i, 3, 31) - 0.5], phase: hash(i, 4, 31) * 6 };
    koerper.add(m);
    wuerfel.push(m);
  });
  const kernMat = new THREE.MeshBasicMaterial({ color: "#ff5ac8", toneMapped: false });
  const kern = new THREE.Mesh(new THREE.OctahedronGeometry(0.75), kernMat);
  kern.position.y = 0.3;
  koerper.add(kern);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,90,200,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.scale.setScalar(6);
  schein.position.y = 0.3;
  koerper.add(schein);
  const licht = new THREE.PointLight("#ff5ac8", 16, 14, 2);
  licht.position.y = 0.3;
  koerper.add(licht);
  // Verdrehte Schreibweisen kreisen um ihn
  const woerter = ["ß", "ss", "Aa", "ck", "tz", "dass"].map((w, i) => {
    const [c, x] = leinwand(128, 64);
    x.font = "bold 46px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = BUNT[i % BUNT.length]; x.fillText(w, 64, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(c), transparent: true, depthWrite: false }));
    sp.scale.set(1.6, 0.8, 1);
    sp.userData = { w: (i / 6) * Math.PI * 2, r: 3.6 + (i % 2) * 0.5, h: (i % 3) - 1 };
    koerper.add(sp);
    return sp;
  });
  const fleck = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.3, depthWrite: false }));
  fleck.position.y = 0.03;
  fleck.rotation.y = 0.5;
  g.add(fleck);
  animationen.push((zeit) => {
    koerper.position.y = 3.2 + Math.sin(zeit * 1.1) * 0.2;
    koerper.rotation.y = Math.sin(zeit * 0.4) * 0.5;
    for (const m of wuerfel) {
      const d = m.userData;
      m.rotation.set(d.kipp[0] + Math.sin(zeit * 0.9 + d.phase) * 0.4, d.kipp[1] + zeit * 0.3, d.kipp[2] + Math.cos(zeit * 0.7 + d.phase) * 0.4);
      m.position.set(d.basis.x + Math.sin(zeit * 1.3 + d.phase) * 0.15, d.basis.y + Math.cos(zeit * 1.1 + d.phase) * 0.15, d.basis.z);
    }
    const flackern = Math.sin(zeit * 21) > 0.55 ? 0.55 : 1;
    kern.rotation.set(zeit * 1.2, zeit * 0.8, 0.6);
    kernMat.color.setRGB(1 * flackern, 0.35 * flackern, 0.8 * flackern);
    schein.material.opacity = 0.75 * flackern;
    licht.intensity = 16 * flackern;
    for (const sp of woerter) {
      const w = sp.userData.w + zeit * 0.45;
      sp.position.set(Math.cos(w) * sp.userData.r, sp.userData.h + Math.sin(zeit * 2 + sp.userData.w) * 0.25, Math.sin(w) * sp.userData.r);
      sp.material.rotation = Math.sin(zeit + sp.userData.w) * 0.5;
    }
  });
  return g;
}

// ---------- Aufbau ----------

export function orthogonBauen(szene, raster, kontext) {
  const { animationen, qualitaet } = kontext;
  mitDetails = Boolean(qualitaet.details);
  const B = raster[0].length * E, T = raster.length * E;
  const mitte = new THREE.Vector3(B / 2, 0, T / 2);
  szene.background = new THREE.Color("#ffa070");
  szene.fog = new THREE.Fog("#f0a888", 170, 780);

  const { sonnenRichtung, sonnenPos } = umgebungBauen(szene, mitte, animationen);
  terrassenBauen(szene);
  rasterDekoBauen(szene, animationen);
  beckenBauen(szene, animationen, sonnenRichtung, qualitaet);
  regaleBauen(szene);
  zelteBauen(szene);
  normtafelBauen(szene, animationen);

  // Landeplatz im Westen des Vorhofs
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: textur(landeplatzTextur()), roughness: 0.7 }));
  pad.position.set(11 * E, 0.03, 88 * E);
  pad.receiveShadow = true;
  szene.add(pad);

  // Licht: warmes Abendlicht der großen Sonne, kühles Streulicht der kleinen
  szene.add(new THREE.HemisphereLight("#ffe0c8", "#7a4a5a", 1.25));
  const sonne = new THREE.DirectionalLight("#ffe2b8", 2.7);
  sonne.castShadow = qualitaet.schatten;
  sonne.shadow.mapSize.set(qualitaet.schattenGroesse, qualitaet.schattenGroesse);
  Object.assign(sonne.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 });
  sonne.shadow.bias = -0.0005;
  sonne.shadow.normalBias = 0.04;
  szene.add(sonne, sonne.target);
  const versatz = sonnenRichtung.clone().multiplyScalar(80);
  versatz.y = Math.max(versatz.y, 45);
  const zweite = new THREE.DirectionalLight("#9af0e8", 0.6);
  zweite.position.set(mitte.x + 200, 160, mitte.z - 180);
  zweite.target.position.copy(mitte);
  szene.add(zweite, zweite.target);

  return {
    sonne: { position: sonnenPos, farbe: "#ffc890", staerke: 1 },
    blockZeichen: BLOCKIERT,
    hindernis: (tx, ty) => {
      const z = raster[ty]?.[tx];
      const basis = bodenHoehe(tx * E + E / 2, ty * E + E / 2);
      return HINDERNIS[z] != null ? basis + HINDERNIS[z] : basis;
    },
    boden: (x, z) => bodenHoehe(x, z),
    objektModell: (o) => {
      if (o.art === "tor") return torBauen(o, animationen);
      if (o.bild === "shuttle") return { modell: shuttleBauen(animationen) };
      if (o.bild === "stele") return { modell: steleBauen(o, animationen) };
      if (o.bild === "npc_lot4") return { modell: lotBauen(animationen), kopfY: 2.1 };
      if (o.bild === "boss_obliquus") return { modell: obliquusBauen(animationen), boss: true };
      if (["obelisk", "saeule", "quader"].includes(o.bild)) return { modell: schiefBauen(o, animationen) };
      return null;
    },
    zusatz: [],
    licht: (p) => {
      sonne.position.set(p.x + versatz.x, p.y + versatz.y, p.z + versatz.z);
      sonne.target.position.set(p.x, p.y, p.z);
    },
    kamera: { hoehe: 3.4, abstand: 7.4, maxHoehe: 10 },
  };
}
