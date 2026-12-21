// Runde Polygonfiguren für die 3D-Version.
// Jede Figur besteht aus wenigen Gelenk-Gruppen (Becken, Oberkörper, Kopf, Arme, Beine).
// Pro Gruppe werden alle Formen zu EINEM Mesh mit Vertexfarben zusammengefügt
// (glatte Schattierung, wenige Zeichenaufrufe). Das Aussehen kommt aus AUSSEHEN (grafik16/figuren.js),
// damit Porträts und Figuren zusammenpassen.

import * as THREE from "../../vendor/three.module.min.js";
import { PORTRAITS } from "../grafik16/portraits.js";
import { KOERPER, KNOCHEN } from "./koerper_daten.js";
import { detailAuflegen } from "./oberflaechen.js";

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
// Körperhülle aus Blender: Stoff-Struktur nur auf der Kleidung (Vertex-Attribut „haut“ = 1 auf Haut und Stiefeln)
FIGUR_MAT.huelle = detailAuflegen(FIGUR_MAT.stoff.clone(), "stoff", { maske: "haut" });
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

/** Glied: verjüngter Zylinder von oben (0) nach unten (-laenge) mit runden Enden. */
function glied(t, farbe, laenge, rOben, rUnten, opt = {}) {
  t.add(ZYL(rOben / rUnten, 1), farbe, [0, -laenge / 2, 0], [0, 0, 0], [rUnten, laenge, rUnten], opt);
  t.add(KUGEL_K(), farbe, [0, 0, 0], [0, 0, 0], rOben, opt);
  t.add(KUGEL_K(), farbe, [0, -laenge, 0], [0, 0, 0], rUnten, opt);
}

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
const UNTERSCHENKEL = 0.36;
const RUMPF_Y = 0.96;     // Unterkante des Oberkörpers
const SCHULTER_Y = 0.44;  // relativ zum Oberkörper
const KOPF_Y = 0.6;       // relativ zum Oberkörper
const KOPF_R = 0.27;
const KOPF_MITTE = 0.25;  // Schädelmitte relativ zur Kopfgruppe

/** Punkt auf der Gesichtsoberfläche (Kopfgruppe), etwas hervorgehoben. */
/** Radius des eiförmigen Kopfes in der Höhe dy über der Schädelmitte. */
function kopfRadius(dy) {
  if (dy >= 0) return KOPF_R * Math.sqrt(Math.max(0, 1 - (dy / 0.285) ** 2));
  const u = dy / 0.3;
  return KOPF_R * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.22 * u * u);
}
const KOPF_PROFIL = Array.from({ length: 25 }, (_, i) => {
  const dy = 0.285 - (i / 24) * 0.585;
  return V(i === 0 || i === 24 ? 0 : kopfRadius(dy), dy);
}).reverse();
function aufGesicht(x, y, aussen = 0) {
  const r = kopfRadius(y - KOPF_MITTE);
  const z = Math.sqrt(Math.max(0, r * r - x * x)) * 0.98;
  return [x, y, z + aussen];
}

// ---------- Figur ----------

/**
 * Baut eine Figur aus einer AUSSEHEN-Beschreibung.
 * portrait: eigene Porträt-Angaben (Augen, Ausdruck), sonst PORTRAITS[schluessel].
 * Liefert { gruppe, animieren(zeit, tempo, dt, luft), kopf, sprechen(an) }. luft (0–1): Sprungpose.
 * Ursprung: zwischen den Füßen, Blick in Richtung +z.
 */
// ---------- Körperhülle aus Blender ----------

const huellenCache = new Map();
const ausBase64 = (b64, Typ) => { const roh = atob(b64); const u8 = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) u8[i] = roh.charCodeAt(i); return new Typ(u8.buffer); };

/** Geometrie der Hülle (einmal je Körperart), ohne Farben. */
function huellenGeometrie(art) {
  if (huellenCache.has(art)) return huellenCache.get(art);
  const k = KOERPER[art];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(ausBase64(k.pos, Float32Array), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(ausBase64(k.nor, Int8Array), 3, true));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(ausBase64(k.knochen, Uint8Array), 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(ausBase64(k.gewicht, Uint8Array), 4, true));
  g.setIndex(new THREE.BufferAttribute(ausBase64(k.index, Uint16Array), 1));
  const region = ausBase64(k.region, Uint8Array);
  const eintrag = { g, region };
  huellenCache.set(art, eintrag);
  return eintrag;
}

/** Hülle einfärben (Regionen nach AUSSEHEN) und an die Gelenk-Gruppen der Figur binden. */
function koerperHuelle(d, knochen, wurzel) {
  const { g: basis, region } = huellenGeometrie(d.koerper);
  const g = basis.clone();
  const farben = [d.haut, d.kleid, d.akzent, d.hose, d.stiefel, dunkler(d.stiefel, 0.55), d.armeHaut ? d.haut : d.kleid, d.haut].map((f) => new THREE.Color(f));
  const col = new Float32Array(region.length * 3);
  region.forEach((r, i) => { const c = farben[r]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; });
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const stoff = new Set([1, 2, 3, ...(d.armeHaut ? [] : [6])]);
  g.setAttribute("haut", new THREE.BufferAttribute(Float32Array.from(region, (r) => (stoff.has(r) ? 0 : 1)), 1));
  const mesh = new THREE.SkinnedMesh(g, FIGUR_MAT.huelle);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  wurzel.updateMatrixWorld(true);
  const skelett = new THREE.Skeleton(KNOCHEN.map((n) => knochen[n]));
  mesh.bind(skelett, new THREE.Matrix4());
  return mesh;
}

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

