// Setzt eine Figur aus den Blender-Teilen zusammen (figuren_daten.js, gebaut von tools/blender/figuren.py).
// Alles wird zu höchstens drei Meshes verbunden – Körper, Haare, Leuchtteile – und an die Gelenke der Figur gebunden.
// So bleiben auch viele Figuren mit wenigen Zeichenaufrufen aus, obwohl jede aus rund zwanzig Teilen besteht.

import * as THREE from "../../vendor/three.module.min.js";
import { TEILE, FARBEN, KNOCHEN } from "./figuren_daten.js";
import { detailAuflegen } from "./oberflaechen.js";

// ---------- Materialien ----------

/** Rauheit, Metall und Stoffstruktur stehen je Ecke im Attribut „flaeche“: ein Material für Haut, Stoff, Leder und Metall. */
function figurMaterial(detail, maske) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  detailAuflegen(m, detail, maske ? { maske: "haut", skala: 3.4, hoehe: 0.8 } : {});
  const vorher = m.onBeforeCompile, schluessel = m.customProgramCacheKey;
  m.customProgramCacheKey = () => `figur-${schluessel()}`;
  m.onBeforeCompile = (s, r) => {
    vorher(s, r);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 flaeche; varying vec2 vFlaeche;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFlaeche = flaeche;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vFlaeche;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * vFlaeche.x, 0.05, 1.0);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor *= vFlaeche.y;")
      // Weicher heller Saum an den Rändern: hebt die Figuren vom Hintergrund ab
      .replace("#include <opaque_fragment>", `float saum = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
outgoingLight += diffuseColor.rgb * saum * 0.22 * (1.0 - vFlaeche.y);
#include <opaque_fragment>`);
  };
  return m;
}
const MAT = {
  huelle: figurMaterial("stoff", true),
  haar: figurMaterial("haar", false),
  leucht: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};

// Oberflächen je Farbbereich: [Rauheit, Metall, Stoffstruktur]
const GLATT = [0.6, 0, 0];
const FLAECHE = {
  haut: [0.58, 0, 0], lippe: [0.42, 0, 0], mund: [0.7, 0, 0], zahn: [0.3, 0, 0], rot: [0.45, 0, 0],
  kleid: [0.88, 0, 1], kleidD: [0.88, 0, 1], hose: [0.92, 0, 1], hoseD: [0.88, 0, 1], hemd: [0.9, 0, 1], akzent: [0.8, 0, 0.7], akzentD: [0.8, 0, 0.7], band: [0.75, 0, 1],
  stiefel: [0.5, 0.05, 0], sohle: [0.85, 0, 0], leder: [0.62, 0, 0], dunkel: [0.5, 0.15, 0], grau: [0.5, 0.25, 0], metall: [0.3, 0.75, 0], gold: [0.32, 0.7, 0], glas: [0.12, 0.35, 0],
  haar: [0.62, 0, 0], bart: [0.7, 0, 0], haarband: [0.6, 0, 0], auge: [0.16, 0, 0],
};

const _c = new THREE.Color(), _d = new THREE.Color();
const misch = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const mal = (a, f) => new THREE.Color(a).multiplyScalar(f);

/** Farben einer Figur je Farbbereich. */
function palette(d) {
  const h = new THREE.Color(d.haut), hell = h.r * 0.3 + h.g * 0.6 + h.b * 0.1;
  const kleid = new THREE.Color(d.kleid), kl = kleid.r * 0.3 + kleid.g * 0.6 + kleid.b * 0.1;
  const bart = d.bartfarbe ?? d.haare;
  return {
    haut: h, kleid, akzent: new THREE.Color(d.akzent), hose: new THREE.Color(d.hose), stiefel: misch(d.stiefel, "#5a5560", 0.12), sohle: mal(d.stiefel, 0.45),
    kleidD: kl > 0.45 ? misch(mal(d.kleid, 0.72), d.akzent, 0.06) : mal(d.kleid, 0.55), akzentD: mal(d.akzent, 0.55), hoseD: misch(mal(d.hose, 0.62), "#000000", 0.05),
    metall: new THREE.Color("#c4cad6"), dunkel: new THREE.Color("#262932"), grau: new THREE.Color("#5e6472"), leucht: new THREE.Color(d.akzent), leder: new THREE.Color(d.leder ?? "#4a3324"),
    hemd: new THREE.Color(d.hemd ?? (d.anzug === "weste" ? misch(d.hose, "#9a9ea8", 0.35) : "#d8dce4")), gold: new THREE.Color("#e0b850"), glas: new THREE.Color("#7ec8e8"), band: new THREE.Color(d.band ?? d.akzent), rot: new THREE.Color("#b8404a"),
    haar: new THREE.Color(d.haare), haarband: new THREE.Color(d.akzent), bart: new THREE.Color(bart),
    lippe: h.clone().lerp(new THREE.Color(hell > 0.12 ? "#b8383e" : "#8a2f3a"), d.lippen ?? (d.koerper === "w" ? 0.5 : 0.32)).multiplyScalar(0.92), mund: new THREE.Color("#3a1016"), zahn: new THREE.Color("#f4efe4"),
    roete: new THREE.Color(h.r * 1.12 + 0.05, h.g * 0.66, h.b * 0.66),
  };
}

