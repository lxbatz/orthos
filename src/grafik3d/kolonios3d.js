// Der Kolonios-Gürtel: Man steht im Ring eines Gasriesen. Die begehbaren Asteroiden haben die Form
// von Satzzeichen (Punkt, Komma, Fragezeichen, Doppelpunkt, Ausrufezeichen) und sind durch
// Laserbrücken verbunden. Im Hintergrund: der Gasriese, die Ringebene aus unzähligen Brocken
// und schwebende Felsformationen, die ebenfalls wie Satzzeichen aussehen.
//
// Rasterzeichen siehe welt/kolonios_layout.js.
// Objekte mit eigenem Modell (objektModell): art "bruecke" (Laserbrücke), bild "shuttle", bild "terminal",
// bild "boss_rauschkern" (Endgegner).

import * as THREE from "../../vendor/three.module.min.js";
import { Teile, KUGEL, KUGEL_K, ZYL, KASTEN, KEGEL, KAPSEL } from "./figuren.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { E, welt } from "./raster.js";
import { ASTEROIDEN, BLOCKIERT, HINDERNIS, teilMass } from "../welt/kolonios_layout.js";

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

// ---------- Texturen ----------

/** Regolith: grau-brauner Staub mit Kratern und hellen Körnern. */
function regolithTextur() {
  const [c, x] = leinwand(256, 256);
  x.fillStyle = "#5e5a62"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const h = hash(i, 1, 31);
    x.fillStyle = h > 0.7 ? "rgba(190,180,170,0.35)" : h > 0.35 ? "rgba(40,36,44,0.35)" : "rgba(120,110,100,0.4)";
    x.fillRect(hash(i, 2, 31) * 256, hash(i, 3, 31) * 256, 1 + hash(i, 4, 31) * 3, 1 + hash(i, 5, 31) * 3);
  }
  for (let i = 0; i < 14; i++) {
    const cx = hash(i, 6, 31) * 256, cy = hash(i, 7, 31) * 256, r = 6 + hash(i, 8, 31) * 18;
    const g = x.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.2, cx, cy, r);
    g.addColorStop(0, "rgba(30,26,34,0.45)"); g.addColorStop(0.75, "rgba(40,36,44,0.2)"); g.addColorStop(0.9, "rgba(170,160,150,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  }
  return c;
}

/** Gasriese: Wolkenbänder in Ocker, Creme und Rostbraun mit einem großen Sturm. */
/** Wolkenbänder des Gasriesen: helle, unscharfe Streifen auf durchsichtigem Grund. */
function wolkenbandTextur() {
  const [c, x] = leinwand(512, 256);
  x.clearRect(0, 0, 512, 256);
  for (let k = 0; k < 260; k++) {
    const y = hash(k, 1, 43) * 256, l = 40 + hash(k, 2, 43) * 200, d = 1 + hash(k, 3, 43) * 4;
    x.fillStyle = `rgba(${hash(k, 4, 43) > 0.4 ? "255,236,210" : "150,80,50"},${0.12 + hash(k, 5, 43) * 0.25})`;
    x.fillRect(hash(k, 6, 43) * 512, y, l, d);
  }
  return c;
}

