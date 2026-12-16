// Organon: der lebende Planet der Grammatik. Ein Organismus aus Gewebe, Knochen, Muskeln, Nerven und einem Herz.
// Grundriss in welt/organon_layout.js. Alles pulsiert im Herzschlag (schlag()).
//
// Objekte mit eigenem Modell (objektModell):
//   art "tor"              Membran in einer Ader: öffnet sich wie eine Iris
//   bild "wucher"          Wucherung mit einer falschen Form; schrumpft nach der Quest und zeigt die richtige
//   bild "gelenk"          Kugelgelenk in der Knochenhalle
//   bild "reflex"          Reflexbogen in den Muskelsträngen
//   bild "synapse"         Synapse in den Nervenbahnen
//   bild "signalknoten"    Signalknoten auf dem Rückenmark (Diktat)
//   bild "npc_vita"        VITA, die Sanitätsdrohne der Forschungsgruppe
//   bild "boss_malformis"  der Parasit vor dem Herz
//   bild "shuttle"         Shuttle in der Atemhöhle

import * as THREE from "../../vendor/three.module.min.js";
import { blenderObjekt } from "./blenderobjekte.js";
import { detailAuflegen, hoehenKarten, reliefHinzufuegen } from "./oberflaechen.js";
import { Teile, KUGEL, KUGEL_K, ZYL, KASTEN, KEGEL, KAPSEL, RING } from "./figuren.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { E } from "./raster.js";
import { shuttleBauen } from "./kolonios3d.js";
import { BREITE, HOEHE, KAMMERN, WIRBEL_Y, HERZ, RASTER, HINDERNIS, BLOCKIERT, bodenHoehe } from "../welt/organon_layout.js";

const KNOCHEN = "#e6d8be", KNOCHEN_DUNKEL = "#b8a68a", MUSKEL = "#b8323a", NERV = "#a8e8ff", NERV_VIOLETT = "#b48aff";
const KRANK = "#8a9a34", KRANK_VIOLETT = "#6a3a8a";

/** Zonenfarbe nach Kachel-y (von der Atemhöhle bis zum Herz) */
const ZONEN = [[121, "#c8788a"], [98, "#dcb8a4"], [74, "#c44a4c"], [50, "#8e6cb8"], [32, "#d4bea6"], [14, "#b42a3a"]];

/** Herzschlag: zwei Schläge pro Periode („lub-dub“), Werte 0..1. Krank: unregelmäßig. */
export function schlag(zeit, krank = false) {
  const t = krank ? zeit + Math.sin(zeit * 0.9) * 0.35 + Math.sin(zeit * 2.3) * 0.12 : zeit;
  const p = (t % 1.15) / 1.15;
  return Math.exp(-(((p - 0.05) / 0.05) ** 2)) + 0.6 * Math.exp(-(((p - 0.3) / 0.055) ** 2));
}

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  // Auf dem Prozessor zeichnen: Die Bilder werden für das Relief wieder ausgelesen (oberflaechen.js), das wäre auf der Grafikkarte sehr langsam
  return [c, c.getContext("2d", { willReadFrequently: true })];
}

/** Zeichnet etwas neunmal versetzt, damit die Textur nahtlos kachelt. */
function nahtlos(x, groesse, zeichnen) {
  for (const ox of [-groesse, 0, groesse]) for (const oy of [-groesse, 0, groesse]) {
    x.save(); x.translate(ox, oy); zeichnen(); x.restore();
  }
}

/** Verzweigte Ader als Zufallspfad */
function ader(x, px, py, winkel, laenge, breite, saat, tiefe = 0) {
  x.lineWidth = breite; x.lineCap = "round";
  x.beginPath(); x.moveTo(px, py);
  for (let s = 0; s < laenge; s++) {
    winkel += (hash(s, tiefe, saat) - 0.5) * 0.7;
    px += Math.cos(winkel) * 7; py += Math.sin(winkel) * 7;
    x.lineTo(px, py);
    if (tiefe < 3 && hash(s, tiefe + 7, saat) > 0.88) {
      x.stroke();
      ader(x, px, py, winkel + (hash(s, 1, saat) > 0.5 ? 0.9 : -0.9), Math.floor(laenge * 0.55), breite * 0.62, saat + s * 13, tiefe + 1);
      x.lineWidth = breite; x.beginPath(); x.moveTo(px, py);
    }
  }
  x.stroke();
}

function adernZeichnen(x, groesse, farbe, breite, saat, anzahl = 9) {
  x.strokeStyle = farbe;
  for (let i = 0; i < anzahl; i++) {
    const px = hash(i, 1, saat) * groesse, py = hash(i, 2, saat) * groesse, w = hash(i, 3, saat) * Math.PI * 2;
    nahtlos(x, groesse, () => ader(x, px, py, w, 34, breite, saat + i * 101));
  }
}

// ---------- Texturen ----------

/** Gewebe: helle Zellen, dunkle Adern. Die Farbe kommt aus den Vertexfarben. */
function fleischTextur() {
  const G = 512;
  const [c, x] = leinwand(G, G);
  x.fillStyle = "#e4bcbc"; x.fillRect(0, 0, G, G);
  for (let i = 0; i < 280; i++) {
    const cx = hash(i, 1, 11) * G, cy = hash(i, 2, 11) * G, r = 7 + hash(i, 3, 11) * 24;
    nahtlos(x, G, () => {
      const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, "rgba(255,236,236,0.5)"); g.addColorStop(0.7, "rgba(200,140,150,0.12)"); g.addColorStop(1, "rgba(110,50,64,0.32)");
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    });
  }
  adernZeichnen(x, G, "rgba(96,20,44,0.5)", 4, 21);
  adernZeichnen(x, G, "rgba(70,30,90,0.35)", 2, 37, 6);
  return c;
}

/** Höhenkarte zum Gewebe (Hoch/Mittel): Zellen wölben sich, Adern treten hervor – an denselben Stellen wie in der Farbtextur. */
function fleischHoehe() {
  const G = 512;
  const [c, x] = leinwand(G, G);
  x.fillStyle = "#707070"; x.fillRect(0, 0, G, G);
  for (let i = 0; i < 280; i++) {
    const cx = hash(i, 1, 11) * G, cy = hash(i, 2, 11) * G, r = 7 + hash(i, 3, 11) * 24;
    nahtlos(x, G, () => {
      const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(0.75, "rgba(255,255,255,0.08)"); g.addColorStop(1, "rgba(0,0,0,0.3)");
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    });
  }
  adernZeichnen(x, G, "rgba(255,255,255,0.55)", 6, 21);
  adernZeichnen(x, G, "rgba(255,255,255,0.35)", 3, 37, 6);
  // Einmal am Ende weichzeichnen (Filter bei jeder einzelnen Linie wäre sehr langsam)
  const [w, wx] = leinwand(G, G);
  wx.filter = "blur(1px)";
  wx.drawImage(c, 0, 0);
  return w;
}

