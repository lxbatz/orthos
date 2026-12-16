// Raumstation Orthos – Kommandodeck (Platzhalter für das Grundgerüst).
// Baut aus dem Kartenraster einen Raum mit Metallboden, Wänden mit Leuchtstreifen, Konsolen,
// Kisten, Lichtsäulen und einem großen Panoramafenster. Draußen: Sterne und der Planet Orthos.
//
// Rasterzeichen:
//   #  Wand              F  Panoramafenster (Wand mit Glas)
//   K  Konsole (Deko)    C  Kistenstapel     L  Lichtsäule
//   .  Boden             (Leerzeichen) außerhalb der Station
//
// Objekte mit eigenem Modell (objektModell): bild "funkkonsole", bild "schleuse" (Luftschleuse zum Shuttle),
// bild "bordcomputer" (Terminal für Crewakte, Status, Logbuch und Regelarchiv).

import * as THREE from "../../vendor/three.module.min.js";
import { mat } from "./figuren.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { E, welt } from "./raster.js";
import { blenderObjekt } from "./blenderobjekte.js";
import { stationBoden, stationWand, kachelMaterial, detailAuflegen } from "./oberflaechen.js";
import { Robokatze } from "./robokatze.js";
import { dialog } from "../ui/fenster.js";
import { ton } from "../ton.js";

const BLOCK = new Set(["#", "F", "K", "C", "L", " "]);
const WAND_H = 4.2;
const METALL = { oberflaeche: "metall" }; // Blender-Objekte mit abgenutzter Metall-Struktur

function netz(geo, material, schatten = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = schatten;
  m.receiveShadow = true;
  return m;
}

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

/** Bodenplatten: dunkles Metall mit Fugen, Nieten und Warnstreifen am Rand jeder vierten Platte. */
function bodenTextur() {
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#3a4250"; x.fillRect(0, 0, 256, 256);
  for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
    const h = hash(px, py, 3);
    x.fillStyle = `hsl(220, 12%, ${26 + h * 6}%)`;
    x.fillRect(px * 64 + 2, py * 64 + 2, 60, 60);
    x.fillStyle = "rgba(255,255,255,0.05)";
    x.fillRect(px * 64 + 2, py * 64 + 2, 60, 3);
    x.fillStyle = "#1c222c";
    for (const [nx, ny] of [[6, 6], [56, 6], [6, 56], [56, 56]]) { x.beginPath(); x.arc(px * 64 + nx, py * 64 + ny, 1.8, 0, Math.PI * 2); x.fill(); }
  }
  return c;
}

/** Wandplatten mit waagrechtem Leuchtstreifen (Streifen leuchtet über emissiveMap). */
function wandTexturen() {
  const [c, x] = leinwand(128, 256);
  x.fillStyle = "#59616e"; x.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 4; i++) {
    x.fillStyle = i % 2 ? "#4e5663" : "#636b78";
    x.fillRect(2, i * 64 + 2, 124, 60);
  }
  x.fillStyle = "#2a2f38"; x.fillRect(0, 150, 128, 14);
  const [l, lx] = leinwand(128, 256);
  lx.fillStyle = "#000"; lx.fillRect(0, 0, 128, 256);
  lx.fillStyle = "#3ad8ff"; lx.fillRect(0, 154, 128, 6);
  // Goldene Fassung für die Feier nach dem Finale
  const [gl, gx] = leinwand(128, 256);
  gx.fillStyle = "#000"; gx.fillRect(0, 0, 128, 256);
  gx.fillStyle = "#ffc860"; gx.fillRect(0, 154, 128, 6);
  return { farbe: c, leuchten: l, gold: gl };
}