function gasriesenTextur() {
  const [c, x] = leinwand(512, 256);
  const farben = ["#c8915a", "#e8d2a8", "#b0683a", "#d8b07a", "#8a4a2e", "#f0dcb8", "#c07a48", "#a85a36"];
  let y = 0, i = 0;
  while (y < 256) {
    const h = 6 + hash(i, 1, 41) * 22;
    x.fillStyle = farben[i % farben.length];
    x.fillRect(0, y, 512, h + 1);
    y += h; i++;
  }
  // Verwirbelungen
  for (let k = 0; k < 900; k++) {
    const yy = hash(k, 2, 41) * 256;
    x.fillStyle = `rgba(${hash(k, 3, 41) > 0.5 ? "255,240,220" : "90,40,20"},${0.08 + hash(k, 4, 41) * 0.12})`;
    x.fillRect(hash(k, 5, 41) * 512, yy, 20 + hash(k, 6, 41) * 80, 1 + hash(k, 7, 41) * 2);
  }
  // Der Sturm
  const g = x.createRadialGradient(330, 168, 2, 330, 168, 26);
  g.addColorStop(0, "#f4e0c0"); g.addColorStop(0.4, "#c85a30"); g.addColorStop(0.8, "rgba(160,70,40,0.6)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.save(); x.translate(330, 168); x.scale(1.8, 0.7); x.translate(-330, -168);
  x.fillStyle = g; x.beginPath(); x.arc(330, 168, 26, 0, Math.PI * 2); x.fill();
  x.restore();
  return c;
}

/** Ring: viele feine Bänder mit Lücken (Alphakanal). */
function ringTextur() {
  const [c, x] = leinwand(1024, 4);
  for (let i = 0; i < 1024; i++) {
    const u = i / 1024;
    const dichte = (0.35 + 0.65 * hash(Math.floor(i / 5), 1, 43)) * (u < 0.08 || u > 0.94 ? 0.2 : 1) * (Math.abs(u - 0.62) < 0.02 ? 0.05 : 1);
    const hell = 170 + hash(i, 2, 43) * 60;
    x.fillStyle = `rgba(${hell},${hell * 0.92},${hell * 0.82},${dichte * 0.75})`;
    x.fillRect(i, 0, 1, 4);
  }
  return c;
}

/** Gitter für die Laserbrücken: helle Kanten, feine Querlinien. */
function brueckenTextur() {
  const [c, x] = leinwand(64, 64);
  x.fillStyle = "rgba(60,200,230,0.18)"; x.fillRect(0, 0, 64, 64);
  x.fillStyle = "rgba(140,240,255,0.9)";
  x.fillRect(0, 0, 3, 64); x.fillRect(61, 0, 3, 64);
  x.fillStyle = "rgba(140,240,255,0.45)";
  x.fillRect(0, 0, 64, 2); x.fillRect(31, 0, 2, 64);
  return c;
}

/** Markierung des Landeplatzes. */
function landeplatzTextur() {
  const [c, x] = leinwand(256, 256);
  x.strokeStyle = "rgba(255,210,80,0.9)"; x.lineWidth = 6;
  x.beginPath(); x.arc(128, 128, 110, 0, Math.PI * 2); x.stroke();
  x.setLineDash([18, 14]); x.lineWidth = 4;
  x.beginPath(); x.arc(128, 128, 88, 0, Math.PI * 2); x.stroke();
  x.setLineDash([]);
  x.fillStyle = "rgba(255,210,80,0.85)";
  x.fillRect(80, 70, 18, 116); x.fillRect(158, 70, 18, 116); x.fillRect(80, 119, 96, 18);
  return c;
}

// ---------- Formen ----------

/** Geglättete Mittellinie (Catmull-Rom) in gleichmäßigen Schritten. */
function mittellinie(punkte, schritt = 0.4) {
  const kurve = new THREE.CatmullRomCurve3(punkte.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
  const n = Math.max(4, Math.ceil(kurve.getLength() / schritt));
  return kurve.getSpacedPoints(n).map((p) => new THREE.Vector2(p.x, p.y));
}

/**
 * Umriss eines Bandes (Schweif, Balken, Haken) mit verlaufendem Radius und runden Enden.
 * punkte: Mittellinie [[x, y], …], r0/r1: Radius am Anfang und am Ende. Liefert Vector2-Punkte.
 */
function bandUmriss(punkte, r0, r1, schritt = 0.4) {
  const m = mittellinie(punkte, schritt);
  const n = m.length;
  const radius = (i) => r0 + (r1 - r0) * (i / (n - 1));
  const normale = (i) => {
    const a = m[Math.max(0, i - 1)], b = m[Math.min(n - 1, i + 1)];
    const d = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    return new THREE.Vector2(-d.y, d.x);
  };
  const links = [], rechts = [];
  for (let i = 0; i < n; i++) {
    const nn = normale(i), r = radius(i);
    links.push(new THREE.Vector2(m[i].x + nn.x * r, m[i].y + nn.y * r));
    rechts.push(new THREE.Vector2(m[i].x - nn.x * r, m[i].y - nn.y * r));
  }
  const kappe = (mitte, von, r, gegen) => {
    const a0 = Math.atan2(von.y - mitte.y, von.x - mitte.x);
    const out = [];
    for (let k = 1; k < 8; k++) { const a = a0 + (gegen ? -1 : 1) * (k / 8) * Math.PI; out.push(new THREE.Vector2(mitte.x + Math.cos(a) * r, mitte.y + Math.sin(a) * r)); }
    return out;
  };
  // links vorwärts, Endkappe, rechts rückwärts, Anfangskappe
  const endKappe = kappe(m[n - 1], links[n - 1], radius(n - 1), true);
  const anfKappe = kappe(m[0], rechts[0], radius(0), true);
  return [...links, ...endKappe, ...rechts.reverse(), ...anfKappe];
}

function kreisUmriss(cx, cy, r, n = 48, rauh = 0, saat = 0) {
  return Array.from({ length: n }, (_, k) => {
    const w = (k / n) * Math.PI * 2;
    const f = 1 + (rauh ? (hash(k, 1, saat) - 0.5) * rauh : 0);
    return new THREE.Vector2(cx + Math.cos(w) * r * f, cy + Math.sin(w) * r * f);
  });
}

/** Felskörper unter einem Umriss: Ringe, die nach unten schmaler werden (wie die Inseln in Eldoria). */
function felsGeometrie(randPunkte, tiefe, saat, farben = ["#4a4450", "#5e5866", "#3a3542"]) {
  const ringe = 6, n = randPunkte.length;
  const pos = [], col = [], idx = [];
  const cx = randPunkte.reduce((s, p) => s + p.x, 0) / n, cz = randPunkte.reduce((s, p) => s + p.y, 0) / n;
  const farbe = new THREE.Color();
  for (let k = 0; k <= ringe; k++) {
    const t = k / ringe;
    const f = 1 - Math.pow(t, 1.4) * 0.94;
    const y = -0.45 - t * tiefe;
    for (let i = 0; i < n; i++) {
      const p = randPunkte[i];
      const z = k === 0 ? 1 : 1 + (hash(i, k, saat) - 0.5) * 0.28;
      pos.push(cx + (p.x - cx) * f * z, y + (k ? (hash(i, k, saat + 1) - 0.5) * tiefe * 0.1 : 0), cz + (p.y - cz) * f * z);
      farbe.set(t < 0.15 ? farben[0] : t < 0.55 ? farben[1] : farben[2]);
      const hell = 0.8 + hash(i, k, saat + 2) * 0.35;
      col.push(farbe.r * hell, farbe.g * hell, farbe.b * hell);
    }
  }
  pos.push(cx, -0.45 - tiefe * 1.15, cz);
  col.push(0.15, 0.14, 0.18);
  for (let k = 0; k < ringe; k++) for (let i = 0; i < n; i++) {
    const a = k * n + i, b = k * n + (i + 1) % n, c = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n;
    idx.push(a, b, c, b, d, c);
  }
  const spitze = (ringe + 1) * n;
  for (let i = 0; i < n; i++) idx.push(ringe * n + i, ringe * n + (i + 1) % n, spitze);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const o = g.toNonIndexed();
  o.computeVertexNormals();
  return o;
}

const felsMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });

/** Verbeult eine Geometrie wie Gestein (gleiche Positionen bekommen dieselbe Verschiebung, also keine Risse). */
function verbeulen(geo, staerke, saat) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = [Math.round(x * 4), Math.round(y * 4), Math.round(z * 4)];
    pos.setXYZ(i, x + (hash(k[0], k[1] + k[2] * 7, saat) - 0.5) * staerke, y + (hash(k[1], k[2] + k[0] * 5, saat + 1) - 0.5) * staerke, z + (hash(k[2], k[0] + k[1] * 3, saat + 2) - 0.5) * staerke);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- Satzzeichen als Felsformationen ----------

