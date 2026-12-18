// Anflug-Zwischensequenzen: Beim ersten Flug zu einer Welt kommt das Shuttle aus dem Hyperraum,
// steuert die Welt an und landet. Danach geht es bei jedem Flug wie gewohnt mit einer Schwarzblende.
//
// Ablauf (etwa 15 Sekunden, mit „Überspringen“ jederzeit abzubrechen):
//   1. Hyperraum   eigene kleine Weltraum-Szene: Lichtstreifen rasen vorbei, das Shuttle in der Mitte
//   2. Austritt    Lichtblitz und Schlag, die Streifen schrumpfen zu Sternen, vorn liegt das Ziel
//   3. Anflug      die Kamera bleibt zurück, dann fliegt das Shuttle dicht an ihr vorbei aufs Ziel zu
//   4. Landung     auf der echten Karte: Das Shuttle der Karte sinkt mit Landedüsen herab, Staub wirbelt,
//                  dann steigt die Spielfigur aus und geht zum Startpunkt
// Echo (das Versteck des Endgegners) ist bedrohlicher: rote Streifen, Störsignal, Alarm, Rauschen im Bild.
//
// In spiel.js: wechseln() ruft anflugSpielen() beim ersten Besuch auf; die Weltraum-Szene zeichnet
// spiel.film, die Landung läuft über spiel.filmTakt und die Kinokamera (spiel.kino).

import * as THREE from "../../vendor/three.module.min.js";
import { shuttleBauen, gasriesenTextur, wolkenbandTextur, ringTextur } from "./kolonios3d.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { welt } from "./raster.js";
import { ton } from "../ton.js";
import { musik } from "../musik.js";
import { zustand, speichern } from "../zustand.js";
import { KARTEN } from "../welt/karten.js";

/** Die Anflüge: Titel für die Kinobalken, Farben, Kamera bei der Landung (relativ zum Shuttle). */
export const ANFLUEGE = {
  kolonios: {
    titel: "Kolonios-Gürtel", unter: "Landeplatz auf dem Punkt-Asteroiden",
    staub: [0.55, 0.54, 0.58], kamera: [9, 3.2, 12], eintritt: "#000000",
  },
  orthogon: {
    titel: "Orthogon", unter: "Wüstenplanet · Landefeld am Tempel",
    staub: [0.85, 0.72, 0.5], kamera: [10, 3.6, 12], eintritt: "#ffd9a0", atmosphaere: "#ffb070",
  },
  organon: {
    titel: "Organon", unter: "Lebender Planet · Landung in der Atemhöhle",
    staub: [0.95, 0.66, 0.7], kamera: [11, 4, 3], kameraStart: [10, 2.6, 2.4], eintritt: "#ffb0b8", atmosphaere: "#ff7a90",
  },
  echo: {
    titel: "Echo", unter: "Äußerster Mond · altes Funkarchiv",
    staub: [0.36, 0.42, 0.52], kamera: [10, 3.4, 13], eintritt: "#000000", bedrohlich: true,
  },
};

/** Muss beim Flug nach id ein Anflug gezeigt werden? (Nur beim ersten Besuch) */
export function anflugNoetig(id) {
  return Boolean(ANFLUEGE[id]) && !zustand.anfluege?.[id];
}

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));
export const bis = (fn) => new Promise((fertig) => {
  const takt = () => (fn() ? fertig() : requestAnimationFrame(takt));
  takt();
});
export const glatt = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

export function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

// ---------- Planeten und Monde ----------

/** Ein Leuchthof um einen Himmelskörper (Atmosphäre). */
export function hof(radius, farbe, staerke = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textur(lichtTextur(farbe)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: staerke, fog: false,
  }));
  s.scale.setScalar(radius * 2.9);
  return s;
}

export function kugel(radius, karte, { leucht = null, leuchtStaerke = 1, rau = 0.95 } = {}) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 32), new THREE.MeshStandardMaterial({
    map: karte, roughness: rau, metalness: 0, fog: false,
    ...(leucht ? { emissiveMap: leucht, emissive: "#ffffff", emissiveIntensity: leuchtStaerke } : {}),
  }));
}

/** Der Ringplanet Orthos (Hintergrund bei Echo, beim Andocken und im Finale). */
export function orthosPlanet(radius) {
  const [c, x] = leinwand(512, 256);
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#2a6a8a"); g.addColorStop(0.5, "#3aa0a8"); g.addColorStop(1, "#1e4a6a");
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) {
    x.fillStyle = `rgba(235,250,255,${0.1 + hash(i, 4, 7) * 0.25})`;
    x.fillRect(0, hash(i, 5, 7) * 256, 512, 2 + hash(i, 6, 7) * 8);
  }
  const gruppe = new THREE.Group();
  const p = kugel(radius, textur(c));
  p.material.emissive = new THREE.Color("#0a2030"); p.material.emissiveIntensity = 0.5;
  gruppe.add(p);
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 1.3, radius * 1.75, 96),
    new THREE.MeshBasicMaterial({ color: "#a8d8e8", transparent: true, opacity: 0.4, side: THREE.DoubleSide, fog: false, depthWrite: false }));
  ring.rotation.set(-1.2, 0.15, 0.35);
  gruppe.add(ring, hof(radius, "rgba(110,200,230,0.45)"));
  return { gruppe, planet: p };
}

