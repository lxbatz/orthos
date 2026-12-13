// Echo: der tote Mond mit dem alten Funkarchiv. Darin ist MEDIAN gewachsen, eine kybernetische Lebensform
// aus Servern, Kabeln und gelesenen Funksprüchen. Grundriss in welt/echo_layout.js.
//
// Objekte mit eigenem Modell (objektModell):
//   art "tor"            Datensperre: zwei Pfeiler mit Energievorhang, öffnet sich nach dem Kampf der Ebene
//   bild "shuttle"       Shuttle am Landeplatz
//   bild "npc_lot4"      LOT-4 (aus Orthogon ausgeliehen)
//   bild "terminal"      Archivterminal einer Ebene (Korrekturauftrag)
//   bild "instanz"       MEDIANs Instanz auf einer Ebene (Bosskampf), farbe = Farbe der Ebene
//   bild "boss_median"   MEDIAN im Kern

import * as THREE from "../../vendor/three.module.min.js";
import { blenderObjekt } from "./blenderobjekte.js";
import { kachelMaterial, reliefKarten, regolithBoden } from "./oberflaechen.js";
import { Teile, KASTEN, ZYL } from "./figuren.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { E } from "./raster.js";
import { shuttleBauen } from "./kolonios3d.js";
import { weltraumBauen } from "./station3d.js";
import { lotBauen } from "./orthogon3d.js";
import { EBENEN, RAMPEN, RASTER, HINDERNIS, BLOCKIERT, ebeneBei, rampeBei, bodenHoehe } from "../welt/echo_layout.js";

/** Farbe jeder Ebene (Leuchtlinien, Sperren, Instanzen) */
export const FARBE = { rand: "#9aa8c0", zeichen: "#38d0e0", woerter: "#ff5ac8", formen: "#f2c14e", saetze: "#5ad08a", kern: "#9a6aff" };
const METALL = "#2a2e3a", DUNKEL = "#161922", FELS = "#5a5a62";
const farbeVon = (t) => FARBE[t?.id] ?? FARBE.rand;

/** Typische Floskeln, die um MEDIAN kreisen */
const FLOSKELN = ["Gute Frage!", "Gern!", "Zusammenfassend …", "Hier sind 3 Punkte:", "100 % sicher.", "Möchtest du mehr?", "Ich verstehe dich.", "Kurz gesagt:"];

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  // Auf dem Prozessor zeichnen: Die Bilder werden für das Relief wieder ausgelesen (oberflaechen.js), das wäre auf der Grafikkarte sehr langsam
  return [c, c.getContext("2d", { willReadFrequently: true })];
}

// ---------- Texturen ----------

/** Bodenplatten aus dunklem Metall mit leuchtenden Fugen in der Farbe der Ebene */
function bodenTextur(farbe, saat) {
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#1e222c"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    const t = 26 + Math.floor(hash(i, k, saat) * 16);
    x.fillStyle = `rgb(${t},${t + 3},${t + 10})`;
    x.fillRect(i * 64 + 2, k * 64 + 2, 60, 60);
    x.fillStyle = "rgba(255,255,255,0.05)"; x.fillRect(i * 64 + 2, k * 64 + 2, 60, 3);
  }
  x.strokeStyle = farbe; x.globalAlpha = 0.55; x.lineWidth = 2;
  // Leiterbahnen
  for (let i = 0; i < 7; i++) {
    let px = Math.floor(hash(i, 1, saat) * 4) * 64 + 32, py = 0;
    x.beginPath(); x.moveTo(px, py);
    while (py < 256) {
      py += 32 + Math.floor(hash(i, py, saat) * 3) * 16;
      x.lineTo(px, py);
      if (hash(i, py, saat + 1) > 0.5) { px += hash(i, py, saat + 2) > 0.5 ? 32 : -32; x.lineTo(px, py); }
    }
    x.stroke();
  }
  x.globalAlpha = 1;
  return c;
}

/** Wand: Metallpaneele mit Lüftungsschlitzen und einer Leuchtlinie oben */
function wandTextur(farbe) {
  const [c, x] = leinwand(256, 128);
  x.fillStyle = "#20242e"; x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 4; i++) {
    x.fillStyle = i % 2 ? "#262b36" : "#1c2028"; x.fillRect(i * 64 + 2, 6, 60, 120);
    for (let k = 0; k < 5; k++) { x.fillStyle = "#101318"; x.fillRect(i * 64 + 14, 30 + k * 14, 36, 5); }
  }
  x.fillStyle = farbe; x.fillRect(0, 0, 256, 4);
  return c;
}

