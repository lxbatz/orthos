// Die Gegner: Rauschkern, Obliquus, Malformis, MEDIAN und seine vier Instanzen.
//
// Gemeinsame Bausteine (oben), damit alle lebendig wirken und trotzdem wenige Zeichenaufrufe brauchen:
//   Schlauch     weicher, verjüngter Fangarm oder Kabel, dessen Form jedes Bild neu berechnet wird
//   PlattenRing  gewölbte Panzerplatten auf einer Kugel (ein InstancedMesh), die sich öffnen und schließen
//   Auge         Augapfel mit Iris, Pupille und Lidern; folgt der Kamera, blinzelt, zuckt bei Treffern
//   randlicht    Glanz und farbiger Lichtsaum für Materialien (die Szenen haben keine Spiegelumgebung)
//
// Jeder Gegner blickt nach +z (von dort kommt die Spielfigur). Das Modell trägt in userData zwei Reaktionen,
// die das Spiel im Kampf auslöst: treffer() – er zuckt zurück, angriff() – er bäumt sich auf.

import * as THREE from "../../vendor/three.module.min.js";
import { detailAuflegen } from "./oberflaechen.js";
import { textur, lichtTextur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { zeichenFelsBauen } from "./kolonios3d.js";

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const weich = (x) => { const k = klemm(x); return k * k * (3 - 2 * k); };

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

// ---------- Bausteine ----------

/** Lichtsaum am Rand und heller Glanz von oben: lässt dunkles Metall und nasse Haut plastisch wirken. */
function randlicht(material, farbe, { staerke = 1, breite = 3, glanz = "#9ab4d8", glanzStaerke = 0.35 } = {}) {
  const u = { randFarbe: { value: new THREE.Color(farbe) }, randStaerke: { value: staerke }, randBreite: { value: breite }, glanzFarbe: { value: new THREE.Color(glanz) }, glanzStaerke: { value: glanzStaerke } };
  const vor = material.onBeforeCompile, schluessel = material.customProgramCacheKey;
  material.onBeforeCompile = (s, r) => {
    vor?.call(material, s, r);
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 randFarbe, glanzFarbe; uniform float randStaerke, randBreite, glanzStaerke;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{ vec3 blickV = normalize(vViewPosition);
  float rand = pow(1.0 - clamp(abs(dot(blickV, normal)), 0.0, 1.0), randBreite);
  vec3 spiegel = reflect(-blickV, normal);
  float oben = smoothstep(0.25, 0.95, spiegel.y);
  totalEmissiveRadiance += randFarbe * rand * randStaerke + glanzFarbe * oben * glanzStaerke * (1.0 - roughnessFactor); }`);
  };
  material.customProgramCacheKey = () => `${schluessel?.call(material) ?? ""}|rand`;
  material.userData.rand = u;
  return material;
}

const _t = V3(), _n = V3(), _b = V3(), _r = V3(), _p0 = V3(), _p1 = V3();
/** Weicher Schlauch aus Ringen. formen(punkt(t, ziel), radius(t), farbe?(t, c)) setzt ihn neu. */
class Schlauch {
  constructor(ringe, seiten, material, { farben = false, schatten = true } = {}) {
    this.ringe = ringe; this.seiten = seiten;
    const n = (ringe + 1) * (seiten + 1);
    const g = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", this.pos); g.setAttribute("normal", this.nor);
    if (farben) { this.col = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute("color", this.col); }
    const idx = [];
    for (let i = 0; i < ringe; i++) for (let j = 0; j < seiten; j++) {
      const a = i * (seiten + 1) + j, b = a + seiten + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = schatten;
    this.mesh.userData.einzeln = true;
    this.mitten = Array.from({ length: ringe + 1 }, () => V3());
    this.c = new THREE.Color();
  }
  formen(punkt, radius, farbe = null) {
    const { ringe, seiten, mitten } = this, P = this.pos.array, N = this.nor.array;
    for (let i = 0; i <= ringe; i++) punkt(i / ringe, mitten[i]);
    _n.set(0, 0, 1);
    let k = 0;
    for (let i = 0; i <= ringe; i++) {
      _t.subVectors(mitten[Math.min(ringe, i + 1)], mitten[Math.max(0, i - 1)]).normalize();
      _n.addScaledVector(_t, -_n.dot(_t));               // Rahmen mitführen, damit sich der Schlauch nicht verdreht
      if (_n.lengthSq() < 1e-4) _n.set(1, 0, 0).addScaledVector(_t, -_t.x);
      _n.normalize(); _b.crossVectors(_t, _n);
      const t = i / ringe, r = radius(t);
      if (farbe) farbe(t, this.c);
      for (let j = 0; j <= seiten; j++, k += 3) {
        const w = (j / seiten) * Math.PI * 2;
        _r.copy(_n).multiplyScalar(Math.cos(w)).addScaledVector(_b, Math.sin(w));
        N[k] = _r.x; N[k + 1] = _r.y; N[k + 2] = _r.z;
        P[k] = mitten[i].x + _r.x * r; P[k + 1] = mitten[i].y + _r.y * r; P[k + 2] = mitten[i].z + _r.z * r;
        if (this.col && farbe) { this.col.array[k] = this.c.r; this.col.array[k + 1] = this.c.g; this.col.array[k + 2] = this.c.b; }
      }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
    if (this.col) this.col.needsUpdate = true;
  }
  /** Richtung am Ende (für Klauen und Spitzen) */
  ende(ziel) { return ziel.subVectors(this.mitten[this.ringe], this.mitten[this.ringe - 1]).normalize(); }
}

/** Gewölbte Platte auf einer Kugel um +z: Azimut ±a, Polwinkel t0..t1, mit abgerundeten Kanten. */
function plattenGeometrie(r, dicke, a, t0, t1, { nu = 10, nv = 8, spitz = 0 } = {}) {
  const us = [0, 0.004, 0.05, ...Array.from({ length: nu - 1 }, (_, i) => 0.05 + (0.9 * (i + 1)) / nu), 0.95, 0.996, 1];
  const vs = [0, 0.004, 0.06, ...Array.from({ length: nv - 1 }, (_, i) => 0.06 + (0.88 * (i + 1)) / nv), 0.94, 0.996, 1];
  const pos = [], idx = [];
  vs.forEach((v, iv) => us.forEach((u, iu) => {
    const kante = Math.min(iu, us.length - 1 - iu, iv, vs.length - 1 - iv);
    const h = kante === 0 ? -dicke : kante === 1 ? -dicke * 0.22 : 0;
    const t = t0 + (t1 - t0) * v;
    // spitz > 0: Die Platte läuft zum Pol hin zu (wie eine Blende), spitz < 0: nach außen
    const breite = 1 - Math.max(0, spitz) * (1 - v) * 0.8 - Math.max(0, -spitz) * v * 0.8;
    const w = (u * 2 - 1) * a * breite;
    const R = r + h;
    pos.push(Math.sin(t) * Math.sin(w) * R, Math.sin(t) * Math.cos(w) * R, Math.cos(t) * R);
  }));
  const n = us.length;
  for (let iv = 0; iv < vs.length - 1; iv++) for (let iu = 0; iu < n - 1; iu++) {
    const p = iv * n + iu;
    idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const _M = new THREE.Matrix4(), _Z = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _S = V3(1, 1, 1), _X = V3(1, 0, 0);
/** Ring aus n Platten um die z-Achse. setzen(i => [offen, kipp]) rückt jede Platte nach außen und klappt sie auf. */
class PlattenRing {
  constructor(n, r, dicke, t0, t1, material, { luecke = 0.05, versatz = 0, farben = null, spitz = 0, fein = true } = {}) {
    this.n = n; this.versatz = versatz;
    const a = Math.PI / n - luecke, t = (t0 + t1) / 2;
    const g = plattenGeometrie(r, dicke, a, t0, t1, { nu: fein ? 10 : 5, nv: fein ? 8 : 4, spitz });
    this.richtung = V3(0, Math.sin(t), Math.cos(t));
    this.mitte = this.richtung.clone().multiplyScalar(r);
    g.translate(-this.mitte.x, -this.mitte.y, -this.mitte.z);
    this.mesh = new THREE.InstancedMesh(g, material, n);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    if (farben) { const c = new THREE.Color(); for (let i = 0; i < n; i++) this.mesh.setColorAt(i, c.set(farben[i % farben.length])); }
    this.setzen(() => [0, 0]);
  }
  setzen(fn) {
    for (let i = 0; i < this.n; i++) {
      const [offen, kipp, dreh = 0] = fn(i);
      _p0.copy(this.mitte).addScaledVector(this.richtung, offen);
      _M.compose(_p0, _Q.setFromAxisAngle(_X, kipp), _S);
      _M.premultiply(_Z.makeRotationZ((i / this.n) * Math.PI * 2 + this.versatz + dreh));
      this.mesh.setMatrixAt(i, _M);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

const RAUSCH_GLSL = `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm3(vec3 p) { return n3(p) * 0.55 + n3(p * 2.1 + 3.0) * 0.3 + n3(p * 4.3 + 7.0) * 0.15; }`;

const kamera = V3(0, 2, 20); // letzte Kameraposition (füllt jedes Auge beim Zeichnen)
const _q0 = new THREE.Quaternion(), _welt = V3(), _e = new THREE.Euler();

/**
 * Augapfel mit Iris und Pupille, dazu zwei Lider. schlitz: senkrechte Pupille (Tier), sonst rund (Linse).
 * takt(zeit, { offen, weite, zucken }) bewegt ihn. Das Auge blickt nach +z und folgt der Kamera ein Stück.
 */
class Auge {
  constructor(r, { iris = "#ff8a3a", innen = "#ffe08a", weiss = "#e8e2d0", adern = "#a03020", schlitz = false, linse = false, irisWinkel = 0.62, lid = null, punkt = null, saat = 1, folgen = 0.5, fein = true } = {}) {
    this.g = new THREE.Group();
    this.kugel = new THREE.Group();
    this.g.add(this.kugel);
    this.saat = saat; this.folgen = folgen;
    this.u = {
      iris: { value: new THREE.Color(iris) }, innen: { value: new THREE.Color(innen) }, weiss: { value: new THREE.Color(weiss) }, adern: { value: new THREE.Color(adern) },
      weite: { value: 0.4 }, zeit: { value: 0 }, irisWinkel: { value: irisWinkel }, punkt: { value: new THREE.Color(punkt ?? "#000000") }, schlitz: { value: schlitz ? 1 : 0 }, linse: { value: linse ? 1 : 0 }, glut: { value: 1 },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: "varying vec3 vD, vN, vB; void main() { vD = normalize(position); vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vB = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: `${RAUSCH_GLSL}
uniform vec3 iris, innen, weiss, adern, punkt; uniform float weite, zeit, irisWinkel, schlitz, linse, glut;
varying vec3 vD, vN, vB;
void main() {
  vec3 d = normalize(vD), n = normalize(vN), b = normalize(vB);
  float a = acos(clamp(d.z, -1.0, 1.0)) / irisWinkel, w = atan(d.y, d.x);
  float fasern = n3(vec3(cos(w) * 9.0, sin(w) * 9.0, a * 2.0)) * 0.6 + n3(vec3(cos(w) * 26.0, sin(w) * 26.0, a * 3.0)) * 0.4;
  // Linse (Maschine): Lamellen und Leuchtringe statt Fasern
  float lamellen = 0.55 + 0.45 * smoothstep(0.1, 0.5, abs(fract(w / 6.28318 * 18.0 + a * 0.5 + zeit * 0.04) - 0.5) * 2.0);
  float ringe = smoothstep(0.05, 0.0, abs(a - 0.62)) + smoothstep(0.035, 0.0, abs(a - 0.86)) * 0.8;
  float muster = mix(0.45 + fasern * 0.9, lamellen, linse);
  vec3 f = mix(innen, iris, smoothstep(weite, 0.95, a)) * muster + innen * ringe * linse;
  f *= 1.0 - smoothstep(0.8, 1.0, a) * mix(0.75, 0.35, linse);
  // Pupille: rund oder senkrechter Schlitz
  vec2 pq = d.xy / irisWinkel; float ps = mix(length(pq), length(vec2(pq.x * 3.4, pq.y * 0.95)), schlitz);
  float pup = smoothstep(weite, weite + 0.07, ps);
  f = mix(vec3(0.012, 0.004, 0.01) + iris * linse * 0.35 * smoothstep(weite * 0.55, 0.0, ps) + punkt * (smoothstep(weite * 0.42, weite * 0.12, ps) * 1.6 + smoothstep(0.03, 0.0, abs(ps - weite * 0.72)) * 0.7), f, pup);
  f *= glut;
  // Lederhaut mit Äderchen
  float ader = smoothstep(0.47, 0.5, n3(vec3(cos(w) * 5.0, sin(w) * 5.0, a * 3.0) + n3(d * 9.0))) * smoothstep(0.56, 0.5, n3(vec3(cos(w) * 5.0, sin(w) * 5.0, a * 3.0) + n3(d * 9.0)));
  vec3 aussen = mix(weiss, adern, ader * 0.6 + smoothstep(1.2, 2.6, a) * 0.5);
  float licht = 0.35 + 0.65 * clamp(dot(n, normalize(vec3(0.25, 0.8, 0.55))), 0.0, 1.0);
  vec3 farbe = mix(f, aussen * licht, smoothstep(0.98, 1.04, a));
  farbe *= 0.55 + 0.45 * smoothstep(0.0, 0.5, dot(n, b));
  // Glanzpunkte
  vec3 s = reflect(-b, n);
  farbe += vec3(1.0) * smoothstep(0.955, 0.985, dot(s, normalize(vec3(0.35, 0.75, 0.55)))) * 0.9 + vec3(0.6, 0.75, 1.0) * smoothstep(0.93, 0.99, dot(s, normalize(vec3(-0.5, 0.2, 0.8)))) * 0.25;
  gl_FragColor = vec4(farbe, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    });
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(r, fein ? 40 : 22, fein ? 28 : 16), m);
    this.ball.onBeforeRender = (_r1, _s1, kam) => { if (kam.isPerspectiveCamera) kam.getWorldPosition(kamera); };
    this.kugel.add(this.ball);
    this.lider = [];
    if (lid) {
      const geo = new THREE.SphereGeometry(r * 1.07, fein ? 28 : 16, fein ? 12 : 7, 0, Math.PI * 2, 0, Math.PI / 2);
      for (const s of [1, -1]) {
        const l = new THREE.Mesh(geo, lid);
        l.userData.einzeln = true;
        l.scale.y = s;
        if (s < 0) l.scale.z = -1;
        this.g.add(l);
        this.lider.push([l, s]);
      }
    }
    this.lid = 1; this.dreh = new THREE.Quaternion();
  }
  takt(zeit, dt, { offen = 1, weite = 0.4, zucken = 0, glut = 1 } = {}) {
    this.u.zeit.value = zeit;
    this.u.glut.value = glut;
    this.u.weite.value += (weite - this.u.weite.value) * Math.min(1, dt * 8);
    // Blick: zur Kamera, dazu kleine sprunghafte Bewegungen
    const st = Math.floor(zeit * 0.9 + this.saat * 3.7), sx = (hash(st, 1, 900 + this.saat) - 0.5) * 0.3, sy = (hash(st, 2, 900 + this.saat) - 0.5) * 0.2;
    this.g.getWorldPosition(_welt);
    this.g.getWorldQuaternion(_q0).invert();
    _p1.subVectors(kamera, _welt).applyQuaternion(_q0).normalize();
    const w = Math.atan2(_p1.x, Math.max(0.2, _p1.z)), h = Math.asin(klemm(_p1.y, -1, 1));
    _e.set(-klemm(h * this.folgen + sy, -0.55, 0.55) + (Math.sin(zeit * 60) * 0.1) * zucken, klemm(w * this.folgen + sx, -0.6, 0.6), 0);
    this.kugel.quaternion.slerp(_Q.setFromEuler(_e), Math.min(1, dt * 12));
    // Blinzeln: alle paar Sekunden, je Auge zu anderer Zeit
    const takt = (zeit * 0.23 + this.saat * 0.37) % 1, blinzeln = takt > 0.965 ? Math.sin(((takt - 0.965) / 0.035) * Math.PI) : 0;
    const ziel = klemm(offen * (1 - blinzeln) * (1 - zucken * 0.85));
    this.lid += (ziel - this.lid) * Math.min(1, dt * 22);
    // Lid 1 = weit offen: Die Halbschale kippt nach hinten weg
    for (const [l, s] of this.lider) l.rotation.x = s * (0.02 - this.lid * (s > 0 ? 0.85 : 1.05));
  }
}