/** 2D-Formen der Satzzeichen (Einheit: Punktradius = 1). Liefert eine Liste von Umrissen. */
function zeichenUmrisse(zeichen) {
  const punkt = (x, y, r = 1) => kreisUmriss(x, y, r, 20);
  const komma = (x, y, s = 1) => [punkt(x, y, s), bandUmriss([[x + 0.55 * s, y - 0.5 * s], [x + 0.6 * s, y - 1.3 * s], [x + 0.1 * s, y - 2.1 * s], [x - 0.6 * s, y - 2.6 * s]], 0.62 * s, 0.18 * s, 0.25)];
  switch (zeichen) {
    case ".": return [punkt(0, 0)];
    case ",": return komma(0, 0);
    case ":": return [punkt(0, 0), punkt(0, 3.4)];
    case ";": return [...komma(0, 0), punkt(0, 3.4)];
    case "!": return [punkt(0, 0), bandUmriss([[0, 2.2], [0, 7]], 0.6, 1.1, 0.3)];
    case "?": return [punkt(0, 0), bandUmriss([[0, 2.1], [0, 2.9], [0.9, 3.9], [1.8, 5], [1.4, 6.4], [0, 7], [-1.4, 6.6], [-1.9, 5.6]], 0.6, 0.62, 0.3)];
    case "„": return [...komma(-0.8, 0, 0.8), ...komma(1.2, 0, 0.8)];
    case "“": return [...komma(-0.8, 0, 0.8), ...komma(1.2, 0, 0.8)].map((u) => u.map((p) => new THREE.Vector2(-p.x, -p.y)));
    default: return [punkt(0, 0)];
  }
}

/** Baut eine Felsformation in Form eines Satzzeichens. */
function zeichenFelsBauen(zeichen, groesse, saat, material, kristallFarbe) {
  const g = new THREE.Group();
  zeichenUmrisse(zeichen).forEach((umriss, i) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(umriss), { depth: 1.1 + i * 0.12, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.28, bevelSegments: 2, curveSegments: 6 });
    geo.translate(0, 0, -0.55 - i * 0.06);
    const m = new THREE.Mesh(verbeulen(geo, 0.22, saat + i), material);
    g.add(m);
  });
  // ein paar leuchtende Kristalle in den Spalten
  if (kristallFarbe) {
    const t = new Teile();
    for (let k = 0; k < 4; k++) {
      const u = zeichenUmrisse(zeichen)[0];
      const p = u[Math.floor(hash(k, 1, saat) * u.length)];
      t.add(KEGEL(5), kristallFarbe, [p.x * 0.9, p.y * 0.9, 0.6 * (hash(k, 2, saat) > 0.5 ? 1 : -1)], [hash(k, 3, saat) * 2, 0, hash(k, 4, saat) * 2], [0.18, 0.7, 0.18], { art: "leucht" });
    }
    t.in(g, { schatten: false });
  }
  g.scale.setScalar(groesse);
  return g;
}

// ---------- Hintergrund ----------