// ---------- Daten lesen ----------

const teilCache = new Map();
const lesen = (b64, Typ) => { const roh = atob(b64), u8 = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) u8[i] = roh.charCodeAt(i); return new Typ(u8.buffer); };
const GEGENSEITE = KNOCHEN.map((n) => KNOCHEN.indexOf(n.endsWith("_n") ? n.slice(0, -1) + "p" : n.endsWith("_p") ? n.slice(0, -1) + "n" : n));

/** Teil entpacken (einmal), symmetrische Teile dabei spiegeln. seite: nur diese Hälfte (−1 oder 1), z. B. ein Handschuh. */
function teil(name, seite = 0) {
  const key = `${name}|${seite}`;
  if (teilCache.has(key)) return teilCache.get(key);
  const d = TEILE[name];
  if (!d) { console.warn("Figurenteil fehlt:", name); return null; }
  const q = lesen(d.pos, Int16Array), no = lesen(d.nor, Int8Array), fa = lesen(d.farbe, Uint8Array), he = lesen(d.hell, Uint8Array), ro = lesen(d.rot, Uint8Array), ix = lesen(d.idx, Uint16Array);
  const kn = d.kn && lesen(d.kn, Uint8Array), ge = d.ge && lesen(d.ge, Uint8Array);
  const seiten = d.halb ? (seite ? [seite] : [1, -1]) : [1];
  const n = d.n * seiten.length, t = { n, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), farbe: new Uint8Array(n), hell: new Float32Array(n), rot: new Float32Array(n), idx: new Uint32Array(ix.length * seiten.length),
    kn: kn && new Uint8Array(n * 3), ge: ge && new Uint8Array(n * 3), knochen: d.knochen };
  const f = d.s / 32767;
  seiten.forEach((s, k) => {
    const o = k * d.n;
    for (let i = 0; i < d.n; i++) {
      const a = i * 3, b = (o + i) * 3;
      t.pos[b] = s * (q[a] * f + d.m[0]); t.pos[b + 1] = q[a + 1] * f + d.m[1]; t.pos[b + 2] = q[a + 2] * f + d.m[2];
      t.nor[b] = s * no[a] / 127; t.nor[b + 1] = no[a + 1] / 127; t.nor[b + 2] = no[a + 2] / 127;
      t.farbe[o + i] = fa[i]; t.hell[o + i] = he[i] / 200; t.rot[o + i] = ro[i] / 255;
      if (kn) for (let j = 0; j < 3; j++) { t.kn[b + j] = s > 0 ? kn[a + j] : GEGENSEITE[kn[a + j]]; t.ge[b + j] = ge[a + j]; }
    }
    const io = k * ix.length;
    for (let i = 0; i < ix.length; i += 3) {
      t.idx[io + i] = ix[i] + o; t.idx[io + i + 1] = ix[i + (s > 0 ? 1 : 2)] + o; t.idx[io + i + 2] = ix[i + (s > 0 ? 2 : 1)] + o;
    }
  });
  teilCache.set(key, t);
  return t;
}

// ---------- Sammler ----------

const MESH_VON = (farbe) => (farbe === "leucht" ? "leucht" : farbe === "haar" || farbe === "bart" ? "haar" : "huelle");
const _v = new THREE.Vector3(), _m3 = new THREE.Matrix3(), _mat = new THREE.Matrix4();