/** Bildschirm einer Konsole: Wellenlinien und Zeilen wie ein Funkprotokoll. */
function bildschirmTextur(farbe = "#5af0ff") {
  const [c, x] = leinwand(128, 80);
  x.fillStyle = "#06121c"; x.fillRect(0, 0, 128, 80);
  x.strokeStyle = farbe; x.lineWidth = 2; x.beginPath();
  for (let i = 0; i <= 128; i += 2) x.lineTo(i, 26 + Math.sin(i * 0.18) * 9 * Math.sin(i * 0.031));
  x.stroke();
  x.fillStyle = farbe;
  for (let z = 0; z < 4; z++) x.fillRect(8, 46 + z * 8, 30 + hash(z, 1, 7) * 80, 3);
  return c;
}

/** Sternenhimmel als große Kugel aus Punkten, dazu der Planet Orthos mit Ring. */
export function weltraumBauen(szene, mitte, animationen) {
  const n = 1400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = hash(i, 1, 11) * 2 - 1, w = hash(i, 2, 11) * Math.PI * 2, r = 380;
    const s = Math.sqrt(1 - u * u);
    pos.set([mitte.x + Math.cos(w) * s * r, Math.abs(u) * r * 0.9 - 40, mitte.z + Math.sin(w) * s * r], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sterne = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#dfe8ff", size: 1.6, sizeAttenuation: false, fog: false }));
  szene.add(sterne);

  // Planet Orthos: blaugrün mit Wolkenbändern
  const [c, x] = leinwand(256, 128);
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "#2a6a8a"); g.addColorStop(0.5, "#3aa0a0"); g.addColorStop(1, "#1e4a6a");
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 26; i++) {
    x.fillStyle = `rgba(235,250,255,${0.15 + hash(i, 4, 2) * 0.25})`;
    x.fillRect(0, hash(i, 5, 2) * 128, 256, 2 + hash(i, 6, 2) * 5);
  }
  const planet = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24),
    new THREE.MeshStandardMaterial({ map: textur(c), roughness: 0.9, fog: false, emissive: "#0a2030", emissiveIntensity: 0.6 }));
  planet.position.set(mitte.x - 40, 20, mitte.z - 260);
  szene.add(planet);
  const ring = new THREE.Mesh(new THREE.RingGeometry(78, 104, 64),
    new THREE.MeshBasicMaterial({ color: "#a8d8e8", transparent: true, opacity: 0.35, side: THREE.DoubleSide, fog: false, depthWrite: false }));
  ring.position.copy(planet.position);
  ring.rotation.set(-1.25, 0.2, 0.3);
  szene.add(ring);
  animationen.push((t) => { planet.rotation.y = t * 0.01; sterne.rotation.y = Math.sin(t * 0.005) * 0.01; });
}