export function figurBauen(d, schluessel = null, portrait = null) {
  const p = portrait ?? ((schluessel && PORTRAITS[schluessel]) || {});
  const wurzel = new THREE.Group();
  const koerperGanz = gruppe(wurzel);      // federt beim Gehen
  const t = new Teile();
  const robe = Boolean(d.robe);
  const uniform = Boolean(d.uniform) && !robe;
  const akzentArt = /^#(e0b040|e6c45a|c9c9d6|d0a030)$/i.test(d.akzent) ? "glanz" : "stoff";
  // Durchgehende Körperhülle aus Blender (tools/blender/koerper.py) statt einzelner Glieder – sofern AUSSEHEN sie wählt
  const huelle = Boolean(d.koerper && KOERPER[d.koerper]) && !robe;

  // ----- Beine -----
  const beine = [], knie = [];
  for (const seite of [-1, 1]) {
    const bein = gruppe(koerperGanz, seite * 0.115, HUEFTE, 0);
    if (!huelle) glied(t, d.hose, OBERSCHENKEL, 0.095, 0.072, { art: "stoff" });
    t.in(bein);
    const k = gruppe(bein, 0, -OBERSCHENKEL, 0);
    if (!huelle) {
    glied(t, d.hose, UNTERSCHENKEL * 0.5, 0.07, 0.064, { art: "stoff" });
    // Stiefel: Schaft mit Umschlag und runder Fuß
    t.add(ZYL(1, 1), d.stiefel, [0, -UNTERSCHENKEL * 0.62, 0], [0, 0, 0], [0.074, UNTERSCHENKEL * 0.6, 0.078]);
    t.add(ZYL(1, 1), heller(d.stiefel, 0.12), [0, -UNTERSCHENKEL * 0.33, 0], [0, 0, 0], [0.084, 0.05, 0.088]);
    t.add(KUGEL(), d.stiefel, [0, -UNTERSCHENKEL - 0.02, 0.05], [0, 0, 0], [0.088, 0.07, 0.15]);
    t.add(ZYL(1, 1), dunkler(d.stiefel, 0.55), [0, -UNTERSCHENKEL - 0.075, 0.05], [0, 0, 0], [0.086, 0.025, 0.145]);
    } else {
      t.add(ZYL(1, 1), heller(d.stiefel, 0.12), [0, -UNTERSCHENKEL * 0.33, 0], [0, 0, 0], [0.082, 0.04, 0.084]); // Stiefelumschlag
    }
    t.in(k);
    beine.push(bein); knie.push(k);
    if (robe) bein.visible = false;
  }

  // ----- Becken (Rock, Gürtel, Robe) -----
  const becken = gruppe(koerperGanz, 0, 0, 0);
  if (!huelle) t.add(DREH([V(0, 0.76), V(0.17, 0.77), V(0.205, 0.84), V(0.21, 0.92), V(0.2, 0.99), V(0, 0.99)]), d.hose, [0, 0, 0], [0, 0, 0], [1, 1, 0.78], { art: "stoff" });
  if (robe) {
    t.add(DREH([V(0, 1.0), V(0.205, 1.0), V(0.225, 0.8), V(0.27, 0.5), V(0.33, 0.2), V(0.37, 0.06), V(0.35, 0.03), V(0, 0.03)], 26),
      d.kleid, [0, 0, 0], [0, 0, 0], [1, 1, 0.86], { art: "stoff", verlauf: 0.3 });
    t.add(RING(0.07), d.akzent, [0, 0.065, 0], [Math.PI / 2, 0, 0], [0.368, 0.318, 0.6], { art: akzentArt });
    // Füße schauen unter der Robe hervor
    for (const seite of [-1, 1]) t.add(KUGEL(), d.stiefel, [seite * 0.11, 0.045, 0.25], [0, 0, 0], [0.075, 0.05, 0.1]);
  } else if (uniform && d.extra === "skalpell") {
    // Langer Laborkittel, vorne offen
    t.add(DREH([V(0.2, 1.0), V(0.218, 0.86), V(0.25, 0.7), V(0.28, 0.54), V(0.265, 0.52)], 26, "kittel", 0.22, Math.PI * 2 - 0.44),
      d.kleid, [0, 0, 0], [0, 0, 0], [1, 1, 0.84], { art: "stoff", verlauf: 0.2 });
    for (const s of [-1, 1]) t.add(KASTEN(), d.akzent, [s * 0.05, 0.76, 0.205], [0.12, s * 0.22, 0], [0.012, 0.46, 0.012], { art: "stoff" });
  } else if (uniform) {
    // Kurze Uniformjacke bis zur Hüfte
    t.add(DREH([V(0.2, 1.0), V(0.212, 0.92), V(0.22, 0.86), V(0.2, 0.845), V(0, 0.845)], 24, "jacke"),
      d.kleid, [0, 0, 0], [0, 0, 0], [1, 1, 0.82], { art: "stoff", verlauf: 0.15 });
  } else {
    // Tunika-Rock bis über die Knie
    t.add(DREH([V(0.2, 1.0), V(0.215, 0.88), V(0.245, 0.74), V(0.27, 0.64), V(0.255, 0.62), V(0, 0.62)], 24),
      d.kleid, [0, 0, 0], [0, 0, 0], [1, 1, 0.82], { art: "stoff", verlauf: 0.25 });
  }
  if (d.schuerze) {
    const lang = robe ? 0.8 : 0.42;
    t.add(DREH([V(0.235, 1.0), V(0.25, 1.0 - lang * 0.5), V(0.3, 1.0 - lang), V(0.29, 0.99 - lang)], 12, `schuerze${robe}`, -Math.PI * 0.3, Math.PI * 0.6),
      d.schuerze, [0, 0.02, 0], [0, 0, 0], [1, 1, 0.9], { art: "stoff" });
  }
  // Gürtel mit Schnalle (Uniform: dunkler Gürtel, silberne Schnalle)
  const guertel = uniform ? "#22242c" : d.akzent;
  t.add(RING(0.16), guertel, [0, 0.995, 0], [Math.PI / 2, 0, 0], [0.212, 0.168, 0.35], { art: uniform ? "matt" : akzentArt });
  t.add(KASTEN(), uniform ? "#c8ccd8" : "#e0c070", [0, 0.995, 0.17], [0, 0, 0], [0.07, 0.055, 0.025], { art: "glanz" });
  t.add(KASTEN(), uniform ? d.akzent : dunkler(d.akzent, 0.6), [0, 0.995, 0.182], [0, 0, 0], [0.035, 0.025, 0.01], uniform ? { art: "leucht" } : {});
  if (d.schuerze && !robe) t.add(KASTEN(), d.schuerze, [0, 1.12, 0.16], [0.08, 0, 0], [0.26, 0.26, 0.02], { art: "stoff" });
  t.in(becken);

  // ----- Oberkörper -----
  const rumpf = gruppe(koerperGanz, 0, RUMPF_Y, 0);
  if (!huelle) t.add(DREH([V(0, 0), V(0.195, 0), V(0.19, 0.1), V(0.215, 0.26), V(0.235, 0.38), V(0.225, 0.46), V(0.17, 0.52), V(0.09, 0.55), V(0, 0.555)], 24),
    d.kleid, [0, 0, 0], [0, 0, 0], [1.05, 1, 0.72], { art: "stoff", verlauf: 0.18 });
  if (d.schuerze) t.add(KASTEN(), d.schuerze, [0, 0.2, 0.165], [-0.12, 0, 0], [0.28, 0.32, 0.02], { art: "stoff" });
  // Kragen / Ausschnitt
  if (robe) {
    for (const s of [-1, 1]) t.add(KAPSEL(), d.akzent, [s * 0.058, 0.43, 0.15], [-0.35, 0, -s * 0.62], [0.02, 0.09, 0.02], { art: akzentArt });
    t.add(KUGEL_K(), d.haut, [0, 0.47, 0.12], [0, 0, 0], [0.07, 0.06, 0.03]);
  } else if (uniform) {
    // Stehkragen, Reißverschluss mit Akzentstreifen, Abzeichen auf der Brust
    t.add(ZYL(0.92, 1, 20), d.akzent, [0, 0.545, 0], [0.12, 0, 0], [0.105, 0.07, 0.095], { art: "stoff" });
    const vorn = [[0.03, 0.142], [0.12, 0.142], [0.22, 0.153], [0.32, 0.166], [0.42, 0.164], [0.5, 0.125]];
    for (let i = 0; i < vorn.length - 1; i++) {
      const [y0, z0] = vorn[i], [y1, z1] = vorn[i + 1];
      zwischen(t, KASTEN(), d.akzent, [0, y0, z0 + 0.004], [0, y1, z1 + 0.004], 0.016, { art: "stoff" });
      zwischen(t, KASTEN(), "#b8bcc8", [0, y0, z0 + 0.008], [0, y1, z1 + 0.008], 0.005, { art: "glanz" });
    }
    t.add(ZYL(1, 1, 6), "#e0c060", [-0.105, 0.36, 0.152], [Math.PI / 2, 0, 0.5], [0.032, 0.012, 0.032], { art: "glanz" });
    t.add(KUGEL_K(), d.akzent, [-0.105, 0.36, 0.159], [0, 0, 0], [0.014, 0.014, 0.006], { art: "leucht" });
    // Schulternähte in der Akzentfarbe
    for (const s of [-1, 1]) zwischen(t, KAPSEL(), d.akzent, [s * 0.1, 0.515, 0.01], [s * 0.245, 0.455, 0.01], 0.012, { art: "stoff" });
  } else {
    t.add(RING(0.38), d.akzent, [0, 0.52, 0], [Math.PI / 2 + 0.15, 0, 0], [0.12, 0.1, 0.12], { art: akzentArt });
  }
  // Knöpfe oder Schnürung
  if (!robe && !uniform && !d.schuerze) for (let i = 0; i < 3; i++) t.add(KUGEL_K(), d.akzent, [0, 0.12 + i * 0.1, 0.168 + Math.sin(i) * 0.003], [0, 0, 0], 0.017, { art: akzentArt });
  // Hals
  if (!huelle) t.add(ZYL(0.9, 1), d.haut, [0, 0.58, 0], [0, 0, 0], [0.075, 0.14, 0.075]);
  t.in(rumpf);

  // ----- Arme -----
  const arme = [], ellbogen = [];
  for (const seite of [-1, 1]) {
    const arm = gruppe(rumpf, seite * 0.27, SCHULTER_Y, 0);
    arm.rotation.z = seite * 0.1;
    const aermel = d.armeHaut ? d.haut : d.kleid;
    if (!huelle) {
      t.add(KUGEL(), d.kleid, [0, -0.01, 0], [0, 0, 0], [0.09, 0.085, 0.085], { art: "stoff" });
      glied(t, aermel, 0.27, 0.07, 0.058, { art: d.armeHaut ? "matt" : "stoff" });
    }
    if (d.armeHaut) t.add(RING(0.4), d.kleid, [0, -0.06, 0], [Math.PI / 2, 0, 0], [0.085, 0.085, 0.12], { art: "stoff" });
    if (uniform) t.add(KASTEN(), d.akzent, [seite * 0.066, -0.13, 0], [0, 0, seite * 0.04], [0.012, 0.2, 0.03], { art: "stoff" });
    t.in(arm);
    const e = gruppe(arm, 0, -0.27, 0);
    e.rotation.x = -0.18;
    if (!huelle) glied(t, d.armeHaut ? d.haut : d.kleid, 0.24, 0.058, 0.05, { art: d.armeHaut ? "matt" : "stoff" });
    if (robe && !d.armeHaut) t.add(DREH([V(0.06, 0.0), V(0.085, -0.16), V(0.105, -0.25), V(0.095, -0.26), V(0.05, -0.12)], 14, "aermelrobe"), d.kleid, [0, 0, 0], [0, 0, 0], 1, { art: "stoff" });
    if (!huelle) {
      t.add(RING(0.35), d.akzent, [0, -0.215, 0], [Math.PI / 2, 0, 0], [0.056, 0.056, 0.12], { art: akzentArt });
      // Hand mit Daumen
      t.add(KUGEL(), d.haut, [0, -0.29, 0.005], [0, 0, 0], [0.052, 0.068, 0.045]);
      t.add(KAPSEL(), d.haut, [seite * -0.03, -0.27, 0.035], [0.4, 0, seite * 0.6], [0.018, 0.035, 0.018]);
    }
    t.in(e);
    arme.push(arm); ellbogen.push(e);
  }

  // ----- Kopf -----
  const kopf = gruppe(rumpf, 0, KOPF_Y, 0);
  const haut = d.haut;
  t.add(DREH(KOPF_PROFIL, 30, "kopf"), haut, [0, KOPF_MITTE, 0], [0, 0, 0], [1, 1, 0.98]);
  for (const s of [-1, 1]) {
    t.add(KUGEL_K(), haut, [s * 0.262, KOPF_MITTE, -0.01], [0, 0, 0], [0.04, 0.066, 0.05]);           // Ohr
    t.add(KUGEL_K(), dunkler(haut, 0.82), [s * 0.274, KOPF_MITTE - 0.005, -0.005], [0, 0, 0], [0.018, 0.04, 0.03]);
  }
  // Nase
  t.add(KUGEL_K(), heller(haut, 0.05), aufGesicht(0, 0.19, 0.006), [0, 0, 0], [0.04, 0.045, 0.05]);
  for (const s of [-1, 1]) t.add(KUGEL_K(), dunkler(haut, 0.86), aufGesicht(s * 0.025, 0.17, 0.005), [0, 0, 0], [0.018, 0.016, 0.02]);
  // Mund
  const ausdruck = p.ausdruck ?? "froh";
  const lippe = new THREE.Color(haut).lerp(new THREE.Color("#a03040"), 0.45).getHexString();
  if (ausdruck === "froh" || ausdruck === "neugierig") {
    t.add(RING(0.22, Math.PI), `#${lippe}`, aufGesicht(0, 0.115, -0.006), [0, 0, Math.PI], [0.05, 0.034, 0.03]);
  } else if (ausdruck === "mutig") {
    t.add(RING(0.22, Math.PI * 0.8), `#${lippe}`, aufGesicht(0.012, 0.11, -0.006), [0, 0, Math.PI + 0.25], [0.045, 0.026, 0.03]);
  } else {
    t.add(KAPSEL(), `#${lippe}`, aufGesicht(0, 0.105, -0.004), [0, 0, Math.PI / 2], [0.009, 0.05, 0.009]);
  }
  // Wangenrot
  if (d.wangen || ausdruck === "froh") for (const s of [-1, 1]) t.add(KUGEL_K(), new THREE.Color(haut).lerp(new THREE.Color("#ff6a7a"), 0.35).getStyle(), aufGesicht(s * 0.145, 0.15, -0.012), [0, s * 0.5, 0], [0.045, 0.028, 0.02]);
  // Augenbrauen
  const brauenFarbe = d.frisur === "glatze" && d.bartfarbe ? d.bartfarbe : (d.bart ? d.bartfarbe : d.haare);
  for (const s of [-1, 1]) {
    const neigung = ausdruck === "mutig" ? s * 0.32 : ausdruck === "neugierig" ? s * -0.18 : s * -0.08;
    const dick = p.alt || d.bart ? 0.02 : 0.014;
    t.add(KAPSEL(), brauenFarbe, aufGesicht(s * 0.095, 0.335, -0.004), [0, s * 0.35, Math.PI / 2 + neigung], [dick, 0.06, dick]);
  }
  // Falten bei Älteren
  if (p.alt) for (const s of [-1, 1]) t.add(KAPSEL(), dunkler(haut, 0.8), aufGesicht(s * 0.17, 0.24, -0.006), [0, s * 0.6, 0.4 * s], [0.006, 0.03, 0.006]);
  // Ohrringe
  if (p.ohrringe) for (const s of [-1, 1]) t.add(RING(0.3), "#e0b040", [s * 0.27, KOPF_MITTE - 0.075, 0.0], [0, Math.PI / 2, 0], 0.022, { art: "glanz" });
  // Ruß beim Schmied
  if (p.russ) for (const [x, y] of [[-0.12, 0.17], [0.15, 0.3], [0.1, 0.13]]) t.add(KUGEL_K(), dunkler(haut, 0.6), aufGesicht(x, y, -0.008), [0, 0, 0], [0.02, 0.015, 0.012]);
  t.in(kopf);

  // Augen (eigene Gruppe zum Blinzeln)
  const augen = gruppe(kopf, 0, 0.27, 0);
  const iris = p.augen ?? "#4a6a3a";
  for (const s of [-1, 1]) {
    const [x, y, z] = aufGesicht(s * 0.092, 0.27, -0.016);
    const dreh = [0, Math.asin((s * 0.092) / KOPF_R) * 0.9, 0];
    t.add(KUGEL(), "#f6f2ee", [x, y - 0.27, z], dreh, [0.05, 0.058, 0.03]);
    t.add(KUGEL_K(), iris, [x - s * 0.006, y - 0.27 - 0.004, z + 0.022], dreh, [0.031, 0.036, 0.012]);
    t.add(KUGEL_K(), "#120a14", [x - s * 0.006, y - 0.27 - 0.004, z + 0.03], dreh, [0.016, 0.019, 0.006]);
    t.add(KUGEL_K(), "#ffffff", [x - s * 0.016, y - 0.27 + 0.014, z + 0.036], dreh, 0.008, { art: "leucht" });
    // Oberlid / Wimpernlinie
    const lid = ausdruck === "weise" ? 0.012 : 0.04;
    t.add(RING(0.3, Math.PI), dunkler(d.haare === "#e6e2d8" ? "#8a7a6a" : d.haare, 0.6), [x, y - 0.27 + lid - 0.01, z + 0.004], [0, dreh[1], 0], [0.052, 0.03, 0.03]);
    if (ausdruck === "weise") t.add(KUGEL_K(), haut, [x, y - 0.27 + 0.035, z - 0.002], dreh, [0.056, 0.04, 0.035]);
  }
  t.in(augen, { schatten: false });

  // ----- Merkmale, Haare, Bart, Ausrüstung -----
  kopfExtras(t, d);
  t.in(kopf);
  frisur(t, kopf, d);
  t.in(kopf, { schatten: false, oberflaeche: { matt: "haar" } }); // Strähnen nur auf den Haaren, nicht auf Hüten und Kapuzen (stoff/glanz)
  bart(t, d);
  t.in(kopf, { oberflaeche: { matt: "haar" } });
  const extras = ausruestung(t, rumpf, arme, ellbogen, d);
  if (huelle) {
    const knochen = { becken, rumpf, kopf, bein_n: beine[0], knie_n: knie[0], fuss_n: knie[0], bein_p: beine[1], knie_p: knie[1], fuss_p: knie[1], arm_n: arme[0], ell_n: ellbogen[0], arm_p: arme[1], ell_p: ellbogen[1] };
    wurzel.add(koerperHuelle(d, knochen, wurzel));
  }

  wurzel.traverse((o) => { if (o.isMesh) o.userData.figur = true; });

  // ----- Animation -----
  let phase = 0, blinzeln = 2 + Math.random() * 3, sprichtSeit = -1;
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
    // Blinzeln
    blinzeln -= dt;
    augen.scale.y = blinzeln < 0.12 ? 0.15 : 1;
    if (blinzeln < 0) blinzeln = 2.5 + Math.random() * 3.5;
    extras?.(zeit, dt);
  };
  const sprechen = (an, zeit = performance.now() / 1000) => { sprichtSeit = an ? zeit : -1; };
  let angriff = -1, angriffDauer = 0.35, luftGewicht = 0;
  const angreifen = (dauer = 0.35) => { angriff = 0; angriffDauer = dauer; };
  return { gruppe: wurzel, animieren, kopf, sprechen, angreifen, ruhe };
}