let mitDetails = false; // gesetzt in organonBauen nach Grafikstufe

/** Leuchtende Adern (Emissive-Karte) */
function adernTextur() {
  const G = 512;
  const [c, x] = leinwand(G, G);
  x.fillStyle = "#000"; x.fillRect(0, 0, G, G);
  x.shadowColor = "#fff"; x.shadowBlur = 8;
  adernZeichnen(x, G, "rgba(255,255,255,0.9)", 3, 21);
  return c;
}

/** Leuchtende Adern für die Kuppel: groß gezeichnet, scharfer Kern mit weichem Schein und feine Seitenäste */
function kuppelAdernTextur(G) {
  const [c, x] = leinwand(G, G);
  const s = G / 512;
  x.fillStyle = "#000"; x.fillRect(0, 0, G, G);
  x.scale(s, s);
  // feines Netz im Hintergrund
  x.shadowBlur = 0;
  adernZeichnen(x, 512, "rgba(255,255,255,0.28)", 0.9, 53, 14);
  // Hauptadern: erst der Schein, dann der helle Kern
  x.shadowColor = "#fff"; x.shadowBlur = 5 * s;
  adernZeichnen(x, 512, "rgba(255,255,255,0.6)", 3.2, 21);
  x.shadowBlur = 0;
  adernZeichnen(x, 512, "rgba(255,255,255,1)", 1.4, 21);
  return c;
}

/** Membran: radiale Falten, in der Mitte dunkler */
function membranTextur() {
  const [c, x] = leinwand(256, 256);
  const g = x.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, "#3a0a24"); g.addColorStop(0.35, "#a83a6a"); g.addColorStop(0.85, "#e88aa8"); g.addColorStop(1, "#7a1a3a");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 28; i++) {
    const w = (i / 28) * Math.PI * 2;
    x.strokeStyle = i % 2 ? "rgba(60,0,30,0.45)" : "rgba(255,200,220,0.35)";
    x.lineWidth = 3;
    x.beginPath(); x.moveTo(128, 128);
    x.quadraticCurveTo(128 + Math.cos(w + 0.3) * 70, 128 + Math.sin(w + 0.3) * 70, 128 + Math.cos(w) * 128, 128 + Math.sin(w) * 128);
    x.stroke();
  }
  return c;
}

/** Laufende Streifen für das Rückenmark */
function streifenTextur() {
  const [c, x] = leinwand(128, 16);
  const g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, "#000"); g.addColorStop(0.4, "#000"); g.addColorStop(0.5, "#fff"); g.addColorStop(0.6, "#000"); g.addColorStop(1, "#000");
  x.fillStyle = g; x.fillRect(0, 0, 128, 16);
  return c;
}

function schrift(text, farbe, rand, breite) {
  const [c, x] = leinwand(breite, 64);
  x.font = "bold 30px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "rgba(20,6,12,0.72)";
  x.beginPath(); x.roundRect?.(4, 8, breite - 8, 48, 22); if (!x.roundRect) x.rect(4, 8, breite - 8, 48); x.fill();
  x.strokeStyle = rand; x.lineWidth = 3; x.stroke();
  x.fillStyle = farbe; x.fillText(text, breite / 2, 33);
  return c;
}

function textSprite(text, farbe, rand, hoehe = 0.6) {
  const breite = Math.max(192, text.length * 19 + 48);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(schrift(text, farbe, rand, breite)), transparent: true, depthWrite: false }));
  sp.scale.set(hoehe * (breite / 64), hoehe, 1);
  return sp;
}

const texCache = new Map();
function tex(name, bauen, wiederholen = true) {
  if (!texCache.has(name)) texCache.set(name, textur(bauen(), { wiederholen }));
  return texCache.get(name);
}

/** Gewebematerial (geteilt, pulsiert mit dem Herzschlag) */
function gewebeMat(farbe, opt = {}) {
  return new THREE.MeshStandardMaterial({
    color: farbe, map: tex("fleisch", fleischTextur), roughness: 0.4, metalness: 0.05,
    emissive: "#ff2a40", emissiveMap: tex("adern", adernTextur), emissiveIntensity: 0.3, ...opt,
  });
}

// ---------- Gelände: Boden und Wände als eine Fläche ----------

const wandHoehe = (x, z) => 4.4 + Math.sin(x * 0.9 + z * 0.37) * Math.cos(z * 0.61 - x * 0.2) + 0.6 * Math.sin(z * 1.7 + x * 0.3);
const aussenHoehe = (x, z) => 8.6 + 1.8 * Math.sin(x * 0.21) * Math.cos(z * 0.17) + 0.8 * Math.sin(x * 0.7 + z * 0.5);

function zoneFarbe(ty, c) {
  if (ty >= ZONEN[0][0]) return c.set(ZONEN[0][1]);
  for (let i = 1; i < ZONEN.length; i++) {
    const [y1, f1] = ZONEN[i], [y0, f0] = ZONEN[i - 1];
    if (ty >= y1) return c.set(f1).lerp(new THREE.Color(f0), (ty - y1) / (y0 - y1));
  }
  return c.set(ZONEN[ZONEN.length - 1][1]);
}

function gelaendeBauen(szene, mats) {
  const A = 2, S = E / A;
  const nx = BREITE * A + 1, nz = HOEHE * A + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
  const c = new THREE.Color();
  const zeichen = (tx, ty) => RASTER[ty]?.[tx] ?? " ";
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = i * S, z = j * S;
      const txs = i % A === 0 ? [i / A - 1, i / A] : [Math.floor(i / A)];
      const tys = j % A === 0 ? [j / A - 1, j / A] : [Math.floor(j / A)];
      let h = Infinity, boden = false;
      for (const tx of txs) for (const ty of tys) {
        const zc = zeichen(tx, ty);
        h = Math.min(h, zc === "#" ? wandHoehe(x, z) : zc === " " ? aussenHoehe(x, z) : bodenHoehe(x, z));
        if (zc !== "#" && zc !== " ") boden = true;
      }
      const k = j * nx + i;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      uv[k * 2] = x / 9; uv[k * 2 + 1] = z / 9;
      zoneFarbe(z / E, c);
      c.multiplyScalar(boden ? 0.72 : 0.8 + Math.min(1, h / 8) * 0.4);
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
  }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let n = 0;
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1;
      idx[n++] = a; idx[n++] = cc; idx[n++] = b;
      idx[n++] = b; idx[n++] = cc; idx[n++] = d;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  const m = gewebeMat("#ffffff", { vertexColors: true });
  // Feucht glänzend in den Vertiefungen, matter auf den Zellen
  if (mitDetails) reliefHinzufuegen(m, hoehenKarten(fleischHoehe(), { normalStaerke: 5, rau: (h) => 0.18 + h * 0.5, metall: 0.05 }));
  mats.push(m);
  const mesh = new THREE.Mesh(geo, m);
  mesh.receiveShadow = true;
  szene.add(mesh);
}