export function stationBauen(szene, raster, kontext) {
  const { animationen, qualitaet } = kontext;
  const B = raster[0].length * E, T = raster.length * E;
  const mitte = new THREE.Vector3(B / 2, 0, T / 2);
  szene.background = new THREE.Color("#04060c");
  szene.fog = new THREE.Fog("#04060c", 60, 420);

  // Licht: kühles Grundlicht, eine Hauptlampe mit Schatten, farbige Akzente
  const himmelLicht = new THREE.HemisphereLight("#a8c8ff", "#202838", 1.2);
  szene.add(himmelLicht);
  const haupt = new THREE.DirectionalLight("#e8f0ff", 2.0);
  haupt.position.copy(mitte).add(new THREE.Vector3(-14, 30, 18));
  haupt.target.position.copy(mitte);
  haupt.castShadow = qualitaet.schatten;
  haupt.shadow.mapSize.set(qualitaet.schattenGroesse, qualitaet.schattenGroesse);
  Object.assign(haupt.shadow.camera, { left: -B / 2 - 4, right: B / 2 + 4, top: T / 2 + 4, bottom: -T / 2 - 4, near: 1, far: 90 });
  haupt.shadow.bias = -0.0004;
  haupt.shadow.normalBias = 0.03;
  szene.add(haupt, haupt.target);

  // Boden
  // Hoch und Mittel: Platten mit Normal Map und Glanzkarte (oberflaechen.js), Niedrig: einfache Textur wie bisher
  let bodenMat;
  if (qualitaet.details) bodenMat = kachelMaterial(stationBoden(), { wiederholen: [B / 8, T / 8], normalStaerke: 1 });
  else {
    const bt = textur(bodenTextur(), { wiederholen: true });
    bt.repeat.set(B / 8, T / 8);
    bodenMat = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.55, metalness: 0.45 });
  }
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(B, T).rotateX(-Math.PI / 2), bodenMat);
  boden.position.set(B / 2, 0, T / 2);
  boden.receiveShadow = true;
  szene.add(boden);

  // Wände, Fenster und Deko aus dem Raster
  const wt = wandTexturen();
  const leuchten = { emissiveMap: textur(wt.leuchten), emissive: "#ffffff", emissiveIntensity: 1.2 };
  const wandMat = qualitaet.details ? kachelMaterial(stationWand(), leuchten)
    : new THREE.MeshStandardMaterial({ map: textur(wt.farbe), roughness: 0.6, metalness: 0.5, ...leuchten });
  const rahmen = detailAuflegen(new THREE.MeshStandardMaterial({ color: "#2a303a", metalness: 0.6, roughness: 0.4, flatShading: true }), "metall");
  const glas = new THREE.MeshStandardMaterial({ color: "#6ab8ff", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const bildMat = new THREE.MeshBasicMaterial({ map: textur(bildschirmTextur()), toneMapped: false });
  const saeuleLicht = new THREE.MeshBasicMaterial({ color: "#7ae8ff", toneMapped: false });
  const wandGeo = new THREE.BoxGeometry(E, WAND_H, E);
  const nachbar = (tx, ty) => raster[ty]?.[tx];

  raster.forEach((zeile, ty) => [...zeile].forEach((ch, tx) => {
    const x = welt(tx), z = welt(ty);
    if (ch === "#") {
      const w = netz(wandGeo, wandMat); w.position.set(x, WAND_H / 2, z); szene.add(w);
    } else if (ch === "F") {
      // Fenster: Sockel, Sturz, Pfosten und eine dünne Glasscheibe
      const sockel = netz(new THREE.BoxGeometry(E, 0.8, E), rahmen); sockel.position.set(x, 0.4, z); szene.add(sockel);
      const sturz = netz(new THREE.BoxGeometry(E, 0.5, E), rahmen); sturz.position.set(x, WAND_H - 0.25, z); szene.add(sturz);
      const quer = nachbar(tx - 1, ty) === "F" || nachbar(tx + 1, ty) === "F";
      const pfosten = netz(new THREE.BoxGeometry(quer ? 0.14 : E, WAND_H, quer ? E : 0.14), rahmen);
      pfosten.position.set(quer ? x - E / 2 + 0.07 : x, WAND_H / 2, quer ? z : z - E / 2 + 0.07); szene.add(pfosten);
      const scheibe = new THREE.Mesh(new THREE.BoxGeometry(quer ? E : 0.05, WAND_H - 1.3, quer ? 0.05 : E), glas);
      scheibe.position.set(x, 0.8 + (WAND_H - 1.3) / 2, z); szene.add(scheibe);
    } else if (ch === "K") {
      const pult = blenderObjekt("konsole", METALL); pult.position.set(x, 0, z); szene.add(pult);
      const schirm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.75), bildMat);
      schirm.position.set(x, 1.55, z - 0.244); szene.add(schirm);
    } else if (ch === "C") {
      const stapel = blenderObjekt(`kisten_${(tx + ty) % 2}`, METALL);
      stapel.position.set(x, 0, z); stapel.rotation.y = (hash(tx, ty, 2) - 0.5) * 1.2; szene.add(stapel);
    } else if (ch === "L") {
      const saeule = blenderObjekt("lichtsaeule", METALL); saeule.position.set(x, 0, z); szene.add(saeule);
      const streifen = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.435, WAND_H - 1.0, 16, 1, true), saeuleLicht);
      streifen.position.set(x, WAND_H / 2, z); streifen.scale.set(1, 1, 0.25); szene.add(streifen);
    }
  }));

  // Ein paar Punktlichter für Akzente (cyan an den Säulen)
  const punktLichter = [];
  raster.forEach((zeile, ty) => [...zeile].forEach((ch, tx) => {
    if (ch !== "L" || punktLichter.length >= qualitaet.kerzenlichter) return;
    const l = new THREE.PointLight("#6ae0ff", 6, 12, 2); l.position.set(welt(tx), 2.4, welt(ty)); szene.add(l); punktLichter.push(l);
  }));

  weltraumBauen(szene, mitte, animationen);

  // Nach dem Sieg über MEDIAN (echo_bericht): Die Station feiert. Wärmeres, helleres Licht, goldene Leuchtstreifen,
  // bunte Säulen, eine Lichterkette an den Wänden und ein Hologramm-Banner über dem Kommandodeck.
  const feier = { an: false, wert: 0, ziel: 0, deko: null };
  const kalt = { himmel: new THREE.Color("#a8c8ff"), boden: new THREE.Color("#202838"), licht: new THREE.Color("#e8f0ff") };
  const warm = { himmel: new THREE.Color("#fff0d8"), boden: new THREE.Color("#4a3a30"), licht: new THREE.Color("#fff2dc") };
  const streifenKalt = wandMat.emissiveMap, streifenGold = textur(wt.gold);
  const farbe = new THREE.Color();
  const dekoBauen = () => {
    const g = new THREE.Group();
    // Lichterkette: kleine leuchtende Kugeln knapp unter der Decke entlang aller Wände
    const punkte = [];
    for (let x = 1.5; x < B - 1; x += 1.6) { punkte.push([x, E + 0.15], [x, T - E - 0.15]); }
    for (let z = E + 1.5; z < T - E; z += 1.6) { punkte.push([E + 0.15, z], [B - E - 0.15, z]); }
    const kette = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), punkte.length);
    const m = new THREE.Matrix4();
    punkte.forEach(([x, z], i) => {
      kette.setMatrixAt(i, m.makeTranslation(x, 3.55 + Math.sin(i * 0.9) * 0.12, z));
      kette.setColorAt(i, farbe.setHSL((i * 0.13) % 1, 0.9, 0.62));
    });
    g.add(kette);
    // Hologramm-Banner über dem Deck
    const [c, x] = leinwand(1024, 160);
    x.fillStyle = "rgba(10,30,40,0.55)"; x.fillRect(0, 0, 1024, 160);
    x.strokeStyle = "#7ae4f4"; x.lineWidth = 6; x.strokeRect(6, 6, 1012, 148);
    x.fillStyle = "#e8fbff"; x.font = "600 64px Orbitron, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("FUNKSTILLE BEENDET", 512, 62);
    x.fillStyle = "#ffd27a"; x.font = "600 36px 'Exo 2', sans-serif";
    x.fillText("Danke, Crew – jede Nachricht kommt wieder klar an", 512, 120);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), new THREE.MeshBasicMaterial({ map: textur(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    banner.position.set(B / 2, 5.2, T / 2 - 4);
    g.add(banner);
    szene.add(g);
    return { g, kette, punkte, banner };
  };
  animationen.push((t, dt = 0.016) => {
    if (feier.wert === feier.ziel && !feier.an) return;
    feier.wert += Math.sign(feier.ziel - feier.wert) * Math.min(Math.abs(feier.ziel - feier.wert), (dt || 0.016) * 0.6);
    const w = feier.wert;
    himmelLicht.color.lerpColors(kalt.himmel, warm.himmel, w);
    himmelLicht.groundColor.lerpColors(kalt.boden, warm.boden, w);
    himmelLicht.intensity = 1.2 + w * 1.6;
    haupt.color.lerpColors(kalt.licht, warm.licht, w);
    haupt.intensity = 2.0 + w * 1.4;
    const gold = w > 0.5 ? streifenGold : streifenKalt;
    if (wandMat.emissiveMap !== gold) { wandMat.emissiveMap = gold; wandMat.needsUpdate = true; }
    // Säulen und ihre Lichter wechseln langsam die Farbe
    farbe.setHSL((t * 0.05) % 1, 0.75, 0.62);
    saeuleLicht.color.set("#7ae8ff").lerp(farbe, w);
    for (const l of punktLichter) { l.color.set("#6ae0ff").lerp(farbe, w); l.intensity = 6 + w * 6; l.distance = 12 + w * 6; }
    if (feier.deko) {
      feier.deko.g.visible = w > 0.01;
      const { kette, punkte, banner } = feier.deko;
      punkte.forEach((_, i) => kette.setColorAt(i, farbe.setHSL((i * 0.13 + t * 0.12) % 1, 0.9, 0.45 + 0.25 * (0.5 + 0.5 * Math.sin(t * 3 + i)))));
      kette.instanceColor.needsUpdate = true;
      banner.material.opacity = w * (0.85 + Math.sin(t * 2.2) * 0.1);
      banner.position.y = 5.2 + Math.sin(t * 0.8) * 0.12;
    }
  });
  const feiern = (z, sofort) => {
    const an = Boolean(z.erledigt?.echo_bericht);
    if (an && !feier.deko) feier.deko = dekoBauen();
    feier.an = an;
    feier.ziel = an ? 1 : 0;
    if (sofort) feier.wert = feier.ziel;
  };

  return {
    blockZeichen: BLOCK,
    hindernis: (tx, ty) => {
      const c = raster[ty]?.[tx];
      return c === "#" || c === "F" || c === "L" || c === undefined ? WAND_H : c === "C" ? 2.0 : c === "K" ? 1.8 : 0;
    },
    objektModell: (o) => (o.bild === "funkkonsole" ? { modell: funkkonsoleBauen(animationen) } : o.bild === "schleuse" ? { modell: schleuseBauen(animationen) }
      : o.bild === "bordcomputer" ? { modell: bordcomputerBauen(animationen) } : null),
    zusatz: [kasiBauen(szene)],
    licht: () => {},
    zustandGeaendert: feiern,
    kamera: { hoehe: 3.2, abstand: 6.6, maxHoehe: 7 },
  };
}

/** Die Funkkonsole: Pult mit großem Bildschirm, darüber eine Antenne mit blinkendem Licht. */
function funkkonsoleBauen(animationen) {
  const g = new THREE.Group();
  g.add(blenderObjekt("funkkonsole", METALL));
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshBasicMaterial({ map: textur(bildschirmTextur("#ffb84a")), toneMapped: false }));
  schirm.position.set(0, 2.0, -0.35); g.add(schirm);
  const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff5040", toneMapped: false }));
  lampe.position.set(0.9, 4.25, -0.45); g.add(lampe);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,90,60,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.position.copy(lampe.position); schein.scale.setScalar(0.9); g.add(schein);
  animationen.push((t) => { const an = Math.sin(t * 3) > 0.2; lampe.visible = an; schein.visible = an; });
  return g;
}

