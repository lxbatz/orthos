// Figuren der 3D-Version.
// Die Teile (Köpfe, Frisuren, Körper, Kleidung, Ausrüstung) sind in Blender modelliert (tools/blender/figuren.py).
// figurteile.js setzt sie nach AUSSEHEN (grafik16/figuren.js) zusammen; hier stehen Gelenke, Mimik und Bewegung.
// Außerdem: der Formen-Sammler „Teile“ für Welt-Objekte aus einfachen Grundformen.

import * as THREE from "../../vendor/three.module.min.js";
import { PORTRAITS } from "../grafik16/portraits.js";
import { detailAuflegen } from "./oberflaechen.js";
import { aufbauen } from "./figurteile.js";

// ---------- Materialien ----------

const materialien = new Map();
/** Einfaches, zwischengespeichertes Material für Welt-Objekte. */
export function mat(farbe, opt = {}) {
  const key = `${farbe}|${JSON.stringify(opt)}`;
  if (!materialien.has(key)) {
    materialien.set(key, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.85, flatShading: true, ...opt }));
  }
  return materialien.get(key);
}

const FIGUR_MAT = {
  matt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0 }),
  stoff: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }),
  glanz: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.75 }),
  leucht: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
detailAuflegen(FIGUR_MAT.stoff, "stoff");

/** Material eines Teile-Verbunds, auf Wunsch mit Oberflächen-Details (Gestein, Stein, Metall …). Leuchtteile bleiben glatt. */
const teilMaterialien = new Map();
function teilMaterial(art, oberflaeche) {
  if (oberflaeche && typeof oberflaeche === "object") oberflaeche = oberflaeche[art]; // je Art verschieden, z. B. { matt: "haar" }
  if (!oberflaeche || art === "leucht") return FIGUR_MAT[art];
  const schluessel = `${art}|${oberflaeche}`;
  if (!teilMaterialien.has(schluessel)) teilMaterialien.set(schluessel, detailAuflegen(FIGUR_MAT[art].clone(), oberflaeche));
  return teilMaterialien.get(schluessel);
}

// ---------- Formen-Sammler ----------

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _c2 = new THREE.Color();

const geoCache = new Map();
function geo(key, bauen) {
  if (!geoCache.has(key)) geoCache.set(key, bauen());
  return geoCache.get(key);
}
const KUGEL = () => geo("kugel", () => new THREE.SphereGeometry(1, 22, 16));
const KUGEL_K = () => geo("kugelk", () => new THREE.SphereGeometry(1, 12, 9));
const ZYL = (oben = 1, unten = 1, seg = 16) => geo(`zyl${oben}|${unten}|${seg}`, () => new THREE.CylinderGeometry(oben, unten, 1, seg));
const KAPSEL = () => geo("kapsel", () => new THREE.CapsuleGeometry(1, 1, 6, 14));
const RING = (dicke = 0.25, bogen = Math.PI * 2) => geo(`ring${dicke}|${bogen}`, () => new THREE.TorusGeometry(1, dicke, 10, 28, bogen));
const KASTEN = () => geo("kasten", () => new THREE.BoxGeometry(1, 1, 1));
const KEGEL = (seg = 16) => geo(`kegel${seg}`, () => new THREE.ConeGeometry(1, 1, seg));
const V = (x, y) => new THREE.Vector2(x, y);
const DREH = (punkte, seg = 22, key, phiStart = 0, phiLaenge = Math.PI * 2) =>
  geo(key ?? `dreh${punkte.map((p) => p.x.toFixed(3) + "," + p.y.toFixed(3)).join(";")}|${seg}`, () => new THREE.LatheGeometry(punkte, seg, phiStart, phiLaenge));

/** Sammelt Formen und fügt sie pro Material zu einem Mesh zusammen. */
class Teile {
  constructor() { this.listen = {}; }