function himmelBauen(szene, mitte, animationen, qualitaet) {
  // Sterne
  const n = 2200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const u = hash(i, 1, 51) * 2 - 1, w = hash(i, 2, 51) * Math.PI * 2, r = 780;
    const s = Math.sqrt(1 - u * u);
    pos.set([mitte.x + Math.cos(w) * s * r, u * r, mitte.z + Math.sin(w) * s * r], i * 3);
    c.set(hash(i, 3, 51) > 0.85 ? "#ffd8b0" : hash(i, 3, 51) > 0.7 ? "#b0c8ff" : "#ffffff").multiplyScalar(0.5 + hash(i, 4, 51) * 0.5);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  szene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })));

  // Nebelschleier (große, sehr schwache Lichtflecken)
  for (const [farbe, x, y, z, s] of [["rgba(120,80,200,1)", -420, 200, -520, 800], ["rgba(40,140,200,1)", 560, 140, -340, 640], ["rgba(200,90,120,1)", 180, -100, 640, 700]]) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur(farbe)), transparent: true, opacity: 0.16, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    sp.position.set(mitte.x + x, y, mitte.z + z);
    sp.scale.setScalar(s);
    szene.add(sp);
  }

  // Sonne (Lichtquelle hinten rechts)
  const sonne = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,240,210,1)")), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sonne.position.set(mitte.x + 520, 90, mitte.z + 360); // tief am Himmel, damit man sie im Bild sieht (Licht: siehe unten)
  sonne.scale.setScalar(130);
  szene.add(sonne);

  // Der Gasriese Kolonios mit seinen Ringen. Man steht selbst in der Ringebene.
  const planetPos = new THREE.Vector3(mitte.x - 160, 30, mitte.z - 600);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(190, 64, 32),
    new THREE.MeshStandardMaterial({ map: textur(gasriesenTextur()), roughness: 1, fog: false, emissive: "#2a1408", emissiveIntensity: 0.35 }));
  planet.position.copy(planetPos);
  planet.rotation.set(0.12, 0, -0.18);
  szene.add(planet);
  const atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,180,120,1)")), transparent: true, opacity: 0.35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  atmo.position.copy(planetPos);
  atmo.scale.setScalar(470);
  szene.add(atmo);

  // Ringebene: eine große Scheibe knapp unter den Asteroiden, die bis zum Planeten reicht
  const ringTex = textur(ringTextur());
  const ringGeo = new THREE.RingGeometry(260, 1100, 160, 1);
  // UV radial: u = Abstand vom inneren zum äußeren Rand
  const p = ringGeo.attributes.position, uv = ringGeo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 260) / 840, 0.5);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, color: "#d8c8b0" }));
  // Waagerecht und tief unter den Asteroiden: Eine Neigung würde die Ebene quer durch das Spielfeld schneiden.
  ring.rotation.set(-Math.PI / 2, 0, 0);
  ring.position.set(planetPos.x, -18, planetPos.z);
  szene.add(ring);

  // Brocken in der Ringebene (instanziert): dicht in der Nähe, dünner bis zum Horizont
  const anzahl = Math.round(1400 * (qualitaet.partikel ?? 1));
  const brocken = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#8a8078", flatShading: true, roughness: 1 }), anzahl);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i < anzahl * 3 && k < anzahl; i++) {
    const w = hash(i, 1, 61) * Math.PI * 2;
    const r = 30 + Math.pow(hash(i, 2, 61), 1.6) * 520;
    const x = mitte.x + Math.cos(w) * r, z = mitte.z + Math.sin(w) * r * 1.2;
    // nicht mitten auf dem Spielfeld
    if (Math.abs(x - mitte.x) < 75 && Math.abs(z - mitte.z) < 90) continue;
    const gr = (0.4 + Math.pow(hash(i, 3, 61), 3) * 6) * (1 + r / 300);
    v.set(x, -10 - hash(i, 4, 61) * 14 + (hash(i, 5, 61) - 0.5) * 6, z);
    q.setFromEuler(e.set(hash(i, 6, 61) * 6, hash(i, 7, 61) * 6, 0));
    s.set(gr, gr * (0.6 + hash(i, 8, 61) * 0.5), gr * (0.7 + hash(i, 9, 61) * 0.4));
    brocken.setMatrixAt(k++, m.compose(v, q, s));
  }
  brocken.count = k;
  szene.add(brocken);

  // Wolkenschicht über dem Gasriesen: dreht sich gegen den Planeten, so sieht man die Bänder ziehen
  const wolken = new THREE.Mesh(new THREE.SphereGeometry(192.5, 64, 32),
    new THREE.MeshBasicMaterial({ map: textur(wolkenbandTextur(), { wiederholen: true }), transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
  wolken.position.copy(planetPos);
  wolken.rotation.copy(planet.rotation);
  szene.add(wolken);
  animationen.push((t) => {
    planet.rotation.y = t * 0.035;
    wolken.rotation.y = -t * 0.02;
    brocken.rotation.y = Math.sin(t * 0.02) * 0.002;
  });
  return { sonnenRichtung: new THREE.Vector3(520, 220, 360).normalize(), sonnenPos: sonne.position.clone(), planetPos };
}

/** Große Felsformationen in Form von Satzzeichen, die rund um den Spielbereich schweben. */
function formationenBauen(szene, mitte, animationen, B, T) {
  const material = new THREE.MeshStandardMaterial({ color: "#6a6474", flatShading: true, roughness: 0.95 });
  const zeichen = [",", ".", "?", "!", ";", ":", "„", "“", ",", "?", ",", "!", ".", ";"];
  const kristalle = ["#7ae4f4", "#ffb347", "#b48aff", "#7aff9a", "#ff6a5a"];
  const liste = [];
  zeichen.forEach((z, i) => {
    const w = (i / zeichen.length) * Math.PI * 2 + hash(i, 1, 71) * 0.4;
    const r = 1 + hash(i, 2, 71) * 0.6;
    const gr = 4 + hash(i, 3, 71) * 7;
    const f = zeichenFelsBauen(z, gr, 700 + i * 13, material, kristalle[i % kristalle.length]);
    f.position.set(mitte.x + Math.cos(w) * (B / 2 + 75) * r, -8 + hash(i, 4, 71) * 40, mitte.z + Math.sin(w) * (T / 2 + 75) * r);
    f.lookAt(mitte.x, f.position.y, mitte.z);
    f.rotateZ((hash(i, 5, 71) - 0.5) * 0.8);
    f.userData = { y: f.position.y, p: hash(i, 6, 71) * 6, rz: f.rotation.z };
    szene.add(f);
    liste.push(f);
  });
  // Die Satzzeichen treiben: Sie schweben auf und ab, drehen sich um sich selbst und taumeln leicht
  const achse = new THREE.Vector3(), dreh = new THREE.Quaternion(), taumel = new THREE.Quaternion();
  liste.forEach((f, i) => {
    f.userData.basis = f.quaternion.clone();
    f.userData.tempo = (0.12 + hash(i, 7, 71) * 0.22) * (i % 2 ? 1 : -1);
    f.userData.achse = new THREE.Vector3(hash(i, 8, 71) - 0.5, 1, hash(i, 9, 71) - 0.5).normalize();
  });
  animationen.push((t) => {
    for (const f of liste) {
      const u = f.userData;
      f.position.y = u.y + Math.sin(t * 0.4 + u.p) * 2.6;
      dreh.setFromAxisAngle(u.achse, t * u.tempo + u.p);
      taumel.setFromAxisAngle(achse.set(0, 0, 1), Math.sin(t * 0.3 + u.p) * 0.25);
      f.quaternion.copy(u.basis).multiply(dreh).multiply(taumel);
    }
  });
}

// ---------- Die begehbaren Asteroiden ----------

/** Umriss eines Formteils in Weltkoordinaten (x, z als Vector2). */
function teilUmriss(teil, saat) {
  if (teil.kreis) {
    const [cx, cy, r] = teil.kreis;
    return kreisUmriss(cx * E, cy * E, (r + 0.15) * E, 56, 0.035, saat);
  }
  return bandUmriss(teil.linie.map(([x, y]) => [x * E, y * E]), (teil.r[0] + 0.15) * E, (teil.r[1] + 0.15) * E, 0.6);
}

function asteroidBauen(szene, a, animationen, oberMat, randMat) {
  const g = new THREE.Group();
  const t = new Teile();
  a.teile.forEach((teil, i) => {
    const umriss = teilUmriss(teil, 90 + i + a.id.length);
    // Oberfläche: flache Platte mit leicht abgerundeter Kante. Teile liegen minimal versetzt, damit nichts flimmert.
    const deckel = new THREE.ExtrudeGeometry(new THREE.Shape(umriss), { depth: 0.6, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.22, bevelSegments: 2, curveSegments: 4 });
    deckel.rotateX(Math.PI / 2);
    deckel.translate(0, -0.14 - i * 0.025, 0);
    const oben = new THREE.Mesh(deckel, [oberMat, randMat]);
    oben.receiveShadow = true;
    g.add(oben);
    // Felskörper darunter
    if (teil.kreis) {
      const [cx, cy, r] = teil.kreis;
      g.add(new THREE.Mesh(felsGeometrie(kreisUmriss(cx * E, cy * E, r * E * 1.02, 24, 0.12, 300 + i), 6 + r * 1.6, 400 + i + a.id.length), felsMaterial()));
    } else {
      const m = mittellinie(teil.linie, 1.6);
      m.forEach((p, k) => {
        const r = teil.r[0] + (teil.r[1] - teil.r[0]) * (k / (m.length - 1));
        g.add(new THREE.Mesh(felsGeometrie(kreisUmriss(p.x * E, p.y * E, r * E, 14, 0.15, 500 + k), 3 + r * 1.8, 600 + k + i * 31), felsMaterial()));
      });
    }
    // Leuchtpunkte am Rand (nur dort, wo kein anderes Teil anschließt)
    const rand = umriss.filter((_, k) => k % 3 === 0);
    rand.forEach((p, k) => {
      if (k % 2) return;
      const tx = p.x / E, ty = p.y / E;
      if (a.teile.some((anderes, j) => j !== i && teilMass(anderes, tx, ty) < 0.6)) return;
      t.add(KUGEL_K(), a.farbe, [p.x, 0.12, p.y], [0, 0, 0], 0.11, { art: "leucht" });
    });
    // Kristalle, die unten aus dem Fels wachsen
    const [mx, mz] = teil.kreis ? [teil.kreis[0] * E, teil.kreis[1] * E] : [teil.linie[1][0] * E, teil.linie[1][1] * E];
    const rr = teil.kreis ? teil.kreis[2] * E : teil.r[0] * E;
    for (let k = 0; k < 5; k++) {
      const w = hash(k, 1, i + a.id.length * 7) * Math.PI * 2, r = (0.2 + hash(k, 2, i) * 0.45) * rr;
      t.add(KEGEL(6), a.farbe, [mx + Math.cos(w) * r, -2.5 - hash(k, 3, i) * 5, mz + Math.sin(w) * r], [Math.PI + (hash(k, 4, i) - 0.5) * 0.7, 0, (hash(k, 5, i) - 0.5) * 0.7], [0.3, 1.4 + hash(k, 6, i) * 1.4, 0.3], { art: "leucht" });
    }
  });
  t.in(g, { schatten: false });
  szene.add(g);

  // Kleine Brocken, die neben dem Asteroiden schweben
  const brocken = [];
  const haupt = a.teile.find((x) => x.kreis)?.kreis ?? [32, 40, 4];
  for (let i = 0; i < 3; i++) {
    const w = hash(i, 7, a.id.length) * Math.PI * 2;
    const r = (haupt[2] + 3 + hash(i, 8, a.id.length) * 3) * E;
    const s = 0.7 + hash(i, 9, a.id.length) * 1.2;
    const b = new THREE.Mesh(felsGeometrie(kreisUmriss(0, 0, s, 8, 0.3, i), s * 1.8, 800 + i + a.id.length), felsMaterial());
    b.position.set(haupt[0] * E + Math.cos(w) * r, -3 - hash(i, 10, a.id.length) * 4, haupt[1] * E + Math.sin(w) * r);
    b.userData = { y: b.position.y, p: i * 1.9 + a.id.length };
    szene.add(b);
    brocken.push(b);
  }
  animationen.push((zeit) => { for (const b of brocken) { b.position.y = b.userData.y + Math.sin(zeit * 0.45 + b.userData.p) * 0.4; b.rotation.y = zeit * 0.06 + b.userData.p; } });
}

// ---------- Deko ----------

const AST_FARBE = (tx, ty) => (ASTEROIDEN.find((a) => a.teile.some((x) => teilMass(x, tx + 0.5, ty + 0.5) < 0.5))?.farbe ?? "#7ae4f4");

function dekoBauen(szene, raster, animationen) {
  const t = new Teile();
  const lampen = [];
  raster.forEach((zeile, ty) => [...zeile].forEach((ch, tx) => {
    const x = welt(tx), z = welt(ty);
    if (ch === "R") {
      for (let k = 0; k < 3; k++) {
        const s = 0.5 + hash(tx, ty + k, 3) * 0.6;
        t.add(KUGEL_K(), k ? "#5a5462" : "#6a6474", [x + (hash(tx, k, 4) - 0.5) * 1.2, s * 0.45, z + (hash(ty, k, 5) - 0.5) * 1.2], [hash(k, tx, 6) * 3, hash(k, ty, 7) * 3, 0], [s, s * 0.75, s * 0.9]);
      }
    } else if (ch === "K") {
      const f = AST_FARBE(tx, ty);
      for (let k = 0; k < 5; k++) {
        const h = 0.8 + hash(tx, ty + k, 8) * 1.6;
        t.add(KEGEL(6), f, [x + (hash(tx, k, 9) - 0.5) * 1.1, h / 2, z + (hash(ty, k, 10) - 0.5) * 1.1], [(hash(k, tx, 11) - 0.5) * 0.7, 0, (hash(k, ty, 12) - 0.5) * 0.7], [0.22, h, 0.22], { art: "leucht" });
      }
      t.add(KUGEL_K(), "#4a4450", [x, 0.15, z], [0, 0, 0], [0.8, 0.3, 0.8]);
    } else if (ch === "C") {
      const farbe = hash(tx, ty, 13) > 0.5 ? "#c06a2a" : "#3a6a8a";
      t.add(KASTEN(), farbe, [x, 0.75, z], [0, hash(tx, ty, 14) * 0.4, 0], [1.8, 1.5, 1.5]);
      t.add(KASTEN(), "#2a2c34", [x, 0.75, z], [0, hash(tx, ty, 14) * 0.4, 0], [1.84, 0.12, 1.54]);
      t.add(KASTEN(), "#f0c030", [x, 1.52, z], [0, hash(tx, ty, 14) * 0.4, 0], [1.2, 0.04, 0.3]);
    } else if (ch === "A") {
      t.add(ZYL(0.7, 1, 8), "#5a5e6a", [x, 2.2, z], [0, 0, 0], [0.12, 4.4, 0.12], { art: "glanz" });
      t.add(ZYL(1, 1, 8), "#3a3e48", [x, 0.2, z], [0, 0, 0], [0.6, 0.4, 0.6]);
      t.add(geo("schuessel"), "#c8ccd8", [x, 3.2, z], [0.9, 0.6, 0], [0.7, 0.7, 0.7], { art: "glanz" });
      lampen.push([x, 4.5, z]);
    }
  }));
  t.in(szene);
  // Blinklampen auf den Antennen
  const l = new Teile();
  for (const p of lampen) l.add(KUGEL_K(), "#ff4040", p, [0, 0, 0], 0.12, { art: "leucht" });
  const lg = new THREE.Group();
  l.in(lg, { schatten: false });
  szene.add(lg);
  animationen.push((zeit) => { lg.visible = zeit % 1.6 < 0.5; });
}

const geoCache = new Map();
function geo(name) {
  if (!geoCache.has(name)) {
    if (name === "schuessel") geoCache.set(name, new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.35));
    if (name === "schale") geoCache.set(name, new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
  }
  return geoCache.get(name);
}

// ---------- Objekte ----------

/** Laserbrücke: Emitter an beiden Enden; geöffnet ein leuchtender Boden mit Laser-Geländer. */
function laserBrueckeBauen(o, animationen) {
  const g = new THREE.Group();
  const senkrecht = (o.hoehe ?? 1) >= (o.breite ?? 1);
  const laenge = (senkrecht ? o.hoehe : o.breite) * E + 1.6;
  const breite = (senkrecht ? o.breite : o.hoehe) * E - 0.5;
  const innen = new THREE.Group();
  if (!senkrecht) innen.rotation.y = Math.PI / 2;
  g.add(innen);

  const tex = textur(brueckenTextur(), { wiederholen: true });
  tex.repeat.set(1, laenge / 2);
  const bodenMat = new THREE.MeshBasicMaterial({ map: tex, color: "#9af0ff", transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(breite, laenge).rotateX(-Math.PI / 2), bodenMat);
  boden.position.y = 0.04;
  innen.add(boden);
  const strahlMat = new THREE.MeshBasicMaterial({ color: "#7ae4f4", toneMapped: false });
  const strahlen = [];
  for (const sx of [-1, 1]) for (const y of [0.08, 0.95]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(y > 0.5 ? 0.05 : 0.08, y > 0.5 ? 0.05 : 0.04, laenge), strahlMat);
    s.position.set(sx * breite / 2, y, 0);
    innen.add(s);
    strahlen.push(s);
  }
  // Emitter an beiden Enden
  const t = new Teile();
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    t.add(KASTEN(), "#3a3e48", [sx * breite / 2, 0.55, sz * laenge / 2], [0, 0, 0], [0.32, 1.1, 0.32], { art: "glanz" });
    t.add(KASTEN(), "#2a2c34", [sx * breite / 2, 0.06, sz * laenge / 2], [0, 0, 0], [0.55, 0.12, 0.55]);
  }
  t.in(innen);
  const lampenMat = new THREE.MeshBasicMaterial({ color: "#ff4040", toneMapped: false });
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) for (const y of [0.08, 0.95]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), lampenMat);
    l.position.set(sx * breite / 2, y + 0.02, sz * laenge / 2);
    innen.add(l);
  }
  // Im gesperrten Zustand: flackernde Fehlerlinie in der Mitte
  const fehler = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, laenge), new THREE.MeshBasicMaterial({ color: "#ff5040", transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false }));
  fehler.position.y = 0.5;
  innen.add(fehler);

  let offen = 0, ziel = 0;
  const setzeOffen = (an, sofort = false) => { ziel = an ? 1 : 0; if (sofort) offen = ziel; };
  animationen.push((zeit, dt = 0.016) => {
    offen += Math.sign(ziel - offen) * Math.min(Math.abs(ziel - offen), dt * 0.9);
    const k = THREE.MathUtils.smoothstep(offen, 0, 1);
    boden.visible = k > 0.01;
    boden.scale.z = Math.max(0.01, k);
    bodenMat.opacity = 0.75 + Math.sin(zeit * 3) * 0.08;
    tex.offset.y = -zeit * 0.6;
    for (const s of strahlen) { s.visible = k > 0.01; s.scale.z = Math.max(0.01, k); }
    lampenMat.color.set(k > 0.99 ? "#7ae4f4" : "#ff4040");
    fehler.visible = offen < 0.02 && Math.sin(zeit * 17) > -0.3;
    fehler.material.opacity = 0.25 + Math.abs(Math.sin(zeit * 5)) * 0.4;
  });
  return { modell: g, setzeOffen };
}