// ---------- Frisuren ----------

function haarKappe(t, farbe, { r = 0.29, theta = 0.56, neigung = -0.52, y = KOPF_MITTE + 0.01 } = {}) {
  t.add(geo(`kappe${theta}`, () => new THREE.SphereGeometry(1, 26, 14, 0, Math.PI * 2, 0, Math.PI * theta)),
    farbe, [0, y, -0.012], [neigung, 0, 0], [r, r * 1.04, r * 1.02]);
}

function pony(t, farbe, n = 6, { hoehe = 0.39, breite = 0.2, laenge = 0.07 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) - 0.5;
    const x = u * breite * 2;
    const [px, py, pz] = aufGesicht(x, hoehe - Math.abs(u) * 0.05, 0.01);
    t.add(KUGEL(), i % 2 ? farbe : heller(farbe, 0.06), [px, py, pz - 0.02], [0.5, u * 1.2, u * 0.6], [0.05, laenge, 0.045]);
  }
}

function frisur(t, kopf, d) {
  const f = d.frisur, h = d.haare;
  const glanz = heller(h, 0.18);
  if (f === "kurz" || f === "lockig" || f === "zopf" || f === "lang" || f === "dutt") {
    haarKappe(t, h);
    if (f !== "dutt") pony(t, h, f === "lockig" ? 7 : 6);
    else for (const s of [-1, 1]) t.add(KUGEL(), h, [s * 0.12, KOPF_MITTE + 0.17, 0.17], [0.3, 0, s * 0.8], [0.13, 0.06, 0.08]);
    // Koteletten
    for (const s of [-1, 1]) t.add(KUGEL(), h, [s * 0.245, KOPF_MITTE + 0.02, 0.06], [0, 0, 0], [0.045, 0.11, 0.06]);
  }
  if (f === "lockig") {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const hoch = 0.12 + Math.sin(i * 1.7) * 0.03;
      t.add(KUGEL_K(), i % 3 ? h : glanz, [Math.sin(a) * 0.255, KOPF_MITTE + hoch, Math.cos(a) * 0.24 - 0.04], [0, 0, 0], 0.075);
    }
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.6 + (i / 6) * Math.PI * 0.8;
      t.add(KUGEL_K(), h, [Math.sin(a) * 0.26, KOPF_MITTE - 0.06, Math.cos(a) * 0.24], [0, 0, 0], 0.07);
    }
  }
  if (f === "lang" || d.langhaar) {
    // Offene Haarschale: Eine Drehfläche ist nur von einer Seite sichtbar. Darum zweimal anlegen,
    // einmal mit der Innenseite (von vorn neben dem Gesicht) und einmal mit der Außenseite (von hinten).
    const profil = [V(0.2, 0.36), V(0.285, 0.26), V(0.3, 0.05), V(0.29, -0.2), V(0.25, -0.33), V(0.2, -0.34)];
    for (const [punkte, key] of [[profil, "langhaar"], [[...profil].reverse(), "langhaar_aussen"]]) {
      t.add(DREH(punkte, 22, key, Math.PI * 0.3, Math.PI * 1.4),
        h, [0, KOPF_MITTE - 0.02, -0.06], [0, 0, 0], [1, 1, 0.8], { zu: dunkler(h, 0.85) });
    }
    for (const s of [-1, 1]) {
      t.add(KAPSEL(), h, [s * 0.235, KOPF_MITTE - 0.15, 0.08], [0.1, 0, s * 0.06], [0.05, 0.2, 0.05]);
      t.add(KAPSEL(), glanz, [s * 0.26, KOPF_MITTE - 0.13, 0.0], [0, 0, s * 0.04], [0.035, 0.22, 0.035]);
    }
  }
  if (f === "zopf") {
    for (let i = 0; i < 6; i++) {
      t.add(KUGEL_K(), i % 2 ? h : glanz, [0, KOPF_MITTE + 0.05 - i * 0.085, -0.29 - i * 0.022], [0, 0, 0], [0.065 - i * 0.004, 0.06, 0.06]);
    }
    t.add(KUGEL_K(), d.akzent, [0, KOPF_MITTE - 0.48, -0.42], [0, 0, 0], 0.035);
  }
  if (f === "dutt") {
    t.add(KUGEL(), h, [0, KOPF_MITTE + 0.24, -0.1], [0, 0, 0], [0.13, 0.12, 0.12]);
    t.add(RING(0.2, Math.PI * 1.5), glanz, [0, KOPF_MITTE + 0.24, -0.1], [Math.PI / 2, 0, 0], [0.11, 0.11, 0.2]);
    t.add(RING(0.25), d.akzent, [0, KOPF_MITTE + 0.18, -0.07], [Math.PI / 2 - 0.4, 0, 0], [0.105, 0.105, 0.15]);
    t.add(RING(0.08), d.akzent, [0, KOPF_MITTE + 0.1, 0], [Math.PI / 2 - 0.32, 0, 0], [0.292, 0.292, 0.3]);
  }
  if (f === "irokese") {
    // Seiten kurz rasiert (Haarfarbe mit Haut gemischt), Kamm von der Stirn bis in den Nacken
    const stoppel = `#${new THREE.Color(h).lerp(new THREE.Color(d.haut), 0.55).getHexString()}`;
    haarKappe(t, stoppel, { r: 0.276, theta: 0.5 });
    for (let i = 0; i < 9; i++) {
      const phi = 0.75 - i * 0.27;
      const hoch = 0.1 - Math.abs(i - 3) * 0.008;
      const r = 0.27;
      t.add(KAPSEL(), i % 2 ? h : glanz, [0, KOPF_MITTE + Math.cos(phi) * r, Math.sin(phi) * r - 0.01], [phi, 0, 0], [0.032, hoch, 0.05]);
    }
    return;
  }
  if (f === "glatze") {
    t.add(RING(0.2, Math.PI * 1.05), h, [0, KOPF_MITTE - 0.01, -0.01], [Math.PI / 2 - 0.12, 0, Math.PI * 0.975], [0.262, 0.262, 0.32]);
    t.add(KUGEL_K(), heller(d.haut, 0.25), [-0.08, KOPF_MITTE + 0.22, 0.08], [0, 0, 0], [0.06, 0.03, 0.05], { art: "matt" });
  }
  if (f === "kapuze") {
    const stoff = d.kapuze;
    // Strähnen unter der Kapuze
    pony(t, h, 5, { hoehe: 0.37, breite: 0.17 });
    // Kapuze: offene Kugelschale um den Kopf
    t.add(geo("kapuze", () => new THREE.SphereGeometry(1, 26, 16, Math.PI * 0.76, Math.PI * 1.48, 0, Math.PI * 0.7)),
      stoff, [0, KOPF_MITTE + 0.01, -0.01], [0, 0, 0], [0.335, 0.35, 0.335], { art: "stoff" });
    t.add(RING(0.18, Math.PI * 1.15), dunkler(stoff, 0.8), [0, KOPF_MITTE + 0.0, 0.16], [0, 0, -Math.PI * 0.075], [0.3, 0.32, 0.25], { art: "stoff" });
    // Zipfel und Umhang über den Schultern
    t.add(KEGEL(), stoff, [0, KOPF_MITTE + 0.05, -0.36], [-1.9, 0, 0], [0.12, 0.3, 0.12], { art: "stoff" });
    t.add(DREH([V(0.12, 0.0), V(0.3, -0.12), V(0.42, -0.32), V(0.44, -0.36)], 24, "umhang"), stoff, [0, -0.02, -0.02], [0, 0, 0], [1, 1, 0.82], { art: "stoff", verlauf: 0.25 });
  }
  if (f === "spitzhut") {
    haarKappe(t, h, { theta: 0.58 });
    pony(t, h, 5, { hoehe: 0.37 });
    const hut = d.hut;
    // Krempe leicht gewellt, Spitze geknickt
    t.add(DREH([V(0.18, 0.02), V(0.42, 0.0), V(0.52, -0.035), V(0.54, -0.02), V(0.42, 0.025), V(0.18, 0.05)], 30, "krempe"),
      hut, [0, KOPF_MITTE + 0.17, -0.01], [-0.12, 0, 0], 1, { art: "stoff" });
    t.add(DREH([V(0.29, 0), V(0.26, 0.12), V(0.2, 0.26), V(0.13, 0.38), V(0.07, 0.48), V(0.02, 0.54), V(0, 0.55)], 24, "hutkegel"),
      hut, [0, KOPF_MITTE + 0.18, -0.03], [-0.16, 0, 0], 1, { art: "stoff", verlauf: 0.15 });
    t.add(KEGEL(14), hut, [0, KOPF_MITTE + 0.78, -0.2], [-0.95, 0, 0], [0.035, 0.22, 0.035], { art: "stoff" });
    t.add(ZYL(0.97, 1, 24), d.hutband, [0, KOPF_MITTE + 0.215, -0.035], [-0.16, 0, 0], [0.272, 0.06, 0.272], { art: "glanz" });
    // Sterne am Hut
    for (const [a, hy] of [[0.3, 0.33], [-0.5, 0.45], [1.2, 0.27]]) {
      const r = 0.25 - hy * 0.33;
      t.add(geo("stern", () => new THREE.OctahedronGeometry(1, 0)), "#ffe680", [Math.sin(a) * r, KOPF_MITTE + 0.18 + hy, Math.cos(a) * r - 0.03 - hy * 0.08], [0, a, 0], [0.025, 0.035, 0.01], { art: "leucht" });
    }
  }
}