  /**
   * form:  Geometrie (Einheitsgröße), farbe: Hex-Farbe
   * p, r, s: Position, Drehung (Euler), Größe (Zahl oder [x,y,z])
   * opt.art: matt | stoff | glanz | leucht, opt.verlauf: Abdunkeln nach unten (0..1)
   */
  add(form, farbe, p = [0, 0, 0], r = [0, 0, 0], s = 1, opt = {}) {
    const sk = typeof s === "number" ? [s, s, s] : s;
    _m.compose(_p.set(p[0], p[1], p[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] ?? "XYZ")), _s.set(sk[0], sk[1], sk[2]));
    const g = form.clone().applyMatrix4(_m);
    const pos = g.attributes.position;
    const n = pos.count;
    const farben = new Float32Array(n * 3);
    _c.set(farbe);
    const verlauf = opt.verlauf ?? 0;
    let y0 = 0, y1 = 1;
    if (verlauf) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y; }
    const ziel = opt.zu ? _c2.set(opt.zu) : null;
    for (let i = 0; i < n; i++) {
      let r0 = _c.r, g0 = _c.g, b0 = _c.b;
      if (verlauf || ziel) {
        const t = (pos.getY(i) - y0) / Math.max(1e-5, y1 - y0);
        if (ziel) { r0 += (ziel.r - r0) * (1 - t); g0 += (ziel.g - g0) * (1 - t); b0 += (ziel.b - b0) * (1 - t); }
        const k = 1 - verlauf * (1 - t);
        r0 *= k; g0 *= k; b0 *= k;
      }
      farben[i * 3] = r0; farben[i * 3 + 1] = g0; farben[i * 3 + 2] = b0;
    }
    g.setAttribute("color", new THREE.BufferAttribute(farben, 3));
    const art = opt.art ?? "matt";
    (this.listen[art] ??= []).push(g);
    return this;
  }

  /** Fügt die gesammelten Formen als Meshes in die Gruppe ein. */
  in(gruppe, { schatten = true, oberflaeche = null } = {}) {
    for (const [art, liste] of Object.entries(this.listen)) {
      if (!liste.length) continue;
      const m = new THREE.Mesh(zusammenfuegen(liste), teilMaterial(art, oberflaeche));
      m.castShadow = schatten && art !== "leucht";
      m.receiveShadow = art !== "leucht";
      m.userData.figur = true;
      gruppe.add(m);
    }
    this.listen = {};
    return gruppe;
  }
}