/** Raumfähre auf dem Landeplatz: Rumpf, Cockpit, Flügel und leuchtende Triebwerke. */
export function shuttleBauen(animationen) {
  const g = new THREE.Group();
  const t = new Teile();
  const rumpf = "#c8ccd8", dunkel = "#3a3e48", akzent = "#38c8e0";
  t.add(KAPSEL(), rumpf, [0, 1.3, 0], [Math.PI / 2, 0, 0], [0.85, 1.4, 0.75], { art: "glanz" });
  t.add(KUGEL(), "#1a2a3a", [0, 1.65, 1.5], [0.3, 0, 0], [0.62, 0.42, 0.8], { art: "glanz" });
  t.add(KASTEN(), rumpf, [0, 1.05, -0.3], [0, 0, 0], [4.2, 0.16, 1.7], { art: "glanz" });
  for (const s of [-1, 1]) {
    t.add(KASTEN(), akzent, [s * 1.6, 1.15, -0.3], [0, 0, 0], [0.9, 0.05, 1.72], { art: "stoff" });
    t.add(ZYL(1, 1, 12), dunkel, [s * 0.7, 1.2, -2.1], [Math.PI / 2, 0, 0], [0.32, 0.8, 0.32], { art: "glanz" });
    t.add(KASTEN(), dunkel, [s * 0.9, 0.45, 0.4], [0, 0, 0], [0.12, 0.8, 0.12]);
    t.add(KASTEN(), dunkel, [s * 0.9, 0.06, 0.4], [0, 0, 0], [0.4, 0.1, 0.5]);
  }
  t.add(KASTEN(), rumpf, [0, 2.2, -1.4], [-0.4, 0, 0], [0.12, 1.1, 0.9], { art: "glanz" });
  t.add(KASTEN(), dunkel, [0, 0.45, -0.6], [0, 0, 0], [0.12, 0.8, 0.12]);
  t.in(g);
  const glut = new Teile();
  for (const s of [-1, 1]) glut.add(ZYL(1, 1, 12), "#7ae4f4", [s * 0.7, 1.2, -2.52], [Math.PI / 2, 0, 0], [0.24, 0.04, 0.24], { art: "leucht" });
  const gg = new THREE.Group();
  glut.in(gg, { schatten: false });
  g.add(gg);
  animationen.push((zeit) => { gg.scale.setScalar(0.92 + Math.sin(zeit * 9) * 0.08); });
  g.rotation.y = Math.PI * 0.85;
  const halter = new THREE.Group();
  halter.add(g);
  return halter;
}