/** Die Kuppel über allem: das Innere des Organismus, im Nebel kaum zu sehen */
function kuppelBauen(szene, mitte, mats) {
  const m = gewebeMat("#6a2030", { side: THREE.BackSide, roughness: 0.6 });
  m.map = tex("fleisch_kuppel", fleischTextur);
  m.map.repeat.set(10, 6);
  // Eigene, feine Aderkarte: Die geteilte 512er-Karte wäre über die ganze Kuppel gestreckt und unscharf
  m.emissiveMap = textur(kuppelAdernTextur(mitDetails ? 2048 : 1024), { wiederholen: true });
  m.emissiveMap.repeat.set(4, 2);
  mats.push(m);
  const k = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m);
  k.scale.set(BREITE * E * 0.9, 36, HOEHE * E * 0.62);
  k.position.set(mitte.x, -4, mitte.z);
  szene.add(k);
}

// ---------- Kammern ----------

/** Rippenbögen über der Knochenhalle und Knochensäulen */
function knochenhalleBauen(szene) {
  const g = new THREE.Group();
  const k = KAMMERN.find((k) => k.id === "knochen");
  const mat = detailAuflegen(new THREE.MeshStandardMaterial({ color: KNOCHEN, roughness: 0.55, metalness: 0.02 }), "stein");
  for (const ty of [91, 94, 97, 100, 103]) {
    const hw = k.rx * Math.sqrt(Math.max(0, 1 - ((ty - k.cy) / k.ry) ** 2)) - 0.5;
    const z = ty * E + E / 2, xl = (k.cx - hw) * E, xr = (k.cx + hw) * E;
    const hoch = 12 + hash(ty, 1, 3) * 3;
    const kurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xl - 1, 3, z), new THREE.Vector3(xl + (xr - xl) * 0.12, hoch * 0.7, z + 0.8),
      new THREE.Vector3((xl + xr) / 2, hoch, z + 1.2), new THREE.Vector3(xr - (xr - xl) * 0.12, hoch * 0.7, z + 0.8), new THREE.Vector3(xr + 1, 3, z),
    ]);
    const rippe = new THREE.Mesh(new THREE.TubeGeometry(kurve, 48, 0.65, 10), mat);
    rippe.castShadow = true;
    g.add(rippe);
  }
  // Längsknochen (Brustbein) über der Mitte
  const brust = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 26, 10), mat);
  brust.rotation.x = Math.PI / 2;
  brust.position.set(k.cx * E + E / 2, 14.4, 97.5 * E);
  g.add(brust);
  const t = new Teile();
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      if (RASTER[ty][tx] !== "K") continue;
      const cx = tx * E + E / 2, cz = ty * E + E / 2, b = bodenHoehe(cx, cz);
      t.add(ZYL(0.5, 0.62, 12), KNOCHEN, [cx, b + 3.4, cz], [0, 0, 0], [1, 6.2, 1], { verlauf: 0.25 });
      for (const s of [-1, 1]) {
        t.add(KUGEL_K(), KNOCHEN, [cx + s * 0.45, b + 0.6, cz], [0, 0, 0], [0.75, 0.7, 0.8]);
        t.add(KUGEL_K(), KNOCHEN, [cx + s * 0.42, b + 6.6, cz], [0, 0, 0], [0.7, 0.62, 0.75]);
      }
      t.add(ZYL(1, 1, 12), KNOCHEN_DUNKEL, [cx, b + 3.4, cz], [0, 0, 0], [0.66, 0.12, 0.66]);
    }
  }
  t.in(g, { oberflaeche: "stein" });
  szene.add(g);
}

/** Muskelstränge: senkrechte Faserbündel und quer gespannte Bänder, die sich im Herzschlag zusammenziehen */
function muskelnBauen(szene, animationen) {
  const g = new THREE.Group();
  const k = KAMMERN.find((k) => k.id === "muskel");
  const mat = detailAuflegen(gewebeMat(MUSKEL, { roughness: 0.35 }), "muskel");
  const buendel = [];
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      if (RASTER[ty][tx] !== "M") continue;
      const cx = tx * E + E / 2, cz = ty * E + E / 2, b = bodenHoehe(cx, cz);
      const s = new THREE.Group();
      s.position.set(cx, b, cz);
      for (let i = 0; i < 6; i++) {
        const w = (i / 6) * Math.PI * 2;
        const kurve = new THREE.CatmullRomCurve3([0, 4, 8, 12, 17, 22].map((y, j) =>
          new THREE.Vector3(Math.cos(w + j * 0.35) * (0.45 + (j === 0 ? 0.35 : 0)), y, Math.sin(w + j * 0.35) * (0.45 + (j === 0 ? 0.35 : 0)))));
        s.add(new THREE.Mesh(new THREE.TubeGeometry(kurve, 30, 0.32, 7), mat));
      }
      g.add(s);
      buendel.push([s, hash(tx, ty, 5) * 0.3]);
    }
  }
  // Quer gespannte Muskelbänder hoch über der Kammer
  const baender = [];
  for (const [ty, hoch] of [[69, 9], [74, 10.5], [79, 9.5]]) {
    const hw = k.rx * Math.sqrt(Math.max(0, 1 - ((ty - k.cy) / k.ry) ** 2)) - 0.5;
    const z = ty * E + E / 2, xl = (k.cx - hw) * E, xr = (k.cx + hw) * E;
    const kurve = new THREE.CatmullRomCurve3([new THREE.Vector3(xl - 1, 4, z), new THREE.Vector3((xl + xr) / 2, hoch, z), new THREE.Vector3(xr + 1, 4, z)]);
    const band = new THREE.Mesh(new THREE.TubeGeometry(kurve, 40, 0.9, 10), mat);
    band.castShadow = true;
    g.add(band);
    baender.push(band);
  }
  szene.add(g);
  animationen.push((zeit) => {
    const p = schlag(zeit);
    for (const [s, v] of buendel) { const q = schlag(zeit - v); s.scale.set(1 + q * 0.14, 1, 1 + q * 0.14); }
    for (const b of baender) b.scale.set(1, 1 - p * 0.04, 1);
  });
  return mat;
}