/** Der Gasriese Kolonios (Hintergrund beim Anflug auf den Gürtel): dieselben braunen Wolkenbänder und Ringe wie in kolonios3d.js. */
function koloniosRiese(radius) {
  const gruppe = new THREE.Group();
  const p = kugel(radius, textur(gasriesenTextur()));
  p.material.emissive = new THREE.Color("#2a1408"); p.material.emissiveIntensity = 0.35;
  p.rotation.set(0.12, 0, -0.18);
  const wolken = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.013, 64, 32),
    new THREE.MeshBasicMaterial({ map: textur(wolkenbandTextur(), { wiederholen: true }), transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
  wolken.rotation.copy(p.rotation);
  // Ringe mit feinen Bändern und Lücken, UV radial wie im Level
  const innen = radius * 1.35, aussen = radius * 2.3;
  const ringGeo = new THREE.RingGeometry(innen, aussen, 160, 1);
  const pos = ringGeo.attributes.position, uv = ringGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - innen) / (aussen - innen), 0.5);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: textur(ringTextur()), transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false, fog: false, color: "#d8c8b0" }));
  ring.rotation.set(-1.2, 0.15, 0.35);
  gruppe.add(p, wolken, ring, hof(radius, "rgba(255,180,120,0.4)"));
  return { gruppe, planet: p };
}

/** Orthogon: Wüstenplanet mit Dünenbändern, Felsflecken und dunstiger Atmosphäre. */
function orthogonPlanet(radius) {
  const [c, x] = leinwand(1024, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#f0d6a8"); g.addColorStop(0.2, "#d9a061"); g.addColorStop(0.5, "#c98446"); g.addColorStop(0.8, "#d9a061"); g.addColorStop(1, "#f2e0c0");
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) {
    x.fillStyle = `rgba(${hash(i, 1, 3) > 0.5 ? "255,226,170" : "140,80,40"},${0.08 + hash(i, 2, 3) * 0.14})`;
    const y = hash(i, 3, 3) * 512;
    x.beginPath(); x.ellipse(hash(i, 4, 3) * 1024, y, 60 + hash(i, 5, 3) * 260, 4 + hash(i, 6, 3) * 14, 0, 0, Math.PI * 2); x.fill();
  }
  for (let i = 0; i < 26; i++) {
    x.fillStyle = `rgba(110,60,30,${0.15 + hash(i, 7, 3) * 0.2})`;
    x.beginPath(); x.arc(hash(i, 8, 3) * 1024, 80 + hash(i, 9, 3) * 350, 6 + hash(i, 10, 3) * 26, 0, Math.PI * 2); x.fill();
  }
  const gruppe = new THREE.Group();
  const p = kugel(radius, textur(c));
  gruppe.add(p, hof(radius, "rgba(255,190,120,0.55)"));
  // zwei kleine Monde
  for (const [r, pos] of [[radius * 0.08, [-radius * 1.6, radius * 0.9, radius * 0.6]], [radius * 0.05, [radius * 1.4, radius * 1.1, radius * 0.9]]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12), new THREE.MeshStandardMaterial({ color: "#a89c90", roughness: 1, fog: false }));
    m.position.set(...pos);
    gruppe.add(m);
  }
  return { gruppe, planet: p };
}

/** Organon: rosafarbener, lebender Planet mit dunklen Adern, der wie ein Herz schlägt. */
export function organonPlanet(radius) {
  // In doppelter Auflösung zeichnen (Koordinaten bleiben 1024 × 512), damit die Adern im Nahflug nicht treppig wirken
  const S = 2;
  const [c, x] = leinwand(1024 * S, 512 * S);
  x.scale(S, S);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#f2a0a8"); g.addColorStop(0.5, "#d8606e"); g.addColorStop(1, "#f0a6ae");
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = `rgba(255,200,205,${0.08 + hash(i, 1, 5) * 0.12})`;
    x.beginPath(); x.arc(hash(i, 2, 5) * 1024, hash(i, 3, 5) * 512, 20 + hash(i, 4, 5) * 70, 0, Math.PI * 2); x.fill();
  }
  // Adern: verzweigte, leicht gewundene Linien
  const [lc, lx] = leinwand(1024 * S, 512 * S);
  lx.scale(S, S);
  // Jeder Ast ist ein durchgehender Pfad: Einzelne Stücke würden sich an den Gelenken überlagern und wie Perlen aussehen
  const ader = (px, py, w, dicke, tiefe, k) => {
    let ax = px, ay = py;
    const n = 8 + Math.floor(hash(k, 1, 9) * 10);
    const punkte = [[ax, ay]], aeste = [];
    for (let i = 0; i < n; i++) {
      ax += Math.cos(w) * 14; ay += Math.sin(w) * 14;
      punkte.push([ax, ay]);
      w += (hash(k, i, 2) - 0.5) * 0.9;
      if (tiefe > 0 && hash(k, i, 4) > 0.78) aeste.push([ax, ay, w + (hash(k, i, 6) > 0.5 ? 0.9 : -0.9), dicke * 0.6, tiefe - 1, k * 7 + i]);
    }
    for (const [ctx, farbe] of [[x, "rgba(110,10,30,0.55)"], [lx, "rgba(255,90,110,0.9)"]]) {
      ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath(); punkte.forEach(([qx, qy], j) => (j ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy))); ctx.stroke();
    }
    for (const a of aeste) ader(...a);
  };
  for (let i = 0; i < 46; i++) ader(hash(i, 5, 5) * 1024, hash(i, 6, 5) * 512, hash(i, 7, 5) * Math.PI * 2, 3.2, 2, i + 1);
  const gruppe = new THREE.Group();
  const p = kugel(radius, textur(c), { leucht: textur(lc), leuchtStaerke: 0.35, rau: 0.6 });
  const h = hof(radius, "rgba(255,120,140,0.6)");
  gruppe.add(p, h);
  return { gruppe, planet: p, hof: h };
}