/** Datenterminal: Säule mit schräg gestelltem, leuchtendem Bildschirm (für Aufgaben auf den Asteroiden). */
function terminalBauen(o, animationen) {
  const g = new THREE.Group();
  const t = new Teile();
  t.add(ZYL(1, 1, 8), "#3a3e48", [0, 0.1, 0], [0, 0, 0], [0.55, 0.2, 0.55], { art: "glanz" });
  t.add(KASTEN(), "#4a4e5a", [0, 0.6, 0], [0, 0, 0], [0.42, 1.0, 0.3], { art: "glanz" });
  t.add(KASTEN(), "#2a2c34", [0, 1.2, 0.08], [-0.5, 0, 0], [0.9, 0.6, 0.08], { art: "glanz" });
  t.in(g);
  const [c, x] = leinwand(128, 80);
  x.fillStyle = "#06121c"; x.fillRect(0, 0, 128, 80);
  x.fillStyle = o.farbe ?? "#7ae4f4"; x.font = "bold 46px sans-serif"; x.textAlign = "center"; x.fillText(o.zeichen ?? ",", 64, 56);
  x.fillRect(10, 66, 108, 3);
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: textur(c), toneMapped: false }));
  schirm.position.set(0, 1.21, 0.13);
  schirm.rotation.x = -0.5;
  g.add(schirm);
  animationen.push((zeit) => { schirm.material.color.setScalar(0.85 + Math.sin(zeit * 2.3 + (o.x ?? 0)) * 0.15); });
  return g;
}