class Sammler {
  constructor(wurzel, knochen, farben) {
    this.wurzel = wurzel; this.farben = farben;
    this.namen = Object.keys(knochen); this.gelenke = Object.values(knochen);
    this.toepfe = {};
  }

  gelenk(name, eltern, x = 0, y = 0, z = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    this.gelenke[this.namen.indexOf(eltern)].add(g);
    this.namen.push(name); this.gelenke.push(g);
    return g;
  }

  topf(name) { return (this.toepfe[name] ??= { pos: [], nor: [], col: [], fl: [], haut: [], ki: [], kw: [], idx: [], n: 0 }); }

  /** Blender-Teil dazunehmen. knochen: anderes Gelenk; versatz: Lage im Gelenk; farben: Farbbereiche ersetzen, z. B. { haut: "#…" }. */
  teil(name, { knochen = null, seite = 0, farben = null, matrix = null } = {}) {
    const t = teil(name, seite);
    if (!t) return this;
    const f = farben ? { ...this.farben, ...Object.fromEntries(Object.entries(farben).map(([k, v]) => [k, new THREE.Color(v)])) } : this.farben;
    const gelenk = knochen ?? t.knochen, fest = gelenk ? this.namen.indexOf(gelenk) : -1;
    const m = _mat.identity();
    if (fest >= 0) { this.gelenke[fest].updateWorldMatrix(true, false); m.copy(this.gelenke[fest].matrixWorld); if (matrix) m.multiply(matrix); }
    _m3.getNormalMatrix(m);
    const wo = new Int32Array(t.n);
    const ziele = FARBEN.map((n) => this.topf(MESH_VON(n)));
    for (let i = 0; i < t.n; i++) {
      const name_ = FARBEN[t.farbe[i]], z = ziele[t.farbe[i]], fl = FLAECHE[name_] ?? GLATT;
      wo[i] = z.n++;
      _v.fromArray(t.pos, i * 3).applyMatrix4(m); z.pos.push(_v.x, _v.y, _v.z);
      _v.fromArray(t.nor, i * 3).applyMatrix3(_m3).normalize(); z.nor.push(_v.x, _v.y, _v.z);
      _c.copy(f[name_]);
      const h = t.hell[i], r = t.rot[i];
      if (name_ === "haut") { // Haut: Wangen und Nase röter, Schatten warm statt grau
        if (r) _c.lerp(f.roete, r);
        const s = Math.min(1, h);
        _c.r *= Math.pow(s, 0.75); _c.g *= Math.pow(s, 1.1); _c.b *= Math.pow(s, 1.15);
      } else {
        if (r) _c.lerp(_d.copy(_c).multiplyScalar(1.5).addScalar(0.035), r); // helle Strähnen, abgewetzte Kanten
        if (name_ !== "leucht") _c.multiplyScalar(h);
      }
      z.col.push(_c.r, _c.g, _c.b); z.fl.push(fl[0], fl[1]); z.haut.push(1 - fl[2]);
      if (fest >= 0) { z.ki.push(fest, 0, 0, 0); z.kw.push(255, 0, 0, 0); }
      else { z.ki.push(t.kn[i * 3], t.kn[i * 3 + 1], t.kn[i * 3 + 2], 0); z.kw.push(t.ge[i * 3], t.ge[i * 3 + 1], t.ge[i * 3 + 2], 0); }
    }
    for (let i = 0; i < t.idx.length; i++) ziele[t.farbe[t.idx[i]]].idx.push(wo[t.idx[i]]);
    return this;
  }