function felsTextur() {
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#4a4a52"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const t = 50 + Math.floor(hash(i, 1, 77) * 50);
    x.fillStyle = `rgb(${t},${t},${t + 6})`;
    x.fillRect(hash(i, 2, 77) * 256, hash(i, 3, 77) * 256, 2 + hash(i, 4, 77) * 5, 2 + hash(i, 5, 77) * 5);
  }
  // kleine Krater
  for (let i = 0; i < 14; i++) {
    const cx = hash(i, 6, 77) * 256, cy = hash(i, 7, 77) * 256, r = 4 + hash(i, 8, 77) * 14;
    x.strokeStyle = "rgba(20,20,26,0.5)"; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r, 0.3, 3.6); x.stroke();
    x.strokeStyle = "rgba(160,160,170,0.35)"; x.beginPath(); x.arc(cx, cy, r, 3.6, 6.6); x.stroke();
  }
  return c;
}

/** Serverschrank: Vorderseite mit vielen kleinen Lämpchen (als Leuchttextur) */
function serverTextur(farbe, saat) {
  const [c, x] = leinwand(64, 128);
  x.fillStyle = "#000"; x.fillRect(0, 0, 64, 128);
  for (let k = 0; k < 14; k++) {
    x.fillStyle = "#222630"; x.fillRect(4, 4 + k * 9, 56, 6);
    for (let i = 0; i < 6; i++) if (hash(i, k, saat) > 0.45) { x.fillStyle = hash(i, k, saat + 1) > 0.8 ? "#ff6a5a" : farbe; x.fillRect(8 + i * 8, 6 + k * 9, 3, 2); }
  }
  return c;
}

/** Energievorhang der Datensperre: waagerechte Linien und die Aufschrift */
function sperrTextur(farbe) {
  const [c, x] = leinwand(256, 256);
  x.clearRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) { x.fillStyle = farbe; x.globalAlpha = 0.25 + (y % 18 === 0 ? 0.35 : 0); x.fillRect(0, y, 256, 2); }
  x.globalAlpha = 1;
  x.fillStyle = "rgba(6,8,14,0.7)"; x.fillRect(28, 104, 200, 48);
  x.font = "bold 22px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = farbe; x.fillText("ZUGRIFF GESPERRT", 128, 128);
  return c;
}

function schrift(text, farbe, breite = 256) {
  const [c, x] = leinwand(breite, 64);
  x.font = "bold 30px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "rgba(6,8,16,0.75)"; x.fillRect(4, 8, breite - 8, 48);
  x.strokeStyle = farbe; x.lineWidth = 2; x.strokeRect(4, 8, breite - 8, 48);
  x.fillStyle = farbe; x.fillText(text, breite / 2, 33);
  return c;
}

const matCache = new Map();
let mitDetails = false; // Hoch und Mittel: Relief (Normal Map) zu den gemalten Texturen, gesetzt in echoBauen
function texMat(name, bauen, opt = {}, relief = null) {
  if (!matCache.has(name)) {
    if (mitDetails && relief) matCache.set(name, kachelMaterial(reliefKarten(doppelt(bauen()), relief), opt));
    else matCache.set(name, new THREE.MeshStandardMaterial({ map: textur(bauen(), { wiederholen: true }), roughness: 0.6, metalness: 0.4, ...opt }));
  }
  return matCache.get(name);
}

/** Gemalte Textur auf doppelte Größe bringen (scharfe Kanten), damit das Relief feiner wird. */
function doppelt(c) {
  const [d, x] = leinwand(c.width * 2, c.height * 2);
  x.imageSmoothingEnabled = false;
  x.drawImage(c, 0, 0, d.width, d.height);
  return d;
}

const kurve = (t) => t * t * (3 - 2 * t);
const bunt = (f) => Math.max(f[0], f[1], f[2]) - Math.min(f[0], f[1], f[2]) > 0.12;
// Bodenplatten (doppelte Größe: 4 × 4 Platten je 128 px): Fugen vertieft, Leiterbahnen erhaben und blank
const BODEN_RELIEF = {
  hoehe: (x, y, f) => {
    const e = Math.min(x % 128, 127 - (x % 128), y % 128, 127 - (y % 128));
    return (e < 4 ? 0 : e < 10 ? kurve((e - 4) / 6) : 1) + (bunt(f) ? 0.3 : 0);
  },
  rau: (x, y, f) => (bunt(f) ? 0.22 : 0.5),
  metall: (x, y, f) => (bunt(f) ? 0.85 : 0.55),
  koernung: 0.25, normalStaerke: 3,
};
// Wandpaneele (doppelte Größe 512 × 256): Leuchtlinie oben, vier Paneele mit eingelassenen Lüftungsschlitzen
const WAND_RELIEF = {
  hoehe: (x, y) => {
    if (y < 8) return 1.1;
    const u = x % 128;
    const e = Math.min(u - 4, 123 - u, y - 12, 251 - y);
    if (e < 0) return 0;
    const schlitz = u >= 28 && u < 100 && y >= 60 && y < 200 && (y - 60) % 28 < 10;
    return (e < 6 ? 0.3 + 0.7 * kurve(e / 6) : 1) - (schlitz ? 0.8 : 0);
  },
  rau: (x, y) => (y < 8 ? 0.3 : 0.5),
  metall: () => 0.6,
  koernung: 0.25, normalStaerke: 3,
};