/**
 * Der Rauschkern: schwebende Maschine mit zwei Schalen, glühendem Kern, gegenläufigen Ringen
 * und Splittern, die wie zerbrochene Satzzeichen um ihn kreisen.
 */
function rauschkernBauen(animationen) {
  const g = new THREE.Group();
  const koerper = new THREE.Group();
  koerper.position.y = 2.6;
  koerper.scale.setScalar(1.3);
  g.add(koerper);
  const t = new Teile();
  const metall = "#4a4652", dunkel = "#26222c";
  t.add(geo("schale"), metall, [0, 0.32, 0], [0, 0, 0], [1.25, 1.0, 1.25], { art: "glanz" });
  t.add(geo("schale"), dunkel, [0, -0.32, 0], [Math.PI, 0, 0], [1.25, 1.0, 1.25], { art: "glanz" });
  for (let i = 0; i < 6; i++) {
    const w = (i / 6) * Math.PI * 2;
    t.add(KASTEN(), "#6a6474", [Math.cos(w) * 1.1, 0.55, Math.sin(w) * 1.1], [0, -w, 0.5], [0.12, 0.5, 0.3], { art: "glanz" });
    t.add(KEGEL(6), "#3a3640", [Math.cos(w) * 0.6, -1.25, Math.sin(w) * 0.6], [Math.PI, 0, 0], [0.12, 0.6, 0.12], { art: "glanz" });
  }
  t.add(KUGEL_K(), "#ff4a3a", [0, 1.4, 0], [0, 0, 0], 0.12, { art: "leucht" });
  t.in(koerper);
  // Glühender Kern im Spalt
  const kernMat = new THREE.MeshBasicMaterial({ color: "#ff5a40", toneMapped: false });
  const kern = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), kernMat);
  koerper.add(kern);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur("rgba(255,90,60,1)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  schein.scale.setScalar(5.5);
  koerper.add(schein);
  const licht = new THREE.PointLight("#ff5a40", 18, 14, 2);
  koerper.add(licht);
  // Zwei Ringe, gegenläufig gekippt
  const ringMat = new THREE.MeshStandardMaterial({ color: "#5a6070", metalness: 0.8, roughness: 0.3, emissive: "#38c8e0", emissiveIntensity: 0.25 });
  const ringe = [[1.9, 0.5], [2.3, -0.7]].map(([r, kipp]) => {
    const halter = new THREE.Group();
    halter.rotation.x = kipp;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 64), ringMat);
    ring.rotation.x = Math.PI / 2;
    halter.add(ring);
    for (let k = 0; k < 4; k++) {
      const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: "#7ae4f4", toneMapped: false }));
      const w = (k / 4) * Math.PI * 2;
      lampe.position.set(Math.cos(w) * r, 0, Math.sin(w) * r);
      halter.add(lampe);
    }
    koerper.add(halter);
    return halter;
  });
  // Splitter: zerbrochene Satzzeichen, die um den Kern kreisen
  const splitterMat = new THREE.MeshStandardMaterial({ color: "#6a6474", flatShading: true, roughness: 0.9 });
  const splitter = [",", ".", "?", "!", "“", ";"].map((z, i) => {
    const f = zeichenFelsBauen(z, 0.16, 900 + i, splitterMat, "#ff6a5a");
    f.userData = { w: (i / 6) * Math.PI * 2, r: 3.1 + (i % 2) * 0.5, h: (i % 3 - 1) * 0.7 };
    koerper.add(f);
    return f;
  });
  // Schatten auf dem Boden
  const fleck = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.35, depthWrite: false }));
  fleck.position.y = 0.03;
  g.add(fleck);
  animationen.push((zeit) => {
    koerper.position.y = 2.9 + Math.sin(zeit * 1.3) * 0.18;
    ringe[0].rotation.y = zeit * 0.9;
    ringe[1].rotation.y = -zeit * 0.6;
    const flackern = Math.sin(zeit * 23) > 0.6 ? 0.6 : 1;
    const puls = 0.9 + Math.sin(zeit * 4) * 0.1;
    kern.scale.setScalar(puls);
    kernMat.color.setRGB(1 * flackern, 0.35 * flackern, 0.25 * flackern);
    schein.material.opacity = 0.7 * flackern;
    licht.intensity = 18 * flackern * puls;
    for (const f of splitter) {
      const w = f.userData.w + zeit * 0.5;
      f.position.set(Math.cos(w) * f.userData.r, f.userData.h + Math.sin(zeit * 2 + f.userData.w) * 0.2, Math.sin(w) * f.userData.r);
      f.rotation.set(zeit * 0.7 + f.userData.w, zeit * 0.4, 0);
    }
  });
  return g;
}