/** Echo: dunkler Mond voller Leiterbahnen, rot pulsierend, mit einem Strahl aus dem Archiv. */
export function echoMond(radius) {
  const [c, x] = leinwand(1024, 512);
  x.fillStyle = "#4a4d58"; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 160; i++) {
    x.fillStyle = `rgba(${hash(i, 1, 8) > 0.5 ? "96,100,112" : "30,32,40"},0.6)`;
    x.beginPath(); x.arc(hash(i, 2, 8) * 1024, hash(i, 3, 8) * 512, 3 + hash(i, 4, 8) * 22, 0, Math.PI * 2); x.fill();
  }
  const [lc, lx] = leinwand(1024, 512);
  lx.fillStyle = "#000"; lx.fillRect(0, 0, 1024, 512);
  // Leiterbahnen: rechtwinklige Pfade, meist cyan, einige rot
  for (let i = 0; i < 120; i++) {
    let px = Math.round(hash(i, 5, 8) * 64) * 16, py = 96 + Math.round(hash(i, 6, 8) * 20) * 16;
    const rot = hash(i, 7, 8) > 0.72;
    lx.strokeStyle = rot ? "rgba(255,60,50,0.95)" : "rgba(90,230,255,0.85)";
    lx.lineWidth = 2;
    lx.beginPath(); lx.moveTo(px, py);
    for (let k = 0; k < 6; k++) {
      if (hash(i, k, 9) > 0.5) px += (hash(i, k, 10) > 0.5 ? 1 : -1) * 16 * (1 + Math.floor(hash(i, k, 11) * 4));
      else py += (hash(i, k, 10) > 0.5 ? 1 : -1) * 16 * (1 + Math.floor(hash(i, k, 11) * 3));
      lx.lineTo(px, py);
    }
    lx.stroke();
    lx.fillStyle = lx.strokeStyle; lx.fillRect(px - 3, py - 3, 6, 6);
  }
  x.drawImage(lc, 0, 0); x.globalAlpha = 1;
  const gruppe = new THREE.Group();
  const p = kugel(radius, textur(c), { leucht: textur(lc), leuchtStaerke: 1.2, rau: 1 });
  const h = hof(radius, "rgba(255,40,40,0.5)");
  gruppe.add(p, h);
  // Roter Strahl aus dem Archiv ins All
  const strahl = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.012, radius * 0.03, radius * 2.4, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ff3030", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  const richtung = new THREE.Vector3(0.25, 0.9, 0.35).normalize();
  strahl.position.copy(richtung).multiplyScalar(radius * 2.15);
  strahl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), richtung);
  gruppe.add(strahl);
  const quelle = hof(radius * 0.06, "rgba(255,80,60,1)");
  quelle.position.copy(richtung).multiplyScalar(radius * 0.98);
  gruppe.add(quelle);
  // Blitze: gezackte Linien, die kurz um den Mond zucken
  const blitze = [];
  for (let i = 0; i < 4; i++) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: i % 2 ? "#ff5a4a" : "#bff4ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
    l.frustumCulled = false;
    gruppe.add(l);
    blitze.push(l);
  }
  const blitzen = (zeit) => {
    if (zeit == null) { for (const l of blitze) l.material.opacity = 0; return; }
    for (const [i, l] of blitze.entries()) {
      const takt = Math.floor(zeit * 3 + i * 1.7);
      const an = hash(takt, i, 3) > 0.55 && (zeit * 3 + i * 1.7) % 1 < 0.22;
      l.material.opacity = an ? 0.9 : 0;
      if (!an) continue;
      const a = l.geometry.attributes.position;
      const w = hash(takt, i, 5) * Math.PI * 2, v = (hash(takt, i, 6) - 0.5) * 2;
      const start = new THREE.Vector3(Math.cos(w), v, Math.sin(w)).normalize().multiplyScalar(radius * 1.02);
      const weg = new THREE.Vector3(hash(takt, i, 7) - 0.5, hash(takt, i, 8) - 0.5, hash(takt, i, 9) - 0.5).normalize().multiplyScalar(radius * 0.08);
      for (let k = 0; k < 14; k++) {
        const pkt = start.clone().addScaledVector(weg, k).add(new THREE.Vector3(hash(takt, k, 1) - 0.5, hash(takt, k, 2) - 0.5, hash(takt, k, 3) - 0.5).multiplyScalar(radius * 0.05));
        pkt.setLength(Math.max(pkt.length(), radius * 1.01));
        a.setXYZ(k, pkt.x, pkt.y, pkt.z);
      }
      a.needsUpdate = true;
    }
  };
  return { gruppe, planet: p, hof: h, strahl, quelle, blitzen };
}