/** Große Dreiecke teilen, bis keine Kante länger als max ist (damit sich flache Formen wölben lassen) */
function unterteilen(geo, max) {
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
  let dreiecke = [];
  const ecke = (i) => [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), U.getX(i), U.getY(i)];
  for (let i = 0; i < P.count; i += 3) dreiecke.push([ecke(i), ecke(i + 1), ecke(i + 2)]);
  const lang = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), halb = (a, b) => a.map((x, i) => (x + b[i]) / 2);
  for (let runde = 0; runde < 9; runde++) {
    let geteilt = false;
    dreiecke = dreiecke.flatMap(([a, b, c]) => {
      const l = [lang(a, b), lang(b, c), lang(c, a)], m = Math.max(...l);
      if (m <= max) return [[a, b, c]];
      geteilt = true;
      if (m === l[0]) { const h = halb(a, b); return [[a, h, c], [h, b, c]]; }
      if (m === l[1]) { const h = halb(b, c); return [[a, b, h], [a, h, c]]; }
      const h = halb(c, a); return [[a, b, h], [h, b, c]];
    });
    if (!geteilt) break;
  }
  const v = dreiecke.flat(), aus = new THREE.BufferGeometry();
  aus.setAttribute("position", new THREE.Float32BufferAttribute(v.flatMap((e) => e.slice(0, 3)), 3));
  aus.setAttribute("normal", new THREE.Float32BufferAttribute(v.flatMap((e) => e.slice(3, 6)), 3));
  aus.setAttribute("uv", new THREE.Float32BufferAttribute(v.flatMap((e) => e.slice(6, 8)), 2));
  return aus;
}

/** Eine flache Form nach hinten wölben: z -= kx·x² + ky·y², Flächen bekommen passende weiche Normalen */
function woelben(geo, kx, ky) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, p.getZ(i) - kx * x * x - ky * y * y);
    if (Math.abs(n.getZ(i)) > 0.9) { _n.set(2 * kx * x, 2 * ky * y, 1).normalize().multiplyScalar(Math.sign(n.getZ(i))); n.setXYZ(i, _n.x, _n.y, _n.z); }
  }
  return geo;
}

/** Lichtschein als Sprite */
function schein(farbe, groesse, deckkraft = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(lichtTextur(farbe)), transparent: true, opacity: deckkraft, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(groesse);
  return s;
}

/** Weicher runder Schatten unter schwebenden Gegnern */
function schattenfleck(r, staerke = 0.4) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: textur(lichtTextur("rgba(0,0,0,1)")), color: "#000000", transparent: true, opacity: staerke, depthWrite: false }));
  m.position.y = 0.04;
  return m;
}

/** Schriftzüge, die um einen Gegner kreisen (Sprites auf einer Ellipse; hinter ihm blasser) */
function woerterKreisen(eltern, liste, zeichnen, { radius, hoehe = 0.9, tempo = 0.3, hoch = 1 }) {
  const sprites = liste.map((w, i) => {
    const s = zeichnen(w, i);
    s.userData = { w: (i / liste.length) * Math.PI * 2, r: radius + (i % 2) * 0.5, h: ((i % 3) - 1) * hoehe };
    eltern.add(s);
    return s;
  });
  return (zeit) => sprites.forEach((s) => {
    const w = s.userData.w + zeit * tempo, z = Math.sin(w);
    s.position.set(Math.cos(w) * s.userData.r, hoch + s.userData.h + Math.sin(zeit * 1.3 + s.userData.w) * 0.25, z * s.userData.r);
    s.material.opacity = 0.45 + 0.5 * klemm(0.5 - z * 0.5); // vorn blasser, damit das Gesicht frei bleibt
  });
}

/** Zuckende Lichtbögen zwischen je zwei Punkten */
class Blitze {
  constructor(eltern, anzahl, farbe) {
    this.m = new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    this.liste = Array.from({ length: anzahl }, (_, i) => {
      const s = new Schlauch(9, 3, this.m, { schatten: false });
      eltern.add(s.mesh);
      return { s, bis: 0, naechst: i * 0.3, a: V3(), b: V3(), v: Array.from({ length: 10 }, () => V3()) };
    });
  }
  /** von(i, zufall, a, b) setzt Anfang und Ende eines neuen Bogens */
  takt(zeit, von, dichte = 1) {
    this.liste.forEach((l, i) => {
      if (zeit > l.naechst || zeit < l.naechst - 6) { l.naechst = zeit + (0.25 + Math.random() * 1.1) / dichte; l.bis = zeit + 0.09 + Math.random() * 0.12; von(i, Math.random, l.a, l.b); }
      l.s.mesh.visible = zeit < l.bis;
      if (!l.s.mesh.visible) return;
      const weit = l.a.distanceTo(l.b) * 0.16;
      l.v.forEach((v) => v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(weit));
      l.s.formen((t, p) => { p.lerpVectors(l.a, l.b, t); if (t > 0 && t < 1) p.add(l.v[Math.round(t * 9)]); }, (t) => 0.035 * Math.sin(0.15 + t * 2.8));
    });
  }
}