/** Nervenknoten mit Axonen dazwischen. Auf den Axonen laufen Signale. */
function nervenBauen(szene, animationen, lichter) {
  const g = new THREE.Group();
  const knoten = [];
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      if (RASTER[ty][tx] === "N") knoten.push({ tx, ty, p: new THREE.Vector3(tx * E + E / 2, bodenHoehe(tx * E + E / 2, ty * E + E / 2) + 2.6, ty * E + E / 2) });
    }
  }
  const somaMat = new THREE.MeshStandardMaterial({ color: "#3a2060", emissive: NERV, emissiveIntensity: 0.9, roughness: 0.3 });
  const faserMat = new THREE.MeshStandardMaterial({ color: "#4a2a70", emissive: NERV_VIOLETT, emissiveIntensity: 0.5, roughness: 0.4 });
  const somas = [];
  for (const [i, kn] of knoten.entries()) {
    const soma = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 2), somaMat);
    soma.position.copy(kn.p);
    g.add(soma);
    somas.push(soma);
    const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(168,232,255,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    schein.scale.setScalar(4);
    schein.position.copy(kn.p);
    g.add(schein);
    // Dendriten: Wurzeln in den Boden
    for (let d = 0; d < 5; d++) {
      const w = (d / 5) * Math.PI * 2 + hash(i, d, 7);
      const kurve = new THREE.CatmullRomCurve3([
        kn.p.clone(), kn.p.clone().add(new THREE.Vector3(Math.cos(w) * 1.2, -1, Math.sin(w) * 1.2)),
        kn.p.clone().add(new THREE.Vector3(Math.cos(w) * 2.4, -2.6, Math.sin(w) * 2.4)),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(kurve, 12, 0.16, 6), faserMat));
    }
    if (lichter.length < 4) {
      const l = new THREE.PointLight(NERV, 6, 12, 2);
      l.position.copy(kn.p);
      g.add(l);
      lichter.push(l);
    }
  }
  // Axone zwischen den Knoten (bogenförmig über den Weg)
  const paare = [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5]];
  const sortiert = [...knoten].sort((a, b) => a.tx - b.tx || a.ty - b.ty);
  const signale = [];
  const signalTex = textur(lichtTextur("rgba(220,250,255,1)"));
  for (const [a, b] of paare) {
    const p0 = sortiert[a]?.p, p1 = sortiert[b]?.p;
    if (!p0 || !p1) continue;
    const mitte = p0.clone().lerp(p1, 0.5); mitte.y += 3.5;
    const kurve = new THREE.CatmullRomCurve3([p0, mitte, p1]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(kurve, 30, 0.22, 7), faserMat));
    for (let s = 0; s < 2; s++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: signalTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.scale.setScalar(1.3);
      g.add(sp);
      signale.push({ sp, kurve, v: hash(a, b + s, 9) });
    }
  }
  szene.add(g);
  animationen.push((zeit) => {
    somaMat.emissiveIntensity = 0.6 + schlag(zeit) * 0.8;
    for (const s of signale) s.sp.position.copy(s.kurve.getPointAt((zeit * 0.35 + s.v) % 1));
  });
}

/** Wirbel über dem langen Gang und das leuchtende Rückenmark am Boden */
function wirbelsaeuleBauen(szene, animationen) {
  const g = new THREE.Group();
  const cx = 32.5 * E;
  const mat = detailAuflegen(new THREE.MeshStandardMaterial({ color: KNOCHEN, roughness: 0.55 }), "stein");
  for (const ty of WIRBEL_Y) {
    const z = ty * E + E / 2;
    const bogen = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.95, 10, 36, Math.PI), mat);
    bogen.position.set(cx, 0.5, z);
    bogen.scale.set(1, 1.15, 1.4);
    bogen.castShadow = true;
    g.add(bogen);
    const t = new Teile();
    t.add(KEGEL(10), KNOCHEN, [cx, 12.6, z - 0.6], [-0.5, 0, 0], [0.9, 3.4, 0.7]);
    for (const s of [-1, 1]) t.add(KEGEL(10), KNOCHEN, [cx + s * 9.6, 8.4, z], [0, 0, -s * 1.1], [0.7, 3.2, 0.6]);
    t.add(KUGEL(), KNOCHEN, [cx, 10.6, z], [0, 0, 0], [2.4, 1.3, 1.6]);
    t.add(KUGEL_K(), KNOCHEN_DUNKEL, [cx, 10.1, z], [0, 0, 0], [1.6, 0.6, 1.2]);
    t.in(g);
  }
  // Rückenmark
  const streifen = tex("streifen", streifenTextur);
  streifen.repeat.set(10, 1);
  const markMat = new THREE.MeshStandardMaterial({ color: "#5a3a6a", emissive: NERV, emissiveMap: streifen, emissiveIntensity: 1.4, roughness: 0.3 });
  const kurve = new THREE.CatmullRomCurve3([22.5, 30, 36, 43].map((ty, i) => new THREE.Vector3(cx + (i % 2 ? 0.4 : -0.3), 0.15, ty * E)));
  const mark = new THREE.Mesh(new THREE.TubeGeometry(kurve, 60, 0.45, 8), markMat);
  mark.scale.y = 0.6;
  g.add(mark);
  szene.add(g);
  animationen.push((zeit) => { streifen.offset.x = -(zeit * 0.5) % 1; });
}

/** Das Herz: ein großes, pulsierendes Organ mit Schlagadern, die in die Kuppel führen */
function herzBauen(szene, animationen, zustand, mats) {
  const g = new THREE.Group();
  const cx = ((HERZ.x0 + HERZ.x1 + 1) / 2) * E, cz = ((HERZ.y0 + HERZ.y1 + 1) / 2) * E;
  g.position.set(cx, bodenHoehe(cx, cz) - 0.5, cz);
  const mat = gewebeMat("#b0202e", { roughness: 0.3, emissiveIntensity: 0.5 });
  mats.push(mat);
  const koerper = new THREE.Group();
  koerper.position.y = 6.5;
  g.add(koerper);
  const teile = [
    [[0, 0, 0], [7.2, 6.4, 5.6]], [[-3.2, 1.8, 0.6], [4.6, 4.4, 4.2]], [[3.0, 1.4, -0.4], [4.2, 4.6, 4.0]], [[0.8, -4.4, 1.0], [3.4, 3.6, 3.2]],
  ];
  for (const [p, s] of teile) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat);
    m.position.set(...p); m.scale.set(...s);
    m.castShadow = true;
    koerper.add(m);
  }
  // Schlagadern
  const aderMat = gewebeMat("#c03040", { roughness: 0.35 });
  mats.push(aderMat);
  for (const [i, [dx, dz, zx, zz]] of [[-2, 0, -14, -10], [1.5, -1, 10, -16], [3.5, 1.5, 18, 4], [-4, 1, -20, 2]].entries()) {
    const kurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx, 4.5, dz), new THREE.Vector3(dx * 1.4, 10, dz * 1.2),
      new THREE.Vector3(zx * 0.6, 17 + i, zz * 0.6), new THREE.Vector3(zx, 26, zz),
    ]);
    koerper.add(new THREE.Mesh(new THREE.TubeGeometry(kurve, 30, 1.3 - i * 0.15, 10), aderMat));
  }
  const licht = new THREE.PointLight("#ff3040", 40, 46, 1.6);
  licht.position.set(0, 7, 8);
  g.add(licht);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,60,80,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.scale.setScalar(24);
  schein.position.y = 6.5;
  g.add(schein);
  szene.add(g);
  animationen.push((zeit) => {
    const p = schlag(zeit, !zustand.herzGesund);
    koerper.scale.setScalar(1 + p * 0.07);
    licht.intensity = 26 + p * 40;
    schein.material.opacity = 0.35 + p * 0.4;
  });
}