/** Kolonios: Felsbrocken im Gürtel und der Punkt-Asteroid mit Landelichtern. */
function asteroidenGuertel(weg) {
  const gruppe = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i);
    v.multiplyScalar(0.75 + hash(i, 3, 3) * 0.45);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: "#8c8680", roughness: 1, flatShading: true, fog: false });
  const n = 130;
  const felsen = new THREE.InstancedMesh(geo, mat, n);
  const drehung = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const k = 0.12 + hash(i, 1, 4) * 1.05;          // wo entlang des Wegs (nicht direkt an der Kamera)
    const w = hash(i, 2, 4) * Math.PI * 2;
    const r = 9 + hash(i, 3, 4) ** 1.5 * 75;      // Abstand zur Flugbahn (nie direkt im Weg)
    p.copy(weg.start).lerp(weg.ziel, k).add(new THREE.Vector3(Math.cos(w) * r, Math.sin(w) * r * 0.45, (hash(i, 4, 4) - 0.5) * 20));
    const g = 0.6 + hash(i, 5, 4) ** 3 * 5;
    s.set(g * (0.8 + hash(i, 6, 4) * 0.5), g * (0.6 + hash(i, 7, 4) * 0.4), g);
    e.set(hash(i, 8, 4) * 6, hash(i, 9, 4) * 6, 0);
    drehung.push({ p: p.clone(), s: s.clone(), e: e.clone(), v: (hash(i, 10, 4) - 0.5) * 0.8 });
  }
  const setzen = (zeit) => {
    for (const [i, d] of drehung.entries()) {
      e.set(d.e.x + zeit * d.v, d.e.y + zeit * d.v * 0.7, 0);
      m.compose(d.p, q.setFromEuler(e), d.s);
      felsen.setMatrixAt(i, m);
    }
    felsen.instanceMatrix.needsUpdate = true;
  };
  setzen(0);
  gruppe.add(felsen);
  // Punkt-Asteroid: rund und groß, oben ein Landeplatz mit blinkenden Lichtern
  const punkt = new THREE.Mesh(new THREE.IcosahedronGeometry(26, 3), new THREE.MeshStandardMaterial({ color: "#6a6462", roughness: 1, flatShading: true, fog: false }));
  punkt.position.copy(weg.ziel).add(new THREE.Vector3(0, -30, -10));
  gruppe.add(punkt);
  const lichter = [];
  for (let i = 0; i < 8; i++) {
    const w = (i / 8) * Math.PI * 2;
    const l = hof(0.6, i % 2 ? "rgba(255,210,80,1)" : "rgba(120,230,255,1)");
    l.position.copy(punkt.position).add(new THREE.Vector3(Math.cos(w) * 7, 25.4, Math.sin(w) * 7));
    gruppe.add(l);
    lichter.push(l);
  }
  return { gruppe, setzen, lichter, punkt };
}

// ---------- Die Weltraum-Szene ----------