/** Reaktionen im Kampf: liefert je Bild { treffer, angriff } als abklingende Werte 0..1 */
function reaktionen(g) {
  let t = -1e9, a = -1e9;
  g.userData.treffer = () => { t = performance.now(); };
  g.userData.angriff = () => { a = performance.now(); };
  return () => {
    const j = performance.now(), kt = (j - t) / 700, ka = (j - a) / 1100;
    return { treffer: kt < 1 ? (1 - kt) ** 2 : 0, angriff: ka < 1 ? Math.sin(Math.min(1, ka * 1.6) * Math.PI * 0.5) * (1 - weich((ka - 0.55) / 0.45)) : 0 };
  };
}

function metall(farbe, saum, { rau = 0.42, art = "metall", ...weitere } = {}) {
  return randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ color: farbe, metalness: 0.35, roughness: rau, side: THREE.DoubleSide }), art), saum, weitere);
}

// ---------- Rauschkern ----------

/**
 * Der Rauschkern: ein verwilderter Störsender. Panzerplatten atmen über einem Kern aus Bildrauschen, vorn eine glühende
 * Linse, vier Greifarme aus Faltenschlauch, abgebrochene Antennen, dazwischen Lichtbögen und zerbrochene Satzzeichen.
 */
function rauschkern(k) {
  const g = new THREE.Group(), koerper = new THREE.Group(), fein = k.qualitaet.details;
  g.add(koerper);
  const reaktion = reaktionen(g);
  const stahl = metall("#7a7f92", "#ff6a40", { staerke: 0.9, glanzStaerke: 0.8 }), dunkel = metall("#3a3c4a", "#ff5a30", { staerke: 0.7, glanzStaerke: 0.6 });

  // Kern: Bildrauschen und Glut
  const kernU = { zeit: { value: 0 }, wut: { value: 0 } };
  const kern = new THREE.Mesh(new THREE.SphereGeometry(1.22, 32, 22), new THREE.ShaderMaterial({
    uniforms: kernU,
    vertexShader: "varying vec3 vD, vN; varying vec4 vS; void main() { vD = normalize(position); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `${RAUSCH_GLSL}
uniform float zeit, wut; varying vec3 vD, vN;
void main() {
  float glut = fbm3(vD * 3.0 + vec3(0.0, zeit * 0.5, zeit * 0.2));
  float korn = h3(floor(vD * 34.0) + floor(zeit * 18.0));
  float zeile = step(0.86, n3(vec3(0.0, vD.y * 14.0 + zeit * 5.0, floor(zeit * 9.0))));
  vec3 f = mix(vec3(0.35, 0.02, 0.01), vec3(1.0, 0.36, 0.08), smoothstep(0.3, 0.65, glut)) * 1.4;
  f = mix(f, vec3(1.0, 0.85, 0.65), smoothstep(0.62, 0.8, glut + wut * 0.25));
  f += vec3(1.0, 0.8, 0.7) * step(0.72, korn) * (0.35 + zeile * 0.8 + wut * 0.5);
  gl_FragColor = vec4(f, 1.0);
  #include <colorspace_fragment>
}` }));
  koerper.add(kern);
  const glanz = schein("rgba(255,96,50,1)", 6.4);
  koerper.add(glanz);
  const licht = new THREE.PointLight("#ff6a40", 16, 14, 2);
  licht.position.z = 1.6;
  koerper.add(licht);

  // Panzer: drei Ringe um die Blickachse (vorn offen für die Linse)
  const ringe = [
    new PlattenRing(8, 1.62, 0.16, 0.66, 1.16, stahl, { luecke: 0.07, spitz: 0.35, fein, farben: ["#ffffff", "#c8ccd8"] }),
    new PlattenRing(9, 1.74, 0.2, 1.2, 1.86, dunkel, { luecke: 0.05, versatz: 0.2, fein, farben: ["#ffffff", "#d8b8a8", "#b8bccb"] }),
    new PlattenRing(7, 1.62, 0.16, 1.9, 2.75, stahl, { luecke: 0.07, spitz: -0.6, fein, farben: ["#c0c4d0", "#e8e8f0"] }),
  ];
  ringe.forEach((r) => koerper.add(r.mesh));

  // Linse mit Fassung
  const fassung = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.17, 14, 44), dunkel);
  fassung.position.z = 1.28; fassung.castShadow = true;
  koerper.add(fassung);
  const innenring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 8, 44), new THREE.MeshBasicMaterial({ color: "#ff9a5a", toneMapped: false }));
  innenring.position.z = 1.42;
  koerper.add(innenring);
  const auge = new Auge(0.74, { iris: "#e02408", innen: "#ffae48", weiss: "#2a1a1c", adern: "#ff4a20", linse: true, irisWinkel: 0.95, folgen: 0.7, saat: 1, fein });
  auge.g.position.z = 0.98;
  koerper.add(auge.g);

  // Brauen: zwei schräge Platten über der Linse, sie geben ihm einen Ausdruck
  const braueForm = new THREE.Shape([[0.06, 0.46], [0.5, 0.52], [0.92, 0.82], [1.12, 1.18], [0.6, 0.92], [0.06, 0.7]].map(([x, y]) => new THREE.Vector2(x, y)));
  const braueGeo = new THREE.ExtrudeGeometry(braueForm, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 4 });
  woelben(braueGeo, 0.28, 0.1);
  const brauen = [1, -1].map((s) => {
    const h = new THREE.Group(); h.scale.x = s; h.position.z = 1.46;
    const m = new THREE.Mesh(braueGeo, dunkel); m.castShadow = true; m.userData.einzeln = true;
    h.add(m); koerper.add(h);
    return m;
  });

  // Antennen: gebogene Dornen oben und hinten, mit Blinklicht an der Spitze
  const spitzen = [];
  [[0, 1.25, 1.9], [0.75, 0.85, 1.35], [-0.8, 0.9, 1.6], [1.6, 0.55, 1.0], [-1.7, 0.6, 1.15]].forEach(([w, steil, lang], i) => {
    const s = new Schlauch(8, 6, dunkel);
    const r0 = V3(Math.sin(w) * Math.cos(steil * 0.5), Math.cos(w), -0.35).normalize();
    s.formen((t, p) => { p.copy(r0).multiplyScalar(1.45 + t * lang); p.z -= t * t * 0.9; p.y += t * t * 0.25; }, (t) => 0.13 * (1 - t) + 0.02);
    koerper.add(s.mesh);
    const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff5a3a", toneMapped: false }));
    lampe.position.copy(s.mitten[8]);
    koerper.add(lampe);
    spitzen.push([lampe, i]);
  });

  // Greifarme aus Faltenschlauch, am Ende eine dreiteilige Klaue
  const kralle = new THREE.Shape([[0, 0], [0.16, 0.06], [0.22, 0.3], [0.1, 0.62], [-0.04, 0.78], [0.02, 0.5], [0.02, 0.26], [-0.06, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  const krallenGeo = new THREE.ExtrudeGeometry(kralle, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.04);
  const arme = [[-1, 0.35], [1, 0.35], [-1, -0.75], [1, -0.75]].map(([s, h], i) => {
    const arm = new Schlauch(fein ? 44 : 24, fein ? 10 : 7, dunkel);
    koerper.add(arm.mesh);
    const klaue = new THREE.Group(), finger = [];
    const gelenk = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), stahl);
    klaue.add(gelenk);
    for (let f = 0; f < 3; f++) {
      const halter = new THREE.Group(); halter.rotation.y = (f / 3) * Math.PI * 2;
      const m = new THREE.Mesh(krallenGeo, dunkel); m.castShadow = true; m.position.x = 0.1; m.userData.einzeln = true;
      halter.add(m); klaue.add(halter); finger.push(m);
    }
    koerper.add(klaue);
    return { arm, klaue, finger, s, h, v: i * 1.7 };
  });

  // Zerbrochene Satzzeichen im Schwerefeld
  const splitterMat = randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ color: "#7a7484", flatShading: true, roughness: 0.9 }), "gestein"), "#ff7a50", { staerke: 0.5, glanzStaerke: 0 });
  const splitter = [",", ".", "?", "!", "“", ";"].map((z, i) => {
    const f = zeichenFelsBauen(z, 0.15, 900 + i, splitterMat, "#ff6a5a");
    f.userData = { w: (i / 6) * Math.PI * 2, r: 3.7 + (i % 2) * 0.5, h: ((i % 3) - 1) * 0.8 };
    koerper.add(f);
    return f;
  });
  const blitze = new Blitze(koerper, fein ? 4 : 2, "#ffb088");
  const fleck = schattenfleck(2.8);
  g.add(fleck);
  const y = V3(0, 1, 0), d = V3();

  k.animationen.push((zeit, dt = 0.016) => {
    const { treffer, angriff } = reaktion();
    kernU.zeit.value = zeit % 600; kernU.wut.value = Math.max(angriff, treffer);
    koerper.position.set(Math.sin(zeit * 0.7) * 0.08, 3 + Math.sin(zeit * 1.3) * 0.16 + angriff * 0.35, angriff * 0.7 - treffer * 0.6);
    koerper.rotation.set(Math.sin(zeit * 0.9) * 0.05 - angriff * 0.22 + treffer * 0.25, Math.sin(zeit * 0.43) * 0.16, Math.sin(zeit * 0.6) * 0.05 + treffer * Math.sin(zeit * 45) * 0.08);
    // Atmen: Die Platten heben sich in einer Welle, dazu ruckt ab und zu eine einzelne
    const atem = 0.5 + 0.5 * Math.sin(zeit * 1.5), stoss = angriff * 0.75 + treffer * 0.35;
    ringe.forEach((r, j) => r.setzen((i) => {
      const welle = 0.5 + 0.5 * Math.sin(zeit * 1.5 - j * 0.8 + i * 0.7);
      const ruck = hash(i + j * 10, Math.floor(zeit * 2.5), 77) > 0.94 ? 0.12 : 0;
      return [0.05 + welle * 0.13 + ruck + stoss * (0.45 + 0.2 * Math.sin(i * 2.1)), (j === 0 ? -1 : 1) * (0.05 + welle * 0.1 + stoss * 0.45), j === 1 ? Math.sin(zeit * 0.25) * 0.3 : 0];
    }));
    const flackern = hash(Math.floor(zeit * 16), 3, 5) > 0.86 ? 0.5 : 1;
    glanz.material.opacity = (0.45 + atem * 0.25 + angriff * 0.3) * flackern;
    licht.intensity = (14 + atem * 8 + angriff * 26) * flackern;
    auge.takt(zeit, dt, { weite: 0.3 + 0.12 * Math.sin(zeit * 0.8) - angriff * 0.16 + treffer * 0.3, glut: 1.1 * flackern + angriff, zucken: 0 });
    const boese = 0.5 + 0.5 * Math.sin(zeit * 0.9);
    brauen.forEach((m) => { m.rotation.z = 0.02 + boese * 0.07 - angriff * 0.12 + treffer * 0.3; m.position.y = 0.06 - boese * 0.05 - angriff * 0.12 + treffer * 0.35; });
    innenring.material.color.setRGB(1, 0.45 + 0.25 * flackern, 0.25 * flackern);
    for (const [l, i] of spitzen) l.material.color.setRGB(Math.sin(zeit * 3 + i * 1.9) > 0.55 ? 1 : 0.22, 0.12, 0.08);
    for (const a of arme) {
      const { s, h, v } = a, greif = angriff;
      a.arm.formen((t, p) => {
        const w = Math.sin(zeit * 1.1 + v - t * 2.6) * 0.42 * t, q = Math.cos(zeit * 0.83 + v * 1.3 - t * 2.2) * 0.36 * t;
        p.set(s * (1.15 + Math.sin(t * 2.5) * 1.55 - t * 0.35 * (1 - greif)) + w * 0.6, h * (1 - t * 0.4) + Math.sin(t * Math.PI) * 0.65 * (h > 0 ? 1 : -0.4) - t * 1.0 + q + greif * t * 1.1, -0.15 + t * t * (1.5 + greif * 1.5) + w * 0.5);
      }, (t) => 0.17 * (1 - t * 0.35) * (1 + 0.16 * Math.sin(t * 95)));
      a.klaue.position.copy(a.arm.mitten[a.arm.ringe]);
      a.klaue.quaternion.setFromUnitVectors(y, a.arm.ende(d));
      a.finger.forEach((f, i) => { f.rotation.z = -0.35 - 0.3 * Math.sin(zeit * 1.7 + v + i * 0.3) - greif * 0.6; });
    }
    for (const f of splitter) {
      const w = f.userData.w + zeit * 0.42, r = f.userData.r + angriff * 0.8;
      f.position.set(Math.cos(w) * r, f.userData.h - Math.max(0, Math.sin(w)) * 1.7 + Math.sin(zeit * 1.7 + f.userData.w) * 0.25, Math.sin(w) * r);
      f.rotation.set(zeit * 0.6 + f.userData.w, zeit * 0.35, 0);
    }
    blitze.takt(zeit, (i, z, a, b) => {
      const w = z() * 6.28, w2 = w + 0.5 + z() * 1.2;
      a.set(Math.cos(w) * 1.7, Math.sin(w) * 1.7, 0.4 - z()); b.set(Math.cos(w2) * 2.1, Math.sin(w2) * 2.1, 0.7 - z() * 1.4);
    }, 1 + angriff * 5 + treffer * 4);
    fleck.material.opacity = 0.42 - Math.sin(zeit * 1.3) * 0.05;
  });
  return g;
}

// ---------- Obliquus ----------

const LAPIS = "#1c3f92", TUERKIS = "#1a8f98", SAND = "#bf9a66", NACHT = "#1b1638";

/** Vieleck an einer Geraden abschneiden: behält die Seite, auf der a*x + b*y + c > 0 ist. */
function schneiden(punkte, a, b, c) {
  const aus = [], f = (p) => a * p.x + b * p.y + c;
  punkte.forEach((p, i) => {
    const q = punkte[(i + 1) % punkte.length], fp = f(p), fq = f(q);
    if (fp > 0) aus.push(p);
    if (fp * fq < 0) aus.push(p.clone().lerp(q, fp / (fp - fq)));
  });
  return aus;
}

/** Oberfläche des Gesichts: Sandstein der Normtafel mit eingravierten Schriftzeilen, Lapis-Einlagen und Goldlinien */
function tafelTextur() {
  const [c, x] = leinwand(512, 512);
  x.fillStyle = "#d8bd92"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${hash(i, 5, 63) > 0.5 ? "255,240,210" : "110,76,46"},${hash(i, 3, 61) * 0.14})`; x.fillRect(hash(i, 1, 61) * 512, hash(i, 2, 61) * 512, 3 + hash(i, 4, 61) * 26, 1 + hash(i, 5, 61) * 5); }
  // Gravierte Zeilen: Regeln, die er verdreht hat
  x.font = "600 25px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  const zeilen = ["das dass daß das", "ss ß s ss ß s ss ß", "GROSS klein GrOß kLeIn", "seit seid seit seid", "wieder wider wieder", "ck kk tz zz ck kk tz", "Fluss Fluß Flus", "ihnen Ihnen ihnen"];
  zeilen.forEach((z, i) => { const y = 74 + i * 52; x.fillStyle = "rgba(255,246,220,.55)"; x.fillText(z, 257, y + 1.5); x.fillStyle = "rgba(74,46,28,.62)"; x.fillText(z, 256, y); });
  // Stirnband aus Lapis mit Gold
  x.fillStyle = "#1c3f92"; x.fillRect(0, 0, 512, 46); x.fillStyle = "#e0ae44"; x.fillRect(0, 46, 512, 7);
  // Augenhöhlen: dunkel, schräg, mit Goldrand
  for (const s of [-1, 1]) {
    x.save(); x.translate(256 + s * 116, 206); x.rotate(s * -0.36);
    const v = x.createRadialGradient(0, 0, 30, 0, 0, 104); v.addColorStop(0, "#160c22"); v.addColorStop(0.72, "#2a1838"); v.addColorStop(1, "rgba(42,24,56,0)");
    x.fillStyle = v; x.beginPath(); x.ellipse(0, 0, 92, 58, 0, 0, 7); x.fill();
    x.strokeStyle = "#e0ae44"; x.lineWidth = 7; x.beginPath(); x.ellipse(0, 0, 64, 37, 0, 0, 7); x.stroke(); x.restore();
  }
  const m = x.createRadialGradient(256, 340, 20, 256, 340, 118); m.addColorStop(0, "#160c22"); m.addColorStop(1, "rgba(22,12,34,0)");
  x.fillStyle = m; x.beginPath(); x.ellipse(256, 340, 118, 56, 0, 0, 7); x.fill();
  // Sprünge im Stein
  x.strokeStyle = "rgba(60,34,30,.7)";
  for (let i = 0; i < 9; i++) { let px = hash(i, 1, 67) * 512, py = hash(i, 2, 67) * 512, w = hash(i, 3, 67) * 6.3; x.lineWidth = 1 + hash(i, 4, 67) * 2.4; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 9; j++) { w += (hash(i, j, 68) - 0.5) * 1.4; px += Math.cos(w) * 15; py += Math.sin(w) * 15; x.lineTo(px, py); } x.stroke(); }
  return textur(c);
}

/**
 * Obliquus („der Schiefe“): ein Gesicht aus Trümmern der Normtafel, schräg entzweigebrochen. Die Hälften sitzen nie
 * richtig aufeinander, dazwischen glüht das Rauschen. Darunter windet sich ein Leib aus verdrehten Steinscheiben,
 * um den Kopf schweben Tafelsplitter, daneben zwei Hände, die Buchstaben verdrehen.
 */
function obliquus(k) {
  const g = new THREE.Group(), koerper = new THREE.Group(), fein = k.qualitaet.details;
  g.add(koerper);
  const reaktion = reaktionen(g);
  const stein = (farbe, art = "stein") => randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6 }), art), "#ff7ad8", { staerke: 0.18, breite: 4, glanz: "#ffe8c8", glanzStaerke: 0.25 });
  const gold = randlicht(new THREE.MeshStandardMaterial({ color: "#d8a038", metalness: 0.4, roughness: 0.32 }), "#ffe0a0", { staerke: 0.5, glanz: "#fff0c0", glanzStaerke: 0.8 });
  const weiss = stein("#ffffff"), sand = stein(SAND), lapis = stein(LAPIS);

  // Leib: abgerundete, vierpassförmige Scheiben, jede gegen die vorige verdreht
  const N = 13, umriss = [];
  for (let i = 0; i < 48; i++) { const w = (i / 48) * Math.PI * 2, r = 0.86 + 0.14 * Math.cos(w * 4); umriss.push(new THREE.Vector2(Math.cos(w) * r, Math.sin(w) * r)); }
  const scheibe = new THREE.ExtrudeGeometry(new THREE.Shape(umriss), { depth: 0.3, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: fein ? 4 : 2 }).rotateX(-Math.PI / 2).translate(0, -0.15, 0);
  const leib = new THREE.InstancedMesh(scheibe, weiss, N), kragen = new THREE.InstancedMesh(new THREE.TorusGeometry(0.8, 0.075, 8, 32).rotateX(Math.PI / 2), gold, N);
  const farbe = new THREE.Color();
  for (let i = 0; i < N; i++) leib.setColorAt(i, farbe.set([SAND, LAPIS, SAND, NACHT, TUERKIS][i % 5]));
  for (const m of [leib, kragen]) { m.castShadow = true; m.frustumCulled = false; koerper.add(m); }
  const wirbel = new Schlauch(22, 7, new THREE.MeshBasicMaterial({ color: "#ff5ac8", toneMapped: false }), { schatten: false });
  koerper.add(wirbel.mesh);

  // Maske: Schildform, entlang einer schrägen Linie geteilt, nach hinten gewölbt
  const kopf = new THREE.Group();
  koerper.add(kopf);
  const schild = [];
  for (let i = 0; i < 60; i++) {
    const w = (i / 60) * Math.PI * 2, c = Math.cos(w), s = Math.sin(w);
    schild.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** 0.72 * 1.28 * (s < 0 ? 1 - 0.42 * (-s) ** 1.6 : 1), Math.sign(s) * Math.abs(s) ** 0.8 * (s < 0 ? 1.62 : 1.25)));
  }
  const bild = tafelTextur();
  bild.wrapS = bild.wrapT = THREE.ClampToEdgeWrapping;
  const maskenMat = randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ map: bild, roughness: 0.55 }), "stein"), "#ff8ad8", { staerke: 0.25, breite: 4, glanz: "#fff0d8", glanzStaerke: 0.25 });
  const halbe = (vorz) => {
    const p = schneiden(schild, vorz * 0.75, vorz * 0.9, -vorz * 0.12 - 0.05);
    const form = new THREE.Shape(p);
    const loch = (cx, cy, rx, ry, dreh) => { const l = new THREE.Path(); l.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, true, dreh); form.holes.push(l); };
    if (vorz > 0) loch(0.61, 0.14, 0.3, 0.155, 0.36);
    else {
      loch(-0.61, 0.14, 0.3, 0.155, -0.36);
      // Mund: ein gezackter Bruch
      const zacken = [[-0.5, -0.5], [-0.34, -0.66], [-0.2, -0.56], [-0.04, -0.72], [0.12, -0.57], [0.26, -0.68], [0.42, -0.52], [0.3, -0.84], [0.14, -0.76], [-0.02, -0.94], [-0.2, -0.77], [-0.36, -0.86]];
      form.holes.push(new THREE.Path(zacken.map(([x, y]) => new THREE.Vector2(x, y))));
    }
    const geo = new THREE.ExtrudeGeometry(form, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 14 });
    const fertig = unterteilen(geo, fein ? 0.2 : 0.4), q = fertig.attributes.position, uv = fertig.attributes.uv;
    for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / 2.7 + 0.5, (q.getY(i) + 1.65) / 3);
    woelben(fertig, 0.32, 0.12);
    const m = new THREE.Mesh(fertig, maskenMat);
    m.castShadow = true; m.userData.einzeln = true;
    const h = new THREE.Group(); h.add(m); kopf.add(h);
    return h;
  };
  const oben = halbe(1), unten = halbe(-1);
  const augen = [[oben, 0.61, 2], [unten, -0.61, 5]].map(([h, x, saat]) => {
    const a = new Auge(0.3, { iris: "#ff38b8", innen: "#fff0a0", weiss: "#3a1030", adern: "#ff5ac8", schlitz: true, irisWinkel: 0.85, saat, fein });
    a.g.position.set(x, 0.14, -0.2);
    h.add(a.g);
    return a;
  });
  // Glut hinter der Maske, sichtbar im Spalt und im Mund
  const glutU = { zeit: { value: 0 }, wut: { value: 0 } };
  const glut = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({
    uniforms: glutU,
    vertexShader: "varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `${RAUSCH_GLSL}
uniform float zeit, wut; varying vec3 vP;
void main() { float n = fbm3(vP * 4.0 + vec3(0.0, -zeit * 0.9, zeit * 0.3)); float k = step(0.8, h3(floor(vP * 26.0) + floor(zeit * 14.0)));
  vec3 f = mix(vec3(0.5, 0.02, 0.35), vec3(1.0, 0.35, 0.8), smoothstep(0.3, 0.6, n)); f = mix(f, vec3(1.0, 0.92, 0.7), smoothstep(0.58, 0.78, n + wut * 0.25)); gl_FragColor = vec4(f + k * 0.4, 1.0);
  #include <colorspace_fragment>
}` }));
  glut.scale.set(1.0, 1.12, 0.35); glut.position.set(0, -0.12, -0.42);
  kopf.add(glut);
  kopf.scale.setScalar(1.12);

  // Tafelsplitter: Bruchstücke der Normtafel schweben im Halbkreis um den Kopf, jedes mit einem verdrehten Buchstaben
  const krone = ["ß", "A", "ä", "G", "?", "s", "Z", "k", "ü"].map((z, i) => {
    const h = new THREE.Group(), w = (i - 4) * 0.36, ecken = [];
    for (let e = 0; e < 6; e++) { const a = (e / 6) * Math.PI * 2 + hash(i, e, 71) * 0.6, r = 0.3 + hash(i, e, 72) * 0.2; ecken.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r * 1.35)); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(ecken), { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), i % 3 === 1 ? lapis : sand);
    m.castShadow = true; m.userData.einzeln = true;
    const [c, x] = leinwand(96, 96);
    x.font = "bold 66px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffcf6a"; x.fillText(z, 48, 52);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), new THREE.MeshBasicMaterial({ map: textur(c), transparent: true, depthWrite: false, toneMapped: false }));
    s.position.z = 0.175; h.add(m, s); kopf.add(h);
    return { h, w, i };
  });

  // Hände: Handteller und vier Finger aus zwei Gliedern, dazu ein goldener Reif
  const glied = new THREE.CapsuleGeometry(0.1, 0.32, 4, 10).translate(0, 0.2, 0), haende = [];
  const teller = new THREE.SphereGeometry(0.36, 20, 14).scale(1, 0.95, 0.5);
  for (const s of [-1, 1]) {
    const h = new THREE.Group(), farbeH = sand, finger = [];
    const t = new THREE.Mesh(teller, farbeH); t.castShadow = true; h.add(t);
    const reif = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.07, 8, 24).rotateX(Math.PI / 2), gold); reif.position.y = -0.42; h.add(reif);
    for (let i = 0; i < 4; i++) {
      const a = new THREE.Group(), b = new THREE.Group(), daumen = i === 3;
      a.position.set(daumen ? -s * 0.3 : (i - 1) * 0.22, daumen ? 0.02 : 0.28, 0); a.rotation.z = daumen ? s * 0.95 : -(i - 1) * 0.16;
      b.position.y = 0.45;
      const ma = new THREE.Mesh(glied, farbeH), mb = new THREE.Mesh(glied, gold);
      ma.castShadow = mb.castShadow = true; ma.userData.einzeln = mb.userData.einzeln = true; mb.scale.setScalar(0.85);
      a.add(ma, b); b.add(mb); h.add(a); finger.push([a, b, i]);
    }
    const wirb = schein(s < 0 ? "rgba(110,170,255,1)" : "rgba(255,120,200,1)", 1.3, 0.35); wirb.position.set(0, 0.75, 0.35); h.add(wirb);
    h.scale.setScalar(1.15); koerper.add(h); haende.push({ h, s, finger });
  }
  const kreisen = woerterKreisen(koerper, ["ß", "ss", "Aa", "ck", "tz", "dass"], (w, i) => {
    const [c, x] = leinwand(192, 96);
    x.font = "bold 70px 'Exo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 10; x.strokeStyle = "#2a1420"; x.strokeText(w, 96, 50);
    x.fillStyle = ["#ffd870", "#ff9ad8", "#9ad0ff", "#a8f0b0", "#ffb08a", "#e0c0ff"][i]; x.fillText(w, 96, 50);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textur(c), transparent: true, depthWrite: false }));
    sp.scale.set(1.7, 0.85, 1);
    return sp;
  }, { radius: 3.5, tempo: 0.42, hoehe: 1.1, hoch: 3 });
  const glanz = schein("rgba(255,90,200,1)", 5, 0.45); glanz.position.set(0, 4.1, -0.8); koerper.add(glanz);
  const licht = new THREE.PointLight("#ff7ad0", 14, 12, 2); licht.position.set(0, 3, 1.8); koerper.add(licht);
  const fleck = schattenfleck(2.1, 0.45); g.add(fleck);
  const p = V3(), q = new THREE.Quaternion(), s1 = V3(), mm = new THREE.Matrix4(), auf = V3(0, 1, 0), dreh = new THREE.Quaternion();

  k.animationen.push((zeit, dt = 0.016) => {
    const { treffer, angriff } = reaktion();
    glutU.zeit.value = zeit % 600; glutU.wut.value = Math.max(angriff, treffer);
    const mitte = (t, z) => z.set(Math.sin(zeit * 0.9 - t * 4.2) * (0.42 * Math.sin(t * Math.PI) + 0.1), 0.25 + t * 2.75 + angriff * t * 0.4, Math.cos(zeit * 0.7 - t * 3.6) * 0.34 * Math.sin(t * Math.PI) - treffer * t * 0.7 + angriff * t * 0.8);
    wirbel.formen(mitte, (t) => 0.1 + 0.2 * Math.sin(t * Math.PI));
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      mitte(t, p); mitte(Math.min(1, t + 0.04), _p0); mitte(Math.max(0, t - 0.04), _p1);
      q.setFromUnitVectors(auf, _p0.sub(_p1).normalize()).multiply(dreh.setFromAxisAngle(auf, i * 0.42 + Math.sin(zeit * 0.8 + i * 0.35) * 0.7 + zeit * 0.12 + treffer * Math.sin(i * 2 + zeit * 30) * 0.3));
      const r = 0.26 + 0.74 * Math.sin((0.12 + t * 0.72) * Math.PI) ** 1.2;
      leib.setMatrixAt(i, mm.compose(p, q, s1.set(r, 0.56, r)));
      p.y += 0.115; kragen.setMatrixAt(i, mm.compose(p, q, s1.set(r * 1.02, 0.7, r * 1.02)));
    }
    leib.instanceMatrix.needsUpdate = kragen.instanceMatrix.needsUpdate = true;
    mitte(1, p);
    kopf.position.set(p.x, p.y + 1.55, p.z + 0.35);
    kopf.rotation.set(Math.sin(zeit * 0.8) * 0.07 + angriff * 0.22 - treffer * 0.35, Math.sin(zeit * 0.5) * 0.22, 0.1 + Math.sin(zeit * 0.62) * 0.09 + treffer * Math.sin(zeit * 40) * 0.1);
    // Die Hälften verschieben sich entlang des Bruchs und rasten ab und zu ruckartig um
    const ruck = weich((Math.sin(zeit * 0.55) - 0.55) * 6) * 0.2, spalt = 0.06 + 0.04 * Math.sin(zeit * 1.7) + angriff * 0.26 + treffer * 0.34;
    oben.position.set(0.64 * spalt + (0.09 + ruck) * 0.77, 0.77 * spalt - (0.09 + ruck) * 0.64, 0.05); oben.rotation.z = -0.07 - ruck * 0.35 - treffer * 0.25;
    unten.position.set(-0.64 * spalt - ruck * 0.5, -0.77 * spalt + ruck * 0.42, 0); unten.rotation.z = 0.03 + Math.sin(zeit * 0.9) * 0.02 + treffer * 0.18;
    augen.forEach((a) => a.takt(zeit, dt, { weite: 0.3 + 0.1 * Math.sin(zeit) - angriff * 0.1, glut: 1.25 + angriff }));
    krone.forEach(({ h, w, i }) => {
      const a = w * (1 + angriff * 0.12) + Math.sin(zeit * 0.35) * 0.12, weit = 1.95 + Math.sin(zeit * 1.3 + i * 1.9) * 0.1 + angriff * 0.6 + treffer * 0.8;
      h.position.set(Math.sin(a) * weit * 0.95, 0.1 + Math.cos(a) * weit, -0.45);
      h.rotation.set(Math.sin(zeit * 0.9 + i) * 0.25, Math.sin(zeit * 0.7 + i * 2.1) * 0.45, -a * 0.7 + Math.sin(zeit * 0.6 + i * 1.3) * 0.35 + treffer * 2);
    });
    for (const { h, s, finger } of haende) {
      h.position.set(s * (2.0 + Math.sin(zeit * 0.8 + s) * 0.15 - angriff * 0.45), 2.35 + Math.sin(zeit * 1.1 + s * 1.4) * 0.3 + angriff * 1.0, 0.75 + Math.cos(zeit * 0.9 + s) * 0.2 + angriff * 0.9);
      h.rotation.set(0.25 + Math.sin(zeit * 0.9 + s) * 0.18 + angriff * 0.5, -s * 0.35, -s * (0.35 + Math.sin(zeit * 0.7) * 0.2) + s * Math.sin(zeit * 1.9) * 0.12);
      for (const [a, b, i] of finger) { const kr = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(zeit * 1.8 - i * 0.8 + s)) - angriff * 0.3; a.rotation.x = kr * 0.8; b.rotation.x = kr * 1.5; }
    }
    kreisen(zeit);
    glanz.material.opacity = 0.26 + 0.1 * Math.sin(zeit * 2) + angriff * 0.4;
    licht.intensity = 12 + angriff * 24 + Math.sin(zeit * 7) * 1.5;
  });
  return g;
}

// ---------- Malformis ----------

/**
 * Malformis: ein Parasit, der sich ins Herz gebohrt hat. Glänzende, atmende Haut mit leuchtenden Adern, ein Saugmaul
 * mit drei Zahnkränzen, sieben Augen mit Lidern (jedes blinzelt für sich), Beulen, die anschwellen, und Fangarme, durch die
 * er pumpt. Hinten stecken vier davon im Herz.
 */
function malformis(k) {
  const g = new THREE.Group(), koerper = new THREE.Group(), fein = k.qualitaet.details;
  g.add(koerper);
  const reaktion = reaktionen(g), puls = k.schlag ?? ((z) => Math.max(0, Math.sin(z * 5)) ** 4);

  // Körper: verformte Kugel. Maulrichtung (+z, leicht nach unten) nach innen gezogen
  const maulR = V3(0, -0.2, 1).normalize(), geo = new THREE.SphereGeometry(2.35, fein ? 84 : 44, fein ? 60 : 32), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), gruen = new THREE.Color("#52651a"), violett = new THREE.Color("#5a2478"), rot = new THREE.Color("#7a1a34"), dunkel = new THREE.Color("#1c0a1e"), hell = new THREE.Color("#c8d84a");
  const v = V3(), d = V3();
  const form = (dir) => {   // Radius in eine Richtung
    const n = Math.sin(dir.x * 5.1 + 0.6) * Math.sin(dir.y * 4.3 + 1) * Math.sin(dir.z * 4.9 + 2) , m = Math.sin(dir.x * 11 + dir.z * 7) * Math.sin(dir.y * 12 + 2);
    const a = Math.acos(klemm(dir.dot(maulR), -1, 1));
    return { r: 2.35 * (1 + n * 0.2 + m * 0.035 + (dir.y < 0 ? 0.05 : 0.09) - 0.42 * Math.exp(-((a / 0.36) ** 2)) + 0.1 * Math.exp(-(((a - 0.52) / 0.16) ** 2))), n, m, a };
  };
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    const f = form(d);
    v.copy(d).multiplyScalar(f.r); pos.setXYZ(i, v.x, v.y, v.z);
    const ader = Math.exp(-((Math.sin(d.x * 7 + Math.sin(d.y * 6) * 1.6 + d.z * 3) / 0.13) ** 2));
    c.copy(violett).lerp(gruen, weich(0.42 + f.n * 1.7)).lerp(rot, 0.75 * Math.exp(-((f.a / 0.55) ** 2))).lerp(dunkel, weich(-f.m * 1.1) * 0.55 + (d.y < -0.4 ? 0.3 : 0)).lerp(hell, ader * 0.4);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  // Naht der Kugel: Normalen der ersten und letzten Spalte angleichen
  const sp = geo.parameters.widthSegments + 1, nor = geo.attributes.normal;
  for (let y = 0; y <= geo.parameters.heightSegments; y++) { const a = y * sp, b = a + sp - 1; _n.fromBufferAttribute(nor, a).add(_p0.fromBufferAttribute(nor, b)).normalize(); nor.setXYZ(a, _n.x, _n.y, _n.z); nor.setXYZ(b, _n.x, _n.y, _n.z); }
  const haut = (opt = {}) => randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, ...opt }), "muskel"), "#a8e03a", { staerke: 0.4, breite: 3.6, glanz: "#e8f0b0", glanzStaerke: 0.22 });
  const hautMat = haut();
  // Wellen laufen über die Haut (auf der Grafikkarte)
  const wellen = { zeit: { value: 0 }, wucht: { value: 0 } }, vor = hautMat.onBeforeCompile, schl = hautMat.customProgramCacheKey;
  hautMat.onBeforeCompile = (s, r) => {
    vor.call(hautMat, s, r); Object.assign(s.uniforms, { mZeit: wellen.zeit, mWucht: wellen.wucht });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float mZeit, mWucht;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normal * ((sin(position.x * 2.3 + mZeit * 1.7) * sin(position.y * 2.9 - mZeit * 1.3) * sin(position.z * 2.1 + mZeit)) * 0.1 + sin(position.y * 5.0 - mZeit * 6.0) * 0.05 * mWucht);");
  };
  hautMat.customProgramCacheKey = () => `${schl.call(hautMat)}|wellen`;
  const masse = new THREE.Mesh(geo, hautMat);
  masse.castShadow = true; masse.userData.einzeln = true;
  koerper.add(masse);

  // Maul: Schlund, wulstige Lippen und drei gegenläufige Zahnkränze
  const maul = new THREE.Group();
  maul.position.copy(maulR).multiplyScalar(2.12); maul.quaternion.setFromUnitVectors(V3(0, 0, 1), maulR);
  koerper.add(maul);
  const schlund = new THREE.Mesh(new THREE.CircleGeometry(1, 36), new THREE.ShaderMaterial({
    uniforms: wellen, vertexShader: "varying vec2 vU; void main() { vU = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `${RAUSCH_GLSL}
uniform float zeit, wucht; varying vec2 vU;
void main() { float r = length(vU), w = atan(vU.y, vU.x); float falten = 0.5 + 0.5 * sin(w * 14.0 + sin(r * 8.0 - zeit * 2.0)); float ringe = 0.5 + 0.5 * sin(r * 22.0 + zeit * 5.0);
  vec3 f = mix(vec3(0.02, 0.0, 0.015), vec3(0.34, 0.02, 0.07), smoothstep(0.15, 1.0, r)) * (0.55 + falten * 0.5 + ringe * 0.2) + vec3(0.55, 0.75, 0.1) * wucht * smoothstep(0.55, 0.0, r);
  gl_FragColor = vec4(f, 1.0);
  #include <colorspace_fragment>
}` }));
  schlund.position.z = -0.42;
  maul.add(schlund);
  const lippenMat = randlicht(new THREE.MeshStandardMaterial({ color: "#7a1c3c", roughness: 0.26 }), "#ff6a8a", { staerke: 0.5, glanz: "#ffe0e8", glanzStaerke: 0.9 });
  const lippe = new Schlauch(fein ? 64 : 36, fein ? 12 : 8, lippenMat);
  maul.add(lippe.mesh);
  const zahn = new THREE.ConeGeometry(0.1, 0.5, 7, 4).translate(0, 0.25, 0), zp = zahn.attributes.position;
  for (let i = 0; i < zp.count; i++) zp.setZ(i, zp.getZ(i) + zp.getY(i) ** 2 * 0.6);
  zahn.computeVertexNormals();
  const zahnMat = randlicht(new THREE.MeshStandardMaterial({ color: "#e8deb8", roughness: 0.3 }), "#fff4c0", { staerke: 0.3, glanz: "#ffffff", glanzStaerke: 0.6 });
  const zaehne = [[18, 0.86, 1, 0.02], [14, 0.62, 0.8, -0.18], [10, 0.4, 0.62, -0.32]].map(([n, r, s, z]) => {
    const m = new THREE.InstancedMesh(zahn, zahnMat, n); m.frustumCulled = false; maul.add(m);
    return { m, n, r, s, z };
  });

  // Augen mit Lidern in Hautfarbe, verschieden groß
  const lidMat = randlicht(new THREE.MeshStandardMaterial({ color: "#4a4a1e", roughness: 0.4, side: THREE.DoubleSide }), "#a8e03a", { staerke: 0.35, glanz: "#f0ffd0", glanzStaerke: 0.6 });
  const augen = [[0, 0.72, 0.62], [-0.72, 0.5, 0.42], [0.74, 0.46, 0.46], [-1.12, 0.02, 0.32], [1.16, 0.06, 0.28], [-0.36, 1.12, 0.3], [0.48, 1.08, 0.26]].map(([w, h, r], i) => {
    d.set(Math.sin(w) * Math.cos(h), Math.sin(h), Math.cos(w) * Math.cos(h));
    const a = new Auge(r, { iris: i % 3 === 1 ? "#d85a1a" : "#c8b01a", innen: "#f4f07a", weiss: "#d8d6a8", adern: "#9a2a3a", schlitz: true, irisWinkel: 0.72, lid: lidMat, saat: i + 1, folgen: 0.55, fein: fein && r > 0.4 });
    a.g.position.copy(d).multiplyScalar(form(d).r - r * 0.35);
    a.g.quaternion.setFromUnitVectors(V3(0, 0, 1), d.lerp(V3(0, 0.1, 1), 0.35).normalize());
    a.basis = a.g.position.clone();
    koerper.add(a.g);
    return a;
  });

  // Beulen: glasige Blasen, die anschwellen
  const beulenMat = randlicht(new THREE.MeshStandardMaterial({ color: "#a4b82a", roughness: 0.15, emissive: "#6a8a10", emissiveIntensity: 0.7 }), "#f0ff90", { staerke: 0.9, glanz: "#ffffff", glanzStaerke: 0.9 });
  const nb = fein ? 34 : 18, beulen = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), beulenMat, nb), orte = [];
  beulen.frustumCulled = false; koerper.add(beulen);
  for (let i = 0; orte.length < nb; i++) {
    const h = hash(i, 1, 81) * 2 - 1, w = hash(i, 2, 81) * 6.283; d.set(Math.cos(w) * Math.sqrt(1 - h * h), h, Math.sin(w) * Math.sqrt(1 - h * h));
    if (d.dot(maulR) > 0.72 || augen.some((a) => a.basis.clone().normalize().dot(d) > 0.95)) { if (i > 400) break; continue; }
    orte.push({ p: d.clone().multiplyScalar(form(d).r * 0.985), r: 0.08 + hash(i, 3, 81) * 0.17, v: hash(i, 4, 81) * 6 });
  }

  // Fangarme: sechs tasten nach vorn, vier stecken hinten im Herz
  const armMat = haut({ roughness: 0.3 }), arme = [];
  for (let i = 0; i < 10; i++) {
    const hinten = i >= 6, s = new Schlauch(fein ? 40 : 22, fein ? 11 : 7, armMat, { farben: true });
    koerper.parent.add(s.mesh);
    arme.push({ s, hinten, w: hinten ? (i - 6) * 1.57 + 0.78 : [-2.75, -2.2, -1.7, 1.7, 2.2, 2.75][i], v: i * 1.31, lang: hinten ? 1 : 0.85 + hash(i, 1, 83) * 0.4 });
  }
  const kreisen = woerterKreisen(koerper, k.woerter ?? [], (w) => k.schild(w, "#e8f070", "#8a9a34", 0.6), { radius: 5.6, tempo: 0.26, hoehe: 1.5, hoch: 0.6 });
  const licht = new THREE.PointLight("#c8e040", 14, 18, 2); licht.position.set(0, 3.2, 3.6); g.add(licht);
  const fleck = schattenfleck(3.6, 0.5); g.add(fleck);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = V3(), qr = new THREE.Quaternion(), Z = V3(0, 0, 1);

  k.animationen.push((zeit, dt = 0.016) => {
    const { treffer, angriff } = reaktion(), p = puls(zeit * 1.3, true);
    wellen.zeit.value = zeit % 600; wellen.wucht.value = Math.max(angriff, treffer * 0.8);
    koerper.position.set(Math.sin(zeit * 0.6) * 0.12, 3.35 + Math.sin(zeit * 0.9) * 0.2 + angriff * 0.3, angriff * 1.1 - treffer * 0.8);
    koerper.rotation.set(Math.sin(zeit * 0.7) * 0.05 - angriff * 0.16 + treffer * 0.22, Math.sin(zeit * 0.37) * 0.2, Math.sin(zeit * 0.53) * 0.07 + treffer * Math.sin(zeit * 38) * 0.06);
    const atem = Math.sin(zeit * 1.4) * 0.025;
    koerper.scale.set(1 + p * 0.045 + atem, 1 - p * 0.03 - atem, 1 + p * 0.045 + atem);
    // Maul: öffnet und schließt sich wie eine Blende
    const auf = klemm(0.62 + 0.2 * Math.sin(zeit * 1.1) + p * 0.08 + angriff * 0.5 - treffer * 0.35, 0.25, 1.15);
    schlund.scale.setScalar(auf * 0.98);
    lippe.formen((t, z) => { const w = t * Math.PI * 2, r = auf * (1 + Math.sin(w * 5 + zeit * 1.5) * 0.04); z.set(Math.cos(w) * r, Math.sin(w) * r * 0.94, 0.02 + Math.sin(w * 3 - zeit * 2) * 0.03); }, (t) => 0.24 + 0.045 * Math.sin(t * Math.PI * 2 * 9 + zeit));
    zaehne.forEach(({ m, n, r, s, z }, j) => {
      const klapp = 0.35 + auf * 0.55 - angriff * 0.45 + Math.sin(zeit * 2.2 + j) * 0.12;
      for (let i = 0; i < n; i++) {
        const w = (i / n) * Math.PI * 2 + (j % 2 ? -1 : 1) * zeit * 0.22 + j * 0.3, rr = r * auf;
        // Zahn zeigt nach innen und klappt nach vorn auf
        q.setFromAxisAngle(Z, w + Math.PI / 2).multiply(qr.setFromAxisAngle(_X, klapp));
        const gr = s * (0.8 + hash(i, j, 85) * 0.45) * (0.7 + auf * 0.35);
        m.setMatrixAt(i, mm.compose(_p0.set(Math.cos(w) * rr, Math.sin(w) * rr * 0.94, z), q, s1.setScalar(gr)));
      }
      m.instanceMatrix.needsUpdate = true;
    });
    augen.forEach((a, i) => { a.takt(zeit, dt, { offen: 0.8 + 0.2 * Math.sin(zeit * 0.6 + i) + angriff * 0.3, weite: 0.36 + 0.16 * Math.sin(zeit * 0.9 + i * 1.7) - angriff * 0.18, zucken: treffer, glut: 1 + angriff * 0.5 }); a.g.scale.setScalar(1 + p * 0.05 + angriff * 0.12); });
    orte.forEach((o, i) => { const b = 0.55 + 0.45 * Math.sin(zeit * 1.1 + o.v) ** 2 + p * 0.25 + angriff * 0.4; beulen.setMatrixAt(i, mm.compose(o.p, q.identity(), s1.setScalar(o.r * b))); });
    beulen.instanceMatrix.needsUpdate = true;
    beulenMat.emissiveIntensity = 0.4 + p * 1.2 + angriff;
    const ky = koerper.position.y, kz = koerper.position.z;
    for (const a of arme) {
      const { w, v: ph, lang } = a, cw = Math.cos(w), sw = Math.sin(w);
      const farbe = (t, z) => z.copy(violett).lerp(gruen, weich(t * 1.4 - 0.2)).lerp(hell, 0.5 * Math.exp(-(((t - ((zeit * 0.35 + ph) % 1.3)) / 0.06) ** 2)) + weich((t - 0.85) * 6) * 0.35);
      const pumpen = (t) => 0.1 * Math.exp(-(((t - ((zeit * 0.35 + ph) % 1.3)) / 0.06) ** 2));
      if (a.hinten) a.s.formen((t, z) => z.set(cw * (1.3 + t * 1.7) + Math.sin(zeit * 1.1 + ph + t * 4) * 0.3 * Math.sin(t * Math.PI), ky + sw * 1.4 * (1 - t * 0.6) + Math.sin(t * Math.PI) * 0.9 - t * 0.8, kz * (1 - t) - 1.2 - t * 5.6), (t) => 0.42 - t * 0.2 + pumpen(t), farbe);
      else a.s.formen((t, z) => {
        const s = Math.sign(sw), aus = Math.abs(sw), wind = Math.sin(zeit * 1.3 + ph - t * 4.5) * 0.55 * t, kringel = Math.max(0, t - 0.62) * 2.6;
        z.set(s * (aus * 1.5 + Math.sin(t * 2.2) * 2.1 * lang) + wind + Math.sin(kringel * 5 + zeit) * kringel * 0.35, Math.max(0.22, ky - 0.7 + cw * 0.9 * 0.6 - t * 3.1 + Math.sin(t * Math.PI) * 0.8 + angriff * t * 3.6 + Math.max(0, Math.cos(zeit * 0.9 + ph - t * 3)) * 0.7 * t * t + kringel * 0.55), kz * (1 - t) + 0.2 - cw * -0.2 + t * 2.0 * (0.5 + aus * 0.5) + Math.cos(kringel * 5 + zeit) * kringel * 0.3 + angriff * t * 1.6);
      }, (t) => 0.4 * (1 - t) ** 0.8 + 0.035 + pumpen(t) * (1 - t * 0.6), farbe);
    }
    kreisen(zeit);
    licht.intensity = 9 + p * 10 + angriff * 20;
  });
  return g;
}

// ---------- MEDIAN und seine Instanzen ----------

/** Kleiner Bildschirm: Zeilen, darunter die Glockenkurve des Durchschnitts */
function schirmTextur(farbe, saat) {
  const [c, x] = leinwand(160, 104);
  x.fillStyle = "rgba(10,8,26,.82)"; x.beginPath(); x.roundRect(2, 2, 156, 100, 12); x.fill();
  x.strokeStyle = farbe; x.lineWidth = 3; x.stroke();
  x.fillStyle = farbe;
  for (let i = 0; i < 3; i++) { x.globalAlpha = 0.55 + hash(i, saat, 91) * 0.4; x.fillRect(16, 16 + i * 13, 34 + hash(i, saat, 92) * 90, 6); }
  x.globalAlpha = 1; x.lineWidth = 4; x.beginPath();
  for (let i = 0; i <= 40; i++) { const u = (i / 40) * 2 - 1, y = 92 - Math.exp(-u * u * 7) * 32; i ? x.lineTo(14 + i * 3.3, y) : x.moveTo(14, y); }
  x.stroke();
  return textur(c);
}

/**
 * Gemeinsamer Aufbau: ein großes Maschinenauge in einer Fassung aus Blendenplatten, dahinter ein Kranz aus Serverklingen,
 * deren Länge als Glockenkurve wandert (MEDIAN rechnet alles auf den Durchschnitt), und Kabel als Fangarme.
 */
function auge3d(k, o) {
  const g = new THREE.Group(), koerper = new THREE.Group(), fein = k.qualitaet.details, R = o.r;
  g.add(koerper);
  const reaktion = reaktionen(g), farbe = new THREE.Color(o.farbe), hell = farbe.clone().lerp(new THREE.Color("#ffffff"), 0.22);
  const panzer = metall(o.panzer, o.farbe, { staerke: 1.1, breite: 2.6, glanz: "#c8d4ff", glanzStaerke: 0.8 }), dunkel = metall("#23253a", o.farbe, { staerke: 0.8, glanz: "#aab8f0", glanzStaerke: 0.6 });
  const leucht = new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false });
  // Innerer Kern, der durch die Fugen leuchtet
  const kern = new THREE.Mesh(new THREE.SphereGeometry(R * 0.86, 32, 22), new THREE.MeshBasicMaterial({ color: farbe.clone().multiplyScalar(0.55), toneMapped: false }));
  koerper.add(kern);
  const auge = new Auge(R * 0.66, { iris: o.farbe, innen: `#${hell.getHexString()}`, weiss: "#0c0a18", adern: o.farbe, linse: true, irisWinkel: 0.98, punkt: "#ff2a1e", folgen: 0.75, saat: o.saat, fein });
  auge.g.position.z = R * 0.5;
  koerper.add(auge.g);
  const ringe = [
    new PlattenRing(o.platten[0], R * 1.0, R * 0.09, 0.56, 1.02, panzer, { luecke: 0.035, spitz: 0.55, fein }),
    new PlattenRing(o.platten[1], R * 1.07, R * 0.11, 1.05, 1.62, dunkel, { luecke: 0.035, versatz: 0.16, fein }),
    new PlattenRing(o.platten[2], R * 1.0, R * 0.09, 1.66, 2.5, panzer, { luecke: 0.05, spitz: -0.6, fein }),
  ];
  ringe.forEach((r) => koerper.add(r.mesh));
  const reif = new THREE.Mesh(new THREE.TorusGeometry(R * 0.62, R * 0.022, 8, 60), leucht); reif.position.z = R * 0.83; koerper.add(reif);

  // Serverklingen
  const klinge = new THREE.Shape(); klinge.moveTo(-0.11, 0); klinge.lineTo(-0.085, 0.86); klinge.lineTo(0, 1); klinge.lineTo(0.085, 0.86); klinge.lineTo(0.11, 0);
  const klingen = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(klinge, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 2 }), dunkel, o.klingen);
  const streifen = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.7, 0.02).translate(0, 0.45, 0.1), leucht, o.klingen);
  for (const m of [klingen, streifen]) { m.frustumCulled = false; koerper.add(m); }
  klingen.castShadow = true;

  // Kabel: Fangarme, durch die Lichtpulse laufen
  const kabelMat = randlicht(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.2 }), o.farbe, { staerke: 0.7, glanz: "#c8d4ff", glanzStaerke: 0.6 });
  const pulsMat = kabelMat, kabel = Array.from({ length: o.kabel }, (_, i) => {
    const s = new Schlauch(fein ? 34 : 20, fein ? 8 : 6, pulsMat, { farben: true });
    g.add(s.mesh);
    return { s, w: ((i + 0.5) / o.kabel) * Math.PI * 2, v: i * 1.7 };
  });
  const schwarz = new THREE.Color("#171726");

  // Bildschirme auf einer Bahn um das Auge
  const schirme = Array.from({ length: o.schirme }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.35 * o.schirmGroesse, 0.88 * o.schirmGroesse), new THREE.MeshBasicMaterial({ map: schirmTextur(i % 3 === 2 ? "#5ae0f0" : `#${hell.getHexString()}`, i % 4), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    m.userData = { w: (i / o.schirme) * Math.PI * 2, h: (hash(i, 1, 41) - 0.5) * R * 1.5, r: R * (1.75 + hash(i, 2, 41) * 0.35) };
    koerper.add(m);
    return m;
  });
  // Buchstabenstaub, der in die Pupille gesogen wird
  const ns = Math.round(o.staub * (k.qualitaet.partikel ?? 1)), staubGeo = new THREE.BufferGeometry(), saat = new Float32Array(ns * 3);
  for (let i = 0; i < saat.length; i++) saat[i] = Math.random();
  staubGeo.setAttribute("position", new THREE.BufferAttribute(saat, 3));
  const staubU = { zeit: { value: 0 }, R: { value: R }, farbe: { value: hell }, dichte: { value: 1 }, px: { value: Math.min(2, globalThis.devicePixelRatio || 1) } };
  const staub = new THREE.Points(staubGeo, new THREE.ShaderMaterial({
    uniforms: staubU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float zeit, R, px; varying float vA; void main() { float t = fract(position.x + zeit * (0.1 + position.y * 0.1)), k = 1.0 - t; float w = position.z * 6.2832 + t * t * 5.0; float r = R * (0.05 + k * k * 1.9);
  vec3 p = vec3(cos(w) * r, sin(w) * r, R * (1.18 + k * 0.9 + position.y * 0.3)); vA = smoothstep(0.0, 0.25, t) * smoothstep(1.0, 0.85, t); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = px * (26.0 + 40.0 * position.y) * R * 0.3 / max(1.0, -mv.z) * 3.0; }`,
    fragmentShader: "uniform vec3 farbe; uniform float dichte; varying float vA; void main() { vec2 q = abs(gl_PointCoord - 0.5); float a = step(q.x, 0.32) * step(q.y, 0.12); if (a * vA < 0.02) discard; gl_FragColor = vec4(farbe, a * vA * 0.5 * dichte);\n#include <colorspace_fragment>\n}",
  }));
  staub.frustumCulled = false;
  koerper.add(staub);
  const kreisen = woerterKreisen(koerper, o.woerter, o.wort, { radius: o.wortRadius, tempo: o.gross ? -0.16 : 0.4, hoehe: R * 0.42, hoch: 0 });
  const glanz = schein(o.farbe, R * 4.6, 0.6); glanz.position.z = -R * 0.6; koerper.add(glanz);
  const licht = new THREE.PointLight(o.farbe, 30, R * 11, 2); licht.position.z = R * 0.9; koerper.add(licht);
  const blitze = new Blitze(koerper, fein ? 4 : 2, `#${hell.getHexString()}`);
  const mm = new THREE.Matrix4(), rz = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = V3();

  k.animationen.push((zeit, dt = 0.016) => {
    const { treffer, angriff } = reaktion(), takt = Math.max(0, Math.sin(zeit * 2.4));
    staubU.zeit.value = zeit % 600; staubU.dichte.value = 1 + angriff;
    koerper.position.set(Math.sin(zeit * 0.5) * R * 0.05, o.hoehe + Math.sin(zeit * 0.8) * R * 0.08 + angriff * R * 0.08, (angriff * 0.3 - treffer * 0.22) * R);
    koerper.rotation.set(Math.sin(zeit * 0.63) * 0.05 + (o.gross ? 0.1 : 0) - angriff * 0.1 + treffer * 0.22, Math.sin(zeit * 0.31) * 0.18, Math.sin(zeit * 0.47) * 0.06 + treffer * Math.sin(zeit * 42) * 0.07);
    // Blende: Die inneren Platten schieben sich beim Blinzeln vor das Auge
    const bz = (zeit * 0.17 + o.saat * 0.31) % 1, zu = Math.max(bz > 0.95 ? Math.sin(((bz - 0.95) / 0.05) * Math.PI) : 0, treffer * 0.9);
    ringe[0].setzen((i) => [R * (0.02 + angriff * 0.22 + zu * 0.05), zu * 0.62 - angriff * 0.55 - 0.05 * Math.sin(zeit * 1.2 + i), zeit * 0.1]);
    ringe[1].setzen((i) => { const w = 0.5 + 0.5 * Math.sin(zeit * 1.3 - i * 0.9); return [R * (0.02 + w * 0.05 + angriff * 0.2 + treffer * 0.1), w * 0.06 + angriff * 0.3, -zeit * 0.07]; });
    ringe[2].setzen((i) => { const w = 0.5 + 0.5 * Math.sin(zeit * 1.1 + i * 1.3); return [R * (0.02 + w * 0.06 + angriff * 0.24), w * 0.08, zeit * 0.05]; });
    auge.takt(zeit, dt, { weite: 0.32 + 0.1 * Math.sin(zeit * 0.7) - angriff * 0.17 + treffer * 0.25, glut: 0.8 + takt * 0.2 + angriff * 0.7 });
    // Klingenkranz als wandernde Glockenkurve
    for (let i = 0; i < o.klingen; i++) {
      const w = (i / o.klingen) * Math.PI * 2; let ab = (w - Math.PI / 2 - Math.sin(zeit * 0.4) * 0.9) % (Math.PI * 2); if (ab > Math.PI) ab -= Math.PI * 2; if (ab < -Math.PI) ab += Math.PI * 2;
      const l = R * (0.42 + 1.05 * Math.exp(-ab * ab * 1.5) + 0.07 * Math.sin(zeit * 3 + i * 1.3) + angriff * 0.4);
      rz.makeRotationZ(w - Math.PI / 2);
      mm.compose(_p0.set(0, R * 1.02, -R * 0.42), q.setFromAxisAngle(_X, -0.32 + angriff * 0.2), s1.set(R * 0.9, l, R * 0.9)).premultiply(rz);
      klingen.setMatrixAt(i, mm); streifen.setMatrixAt(i, mm);
    }
    klingen.instanceMatrix.needsUpdate = streifen.instanceMatrix.needsUpdate = true;
    const kx = koerper.position.x, ky = koerper.position.y, kz = koerper.position.z;
    for (const { s, w, v } of kabel) {
      const cw = Math.cos(w), sw = Math.sin(w), lauf = (zeit * 0.55 + v) % 1.4;
      s.formen((t, z) => o.kabelForm(z, t, cw, sw, { zeit, v, kx, ky, kz, angriff, R }), (t) => o.kabelDicke * (1 - t * o.verjuengung) * (1 + 0.09 * Math.sin(t * 60)) + o.kabelDicke * 0.5 * Math.exp(-(((t - lauf) / 0.045) ** 2)),
        (t, z) => z.copy(schwarz).lerp(farbe, Math.min(1, 1.5 * Math.exp(-(((t - lauf) / 0.06) ** 2)) + (o.gross ? 0 : weich((t - 0.8) * 5) * 0.8))));
    }
    for (const m of schirme) {
      const w = m.userData.w + zeit * 0.2, r = m.userData.r * (1 + angriff * 0.15);
      m.position.set(Math.cos(w) * r, m.userData.h + Math.sin(zeit + m.userData.w * 3) * R * 0.08, Math.sin(w) * r * 0.8 - R * 0.35);
      m.rotation.set(0, Math.cos(w) * 0.7, Math.sin(zeit * 0.7 + m.userData.w * 2) * 0.08);
      m.material.opacity = 0.35 + 0.5 * klemm(0.6 - Math.sin(w) * 0.5);
    }
    kreisen(zeit);
    glanz.material.opacity = 0.35 + takt * 0.22 + angriff * 0.3;
    licht.intensity = o.licht * (0.75 + takt * 0.45 + angriff);
    blitze.takt(zeit, (_i, z, a, b) => { const w = z() * 6.28, w2 = w + 0.4 + z(); a.set(Math.cos(w) * R * 1.1, Math.sin(w) * R * 1.1, 0); b.set(Math.cos(w2) * R * 1.5, Math.sin(w2) * R * 1.5, -R * 0.4); }, 0.6 + angriff * 6 + treffer * 5);
  });
  return g;
}

/** MEDIAN: das große Auge im Kern des Funkarchivs, mit dicken Kabeln im Boden verwurzelt */
function median(k) {
  return auge3d(k, {
    gross: true, r: 3.1, hoehe: 7, farbe: "#9a6aff", panzer: "#6a6c94", platten: [9, 11, 8], klingen: 30, kabel: 10, kabelDicke: 0.3, verjuengung: 0.25, schirme: 10, schirmGroesse: 1.15, staub: 260, licht: 46, saat: 3,
    woerter: k.woerter ?? [], wort: (w, i) => k.schild(w, i % 2 ? "#c8a8ff" : "#7ae8ff", 0.6), wortRadius: 7.6,
    kabelForm: (z, t, cw, sw, { zeit, v, kx, ky, kz, angriff, R }) => {
      const a = 1 - t, wind = Math.sin(zeit * 0.9 + v + t * 5) * 0.55 * Math.sin(t * Math.PI);
      z.set(kx * a + cw * (R * 0.75 + t * 6.2) + wind * sw, a * a * (ky - 1.6) + Math.sin(t * Math.PI) * (1.3 + angriff * 1.8) + 0.05, kz * a - R * 0.35 * a + sw * (R * 0.5 + t * 6.2) - wind * cw);
    },
  });
}

/** Eine Instanz: kleiner Ableger, der wie eine Qualle schwebt; die Kabel hängen frei */
function instanz(k) {
  const saat = [...String(k.id ?? "x")].reduce((s, z) => s + z.charCodeAt(0), 0) % 7 + 1;
  return auge3d(k, {
    r: 1.3, hoehe: 3.1, farbe: k.farbe ?? "#9a6aff", panzer: "#7c8098", platten: [7, 8, 6], klingen: 18, kabel: 7, kabelDicke: 0.105, verjuengung: 0.75, schirme: 0, schirmGroesse: 1, staub: 90, licht: 13, saat,
    woerter: (k.woerter ?? []).slice(0, 4), wort: (w) => k.schild(w, k.farbe ?? "#9a6aff", 0.45), wortRadius: 3.1,
    kabelForm: (z, t, cw, sw, { zeit, v, kx, ky, kz, angriff, R }) => {
      const wind = Math.sin(zeit * 1.6 + v * 0.6 - t * 4.2) * 0.4 * t, weit = R * (0.5 + 0.35 * Math.sin(t * 2.6) + angriff * t * 1.2);
      z.set(kx + cw * weit + wind * sw, ky - R * 0.72 - t * 1.75 + angriff * t * 1.5 + Math.cos(zeit * 1.6 + v - t * 3) * 0.12 * t, kz - R * 0.25 + sw * weit * 0.8 + wind * cw + angriff * t * 1.4);
    },
  });
}

const BAUER = { rauschkern, obliquus, malformis, median, instanz };

/**
 * Baut einen Gegner. k: { animationen, qualitaet, farbe?, id?, woerter?, schild?(text, farbe, …) → Sprite, schlag? }
 */
export function gegnerBauen(id, k) {
  return BAUER[id]({ qualitaet: { details: true }, ...k });
}