  /** Freie Form (THREE-Geometrie) in Gelenkkoordinaten. farbe: feste Farbe, sonst Eckenfarben der Geometrie oder die Farbe des Bereichs `art`. */
  form(g, knochen, art, farbe) {
    const k = this.namen.indexOf(knochen), z = this.topf(MESH_VON(art)), fl = FLAECHE[art] ?? GLATT, o = z.n;
    this.gelenke[k].updateWorldMatrix(true, false);
    const m = this.gelenke[k].matrixWorld; _m3.getNormalMatrix(m);
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
    if (farbe) _c.set(farbe); else if (!c) _c.copy(this.farben[art]);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(m); z.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, i).applyMatrix3(_m3).normalize(); z.nor.push(_v.x, _v.y, _v.z);
      if (c && !farbe) z.col.push(c.getX(i), c.getY(i), c.getZ(i)); else z.col.push(_c.r, _c.g, _c.b);
      z.fl.push(fl[0], fl[1]); z.haut.push(1 - fl[2]); z.ki.push(k, 0, 0, 0); z.kw.push(255, 0, 0, 0);
    }
    for (let i = 0; i < g.index.count; i++) z.idx.push(g.index.getX(i) + o);
    z.n += p.count;
    return this;
  }

  /** Meshes erzeugen und an die Gelenke binden (in der jetzigen Haltung). */
  binden() {
    this.wurzel.updateMatrixWorld(true);
    const skelett = new THREE.Skeleton(this.gelenke);
    for (const [name, z] of Object.entries(this.toepfe)) {
      if (!z.n) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(z.pos), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(Int8Array.from(z.nor, (a) => Math.round(a * 127)), 3, true));
      g.setAttribute("color", new THREE.BufferAttribute(Uint16Array.from(z.col, (a) => Math.min(65535, Math.max(0, a * 65535))), 3, true));
      g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint8Array(z.ki), 4));
      g.setAttribute("skinWeight", new THREE.BufferAttribute(new Uint8Array(z.kw), 4, true));
      if (name !== "leucht") g.setAttribute("flaeche", new THREE.BufferAttribute(Uint8Array.from(z.fl, (a) => a * 255), 2, true));
      if (name === "huelle") g.setAttribute("haut", new THREE.BufferAttribute(Uint8Array.from(z.haut, (a) => a * 255), 1, true));
      g.setIndex(new THREE.BufferAttribute(z.n > 65535 ? new Uint32Array(z.idx) : new Uint16Array(z.idx), 1));
      const mesh = new THREE.SkinnedMesh(g, MAT[name]);
      mesh.castShadow = mesh.receiveShadow = name !== "leucht";
      mesh.bind(skelett, new THREE.Matrix4());
      // Feste, großzügige Hülle: Das Berechnen über alle Gelenke wäre teuer
      mesh.boundingBox = g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.55, 0, -0.45), new THREE.Vector3(0.55, 2.25, 0.45));
      mesh.boundingSphere = g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.1, 0), 1.35);
      this.wurzel.add(mesh);
    }
    return skelett;
  }
}

// ---------- Augen ----------

const AUGE_R = 0.066, AUGE_H = 1.1; // Radius und Streckung nach oben (wie in koepfe.py)