/** Blasen in der Atemhöhle */
function blasenBauen(szene, animationen) {
  const mat = new THREE.MeshStandardMaterial({ color: "#f0a0c0", emissive: "#ff6a9a", emissiveIntensity: 0.25, transparent: true, opacity: 0.55, roughness: 0.1 });
  const blasen = [];
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      if (RASTER[ty][tx] !== "B") continue;
      const cx = tx * E + E / 2, cz = ty * E + E / 2, b = bodenHoehe(cx, cz);
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
        const r = 0.9 - i * 0.22;
        m.position.set(cx + (i - 1) * 0.6, b + r * 0.8, cz + (i % 2) * 0.5);
        m.scale.setScalar(r);
        m.userData = { r, v: hash(tx, ty + i, 4) * 6 };
        szene.add(m);
        blasen.push(m);
      }
    }
  }
  animationen.push((zeit) => {
    for (const m of blasen) { const s = m.userData.r * (1 + Math.sin(zeit * 1.6 + m.userData.v) * 0.06); m.scale.set(s, s * 0.92, s); }
  });
}

/** Lager der Forschungsgruppe: Zelte, Kisten, Lampen */
function lagerBauen(szene, lichter) {
  const t = new Teile();
  const gesehen = new Set();
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      const z = RASTER[ty][tx];
      const b = bodenHoehe(tx * E + E, ty * E + E);
      if (z === "Z" && !gesehen.has(`${tx},${ty}`)) {
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) gesehen.add(`${tx + dx},${ty + dy}`);
        const cx = (tx + 1) * E, cz = (ty + 1) * E;
        const zelt = blenderObjekt("zelt_kuppel", { oberflaeche: "zelt" }); zelt.position.set(cx, b, cz); szene.add(zelt);
        t.add(RING(0.03), "#2aa6a0", [cx, b + 0.72, cz], [Math.PI / 2, 0, 0], [1.77, 1.77, 1.77], { art: "leucht" });
      } else if (z === "X") {
        const cx = tx * E + E / 2, cz = ty * E + E / 2;
        const k = blenderObjekt("kiste_tuerkis", { oberflaeche: "metall" }); k.position.set(cx, b, cz); k.rotation.y = hash(tx, ty, 3); szene.add(k);
      }
    }
  }
  // Lampen um den Landeplatz
  for (const [tx, ty] of [[14, 117], [23, 117], [14, 125], [23, 125]]) {
    const cx = tx * E + E / 2, cz = ty * E + E / 2, b = bodenHoehe(cx, cz);
    t.add(ZYL(0.08, 0.1, 8), "#3a3e4a", [cx, b + 1.4, cz], [0, 0, 0], [1, 2.8, 1], { art: "glanz" });
    t.add(KUGEL_K(), "#fff2d8", [cx, b + 2.9, cz], [0, 0, 0], 0.22, { art: "leucht" });
    if (lichter.length < 6) {
      const l = new THREE.PointLight("#fff0d8", 4, 10, 2);
      l.position.set(cx, b + 2.9, cz);
      szene.add(l);
      lichter.push(l);
    }
  }
  const g = new THREE.Group();
  t.in(g, { oberflaeche: "metall" });
  szene.add(g);
}

/** Blutkörperchen, die langsam durch die Luft treiben */
function blutBauen(szene, animationen, anzahl) {
  const geo = new THREE.TorusGeometry(0.28, 0.16, 8, 16);
  const mat = new THREE.MeshStandardMaterial({ color: "#d02838", emissive: "#801020", emissiveIntensity: 0.4, roughness: 0.4 });
  const inst = new THREE.InstancedMesh(geo, mat, anzahl);
  const daten = [];
  for (let i = 0; i < anzahl; i++) {
    const k = KAMMERN[i % KAMMERN.length];
    daten.push({
      x: (k.cx + (hash(i, 1, 8) - 0.5) * k.rx * 1.6) * E, y: 2 + hash(i, 2, 8) * 9, z: (k.cy + (hash(i, 3, 8) - 0.5) * k.ry * 1.6) * E,
      v: hash(i, 4, 8) * 6, d: [hash(i, 5, 8) * 3, hash(i, 6, 8) * 3],
    });
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  inst.frustumCulled = false;
  szene.add(inst);
  animationen.push((zeit) => {
    daten.forEach((d, i) => {
      p.set(d.x + Math.sin(zeit * 0.3 + d.v) * 2, d.y + Math.sin(zeit * 0.5 + d.v * 2) * 0.8, d.z + Math.cos(zeit * 0.25 + d.v) * 2);
      q.setFromEuler(e.set(d.d[0] + zeit * 0.4, d.d[1] + zeit * 0.3, 0));
      inst.setMatrixAt(i, m.compose(p, q, s));
    });
    inst.instanceMatrix.needsUpdate = true;
  });
}

// ---------- Objekte ----------

/** Membran: ein Muskelring mit einer gefalteten Haut, die sich wie eine Iris öffnet */
function membranBauen(o, animationen, mats) {
  const g = new THREE.Group();
  const breite = (o.breite ?? 7) * E;
  const rx = breite / 2 + 0.4, ry = 4.4;
  const ringMat = gewebeMat("#a83048", { roughness: 0.35 });
  mats.push(ringMat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 12, 48), ringMat);
  ring.scale.set(rx, ry, 4);
  ring.position.y = 2.6;
  ring.castShadow = true;
  g.add(ring);
  const hautMat = new THREE.MeshStandardMaterial({ map: textur(membranTextur()), transparent: true, opacity: 0.88, side: THREE.DoubleSide, roughness: 0.25, emissive: "#ff4a7a", emissiveIntensity: 0.25, depthWrite: false });
  const haut = new THREE.Mesh(new THREE.CircleGeometry(1, 48), hautMat);
  haut.position.y = 2.6;
  g.add(haut);
  let ziel = 1, wert = 1;
  animationen.push((zeit, dt = 0.016) => {
    wert += (ziel - wert) * Math.min(1, dt * 1.8);
    const atem = 1 + Math.sin(zeit * 1.3) * 0.02 * wert;
    haut.visible = wert > 0.02;
    haut.scale.set(rx * wert * atem, ry * wert * atem, 1);
    haut.rotation.z = (1 - wert) * 1.4;
    hautMat.emissiveIntensity = 0.15 + schlag(zeit) * 0.3;
  });
  return {
    modell: g,
    setzeOffen: (offen, sofort) => {
      ziel = offen ? 0 : 1;
      if (sofort) wert = ziel;
    },
  };
}