function raumBauen(id, a) {
  const szene = new THREE.Scene();
  szene.background = new THREE.Color("#010205");
  const weg = { start: new THREE.Vector3(0, 0, 0), ziel: new THREE.Vector3(0, 0, -260) };
  const bedrohlich = Boolean(a.bedrohlich);
  const H = bedrohlich ? 3.1 : 2.6;     // Dauer Hyperraum
  const A = bedrohlich ? 7.6 : 6.6;     // Dauer Anflug
  const dauer = H + A;

  // Sterne
  const n = 2600, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = hash(i, 1, 21) * 2 - 1, w = hash(i, 2, 21) * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(w) * s * 1800, u * 1800, Math.sin(w) * s * 1800], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sterne = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 }));
  szene.add(sterne);

  // Licht: eine ferne Sonne von links oben
  szene.add(new THREE.AmbientLight(bedrohlich ? "#5a4a60" : "#7080a0", 0.6));
  const sonneL = new THREE.DirectionalLight(bedrohlich ? "#ffd8d0" : "#fff1dc", bedrohlich ? 1.6 : 2.4);
  sonneL.position.set(-400, 220, 200);
  szene.add(sonneL);
  const sonne = { position: new THREE.Vector3(-2400, 1300, 1200) };
  const sonnenScheibe = hof(70, "rgba(255,244,220,1)");
  sonnenScheibe.position.copy(sonne.position).multiplyScalar(0.7);
  szene.add(sonnenScheibe);

  // Ziel
  let ziel = {};
  if (id === "kolonios") {
    const o = koloniosRiese(420);   // der braune Gasriese, in dessen Ring der Gürtel liegt (wie im Level)
    o.gruppe.position.set(-520, 140, -1500);
    const g = asteroidenGuertel(weg);
    szene.add(o.gruppe, g.gruppe);
    ziel = { ...g, orthos: o };
  } else if (id === "orthogon") {
    ziel = orthogonPlanet(330);
    ziel.gruppe.position.set(150, -230, -1050);
    szene.add(ziel.gruppe);
  } else if (id === "organon") {
    ziel = organonPlanet(320);
    ziel.gruppe.position.set(-140, -210, -1020);
    szene.add(ziel.gruppe);
  } else {
    const o = orthosPlanet(520);
    o.gruppe.position.set(780, 260, -2300);
    ziel = echoMond(230);
    ziel.gruppe.position.set(-80, -150, -900);
    szene.add(o.gruppe, ziel.gruppe);
    ziel.orthos = o;
  }
  ziel.gruppe.visible = false;
  if (ziel.orthos) ziel.orthos.gruppe.visible = false;

  // Shuttle (Bug nach -z) mit Triebwerksglühen
  const animationen = [];
  const shuttle = shuttleBauen(animationen);
  shuttle.children[0].rotation.y = Math.PI;
  const gluten = [-0.7, 0.7].map((x) => {
    const g = hof(0.35, "rgba(140,230,255,1)");
    g.position.set(x, 1.2, 2.75);
    shuttle.add(g);
    return g;
  });
  szene.add(shuttle);
  const plasma = hof(3.5, "rgba(255,255,255,1)"); // Farbe kommt aus a.atmosphaere
  plasma.material.opacity = 0;
  plasma.position.set(0, 1.1, -3);
  shuttle.add(plasma);

  // Hyperraum: Lichtstreifen um die Flugbahn
  const N = 340;
  const streifen = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }), N);
  streifen.frustumCulled = false;
  const sd = [];
  const farbe = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const r = 3 + hash(i, 1, 31) ** 0.7 * 46;
    sd.push({ w: hash(i, 2, 31) * Math.PI * 2, r, z: -620 + hash(i, 3, 31) * 650, l: 18 + hash(i, 4, 31) * 70, d: 0.09 + hash(i, 5, 31) * 0.16 });
    const k = hash(i, 6, 31);
    farbe.set(k < 0.5 ? "#9fe6ff" : k < 0.85 ? "#ffffff" : "#c0a8ff");
    streifen.setColorAt(i, farbe);
  }
  szene.add(streifen);
  const tunnel = hof(90, "rgba(120,210,255,1)");
  tunnel.position.set(0, 0, -420);
  szene.add(tunnel);

  const mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  const shuttleBei = (zeit) => {
    if (zeit < H) return weg.start.clone();
    const tau = zeit - H;
    const strecke = 13 * tau + 95 * 1.15 * (1 - Math.exp(-tau / 1.15));
    return weg.start.clone().lerp(weg.ziel, strecke / 260);
  };

  const kamPos = new THREE.Vector3(2.6, 1.3, 7.5), kamBlick = new THREE.Vector3(0, 0.6, -8);
  const vorbei = shuttleBei(H + 3.9).add(new THREE.Vector3(-10, 2.8, -3));

  const film = {
    szene, dauer, H, sonne, zeit: 0, stoerung: 0, alarmRot: 0, blitz: 0,
    bild(dt, t, kamera) {
      const z = (film.zeit += dt);
      for (const f of animationen) f(t, dt);
      const imRaum = z < H;
      // Shuttle
      const sp = shuttleBei(z);
      const zittern = bedrohlich ? (imRaum ? 0.05 + glatt((z - H + 0.9) / 0.9) * 0.12 : 0.1) : imRaum ? 0.035 : 0.01;
      shuttle.position.copy(sp).add(new THREE.Vector3(Math.sin(t * 13) * zittern, Math.sin(t * 9.7) * zittern + Math.sin(t * 1.3) * 0.15, 0));
      shuttle.rotation.z = Math.sin(t * 1.1) * 0.06 + (bedrohlich ? Math.sin(t * 17) * zittern * 0.4 : 0);
      for (const g of gluten) g.scale.setScalar((imRaum ? 1.6 : 1.2) * (0.9 + Math.sin(t * 31) * 0.1));

      // Hyperraumstreifen: rasen vorbei, schrumpfen beim Austritt zu Punkten
      const nachAustritt = z - H;
      const streck = imRaum ? 1 : Math.max(0, 1 - nachAustritt / 0.35);
      streifen.visible = streck > 0.001;
      tunnel.visible = streifen.visible;
      tunnel.material.opacity = streck * (0.55 + Math.sin(t * 7) * 0.1);
      if (streifen.visible) {
        const tempo = imRaum ? 520 : 520 * streck;
        const rot = bedrohlich ? glatt((z - (H - 1.2)) / 1.0) : 0;
        for (const [i, d] of sd.entries()) {
          d.z += tempo * dt;
          if (d.z > 40) d.z -= 660;
          const ruck = bedrohlich && rot > 0 && hash(i, Math.floor(t * 14), 2) > 0.93 ? (hash(i, 1, Math.floor(t * 14)) - 0.5) * 6 : 0;
          pv.set(Math.cos(d.w) * d.r + ruck, Math.sin(d.w) * d.r, d.z);
          sv.set(d.d, d.d, Math.max(0.05, d.l * streck));
          mtx.compose(pv, qq, sv);
          streifen.setMatrixAt(i, mtx);
          if (rot > 0 && i % 2 === 0) { farbe.set("#9fe6ff").lerp(new THREE.Color("#ff3a30"), rot); streifen.setColorAt(i, farbe); }
        }
        streifen.instanceMatrix.needsUpdate = true;
        if (streifen.instanceColor) streifen.instanceColor.needsUpdate = true;
      }
      sterne.material.opacity = imRaum ? 0.15 : Math.min(1, 0.15 + nachAustritt * 2);
      ziel.gruppe.visible = !imRaum;
      if (ziel.orthos) ziel.orthos.gruppe.visible = !imRaum;

      // Ziel lebt
      ziel.planet && (ziel.planet.rotation.y = t * 0.012);
      if (ziel.setzen) ziel.setzen(t);
      if (ziel.lichter) ziel.lichter.forEach((l, i) => { l.material.opacity = Math.sin(t * 5 + i * 0.8) > 0 ? 1 : 0.15; });
      if (id === "organon") {
        const takt = (t * 1.1) % 1;
        const schlag = Math.exp(-((takt - 0.05) ** 2) / 0.002) + 0.6 * Math.exp(-((takt - 0.28) ** 2) / 0.002);
        ziel.planet.scale.setScalar(1 + schlag * 0.012);
        ziel.hof.material.opacity = 0.75 + schlag * 0.35;
        if (!imRaum && Math.floor(t * 1.1) !== film.letzterSchlag) { film.letzterSchlag = Math.floor(t * 1.1); ton("herzschlag"); }
      }
      if (id === "echo") {
        const puls = 0.5 + 0.5 * Math.sin(t * 2.6);
        ziel.hof.material.opacity = 0.55 + puls * 0.45;
        ziel.strahl.material.opacity = 0.35 + puls * 0.4 + (hash(Math.floor(t * 20), 1, 1) > 0.9 ? 0.3 : 0);
        ziel.quelle.scale.setScalar(ziel.quelle.userData.s ??= ziel.quelle.scale.x).multiplyScalar(1 + puls * 0.6);
        ziel.blitzen(t);
      }

      // Plasma beim Eintritt in die Atmosphäre (letzte Sekunden)
      const eintritt = a.atmosphaere ? glatt((z - (dauer - 1.8)) / 1.4) : 0;
      plasma.material.color.set(a.atmosphaere ?? "#ffffff");
      plasma.material.opacity = eintritt;
      plasma.scale.setScalar(4 + eintritt * 6 + Math.sin(t * 40) * 0.4);

      // Kamera: 1. hinter dem Shuttle im Hyperraum, 2. bleibt beim Austritt zurück, 3. Vorbeiflug
      let wackeln = imRaum ? 0.03 : Math.max(0, 0.25 - nachAustritt * 0.25);
      if (bedrohlich) wackeln += 0.06 + (imRaum ? glatt((z - H + 1) / 1) * 0.15 : 0.04);
      if (z < H + 1.9) {
        kamPos.set(2.6, 1.3, 7.5).add(imRaum ? weg.start : new THREE.Vector3(0, 0, -nachAustritt * 4));
        kamBlick.lerp(shuttle.position.clone().add(new THREE.Vector3(0, 0.6, imRaum ? -8 : 0)), imRaum ? 1 : 1 - Math.exp(-dt * 6));
        kamera.fov = imRaum ? 78 - Math.sin(Math.min(1, z / H) * Math.PI) * 4 : 60;
      } else {
        const k = z - (H + 1.9);
        kamPos.copy(vorbei).add(new THREE.Vector3(0.6 * k, 0.15 * k, -0.4 * k));
        kamBlick.lerp(shuttle.position.clone().add(new THREE.Vector3(0, 0.8, 0)), k < 0.05 ? 1 : 1 - Math.exp(-dt * 5));
        kamera.fov = 50;
      }
      kamera.updateProjectionMatrix();
      kamera.position.copy(kamPos).add(new THREE.Vector3(Math.sin(t * 37) * wackeln, Math.sin(t * 29) * wackeln, 0));
      kamera.lookAt(kamBlick);

      // Für die Bild-Effekte (Echo)
      film.stoerung = bedrohlich ? (imRaum ? glatt((z - H + 1.2) / 0.8) * 0.3 : 0.07 + 0.05 * Math.sin(t * 5) + (hash(Math.floor(t * 9), 2, 2) > 0.85 ? 0.14 : 0)) : 0;
      film.alarmRot = bedrohlich && !imRaum ? 0.5 + 0.5 * Math.sin(t * 5.2) : 0;
    },
    entsorgen() {
      szene.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [o.material].flat()) { if (!m) continue; m.map?.dispose?.(); m.emissiveMap?.dispose?.(); m.dispose?.(); }
      });
    },
  };
  return film;
}