function wandFlaeche(gruppe, mat, richtung, a, b, fest, y0, y1) {
  const laenge = Math.abs(b - a), hoehe = y1 - y0;
  if (laenge < 0.01 || hoehe < 0.01) return;
  const geo = new THREE.PlaneGeometry(laenge, hoehe);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (laenge / 8), (y1 - (1 - uv.getY(i)) * hoehe) / 4);
  const m = new THREE.Mesh(geo, mat);
  const mitte = (a + b) / 2, ym = (y0 + y1) / 2;
  if (richtung === "s") m.position.set(mitte, ym, fest);
  if (richtung === "n") { m.position.set(mitte, ym, fest); m.rotation.y = Math.PI; }
  if (richtung === "o") { m.position.set(fest, ym, mitte); m.rotation.y = Math.PI / 2; }
  if (richtung === "w") { m.position.set(fest, ym, mitte); m.rotation.y = -Math.PI / 2; }
  m.receiveShadow = true;
  gruppe.add(m);
}

// ---------- Ebenen ----------

function ebenenBauen(szene) {
  const g = new THREE.Group();
  const FUSS = -6;
  EBENEN.forEach((t, i) => {
    const farbe = farbeVon(t);
    const x0 = t.x0 * E, x1 = (t.x1 + 1) * E, z0 = t.y0 * E, z1 = (t.y1 + 1) * E;
    const bodenMat = texMat(`boden_${t.id}`, () => bodenTextur(farbe, 10 + i), { emissive: "#ffffff", emissiveIntensity: 0.0 }, BODEN_RELIEF);
    // Leuchtende Leiterbahnen als zweite, additive Schicht
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * ((x1 - x0) / 8), uv.getY(k) * ((z1 - z0) / 8));
    const boden = new THREE.Mesh(geo, bodenMat);
    boden.position.set((x0 + x1) / 2, t.h + 0.01, (z0 + z1) / 2);
    boden.receiveShadow = true;
    g.add(boden);
    const wandMat = texMat(`wand_${t.id}`, () => wandTextur(farbe), {}, WAND_RELIEF);
    // Die Nordseite fällt zur nächsten Ebene ab, die anderen Seiten bis auf den Kraterboden
    const unten = EBENEN[i + 1];
    wandFlaeche(g, wandMat, "n", x0, x1, z0, unten ? unten.h : FUSS, t.h);
    wandFlaeche(g, wandMat, "w", z0, z1, x0, FUSS, t.h);
    wandFlaeche(g, wandMat, "o", z0, z1, x1, FUSS, t.h);
    wandFlaeche(g, wandMat, "s", x0, x1, z1, i === 0 ? FUSS : t.h, t.h);
  });
  szene.add(g);
}