/** Falsche Formen auf den Wucherungen und ihre Korrektur */
const FORMEN = {
  wucher_l1: ["wegen dem Sturm", "wegen des Sturms"], wucher_l2: ["trotz dem Regen", "trotz des Regens"],
  wucher_k1: ["mit dem Patient", "mit dem Patienten"], wucher_k2: ["Kritik gegen", "Kritik an"],
  wucher_m1: ["er frägt", "er fragt"], wucher_m2: ["Helf mir!", "Hilf mir!"],
  wucher_n1: ["die Daten zeigt", "die Daten zeigen"], wucher_n2: ["das Team, die", "das Team, das"],
  wucher_w1: ["weil er hat Fieber", "weil er Fieber hat"], wucher_w2: ["Deshalb wir warten.", "Deshalb warten wir."],
  wucher_h1: ["seit ihr bereit?", "seid ihr bereit?"], wucher_h2: ["größer wie", "größer als"],
  wucher_h3: ["einer der Kunden haben", "einer der Kunden hat"], wucher_h4: ["geschwört", "geschworen"],
};

/** Wucherung: kranke Knollen mit einer falschen Form darüber. Geheilt: klein, und die richtige Form erscheint. */
function wucherBauen(o, animationen, zustand) {
  const g = new THREE.Group();
  const knolle = new THREE.Group();
  g.add(knolle);
  const t = new Teile();
  for (let i = 0; i < 7; i++) {
    const w = (i / 7) * Math.PI * 2 + hash(o.x, o.y, i);
    const r = 0.35 + hash(i, o.x, 3) * 0.5;
    const d = i === 0 ? 0 : 0.55 + hash(i, o.y, 4) * 0.4;
    t.add(KUGEL_K(), i % 3 === 0 ? KRANK_VIOLETT : KRANK, [Math.cos(w) * d, r * 0.8 + (i === 0 ? 0.5 : 0), Math.sin(w) * d], [0, 0, 0], [r * (i === 0 ? 1.8 : 1), r * (i === 0 ? 1.6 : 1), r * (i === 0 ? 1.8 : 1)]);
  }
  t.in(knolle);
  const pusteln = new Teile();
  for (let i = 0; i < 6; i++) {
    const w = hash(i, 9, o.x) * Math.PI * 2;
    pusteln.add(KUGEL_K(), "#e8f070", [Math.cos(w) * 0.6, 0.6 + hash(i, 2, o.y) * 1.2, Math.sin(w) * 0.6], [0, 0, 0], 0.1, { art: "leucht" });
  }
  pusteln.in(knolle, { schatten: false });
  const [falsch, richtig] = FORMEN[o.id] ?? ["?", "✓"];
  const spFalsch = textSprite(falsch, "#e8f070", "#8a9a34", 0.55);
  const spRichtig = textSprite(richtig, "#ffffff", "#ff8aa8", 0.55);
  spFalsch.position.y = spRichtig.position.y = 3.1;
  g.add(spFalsch, spRichtig);
  const herz = o.id.startsWith("wucher_h");
  let ziel = 0, wert = 0;
  g.userData.setzeLeuchten = (gesund, sofort) => {
    ziel = gesund ? 1 : 0;
    if (sofort) wert = ziel;
    if (herz) zustand.herzGesund = gesund;
  };
  animationen.push((zeit, dt = 0.016) => {
    wert += (ziel - wert) * Math.min(1, dt * 1.6);
    const zucken = (1 - wert) * (Math.sin(zeit * 7 + o.x) > 0.7 ? 0.08 : 0);
    const s = 1 - wert * 0.82;
    knolle.scale.set(s + zucken, s * (1 + Math.sin(zeit * 2.1 + o.y) * 0.05), s + zucken);
    knolle.position.y = -wert * 0.3;
    spFalsch.material.opacity = 1 - wert;
    spFalsch.visible = wert < 0.98;
    spRichtig.material.opacity = wert;
    spRichtig.visible = wert > 0.02;
    spRichtig.position.y = 1.6 + Math.sin(zeit * 1.2 + o.x) * 0.08;
  });
  return g;
}

/** Kugelgelenk: Pfanne, Kugel, Knochen und Bänder */
function gelenkBauen(animationen) {
  const g = new THREE.Group();
  const t = new Teile();
  t.add(ZYL(1.5, 1.8, 16), KNOCHEN_DUNKEL, [0, 0.4, 0], [0, 0, 0], [1, 0.8, 1]);
  t.add(DREH_PFANNE(), KNOCHEN, [0, 1.1, 0], [0, 0, 0], 1);
  t.in(g);
  const arm = new THREE.Group();
  arm.position.y = 1.9;
  g.add(arm);
  const a = new Teile();
  a.add(KUGEL(), KNOCHEN, [0, 0, 0], [0, 0, 0], 0.95);
  a.add(ZYL(0.42, 0.5, 12), KNOCHEN, [0, 2.2, 0], [0, 0, 0], [1, 3.6, 1], { verlauf: 0.15 });
  a.add(KUGEL_K(), KNOCHEN, [0.35, 4.1, 0], [0, 0, 0], [0.62, 0.55, 0.6]);
  a.add(KUGEL_K(), KNOCHEN, [-0.35, 4.1, 0], [0, 0, 0], [0.62, 0.55, 0.6]);
  for (let i = 0; i < 4; i++) {
    const w = (i / 4) * Math.PI * 2 + 0.4;
    a.add(ZYL(0.1, 0.12, 6), "#c84a5a", [Math.cos(w) * 0.85, 0.2, Math.sin(w) * 0.85], [Math.sin(w) * 0.5, 0, -Math.cos(w) * 0.5], [1, 1.6, 1]);
  }
  a.in(arm);
  animationen.push((zeit) => { arm.rotation.set(Math.sin(zeit * 0.7) * 0.25, zeit * 0.2, 0.35 + Math.cos(zeit * 0.6) * 0.15); });
  return g;
}
let pfanne = null;
function DREH_PFANNE() {
  pfanne ??= new THREE.SphereGeometry(1.25, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2.4);
  return pfanne;
}

/** Reflexbogen: ein Muskelbauch, über den ein Nerv läuft. Kommt ein Signal an, zuckt der Muskel. */
function reflexBauen(animationen, mats) {
  const g = new THREE.Group();
  const mat = gewebeMat(MUSKEL, { roughness: 0.32 });
  mats.push(mat);
  const bauch = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mat);
  bauch.scale.set(1.5, 0.9, 1.1);
  bauch.position.y = 0.9;
  bauch.castShadow = true;
  g.add(bauch);
  for (const s of [-1, 1]) {
    const sehne = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.6, 8), new THREE.MeshStandardMaterial({ color: "#f0e4d4", roughness: 0.4 }));
    sehne.rotation.z = s * 1.3;
    sehne.position.set(s * 2.0, 0.55, 0);
    g.add(sehne);
  }
  const kurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.6, 0.2, 0.3), new THREE.Vector3(-1.2, 3.2, 0.2), new THREE.Vector3(1.2, 3.4, -0.2), new THREE.Vector3(0.4, 1.4, 0)]);
  const nervMat = new THREE.MeshStandardMaterial({ color: "#3a2a5a", emissive: NERV, emissiveIntensity: 0.6 });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(kurve, 30, 0.12, 6), nervMat));
  const signal = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(200,245,255,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  signal.scale.setScalar(1.1);
  g.add(signal);
  animationen.push((zeit) => {
    const p = (zeit * 0.6) % 1;
    signal.position.copy(kurve.getPointAt(p));
    const zuck = p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0;
    bauch.scale.set(1.5 - zuck * 0.2, 0.9 + zuck * 0.35, 1.1 - zuck * 0.1);
  });
  return g;
}