/**
 * Luftschleuse zum Shuttle-Hangar an der Südwand: Rahmen, zwei Torhälften mit Warnstreifen, Statuslampe.
 * setzeLeuchten(an): grün und halb geöffnet, sobald das Shuttle freigegeben ist, sonst rot und zu.
 */
function schleuseBauen(animationen) {
  const g = new THREE.Group();
  const z0 = 0.85;
  g.add(blenderObjekt("schleuse_rahmen", METALL));
  const haelften = [-1, 1].map((s) => {
    const h = new THREE.Group();
    const platte = blenderObjekt("schleuse_tuer", METALL);
    if (s < 0) platte.scale.x = -1; // linke Hälfte gespiegelt: Fenster zur Mitte
    h.add(platte);
    const fenster = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.18), new THREE.MeshBasicMaterial({ color: "#3a7a9a", toneMapped: false })); fenster.position.set(-s * 0.4, 2.2, 0); h.add(fenster);
    h.position.set(s * 0.86, 0, z0 + 0.05);
    g.add(h);
    return { h, s };
  });
  const lampeMat = new THREE.MeshBasicMaterial({ color: "#ff4040", toneMapped: false });
  const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), lampeMat); lampe.position.set(0, 3.85, z0); g.add(lampe);
  const schild = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.4), new THREE.MeshBasicMaterial({ map: textur(schildTextur()), toneMapped: false }));
  schild.position.set(0, 3.45, z0 - 0.26); schild.rotation.y = Math.PI; g.add(schild);
  let offen = 0, ziel = 0;
  g.userData.setzeLeuchten = (an, sofort) => { ziel = an ? 1 : 0; if (sofort) offen = ziel; lampeMat.color.set(an ? "#40ff80" : "#ff4040"); };
  animationen.push((t, dt = 0.016) => {
    offen += Math.sign(ziel - offen) * Math.min(Math.abs(ziel - offen), dt * 0.8);
    for (const { h, s } of haelften) h.position.x = s * (0.86 + offen * 0.55);
    lampe.visible = ziel ? true : Math.sin(t * 3) > -0.2;
  });
  return g;
}