// ---------- Kinobalken, Titel, Überspringen, Störsignal ----------

export function oberflaecheBauen(a, ueberspringen) {
  const ebene = document.createElement("div");
  ebene.className = "film-ebene" + (a.bedrohlich ? " bedrohlich" : "");
  ebene.innerHTML = `
    <canvas class="film-rauschen" width="200" height="112" aria-hidden="true"></canvas>
    <div class="film-alarm" aria-hidden="true"></div>
    <div class="film-oben kein-weltwort"><span class="film-status"></span></div>
    <div class="film-titel kein-weltwort"><span class="film-ort"></span><span class="film-unter"></span></div>
    <button type="button" class="film-weiter" data-stumm="1">Überspringen ▸</button>`;
  ebene.querySelector(".film-ort").textContent = a.titel;
  ebene.querySelector(".film-unter").textContent = a.unter;
  ebene.querySelector(".film-weiter").addEventListener("click", ueberspringen);
  document.getElementById("buehne").append(ebene);
  const taste = (ev) => {
    if (["Escape", "Enter", " "].includes(ev.key)) { ev.preventDefault(); ev.stopPropagation(); ueberspringen(); }
  };
  document.addEventListener("keydown", taste, true);
  // Rauschen (Echo): grobes Pixelrauschen, mehrmals pro Sekunde neu
  const rauschen = ebene.querySelector(".film-rauschen");
  const rx = rauschen.getContext("2d");
  const daten = rx.createImageData(200, 112);
  let rauschUhr = null;
  if (a.bedrohlich || a.rauschen) {
    rauschUhr = setInterval(() => {
      const d = daten.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() * 255;
        d[i] = v; d[i + 1] = v * 0.92; d[i + 2] = v; d[i + 3] = 255;
      }
      // waagrechte Störstreifen
      for (let s = 0; s < 3; s++) {
        const y = Math.floor(Math.random() * 112);
        for (let x = 0; x < 200; x++) { const i = (y * 200 + x) * 4; d[i] = 255; d[i + 1] = 60; d[i + 2] = 50; }
      }
      rx.putImageData(daten, 0, 0);
    }, 70);
  }
  const status = ebene.querySelector(".film-status");
  return {
    status(text, warnung = false) { status.textContent = text; status.classList.toggle("warnung", warnung); },
    titel(an) { ebene.classList.toggle("titel-an", an); },
    ort(titel, unter = "") { ebene.querySelector(".film-ort").textContent = titel; ebene.querySelector(".film-unter").textContent = unter; },
    ebene,
    stoerung(wert, rot) {
      rauschen.style.opacity = String(Math.min(0.32, wert));
      ebene.style.setProperty("--alarm", String(rot));
    },
    blitz(farbe) {
      const b = document.createElement("div");
      b.className = "film-blitz";
      b.style.background = farbe;
      ebene.append(b);
      setTimeout(() => b.remove(), 900);
    },
    entfernen() {
      clearInterval(rauschUhr);
      document.removeEventListener("keydown", taste, true);
      ebene.classList.add("aus");
      setTimeout(() => ebene.remove(), 700);
    },
  };
}