// ---------- Merkmale und Kopfausrüstung ----------

/** Alien-Merkmale (spitze Ohren, Fühler, Leuchtzeichen, Hörner) und was die Klassen am Kopf tragen. */
function kopfExtras(t, d) {
  const m = d.merkmal, haut = d.haut, akzent = d.akzent ?? "#38d0e0";
  if (m === "spitzohren") for (const s of [-1, 1]) t.add(KEGEL(10), haut, [s * 0.285, KOPF_MITTE + 0.075, -0.025], [0, 0, -s * 0.42], [0.03, 0.13, 0.04]);
  if (m === "fuehler") for (const s of [-1, 1]) {
    const a = [s * 0.07, KOPF_MITTE + 0.24, 0.04], b = [s * 0.17, KOPF_MITTE + 0.48, 0.07];
    zwischen(t, ZYL(0.6, 1, 8), haut, a, b, 0.016);
    t.add(KUGEL_K(), akzent, b, [0, 0, 0], 0.034, { art: "leucht" });
  }
  if (m === "stirnmal") {
    for (const s of [-1, 1]) for (const [x, y] of [[0.2, 0.3], [0.21, 0.22], [0.2, 0.14]]) t.add(KUGEL_K(), akzent, aufGesicht(s * x, y, -0.006), [0, 0, 0], 0.012, { art: "leucht" });
    t.add(geo("stern", () => new THREE.OctahedronGeometry(1, 0)), akzent, aufGesicht(0, 0.4, 0.0), [0, 0, 0], [0.018, 0.026, 0.008], { art: "leucht" });
  }
  if (m === "hoerner") for (const s of [-1, 1]) t.add(KEGEL(12), "#e8dcc8", [s * 0.12, KOPF_MITTE + 0.26, 0.07], [-0.25, 0, -s * 0.38], [0.035, 0.13, 0.035], { art: "glanz" });

  const e = d.extra;
  if (e === "skalpell") {
    // Datenvisier vor einem Auge mit Bügel zum Ohr
    const [x, y, z] = aufGesicht(-0.092, 0.27, 0.03);
    t.add(KASTEN(), "#38d0e0", [x, y, z], [0, -0.33, 0], [0.11, 0.055, 0.008], { art: "leucht" });
    zwischen(t, KASTEN(), "#c8ccd8", [x - 0.05, y + 0.01, z - 0.02], [-0.27, KOPF_MITTE + 0.02, 0.02], 0.012, { art: "glanz" });
  }
  if (e === "ingenieur") {
    // Schutzbrille auf der Stirn
    const dy = 0.15, r = kopfRadius(dy) + 0.035;
    t.add(RING(0.1), "#2a2a32", [0, KOPF_MITTE + dy, -0.01], [Math.PI / 2 + 0.08, 0, 0], [r, r, 0.3]);
    for (const s of [-1, 1]) {
      const [x, y, z] = aufGesicht(s * 0.085, KOPF_MITTE + dy + 0.01, 0.06);
      t.add(ZYL(1, 1, 14), "#3a3a44", [x, y, z], [Math.PI / 2 - 0.25, s * 0.3, 0], [0.058, 0.05, 0.058], { art: "glanz" });
      t.add(ZYL(1, 1, 14), "#ffb040", [x + s * 0.008, y + 0.006, z + 0.026], [Math.PI / 2 - 0.25, s * 0.3, 0], [0.044, 0.01, 0.044], { art: "leucht" });
    }
  }
  if (e === "funk") {
    // Headset: Bügel über dem Kopf, Hörer am rechten Ohr, Mikrofon vor dem Mund
    t.add(RING(0.06, Math.PI), "#2a2c34", [0, KOPF_MITTE + 0.01, -0.02], [0, 0, 0], [0.305, 0.31, 0.4]);
    t.add(ZYL(1, 1, 16), "#2a2c34", [-0.29, KOPF_MITTE, -0.01], [0, 0, Math.PI / 2], [0.06, 0.04, 0.06]);
    t.add(ZYL(1, 1, 16), akzent, [-0.312, KOPF_MITTE, -0.01], [0, 0, Math.PI / 2], [0.035, 0.008, 0.035], { art: "leucht" });
    const mund = aufGesicht(-0.07, 0.11, 0.04);
    zwischen(t, ZYL(1, 1, 6), "#2a2c34", [-0.29, KOPF_MITTE - 0.03, 0.03], mund, 0.009);
    t.add(KUGEL_K(), "#1a1a20", mund, [0, 0, 0], 0.02);
  }
}