/** Netz aus Ringen: punkt(u, r) → [x, y, z], r läuft über die Liste ringe, u rundherum. */
function ringNetz(ringe, seg, punkt, farbe, offen = false) {
  const g = new THREE.BufferGeometry(), pos = [], nor = [], col = [], idx = [];
  ringe.forEach((r, j) => {
    for (let i = 0; i <= seg; i++) {
      const [q, n] = punkt(i / seg, r); pos.push(...q); nor.push(...n);
      const c = farbe(r, i / seg, j); col.push(c.r, c.g, c.b);
      if (j && i) { const a = (j - 1) * (seg + 1) + i - 1, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}

function augen(s, d, p, weiblich) {
  const iris = new THREE.Color(p.augen ?? "#4a6a3a"), weiss = new THREE.Color("#f4f1ee"), schwarz = new THREE.Color("#0c070c");
  // Iris außen dunkel, nach unten heller (wie von oben beleuchtet)
  const irisHell = iris.clone().multiplyScalar(2.1).addScalar(0.02), irisD = iris.clone().multiplyScalar(0.35);
  const G = Math.PI / 180;
  const ringe = [[0.01, 0], [16, 0], [16.1, 1], [25, 1], [32, 2], [34, 2], [35.5, 3], [55, 3], [90, 3], [110, 3]];
  const ball = ringNetz(ringe, 22, (u, [w]) => {
    const a = u * Math.PI * 2, y = Math.sin(a) * Math.sin(w * G), x = Math.cos(a) * Math.sin(w * G), z = Math.cos(w * G);
    return [[x * AUGE_R, y * AUGE_R * AUGE_H, z * AUGE_R], [x, y / AUGE_H, z]];
  }, ([w, art], u) => (art === 0 ? schwarz : art === 1 ? iris.clone().lerp(irisHell, 0.5 - 0.5 * Math.sin(u * Math.PI * 2)) : art === 2 ? irisD : weiss));
  for (const k of ["auge_n", "auge_p"]) s.form(ball, k, "auge");
  // Lidrand: weicher Wulst um die Augenöffnung, seitlich etwas weiter als oben und unten
  const rand = new THREE.BufferGeometry(), SEG = 26, profil = [[0, -0.001], [0.6, 0.0052], [5, 0.0092], [13, 0.0088], [22, 0.004], [32, -0.008]], rp = [], ri = [];
  for (const [w, h] of profil) for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2, winkel = (49 - 5.5 * Math.abs(Math.sin(a)) ** 1.5 + w) * G, r = AUGE_R + h;
    rp.push(Math.cos(a) * Math.sin(winkel) * r, Math.sin(a) * Math.sin(winkel) * r * AUGE_H, Math.cos(winkel) * r);
  }
  for (let j = 1; j < profil.length; j++) for (let i = 0; i < SEG; i++) { const a = (j - 1) * SEG + i, b = (j - 1) * SEG + ((i + 1) % SEG), c = a + SEG, e = b + SEG; ri.push(a, c, b, c, e, b); }
  rand.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rand.setIndex(ri); rand.computeVertexNormals();
  const randF = new THREE.Color(d.haut).lerp(s.farben.roete, 0.2);
  for (const seite of [-1, 1]) s.form(rand.clone().translate(seite * 0.092, 0.262, 0.176), "kopf", "haut", randF);
  // Oberlider: Schale um die Blickachse x, an der Kante dunkle Wimpern
  const lidF = new THREE.Color(d.haut).lerp(s.farben.roete, 0.25).multiplyScalar(0.92), wimper = misch(mal(d.haare, 0.35), "#140c10", 0.6);
  const kante = 46, br = 80;
  for (const seite of [-1, 1]) {
    const spitze = weiblich ? 1 : 0.45;
    const lid = ringNetz([[kante - 6, 2], [kante - 1, 1], [kante - 0.9, 0], [kante + 30, 0], [kante + 62, 0], [kante + 92, 0]], 14, (u, [e, art]) => {
      const a = (u * 2 - 1) * br * G, aussen = Math.max(0, (u * 2 - 1) * seite);
      const w = (e - (art === 2 ? aussen ** 3 * 7 * spitze : 0)) * G;
      const n = [Math.sin(a), Math.cos(a) * Math.sin(w), Math.cos(a) * Math.cos(w)];
      const r = AUGE_R + 0.0042 + (art === 2 ? 0.004 + 0.012 * spitze * (0.35 + aussen) : art === 1 ? 0.002 : 0);
      return [[seite * 0.092 + n[0] * r, n[1] * r * AUGE_H, n[2] * r], n];
    }, ([, art]) => (art ? wimper : lidF));
    for (let i = 0; i < lid.index.count; i += 3) { const a = lid.index.array; const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } // Außenseite nach vorn
    s.form(lid, "lider", "haut");
    // Glanzlichter stehen still, auch wenn das Auge wandert
    for (const [x, y, r] of [[-0.017, 0.024, 0.0095], [0.016, -0.02, 0.0045]]) {
      const z = Math.sqrt(AUGE_R ** 2 - x * x - (y / AUGE_H) ** 2) + 0.0012;
      const licht = new THREE.SphereGeometry(r, 8, 6).scale(1, 1.15, 0.22).translate(seite * 0.092 + x, 0.262 + y, 0.176 + z);
      s.form(licht, "kopf", "leucht", "#ffffff");
    }
  }
}

// ---------- Zusammenstellung nach AUSSEHEN ----------

const HAAR_VON = { kurz: "kurz", lockig: "locken", lang: "lang", zopf: "zopf", dutt: "dutt", irokese: "irokese", glatze: "glatze" };
const EXTRA_KOPF = { skalpell: "visier", ingenieur: "brille", funk: "headset" };

/** Baut alle Meshes der Figur. Liefert die Animation der Ausrüstung und entsorgen() zum Freigeben des Grafikspeichers. */
export function aufbauen(d, p, wurzel, knochen) {
  const s = new Sammler(wurzel, knochen, palette(d));
  const art = d.koerper ?? "m", weiblich = art === "w";
  const ausdruck = p.ausdruck ?? "froh";
  // Kopf
  s.teil(`kopf_${d.kopfform ?? (weiblich ? "w1" : "m1")}`);
  s.teil(`mund_${ausdruck}`, { knochen: "mund_zu", matrix: new THREE.Matrix4().makeTranslation(0, -0.118, 0) });
  s.teil("mund_offen", { knochen: "mund_auf", matrix: new THREE.Matrix4().makeTranslation(0, -0.118, 0) });
  s.teil(`brauen_${ausdruck}`, { knochen: "brauen", farben: { bart: d.brauen ?? (d.frisur === "glatze" ? d.bartfarbe ?? d.haare : misch(d.haare, "#3a2a22", 0.25)) } });
  augen(s, d, p, weiblich);
  // Haare, Bart, Merkmale
  s.teil(`haar_${d.haarform ?? HAAR_VON[d.frisur] ?? "kurz"}`);
  if (d.bart) s.teil(`bart_${d.bartform ?? d.bart}`);
  if (d.merkmal) s.teil(`merkmal_${d.merkmal}`);
  if (p.ohrringe) s.teil("ohrringe");
  const extras = kleidung(s, d, art);
  const skelett = s.binden();
  const entsorgen = () => { wurzel.removeFromParent(); wurzel.traverse((o) => o.geometry?.dispose()); skelett.dispose(); };
  return { extras, entsorgen };
}

/** Kleidung und Ausrüstung. Liefert die Animation der Ausrüstung (zeit) => … oder null. */
function kleidung(s, d, art) {
  const anzug = d.anzug ?? "crew", e = d.extra;
  s.teil(`koerper_${art}`).teil(`jacke_${anzug}_${art}`).teil(`abzeichen_${anzug}_${art}`);
  if (d.rang) s.teil(`schulterstuecke_${art}`);
  if (d.tasche) s.teil(`tasche_${art}`);
  if (EXTRA_KOPF[e]) s.teil(EXTRA_KOPF[e], e === "ingenieur" ? { farben: { glas: "#f0a030" } } : {});
  if (e === "skalpell") {
    s.teil(`halter_${art}`);
    // Leuchtende Klinge über der Schulter, flackert leicht
    const klinge = s.gelenk("klinge", "rumpf", 0.04 + 0.24 * Math.sin(0.6), 0.22 + 0.24 * Math.cos(0.6), -0.212);
    klinge.rotation.z = -0.6;
    s.form(new THREE.CylinderGeometry(0.004, 0.0165, 0.26, 10).scale(1, 1, 0.45).translate(0, 0.13, 0), "klinge", "leucht", "#9af4ff");
    return (zeit) => { klinge.scale.x = 1 + Math.sin(zeit * 31) * 0.12; };
  }
  if (e === "ingenieur") {
    s.teil(`energiepack_${art}`).teil("handschuh", { seite: 1, farben: { leucht: "#7ae8ff" } });
    const glut = s.gelenk("glut", "rumpf", 0, 0.27, -0.225);
    s.form(new THREE.CylinderGeometry(0.058, 0.058, 0.24, 16), "glut", "leucht", "#7ae8ff");
    return (zeit) => { const puls = 0.88 + Math.sin(zeit * 6) * 0.12; glut.scale.set(puls, 1, puls); };
  }
  if (e === "funk") {
    s.teil(`funkgeraet_${art}`);
    const lampe = s.gelenk("lampe", "rumpf", 0.125, 0.87, -0.255);
    s.form(new THREE.SphereGeometry(0.018, 12, 8), "lampe", "leucht", "#ff4040");
    return (zeit) => { lampe.scale.setScalar(zeit % 1.4 < 0.7 ? 1 : 0.35); };
  }
  if (e === "taktik") s.teil("pistole", { matrix: new THREE.Matrix4().makeTranslation(0.0, -0.295, 0.024) });
  if (e === "buch") s.teil("tablet", { matrix: new THREE.Matrix4().compose(new THREE.Vector3(0.03, -0.27, 0.075), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, 0.35, 0)), new THREE.Vector3(1, 1, 1)), farben: { glas: "#12283a", leucht: "#8ae0ff" } });
  return null;
}