// ---------- Die Landung auf der Karte ----------

function landungVorbereiten(spiel, a, spawn) {
  const karte = spiel.karte;
  const obj = karte.objekte.find((o) => o.def.id === "shuttle");
  const held = spiel.held.gruppe;
  const [sx, sy] = karte.def.spawns[spawn] ?? karte.def.spawns.start;
  const zielHeld = new THREE.Vector3(welt(sx), held.position.y, welt(sy));
  if (!obj) return { fertig: true, takt() {}, sofortEnde() {} };
  const modell = obj.modell;
  const ruhe = modell.position.clone();
  const ruheDrehung = modell.rotation.y;
  const inneres = modell.children[0];
  const DAUER = 5.4, HOEHE = 34;

  // Landedüsen: zwei Flammenkegel unter dem Rumpf und ein Licht, das den Boden anstrahlt
  const duesen = new THREE.Group();
  const flammeMat = new THREE.MeshBasicMaterial({ color: a.bedrohlich ? "#ffb0a0" : "#9fe8ff", transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.6, 14, 1, true), flammeMat);
    f.rotation.x = Math.PI; // Spitze nach unten
    f.position.set(s * 1.0, -0.9, 0.2);
    duesen.add(f);
    const k = hof(0.9, "rgba(170,235,255,1)");
    k.position.set(s * 1.0, 0.25, 0.2);
    duesen.add(k);
  }
  inneres.add(duesen);
  // Lichtschein der Düsen auf dem Boden (eine flache Leuchtscheibe statt einer Lampe:
  // eine zusätzliche Lampe würde alle Materialien der Karte neu übersetzen lassen und kurz ruckeln)
  const schein = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({
    map: textur(lichtTextur(a.bedrohlich ? "rgba(255,120,100,1)" : "rgba(140,225,255,1)")),
    transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }));
  schein.rotation.x = -Math.PI / 2;
  schein.position.set(ruhe.x, ruhe.y + 0.06, ruhe.z);
  karte.szene.add(schein);

  const kamVersatz = new THREE.Vector3(...a.kamera);
  const kamStart = a.kameraStart ? ruhe.clone().add(new THREE.Vector3(...a.kameraStart))
    : ruhe.clone().add(kamVersatz.clone().multiplyScalar(1.25)).add(new THREE.Vector3(0, -1.2, 0));
  const kamEnde = ruhe.clone().add(kamVersatz);
  // Auf Echo liegt der Landeplatz auf einem Sockel: die Kamera nie unter den Boden
  kamStart.y = Math.max(kamStart.y, ruhe.y + 1.4);
  const blickStart = ruhe.clone().add(new THREE.Vector3(0, HOEHE * 0.6, 0));

  held.visible = false;
  spiel.heldVersteckt = true; // sonst schaltet action.js die Figur jedes Bild wieder ein
  modell.position.y = ruhe.y + HOEHE;
  spiel.kamera.position.copy(kamStart);
  spiel.blickPunkt = blickStart.clone();
  spiel.kino = { pos: kamStart.clone(), blick: blickStart.clone(), direkt: true };

  const ablauf = {
    zeit: 0, fertig: false, aufgesetzt: false, ausgestiegen: false,
    takt(dt, t) {
      const z = (ablauf.zeit += dt);
      const k = Math.min(1, z / DAUER);
      const h = (1 - k) ** 2.4;                       // schnell herab, sanft aufsetzen
      modell.position.y = ruhe.y + HOEHE * h;
      modell.position.x = ruhe.x + Math.sin(z * 1.3) * 0.5 * h;
      modell.rotation.y = ruheDrehung + 0.9 * h;
      modell.rotation.z = Math.sin(z * 2.1) * 0.08 * h;
      const schub = z < DAUER + 0.25 ? 1 : Math.max(0, 1 - (z - DAUER - 0.25) * 2.5);
      duesen.visible = schub > 0.01;
      duesen.scale.set(1, (0.75 + h * 0.6) * (0.9 + Math.sin(t * 43) * 0.1) * schub, 1);
      flammeMat.opacity = 0.75 * schub;
      const tief = 1 - Math.min(1, (modell.position.y - ruhe.y) / 14);
      schein.material.opacity = 0.75 * schub * tief * (0.85 + Math.sin(t * 37) * 0.15);
      // Staub, sobald das Shuttle nah am Boden ist
      const naehe = 1 - Math.min(1, (modell.position.y - ruhe.y) / 9);
      if (naehe > 0 && schub > 0.2 && karte.effekte.rauch) {
        const menge = Math.ceil(naehe * 4 * (karte.effekte.menge ?? 1));
        for (let i = 0; i < menge; i++) {
          const w = Math.random() * Math.PI * 2;
          const p = new THREE.Vector3(ruhe.x + Math.cos(w) * 1.2, ruhe.y + 0.1, ruhe.z + Math.sin(w) * 1.2);
          const v = new THREE.Vector3(Math.cos(w) * (2.5 + Math.random() * 2.5) * naehe, 0.15 + Math.random() * 0.5, Math.sin(w) * (2.5 + Math.random() * 2.5) * naehe);
          karte.effekte.rauch.aussenden(p, v, { farbe: a.staub, groesse: 0.7 + Math.random() * 0.8, dauer: 1.1 + Math.random() * 0.8, schwer: 0, wachsen: 2.2 });
        }
      }
      if (!ablauf.aufgesetzt && z >= DAUER) {
        ablauf.aufgesetzt = true;
        modell.position.copy(ruhe); modell.rotation.set(0, ruheDrehung, 0);
        ton("aufsetzen");
        spiel.wackelnBis = performance.now() + 350;
      }
      // Kamera: von unten hinauf, dann sanft heran
      const kk = glatt(z / (DAUER + 1));
      spiel.kino.pos.copy(kamStart).lerp(kamEnde, kk);
      spiel.kino.blick.copy(modell.position).add(new THREE.Vector3(0, 1.1, 0));
      // Aussteigen: Die Spielfigur kommt neben dem Shuttle hervor und geht zum Startpunkt
      if (!ablauf.ausgestiegen && z >= DAUER + 0.9) {
        ablauf.ausgestiegen = true;
        const raus = ruhe.clone().lerp(zielHeld, 0.35);
        raus.y = zielHeld.y;
        held.position.copy(raus);
        held.visible = true;
        spiel.heldVersteckt = false;
        spiel.skriptLauf = { punkt: zielHeld.clone(), fertig: () => {}, zeit: 0, fest: 0 };
      }
      if (z >= DAUER + 2.8) ablauf.fertig = true;
    },
    sofortEnde() {
      modell.position.copy(ruhe); modell.rotation.set(0, ruheDrehung, 0);
      held.position.copy(zielHeld);
      held.visible = true;
      spiel.heldVersteckt = false;
      spiel.skriptLauf = null;
      ablauf.fertig = true;
    },
    aufraeumen() {
      inneres.remove(duesen);
      karte.szene.remove(schein);
      schein.geometry.dispose(); schein.material.map.dispose(); schein.material.dispose();
      duesen.traverse((o) => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); });
      held.visible = true;
      spiel.heldVersteckt = false;
    },
  };
  return ablauf;
}