function zusammenfuegen(liste) {
  let nv = 0, ni = 0;
  for (const g of liste) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const g of liste) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    col.set(g.attributes.color.array, vo * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; }
    else { for (let i = 0; i < n; i++) idx[io + i] = vo + i; io += n; }
    vo += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("color", new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

function gruppe(eltern, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  eltern.add(g);
  return g;
}

export function farbeMal(hex, f) {
  return `#${new THREE.Color(hex).multiplyScalar(f).getHexString()}`;
}
const dunkler = (hex, f = 0.75) => farbeMal(hex, f);
const heller = (hex, k = 0.25) => `#${new THREE.Color(hex).lerp(new THREE.Color("#ffffff"), k).getHexString()}`;

const _von = new THREE.Vector3(), _hin = new THREE.Vector3(), _hoch = new THREE.Vector3(0, 1, 0), _qz = new THREE.Quaternion(), _ez = new THREE.Euler();
/** Zylinder (oder andere Einheitsform) von Punkt a nach Punkt b, z. B. für Kabel, Antennen und Mikrofonbügel. */
function zwischen(t, form, farbe, a, b, dicke, opt = {}) {
  _von.set(a[0], a[1], a[2]);
  _hin.set(b[0], b[1], b[2]).sub(_von);
  const laenge = _hin.length();
  _qz.setFromUnitVectors(_hoch, _hin.normalize());
  _ez.setFromQuaternion(_qz, "XYZ");
  t.add(form, farbe, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [_ez.x, _ez.y, _ez.z], [dicke, laenge, dicke], opt);
}

// ---------- Maße ----------

const HUEFTE = 0.86;      // Höhe der Hüftgelenke
const OBERSCHENKEL = 0.38;
const RUMPF_Y = 0.96;     // Unterkante des Oberkörpers
const SCHULTER_Y = 0.44;  // relativ zum Oberkörper
const KOPF_Y = 0.6;       // relativ zum Oberkörper
const AUGE = [0.092, 0.262, 0.176]; // Augapfel relativ zum Kopfgelenk (wie in tools/blender/koepfe.py)
const MUND_Y = 0.118;

// ---------- Ruheanimation ----------
// Wer steht, steht nicht still: Atmen, Gewicht verlagern, sich umschauen. Figuren der Spielwelt (npc_…)
// machen dazu ab und zu eine kleine Geste, passend zu ihrer Ausrüstung. Jede Figur hat ihren eigenen Takt.

const GESTEN = {
  strecken: { dauer: 2.6 },
  uhr: { dauer: 3.2 },
  verschraenken: { dauer: 5.5 },
  nacken: { dauer: 2.8 },
  funk: { dauer: 3.0 },
  stirn: { dauer: 2.4 },
  pruefen: { dauer: 3.4 },
  sixseven: { dauer: 2.6 },
};

// Grundhaltungen: Nicht alle stehen gleich. Wer eine Haltung mit den Armen hat, macht nur noch kleine Gesten.
export const GRUNDHALTUNG = {
  npc_vega: "ruecken", npc_castell: "ruecken", npc_nakamura: "ruecken",
  npc_sorell: "denker", npc_haddad: "denker",
  npc_moreno: "hueften", npc_kade: "hueften",
  npc_falk: "verschraenkt", npc_wilk: "verschraenkt",
  npc_okafor: "breit", npc_ilves: "breit", npc_paulsen: "breit",
  npc_diallo: "sixseven",
};
const ARMHALTUNG = new Set(["ruecken", "denker", "hueften", "verschraenkt"]);

function ruheZustand(d, schluessel) {
  const npc = typeof schluessel === "string" && schluessel.startsWith("npc_");
  const grund = (npc && (d.haltung ?? GRUNDHALTUNG[schluessel])) || "gerade";
  let gesten = ["strecken", "uhr", "verschraenken", "nacken"];
  if (ARMHALTUNG.has(grund)) gesten = ["nacken"];
  if (grund === "sixseven") gesten = ["sixseven", "sixseven", "nacken"];
  if (!ARMHALTUNG.has(grund)) {
    if (d.extra === "funk") gesten.push("funk", "funk");
    if (d.extra === "ingenieur") gesten.push("stirn", "stirn");
    if (d.extra === "skalpell" || d.extra === "taktik" || d.extra === "buch") gesten.push("pruefen", "pruefen");
  }
  return {
    grund,
    gesten: npc ? gesten : [],
    takt: 0.28 + Math.random() * 0.14,       // Gewichtsverlagerung
    versatz: Math.random() * 10,
    naechste: 2 + Math.random() * 8,          // erste Geste
    blickWechsel: 0, blickY: 0, blickX: 0,
    aktion: null, start: 0,
    haltung: { arm: [[0, -0.1], [0, 0.1]], armY: [0, 0], ell: [[-0.18, 0], [-0.18, 0]], beinZ: [0, 0], knie: [0, 0], becken: 0, rumpfZ: 0, rumpfX: 0, rumpfY: 0, seite: 0, senken: 0, kopfX: 0, kopfY: 0, kopfZ: 0 },
  };
}

const glatt = (x) => x * x * (3 - 2 * x);

/** Zielhaltung im Stehen berechnen (in r.haltung). */
function ruheHaltung(r, zeit, spricht) {
  const h = r.haltung;
  // Gewicht von einem Bein aufs andere
  const g = Math.sin(zeit * r.takt + r.versatz);
  h.becken = g * 0.045; h.rumpfZ = -g * 0.03; h.seite = g * 0.025;
  h.knie = [Math.max(0, g) * 0.16, Math.max(0, -g) * 0.16];
  h.senken = -Math.abs(g) * 0.008;
  h.rumpfX = Math.sin(zeit * 2.1) * 0.012; h.rumpfY = 0;
  h.arm = [[0, -0.1 - Math.max(0, g) * 0.03], [0, 0.1 + Math.max(0, -g) * 0.03]];
  h.ell = [[-0.18, 0], [-0.18, 0]];
  // Sich umschauen: neues Blickziel alle paar Sekunden
  if (zeit > r.blickWechsel) {
    r.blickWechsel = zeit + 2.5 + Math.random() * 4.5;
    r.blickY = (Math.random() - 0.5) * 0.9;
    r.blickX = (Math.random() - 0.4) * 0.14;
  }
  h.kopfY = r.blickY; h.kopfX = r.blickX; h.kopfZ = -g * 0.03;
  h.armY = [0, 0]; h.beinZ = [0, 0];
  grundhaltung(r.grund, h, zeit, g);
  // Gesten
  if (spricht || !r.gesten.length) { r.aktion = null; return; }
  if (!r.aktion && zeit > r.naechste) {
    r.aktion = r.gesten[Math.floor(Math.random() * r.gesten.length)];
    r.start = zeit;
  }
  if (!r.aktion) return;
  const dauer = GESTEN[r.aktion].dauer;
  const p = (zeit - r.start) / dauer;
  if (p >= 1 || p < 0) { r.aktion = null; r.naechste = zeit + 5 + Math.random() * 9; return; }
  const e = glatt(Math.min(1, p / 0.22, (1 - p) / 0.22));   // ein- und ausblenden
  const w = Math.sin((zeit - r.start) * 6);                  // kleine Bewegung während der Geste
  switch (r.aktion) {
    case "strecken":
      h.arm[0] = [-0.15 * e, -0.1 - 0.8 * e]; h.arm[1] = [-0.15 * e, 0.1 + 0.8 * e];
      h.ell = [[-0.18 - 0.4 * e, 0], [-0.18 - 0.4 * e, 0]];
      h.rumpfX -= 0.07 * e; h.kopfX = -0.2 * e; h.kopfY *= 1 - e;
      break;
    case "uhr": // aufs Handgelenk oder den Ärmel schauen
      h.arm[0] = [-0.45 * e, -0.1 + 0.25 * e]; h.ell[0] = [-0.18 - 1.25 * e, 0.5 * e];
      h.kopfX = 0.32 * e; h.kopfY = h.kopfY * (1 - e) + 0.3 * e;
      break;
    case "verschraenken":
      h.arm[0] = [-0.22 * e, -0.1 + 0.08 * e]; h.arm[1] = [-0.22 * e, 0.1 - 0.08 * e];
      h.ell[0] = [-0.18 - 1.45 * e, 0.95 * e]; h.ell[1] = [-0.18 - 1.35 * e, -0.95 * e];
      h.rumpfX -= 0.03 * e;
      break;
    case "nacken": // Kopf kreisen lassen
      h.kopfZ = Math.sin((zeit - r.start) * 2.4) * 0.22 * e; h.kopfX = Math.cos((zeit - r.start) * 2.4) * 0.12 * e; h.kopfY *= 1 - e;
      break;
    case "funk": // Hand ans Ohr, ins Funkgerät horchen
      h.arm[1] = [-1.4 * e, 0.1 + 0.3 * e]; h.ell[1] = [-0.18 - 2.25 * e, -0.5 * e];
      h.kopfZ = 0.14 * e; h.kopfX = 0.08 * e; h.kopfY *= 1 - e;
      break;
    case "stirn": // nachdenken: sich übers Kinn reiben
      h.arm[0] = [-1.5 * e, -0.1 - 0.1 * e + w * 0.1 * e]; h.ell[0] = [-0.18 - 2.2 * e, 0.55 * e];
      h.kopfX = -0.08 * e; h.kopfY *= 1 - e;
      break;
    case "sixseven": // „six seven“: beide Handflächen nach oben, abwechselnd auf und ab wie eine Waage
      for (const i of [0, 1]) {
        const s = i ? 1 : -1, auf = Math.sin((zeit - r.start) * 9 + i * Math.PI);
        h.arm[i] = [-0.25 * e, s * 0.12];
        h.ell[i] = [-0.18 - (1.2 + auf * 0.3) * e, -s * 0.1 * e];
      }
      h.kopfY *= 1 - e; h.kopfX = 0.05 * e; h.rumpfY = Math.sin((zeit - r.start) * 4.5) * 0.06 * e;
      break;
    case "pruefen": // Werkzeug oder Gerät in der rechten Hand ansehen
      h.arm[1] = [-0.6 * e, 0.1 - 0.05 * e]; h.ell[1] = [-0.18 - 1.45 * e, -0.4 * e + w * 0.05 * e];
      h.kopfX = 0.3 * e; h.kopfY = h.kopfY * (1 - e) - 0.3 * e;
      break;
  }
}

/** Grundhaltung über die Gewichtsverlagerung legen (g: -1…1, welches Bein gerade trägt). */
function grundhaltung(grund, h, zeit, g) {
  switch (grund) {
    case "ruecken": // Hände hinter dem Rücken verschränkt, aufrecht
      h.arm = [[0.6, -0.14], [0.6, 0.14]]; h.armY = [1.85, -1.85];
      h.ell = [[-1.4, 0], [-1.4, 0]];
      h.rumpfX -= 0.05; h.kopfX -= 0.04;
      break;
    case "denker": // linker Arm quer vor dem Bauch, rechter Ellbogen darauf, Hand am Kinn
      h.arm[0] = [-0.3, -0.12]; h.ell[0] = [-1.55, 0.95];
      h.arm[1] = [-0.95, 0.06]; h.ell[1] = [-2.35 + Math.sin(zeit * 3.2) * 0.07 * Math.max(0, Math.sin(zeit * 0.7)), -0.42];
      h.kopfX = 0.14 + h.kopfX * 0.4; h.kopfY *= 0.4; h.kopfZ += 0.12; h.rumpfX += 0.03;
      break;
    case "hueften": // Hände in die Hüften gestemmt, nachdenklicher Blick
      h.arm = [[0.12, -0.62], [0.12, 0.62]];
      h.ell = [[-0.35, 1.5], [-0.35, -1.5]];
      h.kopfX = 0.1 + h.kopfX * 0.5; h.kopfZ += 0.1 * Math.sin(zeit * 0.3);
      h.rumpfX -= 0.03;
      break;
    case "verschraenkt": // breitbeinig, Arme vor der Brust verschränkt
      h.arm = [[-0.22, -0.02], [-0.22, 0.02]];
      h.ell = [[-1.63, 0.95], [-1.53, -0.95]];
      h.beinZ = [-0.1, 0.1]; h.knie = [h.knie[0] * 0.3, h.knie[1] * 0.3]; h.becken *= 0.4; h.seite *= 0.4;
      h.rumpfX -= 0.04;
      break;
    case "breit": // breitbeinig, Schultern zurück
      h.beinZ = [-0.11, 0.11]; h.knie = [h.knie[0] * 0.3, h.knie[1] * 0.3]; h.becken *= 0.4; h.seite *= 0.4;
      h.arm = [[0.04, -0.2], [0.04, 0.2]]; h.ell = [[-0.3, 0], [-0.3, 0]];
      h.rumpfX -= 0.05;
      break;
  }
}

/**
 * Baut eine Figur aus einer AUSSEHEN-Beschreibung.
 * portrait: eigene Porträt-Angaben (Augen, Ausdruck), sonst PORTRAITS[schluessel].
 * Liefert { gruppe, animieren(zeit, tempo, dt, luft), kopf, sprechen(an), angreifen(), entsorgen() }. luft (0–1): Sprungpose.
 * Ursprung: zwischen den Füßen, Blick in Richtung +z.
 */
export function figurBauen(d, schluessel = null, portrait = null) {
  const p = portrait ?? ((schluessel && PORTRAITS[schluessel]) || {});
  const wurzel = new THREE.Group();
  const koerperGanz = gruppe(wurzel);      // federt beim Gehen

  // ----- Gelenke -----
  const beine = [], knie = [], arme = [], ellbogen = [];
  for (const seite of [-1, 1]) {
    const bein = gruppe(koerperGanz, seite * 0.115, HUEFTE, 0);
    beine.push(bein); knie.push(gruppe(bein, 0, -OBERSCHENKEL, 0));
  }
  const becken = gruppe(koerperGanz);
  const rumpf = gruppe(koerperGanz, 0, RUMPF_Y, 0);
  for (const seite of [-1, 1]) {
    const arm = gruppe(rumpf, seite * 0.27, SCHULTER_Y, 0);
    arm.rotation.z = seite * 0.1;
    const e = gruppe(arm, 0, -0.27, 0);
    e.rotation.x = -0.18;
    arme.push(arm); ellbogen.push(e);
  }
  const kopf = gruppe(rumpf, 0, KOPF_Y, 0);
  // Gesicht: Augäpfel, Oberlider, Brauen und Mund bewegen sich wie Gelenke
  const augen = [-1, 1].map((s) => gruppe(kopf, s * AUGE[0], AUGE[1], AUGE[2]));
  const lider = gruppe(kopf, 0, AUGE[1], AUGE[2]);
  const brauen = gruppe(kopf);
  const mundZu = gruppe(kopf, 0, MUND_Y, 0), mundAuf = gruppe(kopf, 0, MUND_Y, 0);

  const knochen = { becken, rumpf, kopf, bein_n: beine[0], knie_n: knie[0], bein_p: beine[1], knie_p: knie[1], arm_n: arme[0], ell_n: ellbogen[0], arm_p: arme[1], ell_p: ellbogen[1],
    auge_n: augen[0], auge_p: augen[1], lider, brauen, mund_zu: mundZu, mund_auf: mundAuf };
  const { extras, entsorgen } = aufbauen(d, p, wurzel, knochen);
  mundAuf.scale.setScalar(0.001);
  if (d.extra === "buch") ellbogen[0].rotation.x = -0.9;
  const lidRuhe = { weise: 0.38, ruhig: 0.3, mutig: 0.33, froh: 0.2, neugierig: 0.1 }[p.ausdruck ?? "froh"] ?? 0.2;
  wurzel.traverse((o) => { if (o.isMesh) o.userData.figur = true; });

  // ----- Animation -----
  let phase = 0, blinzeln = 2 + Math.random() * 3, sprichtSeit = -1, lidStand = lidRuhe;
  const ruhe = ruheZustand(d, schluessel);
  const animieren = (zeit, tempo, dt = 0.016, luft = 0) => {
    if (tempo > 0.05) {
      phase += dt * 8.5 * Math.min(1.5, 0.6 + tempo * 0.7);
      const s = Math.sin(phase), c = Math.cos(phase);
      const amp = Math.min(1, tempo);
      const k = Math.min(1, dt * 10);
      beine[0].rotation.x = s * 0.62 * amp; beine[1].rotation.x = -s * 0.62 * amp;
      knie[0].rotation.x = Math.max(0, -c) * 0.9 * amp + 0.05; knie[1].rotation.x = Math.max(0, c) * 0.9 * amp + 0.05;
      arme[0].rotation.x = -s * 0.55 * amp; arme[1].rotation.x = s * 0.55 * amp;
      ellbogen[0].rotation.x = -0.35 - Math.max(0, s) * 0.4; ellbogen[1].rotation.x = -0.35 - Math.max(0, -s) * 0.4;
      koerperGanz.position.y = Math.abs(c) * 0.055 * amp - 0.02 * amp;
      rumpf.rotation.y = s * 0.12 * amp;
      rumpf.rotation.x = 0.06 * amp;
      becken.rotation.y = -s * 0.06 * amp;
      kopf.rotation.y = -s * 0.08 * amp;
      kopf.rotation.x = 0;
      // Haltung aus der Ruhe (Gewicht, Gesten) zurücknehmen
      arme.forEach((a, i) => { a.rotation.z += ((i ? 1 : -1) * 0.1 - a.rotation.z) * k; a.rotation.y *= 1 - k; });
      for (const e of ellbogen) e.rotation.z -= e.rotation.z * k;
      for (const b of beine) b.rotation.z *= 1 - k;
      becken.rotation.z *= 1 - k; rumpf.rotation.z *= 1 - k; koerperGanz.position.x *= 1 - k; kopf.rotation.z *= 1 - k;
      ruhe.aktion = null;
    } else {
      phase = 0;
      const k = Math.min(1, dt * 6);
      ruheHaltung(ruhe, zeit, sprichtSeit >= 0);
      const h = ruhe.haltung;
      // Weiche Annäherung an die Zielhaltung (auch nach dem Laufen)
      const nah = (obj, achse, ziel) => { obj.rotation[achse] += (ziel - obj.rotation[achse]) * k; };
      beine.forEach((b, i) => { nah(b, "x", 0); nah(b, "z", h.beinZ[i]); });
      knie.forEach((b, i) => nah(b, "x", h.knie[i]));
      arme.forEach((a, i) => { nah(a, "x", h.arm[i][0]); nah(a, "z", h.arm[i][1]); nah(a, "y", h.armY[i]); });
      ellbogen.forEach((e, i) => { nah(e, "x", h.ell[i][0]); nah(e, "z", h.ell[i][1]); });
      koerperGanz.position.y = Math.sin(zeit * 2.1) * 0.008 + h.senken;
      koerperGanz.position.x += (h.seite - koerperGanz.position.x) * k;
      nah(becken, "z", h.becken); nah(becken, "y", 0);
      nah(rumpf, "z", h.rumpfZ); nah(rumpf, "x", h.rumpfX); nah(rumpf, "y", h.rumpfY);
      rumpf.scale.set(1 + Math.sin(zeit * 2.1) * 0.01, 1 + Math.sin(zeit * 2.1) * 0.006, 1);
      if (sprichtSeit >= 0) {
        // Beim Sprechen: nicken und mit einer Hand gestikulieren (wer die Arme verschränkt hat, nickt nur)
        const st = zeit - sprichtSeit;
        kopf.rotation.x = Math.sin(st * 5.3) * 0.06;
        kopf.rotation.y = Math.sin(st * 1.7) * 0.1;
        if (!ARMHALTUNG.has(ruhe.grund)) {
          arme[0].rotation.x = -0.5 - Math.sin(st * 3.1) * 0.15;
          ellbogen[0].rotation.x = -0.9 + Math.sin(st * 4.2) * 0.2;
        }
      } else {
        const kk = Math.min(1, dt * 2.5);
        kopf.rotation.y += (h.kopfY - kopf.rotation.y) * kk;
        kopf.rotation.x += (h.kopfX - kopf.rotation.x) * kk;
        kopf.rotation.z += (h.kopfZ - kopf.rotation.z) * kk;
      }
    }
    // Sprung: In der Luft (luft 0–1) zieht die Figur die Knie an und hebt die Arme leicht
    luftGewicht += (luft - luftGewicht) * Math.min(1, dt * 14);
    if (luftGewicht > 0.01) {
      const w = luftGewicht;
      beine[0].rotation.x += (-0.95 - beine[0].rotation.x) * w; beine[1].rotation.x += (-0.35 - beine[1].rotation.x) * w;
      knie[0].rotation.x += (1.45 - knie[0].rotation.x) * w; knie[1].rotation.x += (0.9 - knie[1].rotation.x) * w;
      arme.forEach((a, i) => { a.rotation.x += (-0.45 - a.rotation.x) * w; a.rotation.z += ((i ? 1 : -1) * 0.45 - a.rotation.z) * w; });
      ellbogen.forEach((e) => { e.rotation.x += (-0.6 - e.rotation.x) * w; });
      koerperGanz.position.y *= 1 - w;
    }
    // Angriff: der rechte Arm holt aus und schlägt nach vorn, der Oberkörper dreht mit
    if (angriff >= 0) {
      angriff += dt / angriffDauer;
      const k = Math.min(1, angriff);
      const schwung = k < 0.35 ? -2.4 * (k / 0.35) : -2.4 + 3.2 * ((k - 0.35) / 0.65);
      arme[1].rotation.x = schwung * (1 - Math.max(0, k - 0.85) / 0.15);
      ellbogen[1].rotation.x = -0.3;
      rumpf.rotation.y = Math.sin(k * Math.PI) * -0.45;
      if (angriff >= 1) angriff = -1;
    }
    // Augen: blinzeln, dem Blick vorauseilen, beim Reden das Gegenüber ansehen
    blinzeln -= dt;
    if (blinzeln < 0) blinzeln = 2.5 + Math.random() * 3.5;
    const zu = blinzeln < 0.16 ? Math.sin((blinzeln / 0.16) * Math.PI) : 0;
    const spricht = sprichtSeit >= 0;
    lidStand = lidRuhe + (1.42 - lidRuhe) * Math.min(1, zu * 1.4);
    lider.rotation.x = lidStand;
    const blickY = spricht ? -kopf.rotation.y : Math.max(-0.32, Math.min(0.32, (ruhe.blickY - kopf.rotation.y) * 0.9));
    const blickX = spricht ? -kopf.rotation.x : Math.max(-0.2, Math.min(0.2, ruhe.haltung.kopfX * 0.3));
    for (const a of augen) { a.rotation.y += (blickY - a.rotation.y) * Math.min(1, dt * 14); a.rotation.x += (blickX - a.rotation.x) * Math.min(1, dt * 14); }
    // Mund und Brauen beim Sprechen
    if (spricht) {
      const st = zeit - sprichtSeit;
      const silbe = Math.max(0, Math.sin(st * 13) * 0.6 + Math.sin(st * 7.3 + 1) * 0.5) * (Math.sin(st * 1.9) > -0.75 ? 1 : 0);
      const offen = silbe > 0.12;
      mundAuf.scale.set(offen ? 1 - silbe * 0.12 : 0.001, offen ? 0.35 + silbe * 0.7 : 0.001, offen ? 1 : 0.001);
      mundZu.scale.setScalar(offen ? 0.001 : 1);
      brauen.position.y = 0.006 * Math.max(0, Math.sin(st * 2.3));
      sprachMund = true;
    } else if (sprachMund) {
      mundAuf.scale.setScalar(0.001); mundZu.scale.setScalar(1); brauen.position.y = 0; sprachMund = false;
    }
    extras?.(zeit, dt);
  };
  const sprechen = (an, zeit = performance.now() / 1000) => { sprichtSeit = an ? zeit : -1; };
  let angriff = -1, angriffDauer = 0.35, luftGewicht = 0, sprachMund = false;
  const angreifen = (dauer = 0.35) => { angriff = 0; angriffDauer = dauer; };
  return { gruppe: wurzel, animieren, kopf, sprechen, angreifen, ruhe, entsorgen };
}

// Bausteine auch für Welt-Objekte (zusammengefügte Meshes mit Vertexfarben)
export { Teile, KUGEL, KUGEL_K, ZYL, KAPSEL, RING, KASTEN, KEGEL, DREH, V, gruppe };