function bart(t, d) {
  if (!d.bart) return;
  const b = d.bartfarbe, hell = heller(b, 0.15);
  if (d.bart === "lang") {
    t.add(DREH([V(0, -0.36), V(0.06, -0.33), V(0.14, -0.2), V(0.19, -0.05), V(0.2, 0.06), V(0.16, 0.12), V(0, 0.13)], 22, "bartlang"),
      b, [0, KOPF_MITTE - 0.13, 0.12], [0.25, 0, 0], [1, 1, 0.75]);
    for (let i = 0; i < 5; i++) t.add(KAPSEL(), i % 2 ? hell : b, [(i - 2) * 0.055, KOPF_MITTE - 0.36, 0.16 + Math.abs(i - 2) * -0.015], [0.2, 0, (i - 2) * 0.08], [0.03, 0.08, 0.03]);
    for (const s of [-1, 1]) t.add(KAPSEL(), hell, aufGesicht(s * 0.06, 0.13, 0.01), [0, 0, Math.PI / 2 + s * 0.35], [0.03, 0.06, 0.03]);
  } else {
    t.add(KUGEL(), b, [0, KOPF_MITTE - 0.12, 0.09], [0.2, 0, 0], [0.22, 0.17, 0.17]);
    for (const s of [-1, 1]) {
      t.add(KAPSEL(), hell, aufGesicht(s * 0.06, 0.135, 0.012), [0, 0, Math.PI / 2 + s * 0.4], [0.032, 0.055, 0.032]);
      for (let i = 0; i < 3; i++) t.add(KUGEL_K(), i % 2 ? hell : b, [s * 0.075, KOPF_MITTE - 0.28 - i * 0.07, 0.19 - i * 0.01], [0, 0, 0], [0.04, 0.045, 0.04]);
      t.add(RING(0.4), "#c8c8d0", [s * 0.075, KOPF_MITTE - 0.31, 0.19], [Math.PI / 2, 0, 0], [0.035, 0.035, 0.06], { art: "glanz" });
    }
  }
}