/** Synapse: zwei Endknöpfchen, dazwischen springen Funken */
function synapseBauen(animationen) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#4a2a70", emissive: NERV_VIOLETT, emissiveIntensity: 0.6, roughness: 0.3 });
  for (const s of [-1, 1]) {
    const knopf = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), mat);
    knopf.scale.set(0.9, 1, 1);
    knopf.position.set(s * 1.25, 1.9, 0);
    g.add(knopf);
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 2.2, 8), mat);
    stiel.position.set(s * 1.6, 0.8, 0);
    stiel.rotation.z = s * 0.3;
    g.add(stiel);
  }
  const funken = [];
  const ft = textur(lichtTextur("rgba(255,240,180,1)"));
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.scale.setScalar(0.5);
    g.add(sp);
    funken.push(sp);
  }
  animationen.push((zeit) => {
    funken.forEach((sp, i) => {
      const p = (zeit * 1.4 + i / 5) % 1;
      sp.position.set(-0.45 + p * 0.9, 1.9 + Math.sin(i * 2.3 + zeit * 5) * 0.4, Math.cos(i * 1.7) * 0.3);
      sp.material.opacity = Math.sin(p * Math.PI);
    });
    mat.emissiveIntensity = 0.5 + schlag(zeit) * 0.6;
  });
  return g;
}

/** Signalknoten auf dem Rückenmark: eine leuchtende Linse mit Ringen */
function signalknotenBauen(animationen) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#2a3a5a", emissive: NERV, emissiveIntensity: 1, roughness: 0.2 });
  const linse = new THREE.Mesh(new THREE.SphereGeometry(0.8, 28, 18), mat);
  linse.scale.set(1, 1, 0.5);
  linse.position.y = 2.2;
  g.add(linse);
  const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.5, 1.8, 8), new THREE.MeshStandardMaterial({ color: "#5a3a6a", emissive: NERV_VIOLETT, emissiveIntensity: 0.4 }));
  stiel.position.y = 0.9;
  g.add(stiel);
  const ringe = [1.3, 1.7].map((r) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 40), new THREE.MeshBasicMaterial({ color: NERV, toneMapped: false }));
    m.position.y = 2.2;
    g.add(m);
    return m;
  });
  animationen.push((zeit) => {
    ringe[0].rotation.set(zeit * 0.8, zeit * 0.5, 0);
    ringe[1].rotation.set(-zeit * 0.5, 0, zeit * 0.7);
    mat.emissiveIntensity = 0.7 + Math.sin(zeit * 3) * 0.3;
    linse.position.y = 2.2 + Math.sin(zeit * 1.4) * 0.1;
  });
  return g;
}

/** VITA: schwebende Sanitätsdrohne (weiß, mit grünem Scanner) */
function vitaBauen(animationen) {
  const g = new THREE.Group();
  const k = new THREE.Group();
  g.add(k);
  const t = new Teile();
  t.add(KAPSEL(), "#eef2f4", [0, 1.55, 0], [0, 0, Math.PI / 2], [0.42, 0.55, 0.42], { art: "glanz" });
  t.add(KUGEL(), "#eef2f4", [0, 1.95, 0], [0, 0, 0], [0.42, 0.34, 0.42], { art: "glanz" });
  t.add(KASTEN(), "#14181e", [0, 1.95, 0.3], [0, 0, 0], [0.5, 0.14, 0.12], { art: "glanz" });
  for (const s of [-1, 1]) {
    t.add(ZYL(0.22, 0.26, 12), "#8a9aa8", [s * 0.95, 1.55, 0], [0, 0, 0], [1, 0.2, 1], { art: "glanz" });
    t.add(ZYL(0.3, 0.3, 12), "#3a4450", [s * 0.95, 1.5, 0], [0, 0, 0], [1, 0.06, 1]);
  }
  t.in(k);
  const leucht = new Teile();
  leucht.add(KASTEN(), "#5af0a0", [0, 1.95, 0.37], [0, 0, 0], [0.38, 0.05, 0.02], { art: "leucht" });
  leucht.add(ZYL(0.5, 0.5, 24), "#5af0a0", [0, 1.55, 0], [0, 0, 0], [1.12, 0.04, 1.12], { art: "leucht" });
  leucht.in(k, { schatten: false });
  const strahl = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#5af0a0", transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  strahl.position.y = 0.65;
  k.add(strahl);
  animationen.push((zeit) => {
    k.position.y = Math.sin(zeit * 2) * 0.1;
    k.rotation.z = Math.sin(zeit * 1.3) * 0.05;
    strahl.material.opacity = 0.12 + Math.sin(zeit * 6) * 0.06;
  });
  return g;
}