/** Bordcomputer-Terminal: Säule aus Blender mit Bildschirm, darüber eine schwebende Hologramm-Karte (Regelarchiv). */
function bordcomputerBauen(animationen) {
  const g = new THREE.Group();
  const saeule = blenderObjekt("terminal_saeule", METALL);
  saeule.scale.setScalar(1.3);
  g.add(saeule);
  const [c, x] = leinwand(256, 160);
  x.fillStyle = "#04121a"; x.fillRect(0, 0, 256, 160);
  x.strokeStyle = "#7ae4f4"; x.lineWidth = 4; x.strokeRect(6, 6, 244, 148);
  x.fillStyle = "#7ae4f4"; x.font = "600 28px Orbitron, sans-serif"; x.textAlign = "center"; x.fillText("BORD", 128, 58); x.fillText("COMPUTER", 128, 92);
  x.fillStyle = "#3a9aac";
  for (let z = 0; z < 3; z++) x.fillRect(40, 108 + z * 12, 60 + hash(z, 3, 9) * 110, 5);
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.65), new THREE.MeshBasicMaterial({ map: textur(c), toneMapped: false }));
  schirm.position.set(0, 1.21 * 1.3, 0.13 * 1.3 + 0.01);
  schirm.rotation.x = -0.5;
  g.add(schirm);
  // Hologramm: eine Regelkarte, die sich langsam dreht
  const [k, kx] = leinwand(128, 160);
  kx.fillStyle = "rgba(20,60,80,0.55)"; kx.fillRect(0, 0, 128, 160);
  kx.strokeStyle = "#9af0ff"; kx.lineWidth = 4; kx.strokeRect(4, 4, 120, 152);
  kx.fillStyle = "#9af0ff"; kx.fillRect(14, 16, 40, 18);
  kx.fillStyle = "#04121a"; kx.font = "bold 14px sans-serif"; kx.fillText("Z4", 22, 30);
  kx.fillStyle = "#c8f8ff";
  for (let z = 0; z < 6; z++) kx.fillRect(14, 50 + z * 16, 50 + hash(z, 5, 9) * 50, 5);
  const karte = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshBasicMaterial({
    map: textur(k), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
  }));
  karte.position.set(0, 2.55, 0);
  g.add(karte);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(122,228,244,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
  schein.position.set(0, 2.55, 0); schein.scale.setScalar(1.3);
  g.add(schein);
  animationen.push((t) => {
    karte.rotation.y = t * 0.8;
    karte.position.y = 2.55 + Math.sin(t * 1.6) * 0.06;
    schirm.material.color.setScalar(0.85 + Math.sin(t * 2.1) * 0.15);
  });
  return g;
}