/** Geländer, Rampen, Server, Kisten und Lichtsäulen aus dem Raster. Liefert die Lichtsäulen-Positionen. */
function rasterDekoBauen(szene, animationen) {
  const t = new Teile();
  const leucht = new Teile();
  const L = (f, c, p, r, sk) => leucht.add(f, c, p, r, sk, { art: "leucht" });
  const saeulen = [];
  const server = [];
  const kisten = [];
  for (let ty = 0; ty < RASTER.length; ty++) {
    for (let tx = 0; tx < RASTER[0].length; tx++) {
      const z = RASTER[ty][tx];
      const eb = ebeneBei(tx, ty);
      const h = eb?.h ?? 0;
      const farbe = farbeVon(eb);
      const cx = tx * E + E / 2, cz = ty * E + E / 2;
      if (z === "#") {
        t.add(KASTEN(), METALL, [cx, h + 0.15, cz], [0, 0, 0], [1.9, 0.3, 1.9], { art: "glanz" });
        if ((tx + ty) % 2 === 0) t.add(KASTEN(), DUNKEL, [cx, h + 0.6, cz], [0, 0, 0], [0.16, 1.0, 0.16]);
        L(KASTEN(), farbe, [cx, h + 1.08, cz], [0, 0, 0], [2.0, 0.08, 0.12]);
        L(KASTEN(), farbe, [cx, h + 1.08, cz], [0, 0, 0], [0.12, 0.08, 2.0]);
      } else if (z === "w") {
        // Unterbau der Rampenwange bis knapp unter die schräge Oberkante (die Wange selbst entsteht unten je Rampe)
        const unten = Math.min(bodenHoehe(cx, ty * E + 0.01), bodenHoehe(cx, (ty + 1) * E - 0.01));
        t.add(KASTEN(), "#242834", [cx, (unten - 6) / 2, cz], [0, 0, 0], [1.9, unten + 6, 2.0]);
      } else if (z === "S") {
        server.push([cx, h, cz, farbe, tx * 7 + ty]);
      } else if (z === "K") {
        const k = blenderObjekt("kiste_orange", { oberflaeche: "metall" }); k.position.set(cx, h, cz); k.rotation.y = hash(tx, ty, 3); kisten.push(k);
      } else if (z === "L") {
        t.add(ZYL(), DUNKEL, [cx, h + 2.25, cz], [0, 0, 0], [0.7, 4.5, 0.7], { art: "glanz" });
        L(ZYL(), farbe, [cx, h + 2.4, cz], [0, 0, 0], [0.74, 3.4, 0.2]);
        saeulen.push([cx, h + 3, cz, farbe]);
      }
    }
  }
  // Rampen: schräge Platten mit Leuchtstreifen
  for (const r of RAMPEN) {
    const x0 = r.x0 * E, x1 = (r.x1 + 1) * E, zN = r.y0 * E, zS = (r.y1 + 1) * E;
    const laenge = Math.hypot(zS - zN, r.hOben - r.hUnten), winkel = Math.atan2(r.hOben - r.hUnten, zS - zN);
    t.add(KASTEN(), "#2c313e", [(x0 + x1) / 2, (r.hOben + r.hUnten) / 2 - 0.15, (zN + zS) / 2], [-winkel, 0, 0], [x1 - x0, 0.3, laenge], { art: "glanz" });
    for (let k = 1; k < 8; k++) {
      const a = k / 8;
      L(KASTEN(), farbeVon(ebeneBei(r.x0, r.y1)), [(x0 + x1) / 2, r.hUnten + (r.hOben - r.hUnten) * a + 0.03, zN + (zS - zN) * a], [-winkel, 0, 0], [x1 - x0 - 0.6, 0.02, 0.12]);
    }
    // Wangen links und rechts: schräge Balken parallel zur Rampe, oben mit Leuchtstreifen
    for (const wx of [r.x0 - 1, r.x1 + 1]) {
      const cx = wx * E + E / 2;
      t.add(KASTEN(), "#242834", [cx, (r.hOben + r.hUnten) / 2 + 0.2, (zN + zS) / 2], [-winkel, 0, 0], [1.9, 1.6, laenge + 0.4]);
      L(KASTEN(), farbeVon(ebeneBei(r.x0, r.y1 + 1)), [cx, (r.hOben + r.hUnten) / 2 + 1.03, (zN + zS) / 2], [-winkel, 0, 0], [0.4, 0.1, laenge + 0.4]);
    }
    // Unterbau unter der Rampe
    t.add(KASTEN(), "#1a1d26", [(x0 + x1) / 2, (r.hUnten - 6) / 2 - 0.2, (zN + zS) / 2], [0, 0, 0], [x1 - x0 - 0.2, r.hUnten + 6, zS - zN - 0.2]);
  }
  const g = new THREE.Group();
  t.in(g, { oberflaeche: "metall" });
  leucht.in(g);
  for (const k of kisten) g.add(k);
  // Serverschränke mit blinkenden Lämpchen
  const lampen = [];
  for (const [cx, h, cz, farbe, saat] of server) {
    // Gehäuse aus Blender (gedreht: Lüftungsschlitze nach Norden und Süden), Einschübe mit Lämpchen nach Osten und Westen
    const gehaeuse = blenderObjekt("server", { oberflaeche: "metall" });
    gehaeuse.position.set(cx, h, cz); gehaeuse.rotation.y = Math.PI / 2;
    g.add(gehaeuse);
    const m = new THREE.MeshStandardMaterial({ color: "#1c2028", roughness: 0.5, metalness: 0.6, emissive: "#ffffff", emissiveMap: textur(serverTextur(farbe, saat)), emissiveIntensity: 1 });
    for (const s of [-1, 1]) {
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 3.1), m);
      front.position.set(cx + s * 0.715, h + 1.72, cz); front.rotation.y = s * Math.PI / 2;
      g.add(front);
    }
    lampen.push(m, m);
  }
  animationen.push((zeit) => {
    lampen.forEach((m, i) => { m.emissiveIntensity = 0.6 + (Math.sin(zeit * 3 + i * 1.7) > 0.3 ? 0.6 : 0); });
  });
  szene.add(g);
  return saeulen;
}