/** Malformis: ein Parasit aus kranken Knollen, mit Augen und Fangarmen, die im Herz stecken. Um ihn kreisen falsche Formen. */
const FALSCHE = ["wegen dem", "er frägt", "geschwört", "die Daten zeigt", "das Team, die", "weil er hat", "Helf mir!", "größer wie"];
function malformisBauen(animationen) {
  const g = new THREE.Group();
  const koerper = new THREE.Group();
  koerper.position.y = 3.4;
  g.add(koerper);
  // Knolliger Körper: Ikosaeder mit verschobenen Ecken und zwei Farben
  const geo = new THREE.IcosahedronGeometry(2.6, 4);
  const pos = geo.attributes.position, farben = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * 2.1) * Math.sin(v.y * 1.7 + 1) * Math.sin(v.z * 2.3 + 2);
    v.multiplyScalar(1 + n * 0.22 + Math.sin(v.x * 5 + v.z * 4) * 0.04);
    pos.setXYZ(i, v.x, v.y, v.z);
    c.set(KRANK).lerp(new THREE.Color(KRANK_VIOLETT), Math.max(0, Math.min(1, 0.5 + n * 1.6)));
    farben.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: "#3a4a10", emissiveIntensity: 0.4 });
  const masse = new THREE.Mesh(geo, mat);
  masse.castShadow = true;
  koerper.add(masse);
  // Augen
  const augen = [];
  for (let i = 0; i < 7; i++) {
    const w = (i / 7) * Math.PI * 1.4 - 0.7, h = (hash(i, 1, 61) - 0.4) * 1.6;
    const a = new THREE.Group();
    a.position.set(Math.sin(w) * 2.5, h, Math.cos(w) * 2.5);
    a.lookAt(a.position.clone().multiplyScalar(2));
    const r = 0.32 + hash(i, 2, 61) * 0.3;
    a.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color: "#f2f0c8", roughness: 0.2, emissive: "#8a8a30", emissiveIntensity: 0.3 })));
    const pupille = new THREE.Mesh(new THREE.SphereGeometry(r * 0.45, 12, 8), new THREE.MeshBasicMaterial({ color: "#14080a" }));
    pupille.position.z = r * 0.7;
    a.add(pupille);
    koerper.add(a);
    augen.push([a, pupille, r]);
  }
  // Fangarme aus Kugelketten, nach hinten ins Herz
  const arme = [];
  const armMat = new THREE.MeshStandardMaterial({ color: KRANK_VIOLETT, roughness: 0.4, emissive: "#2a1040", emissiveIntensity: 0.4 });
  const kugel = new THREE.SphereGeometry(1, 12, 8);
  for (let i = 0; i < 6; i++) {
    const glieder = [];
    for (let j = 0; j < 12; j++) {
      const m = new THREE.Mesh(kugel, armMat);
      m.scale.setScalar(0.5 - j * 0.03);
      g.add(m);
      glieder.push(m);
    }
    arme.push({ glieder, w: (i / 6) * Math.PI * 2, v: hash(i, 3, 61) * 6 });
  }
  const woerter = FALSCHE.map((w, i) => {
    const sp = textSprite(w, "#e8f070", "#8a9a34", 0.6);
    sp.userData = { w: (i / FALSCHE.length) * Math.PI * 2, r: 5.4, h: (i % 3) - 1 };
    koerper.add(sp);
    return sp;
  });
  const licht = new THREE.PointLight("#c8e040", 14, 18, 2);
  licht.position.set(0, 3, 3);
  g.add(licht);
  animationen.push((zeit) => {
    const p = schlag(zeit * 1.3, true);
    koerper.position.y = 3.4 + Math.sin(zeit * 0.9) * 0.25;
    masse.scale.set(1 + p * 0.06, 1 - p * 0.04, 1 + p * 0.06);
    masse.rotation.y = Math.sin(zeit * 0.3) * 0.4;
    for (const [a, pupille, r] of augen) pupille.position.x = Math.sin(zeit * 0.8 + a.position.y) * r * 0.25;
    for (const arm of arme) {
      arm.glieder.forEach((m, j) => {
        const t = j / arm.glieder.length;
        const x = Math.cos(arm.w) * (1.6 + t * 2) + Math.sin(zeit * 1.4 + arm.v + j * 0.5) * 0.4 * t;
        const y = koerper.position.y + Math.sin(arm.w) * 1.6 * (1 - t) - t * 2.6 + Math.cos(zeit * 1.1 + j * 0.4 + arm.v) * 0.3;
        m.position.set(x, Math.max(0.3, y), -t * 6.5);
      });
    }
    for (const sp of woerter) {
      const w = sp.userData.w + zeit * 0.3;
      sp.position.set(Math.cos(w) * sp.userData.r, sp.userData.h * 1.3 + Math.sin(zeit * 1.1 + sp.userData.w) * 0.3, Math.sin(w) * sp.userData.r);
    }
    licht.intensity = 10 + p * 10;
  });
  return g;
}

// ---------- Aufbau ----------

export function organonBauen(szene, raster, kontext) {
  const { animationen, qualitaet } = kontext;
  mitDetails = Boolean(qualitaet.details);
  const B = raster[0].length * E, T = raster.length * E;
  const mitte = new THREE.Vector3(B / 2, 0, T / 2);
  szene.background = new THREE.Color("#1a0408");
  szene.fog = new THREE.Fog("#2a0810", 34, 150);
  const zustand = { herzGesund: false };
  const mats = [];
  const lichter = [];

  gelaendeBauen(szene, mats);
  kuppelBauen(szene, mitte, mats);
  knochenhalleBauen(szene);
  mats.push(muskelnBauen(szene, animationen));
  nervenBauen(szene, animationen, lichter);
  wirbelsaeuleBauen(szene, animationen);
  herzBauen(szene, animationen, zustand, mats);
  blasenBauen(szene, animationen);
  lagerBauen(szene, lichter);
  blutBauen(szene, animationen, Math.round(140 * (qualitaet.partikel ?? 1)));

  // Das ganze Gewebe pulsiert im Herzschlag
  animationen.push((zeit) => {
    const p = schlag(zeit, !zustand.herzGesund);
    for (const m of mats) m.emissiveIntensity = (m.userData.basis ??= m.emissiveIntensity) * (0.55 + p * 0.9);
  });

  // Licht durch die Atemöffnung über dem Landeplatz
  const schacht = new THREE.Mesh(new THREE.CylinderGeometry(4, 8, 34, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd8e0", transparent: true, opacity: 0.035, blending: THREE.AdditiveBlending, depthWrite: false }));
  schacht.position.set(19 * E, 24, 121 * E);
  szene.add(schacht);

  szene.add(new THREE.HemisphereLight("#ffb0b8", "#3a0a18", 1.05));
  const oben = new THREE.DirectionalLight("#ffe0e4", 1.9);
  oben.castShadow = qualitaet.schatten;
  oben.shadow.mapSize.set(qualitaet.schattenGroesse, qualitaet.schattenGroesse);
  Object.assign(oben.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 });
  oben.shadow.bias = -0.0005;
  oben.shadow.normalBias = 0.04;
  szene.add(oben, oben.target);
  const versatz = new THREE.Vector3(-20, 70, 30);

  return {
    blockZeichen: BLOCKIERT,
    hindernis: (tx, ty) => {
      const z = raster[ty]?.[tx];
      const basis = bodenHoehe(tx * E + E / 2, ty * E + E / 2);
      return HINDERNIS[z] != null ? basis + HINDERNIS[z] : basis;
    },
    boden: (x, z) => bodenHoehe(x, z),
    objektModell: (o) => {
      if (o.art === "tor") return membranBauen(o, animationen, mats);
      if (o.bild === "shuttle") return { modell: shuttleBauen(animationen) };
      if (o.bild === "wucher") return { modell: wucherBauen(o, animationen, zustand) };
      if (o.bild === "gelenk") return { modell: gelenkBauen(animationen), kopfY: 2.4 };
      if (o.bild === "reflex") return { modell: reflexBauen(animationen, mats), kopfY: 1.6 };
      if (o.bild === "synapse") return { modell: synapseBauen(animationen), kopfY: 1.9 };
      if (o.bild === "signalknoten") return { modell: signalknotenBauen(animationen), kopfY: 2.2 };
      if (o.bild === "npc_vita") return { modell: vitaBauen(animationen), kopfY: 1.9 };
      if (o.bild === "boss_malformis") return { modell: malformisBauen(animationen), boss: true, weit: 10 };
      return null;
    },
    zusatz: [],
    licht: (p) => {
      oben.position.set(p.x + versatz.x, p.y + versatz.y, p.z + versatz.z);
      oben.target.position.set(p.x, p.y, p.z);
    },
    kamera: { hoehe: 3.4, abstand: 7.4, maxHoehe: 10 },
  };
}