// ---------- Aufbau ----------

export function koloniosBauen(szene, raster, kontext) {
  const { animationen, qualitaet } = kontext;
  const B = raster[0].length * E, T = raster.length * E;
  const mitte = new THREE.Vector3(B / 2, 0, T / 2);
  szene.background = new THREE.Color("#05060d");
  szene.fog = null;

  const { sonnenRichtung, sonnenPos, planetPos } = himmelBauen(szene, mitte, animationen, qualitaet);
  formationenBauen(szene, mitte, animationen, B, T);

  // Licht: warme Sonne mit Schatten (folgt der Spielfigur), kühles Streulicht, rötlicher Widerschein des Gasriesen
  szene.add(new THREE.HemisphereLight("#9ab0e0", "#3a2418", 1.3));
  const sonne = new THREE.DirectionalLight("#fff0dc", 2.8);
  sonne.castShadow = qualitaet.schatten;
  sonne.shadow.mapSize.set(qualitaet.schattenGroesse, qualitaet.schattenGroesse);
  Object.assign(sonne.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 });
  sonne.shadow.bias = -0.0005;
  sonne.shadow.normalBias = 0.04;
  szene.add(sonne, sonne.target);
  const versatz = sonnenRichtung.clone().multiplyScalar(70);
  versatz.y = Math.max(versatz.y, 40);
  const widerschein = new THREE.DirectionalLight("#ff9a5a", 0.7);
  widerschein.position.copy(planetPos);
  widerschein.target.position.copy(mitte);
  szene.add(widerschein, widerschein.target);

  const regolith = textur(regolithTextur(), { wiederholen: true });
  regolith.repeat.set(1 / 7, 1 / 7);
  const oberMat = new THREE.MeshStandardMaterial({ map: regolith, roughness: 0.95, metalness: 0.05 });
  const randMat = new THREE.MeshStandardMaterial({ color: "#4a4450", roughness: 0.9, flatShading: true });
  for (const a of ASTEROIDEN) asteroidBauen(szene, a, animationen, oberMat, randMat);

  // Landeplatz-Markierung auf dem Punkt-Asteroiden
  const punkt = ASTEROIDEN.find((a) => a.id === "punkt").teile[0].kreis;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: textur(landeplatzTextur()), transparent: true, depthWrite: false, toneMapped: false }));
  pad.position.set(punkt[0] * E + 4, 0.03, punkt[1] * E + 2);
  szene.add(pad);

  dekoBauen(szene, raster, animationen);

  return {
    sonne: { position: sonnenPos, farbe: "#fff0dc", staerke: 1 },
    blockZeichen: BLOCKIERT,
    hindernis: (tx, ty) => HINDERNIS[raster[ty]?.[tx]] ?? 0,
    objektModell: (o) => {
      if (o.art === "bruecke") return laserBrueckeBauen(o, animationen);
      if (o.bild === "shuttle") return { modell: shuttleBauen(animationen) };
      if (o.bild === "terminal") return { modell: terminalBauen(o, animationen) };
      if (o.bild === "boss_rauschkern") return { modell: rauschkernBauen(animationen), boss: true };
      return null;
    },
    zusatz: [],
    licht: (p) => {
      sonne.position.set(p.x + versatz.x, versatz.y, p.z + versatz.z);
      sonne.target.position.set(p.x, 0, p.z);
    },
    kamera: { hoehe: 3.3, abstand: 7.2, maxHoehe: 9 },
  };
}