// ---------- Ausrüstung ----------

function ausruestung(t, rumpf, arme, ellbogen, d) {
  const holz = "#7a5230", holzHell = "#9a6a3e";
  const e = d.extra;
  let anim = null;
  if (e === "schwert") {
    // Schwert in der Scheide auf dem Rücken
    const s = gruppe(rumpf, 0.02, 0.24, -0.2);
    s.rotation.z = -0.65;
    t.add(ZYL(0.9, 1), "#5a3420", [0, -0.05, 0], [0, 0, 0], [0.045, 0.62, 0.025]);
    t.add(ZYL(1, 1), "#d0a030", [0, -0.34, 0], [0, 0, 0], [0.048, 0.05, 0.03], { art: "glanz" });
    t.add(KAPSEL(), "#d0a030", [0, 0.27, 0], [0, 0, Math.PI / 2], [0.03, 0.18, 0.03], { art: "glanz" });
    t.add(ZYL(1, 1), "#4a2a1a", [0, 0.35, 0], [0, 0, 0], [0.022, 0.13, 0.022]);
    t.add(KUGEL_K(), "#d0a030", [0, 0.43, 0], [0, 0, 0], 0.035, { art: "glanz" });
    t.in(s);
    // Riemen und Schulterpanzer
    t.add(RING(0.12), "#5a3420", [0, 0.28, 0], [Math.PI / 2 - 0.1, 0.6, 0], [0.235, 0.17, 0.2]);
    for (const seite of [-1, 1]) {
      t.add(geo("panzer", () => new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), "#c8ccd8", [seite * 0.29, SCHULTER_Y + 0.02, 0], [0, 0, seite * -0.5], [0.12, 0.08, 0.11], { art: "glanz" });
      t.add(RING(0.25), "#9a9eb0", [seite * 0.29, SCHULTER_Y + 0.0, 0], [Math.PI / 2, 0, seite * -0.5], [0.115, 0.105, 0.1], { art: "glanz" });
      t.add(KUGEL_K(), "#e0c070", [seite * 0.33, SCHULTER_Y + 0.05, 0.06], [0, 0, 0], 0.014, { art: "glanz" });
    }
    t.in(rumpf);
  }
  if (e === "stab" || e === "wanderstab") {
    const hand = ellbogen[1];
    const stab = gruppe(hand, 0, -0.29, 0.03);
    stab.rotation.x = 0.18;
    t.add(ZYL(1, 1, 10), holz, [0, 0.05, 0], [0, 0, 0], [0.032, 1.75, 0.032]);
    for (let i = 0; i < 3; i++) t.add(RING(0.35), holzHell, [0, 0.5 + i * 0.07, 0], [Math.PI / 2, 0, 0], [0.036, 0.036, 0.1]);
    if (e === "stab") {
      t.add(RING(0.2), "#e0b040", [0, 0.97, 0], [0, 0, 0], [0.08, 0.1, 0.12], { art: "glanz" });
      t.in(stab);
      const kristall = gruppe(stab, 0, 1.0, 0);
      t.add(geo("kristall", () => new THREE.OctahedronGeometry(1, 0)), "#7ae8ff", [0, 0, 0], [0, 0, 0], [0.07, 0.12, 0.07], { art: "leucht" });
      t.in(kristall);
      anim = (zeit) => { kristall.rotation.y = zeit * 1.6; kristall.position.y = 1.0 + Math.sin(zeit * 2.4) * 0.015; };
    } else {
      t.add(KUGEL_K(), holzHell, [0, 0.95, 0], [0, 0, 0], [0.07, 0.06, 0.07]);
      t.add(RING(0.4, Math.PI * 1.2), holz, [0, 1.0, 0], [0, 0, 0], [0.08, 0.08, 0.1]);
      t.in(stab);
    }
  }
  if (e === "koecher") {
    const k = gruppe(rumpf, 0.1, 0.3, -0.2);
    k.rotation.z = -0.35;
    t.add(ZYL(1.1, 1), "#7a4a28", [0, 0, 0], [0, 0, 0], [0.075, 0.5, 0.075]);
    t.add(RING(0.3), "#5a3420", [0, 0.24, 0], [Math.PI / 2, 0, 0], [0.08, 0.08, 0.1]);
    for (let i = 0; i < 4; i++) {
      t.add(ZYL(1, 1, 6), "#c8a878", [(i - 1.5) * 0.03, 0.32, (i % 2) * 0.03], [0, 0, 0], [0.008, 0.2, 0.008]);
      t.add(KASTEN(), i === 1 ? "#c04040" : "#f0f0f0", [(i - 1.5) * 0.03, 0.42, (i % 2) * 0.03], [0, 0, 0], [0.012, 0.07, 0.04]);
    }
    t.in(k);
    const bogen = gruppe(rumpf, -0.05, 0.3, -0.23);
    bogen.rotation.set(0, 0, Math.PI / 2 + 0.35);
    t.add(RING(0.045, Math.PI * 0.8), holz, [0, 0, 0], [0, 0, -Math.PI * 0.4 + Math.PI / 2], [0.34, 0.34, 0.34]);
    t.in(bogen);
    t.add(RING(0.1), "#5a3420", [0, 0.28, 0], [Math.PI / 2 - 0.1, -0.6, 0], [0.235, 0.17, 0.2]);
    t.in(rumpf);
  }
  if (e === "laute") {
    const l = gruppe(rumpf, -0.02, 0.22, -0.22);
    l.rotation.set(0, 0, 0.55);
    t.add(KUGEL(), "#b8742a", [0, 0, 0], [0, 0, 0], [0.17, 0.22, 0.07]);
    t.add(ZYL(1, 1, 16), "#3a2010", [0, 0.03, -0.065], [Math.PI / 2, 0, 0], [0.05, 0.01, 0.05]);
    t.add(KASTEN(), holz, [0, 0.36, 0], [0, 0, 0], [0.05, 0.36, 0.035]);
    t.add(KASTEN(), "#5a3420", [0, 0.56, -0.01], [-0.4, 0, 0], [0.07, 0.1, 0.035]);
    t.in(l);
    t.add(RING(0.1), d.akzent, [0, 0.28, 0], [Math.PI / 2 - 0.1, 0.6, 0], [0.235, 0.17, 0.2]);
    t.in(rumpf);
  }
  if (e === "skalpell") {
    // Laser-Skalpell im Rückenhalter: Griff, Emitter und leuchtende Klinge über der Schulter
    const s = gruppe(rumpf, 0.04, 0.22, -0.19);
    s.rotation.z = -0.6;
    t.add(ZYL(1, 1, 10), "#2a2e3a", [0, -0.02, 0], [0, 0, 0], [0.04, 0.24, 0.03]);
    t.add(ZYL(1, 1, 12), "#c8ccd8", [0, 0.16, 0], [0, 0, 0], [0.028, 0.14, 0.028], { art: "glanz" });
    t.add(ZYL(1, 1, 12), "#38d0e0", [0, 0.24, 0], [0, 0, 0], [0.034, 0.02, 0.034], { art: "leucht" });
    t.in(s);
    const klinge = gruppe(s, 0, 0.25, 0);
    t.add(ZYL(0.4, 1, 8), "#9af4ff", [0, 0.2, 0], [0, 0, 0], [0.022, 0.4, 0.008], { art: "leucht" });
    t.in(klinge, { schatten: false });
    t.add(RING(0.1), "#2a2e3a", [0, 0.28, 0], [Math.PI / 2 - 0.1, 0.6, 0], [0.235, 0.17, 0.2]);
    t.in(rumpf);
    anim = (zeit) => { klinge.scale.x = 1 + Math.sin(zeit * 31) * 0.12; };
  }
  if (e === "ingenieur") {
    // Werkzeugtaschen, Energiekern auf dem Rücken, Energiehandschuh rechts
    for (const s of [-1, 1]) t.add(KASTEN(), "#3a3a44", [s * 0.17, 0.02, 0.1], [0, s * 0.5, 0], [0.07, 0.08, 0.05]);
    const kern = gruppe(rumpf, 0, 0.26, -0.2);
    // offener Käfig aus Streben, damit das Leuchten von allen Seiten zu sehen ist
    for (const y of [-0.15, 0.15]) t.add(ZYL(1, 1, 14), "#5a5a64", [0, y, 0], [0, 0, 0], [0.095, 0.04, 0.095]);
    for (let i = 0; i < 4; i++) { const w = (i / 4) * Math.PI * 2 + 0.4; t.add(KASTEN(), "#5a5a64", [Math.sin(w) * 0.08, 0, Math.cos(w) * 0.08], [0, w, 0], [0.018, 0.28, 0.018]); }
    t.in(kern);
    const glut = gruppe(kern, 0, 0, 0);
    t.add(ZYL(1, 1, 14), "#7ae8ff", [0, 0, 0], [0, 0, 0], [0.06, 0.24, 0.06], { art: "leucht" });
    t.in(glut, { schatten: false });
    for (const s of [-1, 1]) zwischen(t, KASTEN(), "#2a2a32", [s * 0.13, 0.5, 0.05], [s * 0.16, 0.06, 0.12], 0.025);
    t.in(rumpf);
    const hand = ellbogen[1];
    t.add(KUGEL(), "#3a3a44", [0, -0.29, 0.005], [0, 0, 0], [0.064, 0.078, 0.058], { art: "glanz" });
    t.add(ZYL(1, 1, 14), "#3a3a44", [0, -0.2, 0], [0, 0, 0], [0.066, 0.09, 0.066], { art: "glanz" });
    t.in(hand);
    const spule = gruppe(hand, 0, -0.2, 0);
    for (const y of [-0.03, 0, 0.03]) t.add(RING(0.18), "#7ae8ff", [0, y, 0], [Math.PI / 2, 0, 0], [0.07, 0.07, 0.1], { art: "leucht" });
    t.in(spule, { schatten: false });
    anim = (zeit) => {
      const puls = 0.85 + Math.sin(zeit * 6) * 0.15;
      glut.scale.set(puls, 1, puls);
      spule.rotation.y = zeit * 4;
    };
  }
  if (e === "taktik") {
    // Schulterpanzer, Brustplatte und Laserpistole in der rechten Hand
    for (const seite of [-1, 1]) {
      t.add(geo("panzer", () => new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), "#6a6e7c", [seite * 0.29, SCHULTER_Y + 0.025, 0], [0, 0, seite * -0.5], [0.13, 0.09, 0.12]);
      t.add(RING(0.2), d.akzent, [seite * 0.29, SCHULTER_Y + 0.0, 0], [Math.PI / 2, 0, seite * -0.5], [0.118, 0.108, 0.1], { art: "stoff" });
    }
    t.add(geo("brustplatte", () => new THREE.SphereGeometry(1, 18, 10, -0.8, 1.6, 0.9, 1.0)), "#6a6e7c", [0, 0.27, 0.0], [0, 0, 0], [0.24, 0.32, 0.185]);
    t.add(KASTEN(), "#2a2c34", [0.13, -0.0, 0.1], [0, 0.5, 0], [0.06, 0.1, 0.07]);
    t.in(rumpf);
    const pistole = gruppe(ellbogen[1], 0, -0.3, 0.02);
    t.add(KASTEN(), "#2a2c34", [0, -0.01, 0], [0.25, 0, 0], [0.032, 0.09, 0.045]);
    t.add(KASTEN(), "#4a4e5a", [0, 0.035, 0.06], [0, 0, 0], [0.042, 0.05, 0.17], { art: "glanz" });
    t.add(KASTEN(), d.akzent, [0, 0.062, 0.06], [0, 0, 0], [0.02, 0.008, 0.12], { art: "stoff" });
    t.add(ZYL(1, 1, 10), "#ff4040", [0, 0.035, 0.15], [Math.PI / 2, 0, 0], [0.014, 0.02, 0.014], { art: "leucht" });
    t.in(pistole);
  }
  if (e === "funk") {
    // Funkgerät auf dem Rücken mit Antenne und blinkender Lampe
    const geraet = gruppe(rumpf, 0, 0.27, -0.2);
    t.add(KASTEN(), "#3a3e48", [0, 0, 0], [0, 0, 0], [0.24, 0.28, 0.1]);
    t.add(KASTEN(), d.akzent, [0, 0.06, -0.052], [0, 0, 0], [0.18, 0.02, 0.006], { art: "stoff" });
    for (let i = 0; i < 3; i++) t.add(KASTEN(), "#1a1c22", [-0.06 + i * 0.06, -0.06, -0.052], [0, 0, 0], [0.035, 0.06, 0.008]);
    zwischen(t, ZYL(0.5, 1, 6), "#9aa0b0", [0.08, 0.12, -0.01], [0.13, 0.62, -0.04], 0.012, { art: "glanz" });
    t.in(geraet);
    const lampe = gruppe(geraet, 0.13, 0.64, -0.04);
    t.add(KUGEL_K(), "#ff4040", [0, 0, 0], [0, 0, 0], 0.025, { art: "leucht" });
    t.in(lampe, { schatten: false });
    for (const s of [-1, 1]) zwischen(t, KASTEN(), "#2a2c34", [s * 0.1, 0.5, 0.02], [s * 0.12, 0.12, -0.15], 0.025);
    t.in(rumpf);
    anim = (zeit) => { lampe.visible = zeit % 1.4 < 0.7; };
  }
  if (e === "buch") {
    const b = gruppe(ellbogen[0], 0, -0.25, 0.08);
    b.rotation.set(-0.3, 0.3, 0);
    t.add(KASTEN(), "#8a2a2a", [0, 0, 0], [0, 0, 0], [0.2, 0.26, 0.06]);
    t.add(KASTEN(), "#f4e8c8", [0.006, 0, 0], [0, 0, 0], [0.19, 0.245, 0.045]);
    t.add(KASTEN(), "#e6c45a", [-0.096, 0, 0], [0, 0, 0], [0.012, 0.265, 0.065], { art: "glanz" });
    t.add(KUGEL_K(), "#e6c45a", [0.0, 0.0, 0.032], [0, 0, 0], [0.03, 0.03, 0.006], { art: "glanz" });
    t.in(b);
    ellbogen[0].rotation.x = -0.9;
  }
  return anim;
}