/** Kabel wie Wurzeln: von den Rändern der Ebenen hinab zum Kern. Sie pulsieren, wenn MEDIAN spricht. */
function kabelBauen(szene, animationen, kernPos) {
  const mats = [];
  for (let i = 0; i < 18; i++) {
    const eb = EBENEN[1 + (i % 4)];
    const seite = i % 2 ? 1 : -1;
    const start = new THREE.Vector3(seite > 0 ? (eb.x1 + 1) * E + 0.3 : eb.x0 * E - 0.3, eb.h - 1 - hash(i, 1, 9) * 3, (eb.y0 + 2 + hash(i, 2, 9) * (eb.y1 - eb.y0 - 4)) * E);
    const mitte = new THREE.Vector3(start.x + seite * (6 + hash(i, 3, 9) * 8), -4 - hash(i, 4, 9) * 3, (start.z + kernPos.z) / 2);
    const ziel = new THREE.Vector3(kernPos.x + seite * (3 + hash(i, 5, 9) * 6), -1, kernPos.z + (hash(i, 6, 9) - 0.5) * 8);
    const kurve = new THREE.CatmullRomCurve3([start, mitte, ziel]);
    const farbe = FARBE[eb.id];
    const m = new THREE.MeshStandardMaterial({ color: "#14161e", roughness: 0.5, metalness: 0.5, emissive: farbe, emissiveIntensity: 0.3 });
    const kabel = new THREE.Mesh(new THREE.TubeGeometry(kurve, 24, 0.22 + hash(i, 7, 9) * 0.2, 6), m);
    szene.add(kabel);
    mats.push(m);
  }
  animationen.push((zeit) => mats.forEach((m, i) => { m.emissiveIntensity = 0.25 + Math.max(0, Math.sin(zeit * 2.2 - i * 0.6)) * 0.9; }));
}

/** Mondoberfläche: Kraterboden, Kraterwand, Felsbrocken, Sterne und der Ringplanet */
function umgebungBauen(szene, mitte, animationen) {
  weltraumBauen(szene, mitte, animationen);
  const fels = texMat("fels", felsTextur, { roughness: 0.95, metalness: 0 });
  // Kraterboden: Hoch und Mittel mit Regolith-Relief (Krater, Kiesel), sonst die einfache Felstextur
  const felsBoden = mitDetails ? kachelMaterial(regolithBoden(), { normalStaerke: 1 }) : fels;
  const bodenGeo = new THREE.CircleGeometry(170, 48).rotateX(-Math.PI / 2);
  const uv = bodenGeo.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 20, uv.getY(k) * 20);
  const boden = new THREE.Mesh(bodenGeo, felsBoden);
  boden.position.set(mitte.x, -6, mitte.z);
  boden.receiveShadow = true;
  szene.add(boden);
  // Kraterwand: ein offener Zylinder, von innen sichtbar
  const wandGeo = new THREE.CylinderGeometry(120, 105, 34, 48, 1, true);
  const wuv = wandGeo.attributes.uv;
  for (let k = 0; k < wuv.count; k++) wuv.setXY(k, wuv.getX(k) * 24, wuv.getY(k) * 3);
  const wand = new THREE.Mesh(wandGeo, new THREE.MeshStandardMaterial({ map: fels.map, roughness: 1, side: THREE.BackSide }));
  wand.position.set(mitte.x, 11, mitte.z);
  szene.add(wand);
  // Kraterrand: ein flacher Ring außen herum
  const randGeo = new THREE.RingGeometry(120, 260, 48).rotateX(-Math.PI / 2);
  const rand = new THREE.Mesh(randGeo, felsBoden);
  rand.position.set(mitte.x, 28, mitte.z);
  szene.add(rand);
  // Felsbrocken
  const t = new Teile();
  const brocken = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 60; i++) {
    const w = hash(i, 1, 5) * Math.PI * 2, r = 50 + hash(i, 2, 5) * 60;
    const s = 1 + hash(i, 3, 5) * 4;
    t.add(brocken, i % 3 ? FELS : "#6a6a72", [mitte.x + Math.cos(w) * r, -6 + s * 0.4, mitte.z + Math.sin(w) * r], [hash(i, 4, 5) * 3, hash(i, 5, 5) * 3, 0], [s, s * 0.7, s]);
  }
  const g = new THREE.Group();
  t.in(g, { oberflaeche: "gestein" });
  szene.add(g);
}

// ---------- Objekte ----------