function schildTextur() {
  const [c, x] = leinwand(256, 56);
  x.fillStyle = "#0a1620"; x.fillRect(0, 0, 256, 56);
  x.fillStyle = "#7ae4f4"; x.font = "bold 26px sans-serif"; x.textAlign = "center"; x.fillText("HANGAR · SHUTTLE", 128, 37);
  return c;
}

/** Ersatzmodell für Objekte ohne eigenes Modell: ein leuchtender Datenwürfel auf einem Sockel. */
export function objektBauen(o, animationen) {
  const g = new THREE.Group();
  const sockel = netz(new THREE.CylinderGeometry(0.45, 0.55, 0.5, 10), new THREE.MeshStandardMaterial({ color: "#3a4458", metalness: 0.6, roughness: 0.4 }));
  sockel.position.y = 0.25; g.add(sockel);
  const wuerfel = netz(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: "#38d0e0", emissive: "#1a8090", emissiveIntensity: 0.8, metalness: 0.3, roughness: 0.3 }), false);
  wuerfel.position.y = 1.1; g.add(wuerfel);
  animationen.push((t) => { wuerfel.rotation.y = t * 0.8 + o.x; wuerfel.position.y = 1.1 + Math.sin(t * 2 + o.y) * 0.08; });
  return g;
}