// ---------- Der Torwächter der Quellen ----------

/** Großer Steinwächter mit Kapuze, leuchtenden Augen und schwebenden Runenringen. */
/**
 * Der Torwächter – und mit anderen Farben und Emblemen auch die Wächter der Inseln der Stimmen.
 * f: { stein, steinH, dunkel, glut, rune, emblem: "kristall" | "feder" | "sanduhr" | "waage" | "ringe" }
 */
export function torwaechterBauen(f = {}) {
  const wurzel = new THREE.Group();
  const schwebe = gruppe(wurzel);
  const t = new Teile();
  const stein = f.stein ?? "#5c5878", steinH = f.steinH ?? "#7a7698", dunkel = f.dunkel ?? "#3a364e";
  const glutF = f.glut ?? "#9af4ff", runeF = f.rune ?? "#58d8f0";
  // Robe aus Stein
  t.add(DREH([V(0, 2.3), V(0.42, 2.25), V(0.55, 1.9), V(0.62, 1.3), V(0.8, 0.6), V(0.98, 0.15), V(0.9, 0.05), V(0, 0.05)], 28, "wrobe"),
    stein, [0, 0, 0], [0, 0, 0], [1, 1, 0.82], { art: "stoff", verlauf: 0.35 });
  // Steinplatten auf der Brust
  for (let i = 0; i < 3; i++) t.add(KASTEN(), i === 1 ? steinH : dunkel, [0, 1.55 - i * 0.32, 0.47 - i * 0.03], [0.12, 0, 0], [0.5 - i * 0.04, 0.24, 0.08]);
  // Schultern
  for (const s of [-1, 1]) {
    t.add(KUGEL(), steinH, [s * 0.6, 2.05, 0], [0, 0, s * -0.3], [0.32, 0.22, 0.3]);
    t.add(KUGEL(), stein, [s * 0.75, 1.55, 0.1], [0, 0, 0], [0.18, 0.4, 0.18]);
    t.add(KUGEL(), steinH, [s * 0.8, 1.1, 0.2], [0, 0, 0], [0.17, 0.16, 0.17]);
  }
  // Kapuze
  t.add(geo("wkapuze", () => new THREE.SphereGeometry(1, 26, 16, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.75)),
    dunkel, [0, 2.5, 0], [0, 0, 0], [0.5, 0.58, 0.5], { art: "stoff" });
  t.add(KEGEL(), dunkel, [0, 2.75, -0.35], [-2.0, 0, 0], [0.2, 0.5, 0.2], { art: "stoff" });
  t.add(KUGEL(), "#08060e", [0, 2.45, 0.08], [0, 0, 0], [0.36, 0.4, 0.36]);
  t.in(schwebe);
  // Leuchtende Augen und Brustrune
  const glut = gruppe(schwebe);
  for (const s of [-1, 1]) t.add(KAPSEL(), glutF, [s * 0.13, 2.47, 0.4], [0, 0, Math.PI / 2 + s * 0.2], [0.04, 0.08, 0.03], { art: "leucht" });
  t.add(RING(0.12), runeF, [0, 1.55, 0.53], [0.12, 0, 0], [0.13, 0.13, 0.1], { art: "leucht" });
  t.add(geo("kristall", () => new THREE.OctahedronGeometry(1, 0)), glutF, [0, 1.55, 0.55], [0, 0, 0], [0.05, 0.08, 0.03], { art: "leucht" });
  t.in(glut);
  // Stab mit Kristall
  const stab = gruppe(schwebe, 0.95, 0, 0.3);
  t.add(ZYL(1, 1, 10), "#5a3c22", [0, 1.35, 0], [0, 0, 0], [0.06, 2.7, 0.06]);
  for (let i = 0; i < 3; i++) t.add(RING(0.3), "#8a8aa8", [0, 2.45 + i * 0.12, 0], [Math.PI / 2, 0, 0], [0.07, 0.07, 0.1], { art: "glanz" });
  t.add(RING(0.15), "#8a8aa8", [0, 2.85, 0], [0, 0, 0], [0.16, 0.2, 0.2], { art: "glanz" });
  t.in(stab);
  const kristall = gruppe(stab, 0, 2.85, 0);
  emblemBauen(t, f.emblem ?? "kristall", glutF, runeF);
  t.in(kristall);
  // Schwebende Runenringe
  const ringe = gruppe(wurzel, 0, 1.3, 0);
  const runen = [];
  for (let i = 0; i < 2; i++) {
    const r = gruppe(ringe);
    t.add(RING(0.02), runeF, [0, 0, 0], [Math.PI / 2, 0, 0], 1.25 + i * 0.25, { art: "leucht" });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      t.add(KASTEN(), glutF, [Math.cos(a) * (1.25 + i * 0.25), 0, Math.sin(a) * (1.25 + i * 0.25)], [0, -a, 0], [0.05, 0.14, 0.012], { art: "leucht" });
    }
    t.in(r);
    r.rotation.x = i ? 0.25 : -0.18;
    runen.push(r);
  }
  const animieren = (zeit) => {
    schwebe.position.y = Math.sin(zeit * 1.3) * 0.06;
    runen[0].rotation.y = zeit * 0.6;
    runen[1].rotation.y = -zeit * 0.45;
    ringe.position.y = 1.3 + Math.sin(zeit * 0.9) * 0.15;
    kristall.rotation.y = zeit * 1.2;
    glut.scale.setScalar(1 + Math.sin(zeit * 3) * 0.02);
  };
  wurzel.traverse((o) => { if (o.isMesh) o.userData.figur = true; });
  return { gruppe: wurzel, animieren, kopf: schwebe, sprechen: () => {} };
}