/** Datensperre: zwei Pfeiler mit einem Energievorhang dazwischen */
function sperreBauen(o, animationen) {
  const eb = ebeneBei(o.x, o.y);
  const farbe = farbeVon(eb);
  const g = new THREE.Group();
  const t = new Teile();
  const breite = (o.breite ?? 6) * E;
  for (const s of [-1, 1]) {
    t.add(KASTEN(), "#242834", [s * (breite / 2 + 0.7), 2.6, 0], [0, 0, 0], [1.2, 5.2, 1.4], { art: "glanz" });
    t.add(KASTEN(), farbe, [s * (breite / 2 + 0.7), 5.3, 0], [0, 0, 0], [1.3, 0.2, 1.5], { art: "leucht" });
  }
  t.add(KASTEN(), "#242834", [0, 5.6, 0], [0, 0, 0], [breite + 2.6, 0.6, 1.4], { art: "glanz" });
  t.in(g, { oberflaeche: "metall" });
  const vorhangMat = new THREE.MeshBasicMaterial({ map: textur(sperrTextur(farbe)), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const vorhang = new THREE.Mesh(new THREE.PlaneGeometry(breite, 5.2), vorhangMat);
  vorhang.position.y = 2.6;
  g.add(vorhang);
  let ziel = 1, wert = 1;
  animationen.push((zeit, dt = 0.016) => {
    wert += (ziel - wert) * Math.min(1, dt * 2.5);
    vorhang.visible = wert > 0.02;
    vorhangMat.opacity = wert * (0.7 + Math.sin(zeit * 9) * 0.08);
    vorhangMat.map.offset.y = (zeit * 0.15) % 1;
    vorhang.scale.y = Math.max(0.01, wert);
  });
  return {
    modell: g,
    setzeOffen: (offen, sofort) => {
      ziel = offen ? 0 : 1;
      if (sofort) wert = ziel;
    },
  };
}

/** Archivterminal: schräges Pult mit Bildschirm in der Farbe der Ebene */
function terminalBauen(o, animationen) {
  const farbe = o.farbe ?? FARBE.rand;
  const g = new THREE.Group();
  g.add(blenderObjekt("terminal_pult", { oberflaeche: "metall" }));
  const [c, x] = leinwand(128, 96);
  x.fillStyle = "#04060c"; x.fillRect(0, 0, 128, 96);
  x.fillStyle = farbe;
  for (let i = 0; i < 9; i++) x.fillRect(10, 10 + i * 9, 20 + hash(i, 1, o.x) * 90, 4);
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ map: textur(c), toneMapped: false }));
  schirm.position.set(0, 1.62, -0.13);
  schirm.rotation.x = -0.35;
  g.add(schirm);
  animationen.push((zeit) => { schirm.material.color.setScalar(0.75 + Math.sin(zeit * 5 + o.x) * 0.15); });
  return g;
}

function textSprite(text, farbe, hoehe = 0.6) {
  const breite = Math.max(192, text.length * 20 + 40);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(schrift(text, farbe, breite)), transparent: true, depthWrite: false }));
  sp.scale.set(hoehe * (breite / 64), hoehe, 1);
  return sp;
}

/** Ein Auge aus Ringen: Iris in der Farbe, Pupille dunkel. Blickt (grob) zur Kamera. */
function augeBauen(radius, farbe) {
  const g = new THREE.Group();
  const [c, x] = leinwand(256, 256);
  const v = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  v.addColorStop(0, "#050508"); v.addColorStop(0.28, "#050508"); v.addColorStop(0.3, farbe); v.addColorStop(0.62, "#ffffff"); v.addColorStop(0.66, farbe); v.addColorStop(1, "#0a0a14");
  x.fillStyle = v; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "rgba(0,0,0,0.5)"; x.lineWidth = 3;
  for (let i = 0; i < 24; i++) { const w = (i / 24) * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(w) * 40, 128 + Math.sin(w) * 40); x.lineTo(128 + Math.cos(w) * 120, 128 + Math.sin(w) * 120); x.stroke(); }
  const iris = new THREE.Mesh(new THREE.CircleGeometry(radius, 40), new THREE.MeshBasicMaterial({ map: textur(c), toneMapped: false }));
  g.add(iris);
  const lid = new THREE.Mesh(new THREE.RingGeometry(radius, radius * 1.18, 40), new THREE.MeshStandardMaterial({ color: "#1a1d26", metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }));
  g.add(lid);
  g.userData.iris = iris;
  return g;
}