/**
 * KASI, die Roboterkatze (Geschenk aus dem Flurfunk-Projekt, Modell: tools/blender/robokatze.py).
 * Sie streift über das Deck; wer sie anspricht, bekommt eine Salve Grammatik-Fachbegriffe.
 * Als bewegliches Objekt (dynamisch) bewegt sie die Spielschleife selbst, siehe spiel.js.
 */
function kasiBauen(szene) {
  let frei = () => true;
  const kasi = new Robokatze({ x: welt(10), z: welt(11), radius: 10, istFrei: (x, z) => frei(x, z), sprechblase: false });
  detailAuflegen(kasi.matKoerper, "metall"); // abgenutztes Metall auf „Hoch“ und „Mittel“
  szene.add(kasi.gruppe);
  return {
    def: { id: "kasi", art: "npc", name: "KASI", hinweis: "KASI ansprechen", x: 0, y: 0 },
    modell: kasi.gruppe,
    dynamisch: true,
    // Gesprächskamera: tief und seitlich, KASI vorn im Bild, die Spielfigur am Rand
    kamera(held) {
      const m = kasi.gruppe.position;
      const d = new THREE.Vector3(held.x - m.x, 0, held.z - m.z);
      if (d.lengthSq() < 0.01) d.set(0, 0, 1);
      d.normalize();
      const seite = new THREE.Vector3(d.z, 0, -d.x);
      return {
        pos: new THREE.Vector3(m.x, 0.85, m.z).addScaledVector(d, 0.8).addScaledVector(seite, 1.45),
        blick: new THREE.Vector3(m.x, 0.08, m.z).addScaledVector(d, 0.2), // tiefer zielen: KASI steht über dem Dialogfeld
      };
    },
    async aktion() {
      const text = kasi.ansprechen();
      kasi.c.timer = 1e9; // sitzen bleiben, solange das Gespräch offen ist
      ton("kasi");
      await dialog("KASI", text);
      kasi.c.timer = 1.5;
    },
    update(t, dt, spieler, tempo, istFrei) {
      frei = istFrei;
      kasi.update(dt, spieler);
    },
  };
}