/** Das Zeichen oben auf dem Stab des Wächters (dreht sich langsam). */
function emblemBauen(t, art, glut, rune) {
  const L = { art: "leucht" };
  if (art === "feder") {
    // Große Schreibfeder des Kopisten
    t.add(KEGEL(10), "#f4f0e8", [0, 0.12, 0], [0, 0, 0.35], [0.1, 0.62, 0.03], { art: "glanz" });
    t.add(ZYL(1, 1, 8), "#c9a24e", [-0.05, -0.22, 0], [0, 0, 0.35], [0.02, 0.22, 0.02], { art: "glanz" });
    t.add(KUGEL(), glut, [-0.1, -0.36, 0], [0, 0, 0], [0.05, 0.05, 0.05], L);
  } else if (art === "sanduhr") {
    // Sanduhr des Vergessens
    t.add(KEGEL(12), glut, [0, 0.13, 0], [Math.PI, 0, 0], [0.14, 0.24, 0.14], L);
    t.add(KEGEL(12), glut, [0, -0.13, 0], [0, 0, 0], [0.14, 0.24, 0.14], L);
    for (const y of [-0.26, 0.26]) t.add(ZYL(1, 1, 14), "#8a6a3a", [0, y, 0], [0, 0, 0], [0.18, 0.04, 0.18], { art: "glanz" });
  } else if (art === "waage") {
    // Waage des Zauderers (schief!)
    t.add(KASTEN(), "#c9a24e", [0, 0.05, 0], [0, 0, 0.18], [0.62, 0.04, 0.04], { art: "glanz" });
    for (const s of [-1, 1]) {
      const y = 0.05 + s * -0.055 - 0.2;
      t.add(ZYL(1, 1, 6), "#c9a24e", [s * 0.29, y + 0.11, 0], [0, 0, 0], [0.008, 0.2, 0.008]);
      t.add(ZYL(1, 0.6, 14), glut, [s * 0.29, y, 0], [0, 0, 0], [0.13, 0.03, 0.13], L);
    }
    t.add(KUGEL(), rune, [0, 0.12, 0], [0, 0, 0], [0.05, 0.05, 0.05], L);
  } else if (art === "ringe") {
    // Schallringe des Endlosen Echos
    for (let i = 0; i < 3; i++) t.add(RING(0.04), i % 2 ? rune : glut, [0, 0, 0], [i * 0.9, i * 0.6, 0], 0.12 + i * 0.07, L);
    t.add(KUGEL(), glut, [0, 0, 0], [0, 0, 0], [0.07, 0.07, 0.07], L);
  } else {
    t.add(geo("kristall", () => new THREE.OctahedronGeometry(1, 0)), glut, [0, 0, 0], [0, 0, 0], [0.13, 0.24, 0.13], L);
  }
}

// Bausteine auch für Welt-Objekte (zusammengefügte Meshes mit Vertexfarben)
export { Teile, KUGEL, KUGEL_K, ZYL, KAPSEL, RING, KASTEN, KEGEL, DREH, V, gruppe };