/** MEDIANs Instanz auf einer Ebene: ein schwebender Rahmen mit Auge und kreisenden Floskeln */
function instanzBauen(o, animationen) {
  const farbe = o.farbe ?? FARBE.kern;
  const g = new THREE.Group();
  const koerper = new THREE.Group();
  koerper.position.y = 3;
  g.add(koerper);
  const rahmen = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.9)), new THREE.LineBasicMaterial({ color: farbe }));
  koerper.add(rahmen);
  const kern = new THREE.Mesh(new THREE.OctahedronGeometry(1.3), new THREE.MeshStandardMaterial({ color: "#14161e", metalness: 0.8, roughness: 0.25, emissive: farbe, emissiveIntensity: 0.25, flatShading: true }));
  koerper.add(kern);
  const auge = augeBauen(0.62, farbe);
  auge.position.z = 1.0;
  koerper.add(auge);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur(farbe)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.scale.setScalar(5.5);
  koerper.add(schein);
  const licht = new THREE.PointLight(farbe, 10, 12, 2);
  koerper.add(licht);
  const woerter = FLOSKELN.slice(0, 4).map((w, i) => {
    const sp = textSprite(w, farbe, 0.45);
    sp.userData = { w: (i / 4) * Math.PI * 2, r: 2.9 };
    koerper.add(sp);
    return sp;
  });
  // Kabel nach unten in den Boden
  const t = new Teile();
  for (let i = 0; i < 4; i++) t.add(ZYL(), "#14161e", [Math.cos(i * 1.57) * 0.9, 0.9, Math.sin(i * 1.57) * 0.9], [Math.sin(i * 1.57) * 0.3, 0, -Math.cos(i * 1.57) * 0.3], [0.18, 1.9, 0.18]);
  t.in(g);
  animationen.push((zeit) => {
    koerper.position.y = 3 + Math.sin(zeit * 1.3) * 0.25;
    rahmen.rotation.y = zeit * 0.6; rahmen.rotation.x = Math.sin(zeit * 0.5) * 0.3;
    kern.rotation.y = -zeit * 0.4;
    auge.userData.iris.rotation.z = zeit * 0.5;
    for (const sp of woerter) {
      const w = sp.userData.w + zeit * 0.5;
      sp.position.set(Math.cos(w) * sp.userData.r, Math.sin(zeit * 1.7 + sp.userData.w) * 0.4, Math.sin(w) * sp.userData.r);
    }
  });
  return g;
}

/** MEDIAN: eine Kugel aus Bildschirmplatten, ein großes Auge, ein Ring aus Floskeln, Kabel in alle Richtungen */
function medianBauen(animationen) {
  const g = new THREE.Group();
  const koerper = new THREE.Group();
  koerper.position.y = 7;
  g.add(koerper);
  const farbe = FARBE.kern;
  const kugel = new THREE.Mesh(new THREE.IcosahedronGeometry(3.6, 1), new THREE.MeshStandardMaterial({ color: "#191b26", metalness: 0.85, roughness: 0.25, emissive: "#3a1a7a", emissiveIntensity: 0.45, flatShading: true }));
  kugel.castShadow = true;
  koerper.add(kugel);
  const gitter = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.66, 1)), new THREE.LineBasicMaterial({ color: farbe }));
  koerper.add(gitter);
  const auge = augeBauen(1.7, "#c8a8ff");
  auge.position.z = 3.25;
  koerper.add(auge);
  // Platten, die um die Kugel kreisen (wie viele kleine Bildschirme)
  const platten = [];
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshBasicMaterial({ color: i % 3 ? "#5a3ad8" : "#38d0e0", transparent: true, opacity: 0.75, side: THREE.DoubleSide, toneMapped: false }));
    p.userData = { w: (i / 16) * Math.PI * 2, h: (hash(i, 1, 41) - 0.5) * 4, r: 5 + hash(i, 2, 41) * 1.2 };
    koerper.add(p);
    platten.push(p);
  }
  const woerter = FLOSKELN.map((w, i) => {
    const sp = textSprite(w, i % 2 ? "#c8a8ff" : "#7ae8ff", 0.6);
    sp.userData = { w: (i / FLOSKELN.length) * Math.PI * 2, r: 7.2, h: (i % 3) - 1 };
    koerper.add(sp);
    return sp;
  });
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(160,110,255,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.scale.setScalar(16);
  koerper.add(schein);
  const licht = new THREE.PointLight(farbe, 40, 40, 2);
  koerper.add(licht);
  // Kabel vom Körper zum Boden
  const mats = [];
  for (let i = 0; i < 10; i++) {
    const w = (i / 10) * Math.PI * 2;
    const kurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(w) * 2.5, 5.5, Math.sin(w) * 2.5),
      new THREE.Vector3(Math.cos(w) * 5.5, 2.5, Math.sin(w) * 5.5),
      new THREE.Vector3(Math.cos(w) * 8, 0.1, Math.sin(w) * 8),
    ]);
    const m = new THREE.MeshStandardMaterial({ color: "#14161e", metalness: 0.5, roughness: 0.5, emissive: farbe, emissiveIntensity: 0.4 });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(kurve, 16, 0.2, 6), m));
    mats.push(m);
  }
  animationen.push((zeit) => {
    koerper.position.y = 7 + Math.sin(zeit * 0.8) * 0.35;
    kugel.rotation.y = zeit * 0.12; gitter.rotation.y = zeit * 0.12;
    auge.userData.iris.rotation.z = zeit * 0.3;
    const puls = 0.5 + Math.max(0, Math.sin(zeit * 2.4)) * 0.5;
    licht.intensity = 30 + puls * 20;
    schein.material.opacity = 0.55 + puls * 0.35;
    for (const p of platten) {
      const w = p.userData.w + zeit * 0.25;
      p.position.set(Math.cos(w) * p.userData.r, p.userData.h + Math.sin(zeit + p.userData.w) * 0.3, Math.sin(w) * p.userData.r);
      p.lookAt(0, p.position.y, 0);
    }
    for (const sp of woerter) {
      const w = sp.userData.w - zeit * 0.18;
      sp.position.set(Math.cos(w) * sp.userData.r, sp.userData.h * 1.4 + Math.sin(zeit * 1.2 + sp.userData.w) * 0.3, Math.sin(w) * sp.userData.r);
    }
    mats.forEach((m, i) => { m.emissiveIntensity = 0.15 + Math.max(0, Math.sin(zeit * 2.4 - i * 0.7)) * 0.6; });
  });
  return g;
}