// ---------- Gesamtablauf ----------

/**
 * Spielt den Anflug auf die Welt id und setzt danach die Karte (statt der normalen Schwarzblende).
 * spiel: die Spiel3D-Instanz, die karteSetzen(id, spawn) anbietet.
 */
export async function anflugSpielen(spiel, id, spawn) {
  const a = ANFLUEGE[id];
  const kamera = spiel.kamera;
  const fovVorher = kamera.fov, fernVorher = kamera.far;
  let abbruch = false;
  const ui = oberflaecheBauen(a, () => { abbruch = true; });
  spiel.blende.classList.add("an");
  document.body.classList.add("kino", "film");
  await pause(450);

  const def = KARTEN[id];
  musik((typeof def.musik === "function" ? def.musik(zustand) : def.musik) ?? null);

  // 1.–3. Hyperraum, Austritt, Anflug
  const raum = raumBauen(id, a);
  kamera.far = 9000; // Planeten und Sterne liegen weit draußen
  spiel.film = raum;
  ton("hyperraum");
  ui.status(a.bedrohlich ? "Hyperraumsprung · Ziel: Echo" : `Hyperraumsprung · Ziel: ${a.titel}`);
  await pause(80);
  spiel.blende.classList.remove("an");
  let ausgetreten = false, titel = false;
  await bis(() => {
    if (abbruch) return true;
    if (!ausgetreten && raum.zeit >= raum.H) {
      ausgetreten = true;
      ton("austritt");
      ui.blitz(a.bedrohlich ? "rgba(255,60,50,.85)" : "rgba(235,250,255,.95)");
      if (a.bedrohlich) { ton("alarm"); ui.status("⚠ Störsignal · Quelle: Echo · Schilde instabil", true); }
      else ui.status("Austritt aus dem Hyperraum · Anflug");
    }
    if (!titel && raum.zeit >= raum.H + 1.4) { titel = true; ui.titel(true); }
    ui.stoerung(raum.stoerung, raum.alarmRot);
    return raum.zeit >= raum.dauer;
  });

  // Übergang zur Karte: Eintritt in die Atmosphäre (hell) oder Schwarzblende
  spiel.blende.style.background = abbruch ? "" : a.eintritt;
  spiel.blende.classList.add("an");
  await pause(abbruch ? 300 : 520);
  spiel.film = null;
  raum.entsorgen();
  kamera.fov = fovVorher;
  kamera.far = fernVorher;
  kamera.updateProjectionMatrix();
  ui.stoerung(a.bedrohlich ? 0.08 : 0, a.bedrohlich ? 0.25 : 0);
  spiel.karteSetzen(id, spawn, { still: true });

  // 4. Landung
  const landung = landungVorbereiten(spiel, a, spawn);
  if (abbruch) landung.sofortEnde();
  else {
    ui.status(a.bedrohlich ? "Notlandung · Funkarchiv Echo" : "Landeanflug");
    ton("triebwerk");
  }
  spiel.filmTakt = (dt, t) => landung.takt(dt, t);
  spiel.landung = landung; // für Tests
  await pause(120);
  spiel.blende.classList.remove("an");
  setTimeout(() => { spiel.blende.style.background = ""; }, 500);
  let gemeldet = false;
  await bis(() => {
    if (abbruch && !landung.fertig) landung.sofortEnde();
    if (landung.aufgesetzt && !gemeldet) { gemeldet = true; ui.status(a.bedrohlich ? "Gelandet · Kontakt zur Station gestört" : "Gelandet"); }
    return landung.fertig;
  });

  // Fertig: Steuerung zurück
  spiel.filmTakt = null;
  spiel.landung = null;
  landung.aufraeumen();
  spiel.kino = null;
  spiel.skriptLauf = null;
  ui.titel(false);
  ui.entfernen();
  document.body.classList.remove("kino", "film");
  zustand.anfluege = { ...(zustand.anfluege ?? {}), [id]: true };
  speichern();
}