// ---------- Aufbau ----------

export function echoBauen(szene, raster, kontext) {
  const { animationen, qualitaet } = kontext;
  mitDetails = Boolean(qualitaet.details);
  const B = raster[0].length * E, T = raster.length * E;
  const mitte = new THREE.Vector3(B / 2, 0, T / 2);
  szene.background = new THREE.Color("#03040a");
  szene.fog = new THREE.Fog("#0a0818", 90, 420);

  umgebungBauen(szene, mitte, animationen);
  ebenenBauen(szene);
  const saeulen = rasterDekoBauen(szene, animationen);
  const kern = EBENEN.find((e) => e.id === "kern");
  kabelBauen(szene, animationen, new THREE.Vector3(B / 2, 0, ((kern.y0 + kern.y1) / 2) * E));

  // Landeplatz am Kraterrand
  const rand = EBENEN[0];
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#2a2e3a"; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "#f2c14e"; x.lineWidth = 10; x.strokeRect(14, 14, 228, 228);
  x.font = "bold 150px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#f2c14e"; x.fillText("H", 128, 136);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: textur(c), roughness: 0.7 }));
  pad.position.set(11 * E, rand.h + 0.03, 70 * E);
  pad.receiveShadow = true;
  szene.add(pad);

  // Licht: kaltes Licht der fernen Sonne, violettes Glühen aus dem Krater
  szene.add(new THREE.HemisphereLight("#a8b4e0", "#2a1a4a", 1.0));
  const sonne = new THREE.DirectionalLight("#e0e8ff", 2.2);
  sonne.castShadow = qualitaet.schatten;
  sonne.shadow.mapSize.set(qualitaet.schattenGroesse, qualitaet.schattenGroesse);
  Object.assign(sonne.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 });
  sonne.shadow.bias = -0.0005;
  sonne.shadow.normalBias = 0.04;
  szene.add(sonne, sonne.target);
  const versatz = new THREE.Vector3(-50, 70, 40);
  const glut = new THREE.PointLight("#9a6aff", 60, 90, 1.6);
  glut.position.set(B / 2, 6, ((kern.y0 + kern.y1) / 2) * E);
  szene.add(glut);
  let lichter = 0;
  for (const [lx, ly, lz, farbe] of saeulen) {
    if (lichter++ >= (qualitaet.kerzenlichter ?? 6)) break;
    const l = new THREE.PointLight(farbe, 5, 10, 2);
    l.position.set(lx, ly, lz);
    szene.add(l);
  }

  return {
    blockZeichen: BLOCKIERT,
    hindernis: (tx, ty) => {
      const z = raster[ty]?.[tx];
      const basis = bodenHoehe(tx * E + E / 2, ty * E + E / 2);
      return HINDERNIS[z] != null ? basis + HINDERNIS[z] : basis;
    },
    boden: (bx, bz) => bodenHoehe(bx, bz),
    objektModell: (o) => {
      if (o.art === "tor") return sperreBauen(o, animationen);
      if (o.bild === "shuttle") return { modell: shuttleBauen(animationen) };
      if (o.bild === "npc_lot4") return { modell: lotBauen(animationen), kopfY: 2.1 };
      if (o.bild === "terminal") return { modell: terminalBauen(o, animationen) };
      if (o.bild === "instanz") return { modell: instanzBauen(o, animationen), boss: true };
      if (o.bild === "boss_median") return { modell: medianBauen(animationen), boss: true, weit: 13 };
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
