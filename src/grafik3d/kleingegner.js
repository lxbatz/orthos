// Die kleinen Gegner, die durch die Welten laufen: Störsonde, Kommafresser, Kippquader und Wucherling.
//
// Jede Art bewegt sich auf ihre eigene Weise: Die Sonde schwebt und legt sich in die Kurve, der Kommafresser krabbelt auf
// sechs Gelenkbeinen, der Kippquader kippt wirklich über seine Kanten, der Wucherling federt wie Glibber.
// In Orthogon ist alles rechtwinklig, auch die Sonde. Farben je Welt: STIL.
//
// kleingegnerBauen(art, weltId, fein) liefert { gruppe, koerper, takt(dt, z), schub?, weiss(an), freigeben() }.
//   z = { zeit, tempo, wut, anlauf, sprung, treffer, tot }: tempo in Metern je Sekunde, alles andere 0..1.
//   takt gibt „aufprall“ zurück, wenn der Gegner in diesem Bild hart aufsetzt (für Staub).
// Besiegte Modelle kommen in ein Lager und werden für den nächsten Gegner wiederverwendet.

import * as THREE from "../../vendor/three.module.min.js";
import { V3, klemm, weich, randlicht, plattenGeometrie, schein, schattenfleck, metall, Schlauch, PlattenRing, Auge } from "./gegner.js";
import { detailAuflegen } from "./oberflaechen.js";
import { hash } from "../grafik16/pinsel.js";

// ---------- Farben je Welt ----------

const STIL = {
  stoersonde: {
    kolonios: { panzer: "#8d93a8", dunkel: "#3c3f50", saum: "#ff6a40", iris: "#e02408", innen: "#ffb060", glut: "255,90,50" },
    organon: { panzer: "#8f8a5c", dunkel: "#4a3a3e", saum: "#c8e040", iris: "#8aa818", innen: "#f4ff9a", glut: "200,230,60" },
    orthogon: { bunt: ["#e8dcc0", "#c8402e", "#e8dcc0", "#f2c14e"], kante: "#ffdf8a", kern: "#2ad4c8", glut: "60,230,215" },
    echo: { panzer: "#4a5270", dunkel: "#20243a", saum: "#38d0e0", iris: "#0fa8c8", innen: "#c8fbff", glut: "70,210,235" },
  },
  kommafresser: {
    kolonios: { haut: "#75687f", panzer: "#8f8298", saum: "#ffa84a", glut: "#ffa030", iris: "#ff9a18", innen: "#fff08a", art: "gestein", schein: "255,160,60" },
    echo: { haut: "#343a58", panzer: "#525c84", saum: "#5ad8ff", glut: "#4ae0ff", iris: "#e03aa8", innen: "#ffd0f4", art: "metall", schein: "80,210,255" },
  },
  kippquader: {
    orthogon: { bunt: ["#c8402e", "#f2c14e", "#1f4e9a", "#3f8f5a", "#e8dcc0", "#2fa3a0", "#c8402e", "#1f4e9a"], kante: "#ffdf8a", kern: "#ff5ac8", glut: "255,90,200" },
    echo: { bunt: ["#3a4468", "#2a3050", "#4a3a78", "#2a3050", "#3a4468", "#54407e", "#2a3050", "#3a4468"], kante: "#5ad8ff", kern: "#9a6aff", glut: "150,110,255" },
  },
  wucherling: { organon: {} },
};
const stilVon = (art, weltId) => STIL[art][weltId] ?? Object.values(STIL[art])[0];

// ---------- Gemeinsames ----------

const vorrat = new Map(); // Materialien und Formen teilen sich alle Gegner einer Art
const einmal = (schluessel, bauen) => { if (!vorrat.has(schluessel)) vorrat.set(schluessel, bauen()); return vorrat.get(schluessel); };

const X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = V3(), _p = V3(), _a = V3(), _b = V3(), _d = V3(), _e = new THREE.Euler(), _e3 = V3();
const REICHWEITE = new THREE.Sphere(V3(0, 0.4, 0), 2.4); // großzügig: Fangarme und fliegende Teile bleiben sichtbar
const HELL = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide, toneMapped: false });
const TREFFERFORM = new THREE.SphereGeometry(0.62, 8, 6);
const zur = (wert, ziel, k) => wert + (ziel - wert) * Math.min(1, k);

function instanzen(eltern, geo, mat, n, schatten = false) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.boundingSphere = REICHWEITE; m.castShadow = schatten;
  eltern.add(m);
  return m;
}
function netz(eltern, geo, mat, schatten = false) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = schatten;
  eltern.add(m);
  return m;
}
function schlauch(eltern, ringe, seiten, mat, schatten = false) {
  const s = new Schlauch(ringe, seiten, mat, { schatten });
  s.mesh.geometry.boundingSphere = REICHWEITE; s.mesh.frustumCulled = true;
  eltern.add(s.mesh);
  return s;
}
/** Mehrere einfache Formen zu einer verbinden (nur Lage und Normalen) */
function verbinden(formen) {
  const pos = [], nor = [];
  for (const f of formen) { const g = f.index ? f.toNonIndexed() : f; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
/** Lichtkegel, der nach unten ausläuft (Farbe über die Ecken, bei additiver Mischung ist Schwarz unsichtbar) */
function auslaufen(geo, achse, von, bis) {
  const P = geo.attributes.position, F = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) F.fill(klemm(1 - (P.getComponent(i, achse) - von) / (bis - von)) ** 1.6, i * 3, i * 3 + 3);
  geo.setAttribute("color", new THREE.BufferAttribute(F, 3));
  return geo;
}
const leuchten = (farbe) => einmal(`leucht|${farbe}`, () => new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false }));
/** Glied zwischen zwei Punkten (Form: Höhe 1 entlang y, Fuß bei 0) */
function glied(ziel, i, a, b, dicke) {
  _d.subVectors(b, a); const l = _d.length();
  ziel.setMatrixAt(i, _m.compose(a, _q.setFromUnitVectors(Y, _d.divideScalar(l || 1)), _s.set(dicke, l, dicke)));
}
/** Trefferzucken: schnelles, abklingendes Zittern */
const zittern = (zeit, k) => Math.sin(zeit * 55) * k;

/** Kante eines Würfels aus zwölf Stäben */
const wuerfelKanten = (dicke) => einmal(`kanten|${dicke}`, () => {
  const f = [];
  for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) f.push(
    new THREE.BoxGeometry(1 + dicke, dicke, dicke).translate(0, a, b), new THREE.BoxGeometry(dicke, 1 + dicke, dicke).translate(a, 0, b), new THREE.BoxGeometry(dicke, dicke, 1 + dicke).translate(a, b, 0));
  return verbinden(f);
});
const wuerfel = () => einmal("wuerfel", () => new THREE.BoxGeometry(1, 1, 1));
/** Bemalter Stein; leuchtet leicht in der eigenen Farbe, damit die Würfel auch im Gegenlicht bunt bleiben */
const steinMat = (saum) => einmal(`stein|${saum}`, () => {
  const m = randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ roughness: 0.55 }), "stein"), saum, { staerke: 0.35, glanz: "#fff0d8", glanzStaerke: 0.35 });
  const vor = m.onBeforeCompile, schl = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => { vor.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.3;"); };
  m.customProgramCacheKey = () => `${schl.call(m)}|bunt`;
  return m;
});
const kantenMat = (farbe) => einmal(`kante|${farbe}`, () => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.3, metalness: 0.3, emissive: farbe, emissiveIntensity: 0.55 }));

/** Quadratisches Auge für die rechtwinkligen Gegner: ineinander liegende Rahmen, eckige Pupille, Jalousie als Lid (Attribut „offen“) */
function quadratauge(eltern, n, farbe, groesse) {
  const u = { farbe: { value: new THREE.Color(farbe) }, blick: { value: new THREE.Vector2() }, weite: { value: 0.3 }, glut: { value: 1 } };
  const geo = new THREE.PlaneGeometry(groesse, groesse);
  const offen = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1), 1).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("offen", offen);
  const m = instanzen(eltern, geo, new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: "attribute float offen; varying vec2 vU; varying float vO; void main() { vU = uv * 2.0 - 1.0; vO = offen; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 farbe; uniform vec2 blick; uniform float weite, glut; varying vec2 vU; varying float vO;
float q(vec2 p) { return max(abs(p.x), abs(p.y)); }
void main() {
  float r = q(vU), i = q(vU - blick * 0.45);
  vec3 f = vec3(0.03, 0.02, 0.06) + farbe * 0.16 * (1.0 - r);
  f = mix(f, farbe * (0.75 + 0.35 * step(0.5, fract(i * 9.0))), 1.0 - smoothstep(0.6, 0.63, i));       // Iris in Stufen
  f = mix(f, vec3(1.0, 0.95, 0.85), (1.0 - smoothstep(0.02, 0.05, abs(i - weite - 0.07))) * 0.9);        // heller Rand
  f = mix(f, vec3(0.02, 0.0, 0.03), 1.0 - smoothstep(weite, weite + 0.03, i));                           // Pupille
  f += vec3(1.0) * (1.0 - smoothstep(0.07, 0.1, q(vU - blick * 0.45 - vec2(-weite * 0.5, weite * 0.5)))); // Glanzpunkt
  f *= glut;
  float lid = step(vO, abs(vU.y));                                                                        // Jalousie von oben und unten
  f = mix(f, farbe * 0.10 + vec3(0.10, 0.08, 0.13) * (0.7 + 0.6 * step(0.5, fract(vU.y * 5.0))), lid);
  f = mix(f, vec3(0.95, 0.75, 0.4), step(0.88, r));                                                       // Rahmen
  gl_FragColor = vec4(f, 1.0);
  #include <colorspace_fragment>
}`,
  }), n);
  return { m, u, offen };
}

/** Kleine Kiste mit allem, was jeder Gegner braucht: Schein, Schatten, unsichtbare Trefferkugel für Klicks */
function rahmen({ glut, scheinGroesse, schatten = 0.55 }) {
  const gruppe = new THREE.Group(), koerper = new THREE.Group();
  const licht = schein(`rgba(${glut},1)`, scheinGroesse, 0.3), fleck = schattenfleck(schatten, 0.45);
  koerper.add(licht); gruppe.add(koerper, fleck);
  const treffer = new THREE.Mesh(TREFFERFORM);
  treffer.visible = false; treffer.position.y = 0.4;
  gruppe.add(treffer);
  return { gruppe, koerper, licht, fleck, treffer };
}

// ---------- Störsonde ----------

/** Rund: Panzerplatten um eine glühende Linse, seitlich zwei Schwenkdüsen, unten Fühlerkabel. Ihr Suchstrahl zeigt, wohin sie blickt. */
function sonde(weltId, fein) {
  const S = stilVon("stoersonde", weltId), k = rahmen({ glut: S.glut, scheinGroesse: 1.7 }), { koerper } = k;
  const stahl = einmal(`sonde-p|${weltId}`, () => metall(S.panzer, S.saum, { staerke: 0.8, glanzStaerke: 0.8 })), dunkel = einmal(`sonde-d|${weltId}`, () => metall(S.dunkel, S.saum, { staerke: 0.7, glanzStaerke: 0.6 }));
  const rumpf = new THREE.Group(); koerper.add(rumpf);
  netz(rumpf, einmal("sonde-kern", () => new THREE.SphereGeometry(0.27, 14, 10)), einmal(`sonde-k|${weltId}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(S.saum).multiplyScalar(0.6), toneMapped: false })));
  const vorn = new PlattenRing(6, 0.36, 0.045, 0.72, 1.36, stahl, { luecke: 0.08, spitz: 0.3, fein: false }), hinten = new PlattenRing(5, 0.37, 0.05, 1.44, 2.72, dunkel, { luecke: 0.07, versatz: 0.3, spitz: -0.55, fein: false });
  for (const r of [vorn, hinten]) { r.mesh.boundingSphere = REICHWEITE; r.mesh.frustumCulled = true; rumpf.add(r.mesh); }
  // Fassung mit Antennen (starr, eine Form)
  netz(rumpf, einmal("sonde-fassung", () => verbinden([
    new THREE.TorusGeometry(0.225, 0.045, 8, 26).translate(0, 0, 0.235),
    new THREE.CylinderGeometry(0.006, 0.022, 0.42, 6).rotateZ(-0.35).rotateX(-0.45).translate(0.13, 0.5, -0.14),
    new THREE.CylinderGeometry(0.006, 0.018, 0.26, 6).rotateZ(0.5).rotateX(-0.5).translate(-0.15, 0.42, -0.14),
  ])), dunkel);
  const auge = new Auge(0.2, { iris: S.iris, innen: S.innen, weiss: "#1c161c", adern: S.saum, linse: true, irisWinkel: 0.95, folgen: 0.7, saat: 1 + Math.random() * 6, fein: false });
  auge.g.position.z = 0.16; rumpf.add(auge.g);
  const lampe = netz(rumpf, einmal("sonde-lampe", () => new THREE.SphereGeometry(0.032, 8, 6)), new THREE.MeshBasicMaterial({ toneMapped: false }));
  lampe.position.set(0.205, 0.68, -0.23);
  // Schwenkdüsen
  const duese = instanzen(koerper, einmal("sonde-duese", () => verbinden([new THREE.TorusGeometry(0.115, 0.032, 8, 20).rotateX(Math.PI / 2), new THREE.BoxGeometry(0.2, 0.022, 0.03), new THREE.BoxGeometry(0.03, 0.022, 0.2)])), stahl, 2);
  const strahl = instanzen(koerper, einmal("sonde-strahl", () => auslaufen(new THREE.ConeGeometry(0.095, 0.4, 12, 5, true).rotateX(Math.PI).translate(0, -0.2, 0), 1, 0, -0.4)),
    einmal(`sonde-s|${weltId}`, () => new THREE.MeshBasicMaterial({ color: S.saum, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })), 2);
  // Fühlerkabel
  const kabel = (fein ? [-1, 0, 1] : [-1, 1]).map((s) => ({ s, f: schlauch(koerper, 9, 5, dunkel), v: s * 2.1 }));
  // Suchstrahl
  const kegelMat = new THREE.MeshBasicMaterial({ color: S.saum, vertexColors: true, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const kegel = netz(rumpf, einmal("sonde-kegel", () => auslaufen(new THREE.ConeGeometry(0.34, 1.25, 20, 6, true).translate(0, -0.625, 0).rotateX(-Math.PI / 2), 2, 0, 1.25)), kegelMat);
  kegel.position.z = 0.32;
  let neig = 0, zug = 0;
  return {
    ...k,
    takt(dt, z) {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z;
      neig = zur(neig, klemm(z.tempo / 4) * 0.4, dt * 5); zug = zur(zug, klemm(z.tempo / 3), dt * 3);
      const stoss = Math.max(anlauf, treffer);
      koerper.position.set(zittern(zeit, anlauf * 0.025 + treffer * 0.05), 0.12 + Math.sin(zeit * 2.3) * 0.05, -anlauf * 0.28 + Math.sin(sprung * Math.PI) * 0.15);
      koerper.rotation.set(neig - anlauf * 0.5 + Math.sin(sprung * Math.PI) * 0.5 - treffer * 0.7, 0, Math.sin(zeit * 1.7) * 0.07 + zittern(zeit, treffer * 0.3));
      // Blick: beim Streifen sucht sie nach links und rechts, in der Jagd hält sie still
      rumpf.rotation.set(0.12 * (1 - wut) + Math.sin(zeit * 1.1) * 0.1 * (1 - wut), Math.sin(zeit * 0.9) * 0.55 * (1 - wut), sprung * Math.PI * 2);
      koerper.scale.setScalar(1);
      if (tot) { // Absturz: Sie trudelt und schlägt auf
        koerper.position.y = 0.12 - weich(tot / 0.7) * 0.95 + Math.abs(Math.sin(klemm((tot - 0.7) / 0.3) * Math.PI)) * 0.12;
        koerper.rotation.set(tot * 5, tot * 9, tot * 3); koerper.scale.setScalar(1 - weich((tot - 0.8) / 0.2));
      }
      const atem = 0.5 + 0.5 * Math.sin(zeit * 2.4);
      vorn.setzen((i) => [0.012 + atem * 0.012 + stoss * 0.13 + tot * 0.5 + wut * 0.02, -(stoss * 0.55 + sprung * 0.2) + Math.sin(zeit * 3 + i) * 0.03]);
      hinten.setzen((i) => [0.012 + (1 - atem) * 0.012 + stoss * 0.09 + tot * 0.6, stoss * 0.4 + Math.sin(zeit * 2.6 + i * 2) * 0.03, sprung * 2]);
      auge.takt(zeit, dt, { weite: 0.42 - wut * 0.16 - anlauf * 0.1 + treffer * 0.3, glut: (1 + wut * 0.35 + anlauf * 1.4) * (tot && Math.sin(zeit * 50) > 0 ? 0.15 : 1) });
      lampe.material.color.setScalar(Math.sin(zeit * (wut > 0.5 ? 22 : 5)) > 0.4 ? 1 : 0.15); lampe.material.color.g *= 0.3; lampe.material.color.b *= 0.25;
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        _p.set(s * (0.52 + stoss * 0.05), 0.02 + Math.sin(zeit * 3 + i * 2) * 0.012, -0.05);
        _q.setFromEuler(_e.set(zug * 0.75 - anlauf * 1.1, 0, s * (0.22 + Math.sin(zeit * 1.7) * 0.12)));
        duese.setMatrixAt(i, _m.compose(_p, _q, _s.set(1, 1, 1)));
        strahl.setMatrixAt(i, _m.compose(_p, _q, _s.set(1, tot ? 0.01 : 0.55 + zug * 0.5 + sprung * 1.2 + hash(Math.floor(zeit * 30), i, 3) * 0.25, 1)));
      }
      duese.instanceMatrix.needsUpdate = strahl.instanceMatrix.needsUpdate = true;
      for (const { s, f, v } of kabel) f.formen((t, p) => p.set(s * (0.13 + t * 0.12 + anlauf * t * 0.25) + Math.sin(zeit * 2.6 + v - t * 3) * 0.09 * t, -0.27 - t * (0.52 - zug * 0.2 - anlauf * 0.25), -0.08 - t * t * (0.12 + zug * 0.5) + Math.cos(zeit * 2.1 + v - t * 3) * 0.06 * t + sprung * t * 0.5), (t) => 0.034 * (1 - t * 0.6) * (1 + 0.18 * Math.sin(t * 60)) + (t === 1 ? -0.012 : 0));
      kegelMat.opacity = tot ? 0 : (0.2 + 0.05 * Math.sin(zeit * 6)) * (1 - wut * 0.5) + anlauf * 0.12;
      k.licht.material.opacity = 0.22 + wut * 0.16 + anlauf * 0.5;
    },
  };
}

/** Rechtwinklig (Orthogon): acht Eckwürfel um einen Kern, die sich voneinander lösen; vier kleine Würfel fliegen im Quadrat darum. */
function wuerfelsonde(weltId) {
  const S = stilVon("stoersonde", weltId), k = rahmen({ glut: S.glut, scheinGroesse: 1.9 }), { koerper } = k;
  const kern = netz(koerper, wuerfel(), leuchten(S.kern));
  const N = 12, steine = instanzen(koerper, wuerfel(), steinMat(S.kern), N, true), kanten = instanzen(koerper, wuerfelKanten(0.09), kantenMat(S.kante), N);
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) steine.setColorAt(i, c.set(S.bunt[(i * 5 + (i >> 2)) % S.bunt.length]));
  const auge = quadratauge(koerper, 1, S.kern, 0.36);
  let neig = 0, blinzeln = 1;
  return {
    ...k,
    takt(dt, z) {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z;
      neig = zur(neig, klemm(z.tempo / 4) * 0.35, dt * 5);
      koerper.position.set(zittern(zeit, anlauf * 0.02 + treffer * 0.05), 0.12, -anlauf * 0.28);
      // Dreht sich nur in Vierteln: ruckt weiter, hält an, ruckt weiter
      const takt = zeit * 0.5, viertel = Math.floor(takt) + weich((takt % 1) * 5 - 4);
      koerper.rotation.set(neig - anlauf * 0.4 - treffer * 0.5, 0, sprung * Math.PI + zittern(zeit, treffer * 0.2));
      const offen = 0.035 + 0.02 * Math.sin(zeit * 2.4) + anlauf * 0.12 + treffer * 0.16 + wut * 0.02;
      for (let i = 0; i < N; i++) {
        if (i < 8) {
          const a = i & 1 ? 1 : -1, b = i & 2 ? 1 : -1, d = i & 4 ? 1 : -1, r = 0.135 + offen;
          _p.set(a * r, b * r, d * r); _q.identity(); _s.setScalar(0.215);
          // Ab und zu tauschen die hinteren vier ihre Plätze
          if (d < 0) { _p.applyAxisAngle(Z, viertel * Math.PI / 2); _q.setFromAxisAngle(Z, viertel * Math.PI / 2); }
        } else {
          // Quadratische Umlaufbahn: an den Kanten entlang, an den Ecken im rechten Winkel
          const t = (zeit * (0.55 + wut * 0.6) + (i - 8)) % 4, e = Math.floor(t), u = weich(t - e), R = 0.56 + anlauf * 0.12;
          const w = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
          _p.set((w[e][0] + (w[e + 1][0] - w[e][0]) * u) * R, Math.sin(zeit * 2 + i) * 0.04 - 0.05, (w[e][1] + (w[e + 1][1] - w[e][1]) * u) * R); _q.identity(); _s.setScalar(0.12);
        }
        if (tot) { const v = _a.set(hash(i, 1, 9) - 0.5, hash(i, 2, 9) * 0.9, hash(i, 3, 9) - 0.5).multiplyScalar(4.5); _p.addScaledVector(v, tot); _p.y = Math.max(-1, _p.y - tot * tot * 4.5); _q.multiply(_q2.setFromEuler(_e.set(tot * v.z * 3, tot * v.x * 3, 0))); _s.multiplyScalar(1 - weich((tot - 0.6) / 0.4)); }
        _m.compose(_p, _q, _s); steine.setMatrixAt(i, _m); kanten.setMatrixAt(i, _m);
      }
      steine.instanceMatrix.needsUpdate = kanten.instanceMatrix.needsUpdate = true;
      const flackern = Math.sin(zeit * 21) > 0.55 ? 0.75 : 1;
      kern.scale.setScalar((0.3 + anlauf * 0.08) * flackern * (1 - tot)); kern.rotation.set(0, 0, viertel * Math.PI / 2);
      blinzeln = (zeit * 0.29) % 1 > 0.95 || treffer > 0.4 ? 0 : 0.88 - wut * 0.35 + anlauf * 0.3;
      auge.offen.array[0] = zur(auge.offen.array[0], blinzeln, dt * 18); auge.offen.needsUpdate = true;
      auge.u.blick.value.set(Math.round(Math.sin(zeit * 0.9) * 1.4) * 0.5 * (1 - wut), 0); auge.u.weite.value = 0.3 - wut * 0.1; auge.u.glut.value = 1 + anlauf;
      auge.m.setMatrixAt(0, _m.compose(_p.set(0, 0, 0.265 + offen), _q.identity(), _s.setScalar(Math.max(0.001, 1 - tot * 3)))); auge.m.instanceMatrix.needsUpdate = true;
      k.licht.material.opacity = (0.28 + wut * 0.14 + anlauf * 0.5) * flackern;
    },
  };
}

// ---------- Kommafresser ----------

/** Ein Tier in Kommaform: dicker Kopf, der Schwanz schwingt sich wie beim Komma im Bogen aus. Rückenplatten, Kieferzangen, sechs Gelenkbeine. */
function kommafresser(weltId, fein) {
  const S = stilVon("kommafresser", weltId), k = rahmen({ glut: S.schein, scheinGroesse: 1.5, schatten: 0.75 }), { koerper } = k;
  const stoff = (farbe, saum, mehr) => randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.62, side: THREE.DoubleSide }), S.art), saum, mehr);
  const haut = einmal(`komma-h|${weltId}`, () => stoff(S.haut, S.saum, { staerke: 0.45, glanz: "#d8c8f0", glanzStaerke: 0.5 })), panzer = einmal(`komma-p|${weltId}`, () => stoff(S.panzer, S.saum, { staerke: 0.5, glanz: "#f0e0ff", glanzStaerke: 0.9 }));
  const glut = leuchten(S.glut);
  const rumpf = schlauch(koerper, fein ? 26 : 18, fein ? 12 : 8, haut, true);
  const NP = 9, platten = instanzen(koerper, einmal("komma-platte", () => plattenGeometrie(1.16, 0.2, 1.75, 1.05, 2.0, { nu: 8, nv: 3 })), panzer, NP, true);
  const kristalle = instanzen(koerper, einmal("komma-kristall", () => new THREE.ConeGeometry(0.5, 1, 5).translate(0, 0.42, 0)), glut, 7);
  // Kopf: zwei Augen unter einer Stirnplatte, dazwischen der Rachen, seitlich die Zangen
  const kopf = new THREE.Group(); koerper.add(kopf);
  const augen = [-1, 1].map((s) => {
    const a = new Auge(0.082, { iris: S.iris, innen: S.innen, weiss: "#2a1c22", adern: S.saum, schlitz: true, irisWinkel: 0.95, saat: 2 + s, folgen: 0.5, fein: false });
    a.g.position.set(s * 0.135, 0.095, 0.205); a.g.rotation.y = s * 0.35; kopf.add(a.g);
    return a;
  });
  netz(kopf, einmal("komma-stirn", () => {
    const f = []; // zwei schräge Brauenhörner
    for (const s of [-1, 1]) f.push(new THREE.ConeGeometry(0.075, 0.36, 6).scale(1, 1, 0.6).rotateX(-0.9).rotateZ(-s * 0.45).translate(s * 0.155, 0.235, 0.2));
    return verbinden(f);
  }), panzer);
  const rachen = netz(kopf, einmal("komma-rachen", () => new THREE.SphereGeometry(0.13, 14, 10)), einmal("komma-schlund", () => new THREE.MeshStandardMaterial({ color: "#2a060c", emissive: "#8a1410", emissiveIntensity: 0.5, roughness: 0.4 })));
  rachen.position.set(0, -0.075, 0.2);
  const zahnGeo = einmal("komma-zahn", () => new THREE.ConeGeometry(0.02, 0.075, 5).rotateX(Math.PI).translate(0, -0.03, 0)), knochen = einmal("komma-knochen", () => new THREE.MeshStandardMaterial({ color: "#f0e6d0", roughness: 0.35 }));
  const zaehne = instanzen(kopf, zahnGeo, knochen, 8);
  const zange = instanzen(kopf, einmal("komma-zange", () => {
    const f = new THREE.Shape(); // Sichel: außen Bogen, innen Zacken
    f.moveTo(0, 0); f.quadraticCurveTo(0.2, 0.1, 0.13, 0.36); f.quadraticCurveTo(0.06, 0.42, -0.04, 0.43);
    f.lineTo(0.035, 0.33); f.lineTo(0.01, 0.27); f.lineTo(0.055, 0.24); f.lineTo(0.02, 0.18); f.lineTo(0.05, 0.13); f.lineTo(-0.04, 0.05);
    return new THREE.ExtrudeGeometry(f, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -0.022).rotateX(Math.PI / 2);
  }), panzer, 2);
  const beine = instanzen(koerper, einmal("komma-bein", () => new THREE.CylinderGeometry(0.6, 1, 1, 6).translate(0, 0.5, 0)), haut, 12);
  let gang = 0, lauf = 0, schwanz = 0;
  const huefte = V3(), knie = V3(), fuss = V3();
  return {
    ...k,
    takt(dt, z) {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, luft = Math.sin(sprung * Math.PI);
      lauf = zur(lauf, klemm(z.tempo / 1.2), dt * 8); gang += (z.tempo * dt) / 0.62;
      schwanz = zur(schwanz, wut * 0.6 + anlauf, dt * 9);
      const umkippen = weich(tot / 0.35);
      koerper.position.set(zittern(zeit, treffer * 0.05 + anlauf * 0.012), luft * 0.42 + Math.abs(Math.sin(gang * Math.PI * 2)) * 0.025 * lauf + umkippen * 0.62, -anlauf * 0.2);
      koerper.rotation.set(-luft * 0.35 + treffer * -0.4 + anlauf * 0.18, Math.sin(gang * Math.PI * 2) * 0.09 * lauf, umkippen * Math.PI + zittern(zeit, treffer * 0.2));
      koerper.scale.setScalar(1 - weich((tot - 0.75) / 0.25));
      // Rumpf und Schwanz: das Komma. Der Schwanz schwingt nach, vor dem Sprung bäumt er sich auf
      const duck = anlauf * 0.1, kauen = 0.5 + 0.5 * Math.sin(zeit * (3 + wut * 6)), fressen = (1 - wut) * (1 - lauf) * (0.5 + 0.5 * Math.sin(zeit * 0.8));
      const hoehe = 0.38 - duck, schlaff = tot;
      rumpf.formen((t, p) => {
        const h = weich((t - 0.3) / 0.7), w = h * 3.0 - 0.25, R = 0.36 + 0.1 * schwanz;  // Kreisbogen nach oben
        p.set(Math.sin(zeit * (2.2 + lauf * 5) - t * 4) * 0.13 * h * (1 + lauf * 0.5), hoehe - fressen * 0.07 * (1 - t) + (1 - Math.cos(w)) * R * (1 - schlaff * 0.7) + t * 0.03, 0.26 - t * 0.72 - Math.sin(Math.max(0, w)) * 0.12 + weich((t - 0.72) / 0.28) * (0.2 + schwanz * 0.32));
      }, (t) => (t < 0.24 ? 0.3 * Math.sqrt(Math.max(0, 1 - ((0.24 - t) / 0.24) ** 2)) : 0.3 * (1 - ((t - 0.24) / 0.76) ** 1.15) + 0.012) * (1 + 0.03 * Math.sin(zeit * 3 - t * 6)));
      const M = rumpf.mitten, n = rumpf.ringe;
      const rahmenBei = (t) => { // Ort und Richtung auf der Mittellinie: _b entlang des Schwanzes, _d zum Rücken
        const i = Math.min(n - 1, Math.max(1, Math.round(t * n)));
        _b.subVectors(M[i + 1], M[i - 1]).normalize(); _a.copy(X).addScaledVector(_b, -_b.x).normalize(); _d.crossVectors(_a, _b);
        _m.makeBasis(_a, _d, _e3.copy(_b).negate()); _q.setFromRotationMatrix(_m);
        return M[i];
      };
      const radius = (t) => (t < 0.24 ? 0.3 : 0.3 * (1 - ((t - 0.24) / 0.76) ** 1.15) + 0.012);
      for (let i = 0; i < NP; i++) {
        const t = 0.17 + i * 0.088, ort = rahmenBei(t), r = radius(t);
        _p.copy(ort); const heben = 1 + treffer * 0.25 + anlauf * 0.12 + 0.02 * Math.sin(zeit * 3 - i * 0.7);
        platten.setMatrixAt(i, _m.compose(_p, _q, _s.set(r * heben, r * heben, Math.max(0.12, r * 0.75))));
      }
      for (let i = 0; i < 7; i++) {
        const spitze = i === 6, t = spitze ? 0.96 : 0.24 + i * 0.105, ort = rahmenBei(t), r = radius(t);
        if (spitze) { _q.setFromUnitVectors(Y, _b); _p.copy(ort); _s.set(0.11, 0.34 + schwanz * 0.08, 0.11); }                // Stachel
        else { _p.copy(ort).addScaledVector(_d, r * 1.1); _q.multiply(_q2.setFromAxisAngle(X, -0.45)); _s.set(0.085, 0.2 - i * 0.012 + 0.02 * Math.sin(zeit * 4 + i), 0.085); }
        kristalle.setMatrixAt(i, _m.compose(_p, _q, _s));
      }
      platten.instanceMatrix.needsUpdate = kristalle.instanceMatrix.needsUpdate = true;
      // Kopf und Kiefer
      kopf.position.set(M[2].x, hoehe - fressen * 0.07, 0.075);
      kopf.rotation.set(fressen * 0.35 - anlauf * 0.3 - luft * 0.2, Math.sin(zeit * 0.8) * 0.15 * (1 - wut), Math.sin(zeit * 1.3) * 0.08);
      const maul = klemm(0.2 + kauen * 0.3 * (1 - anlauf) + anlauf * 0.9 + (sprung > 0 && sprung < 0.65 ? 1 : 0) + treffer * 0.5, 0, 1.15) * (1 - tot * 0.5);
      rachen.scale.set(1.15, 0.35 + maul * 0.75, 0.8);
      for (let i = 0; i < 8; i++) {
        const unten = i >= 4, x = ((i % 4) - 1.5) * 0.058;
        zaehne.setMatrixAt(i, _m.compose(_p.set(x, -0.075 + (unten ? -1 : 1) * (0.045 + maul * 0.085) * (1 - Math.abs(x) * 2.5), 0.3 - x * x * 5), _q.setFromAxisAngle(Z, unten ? Math.PI : 0), _s.setScalar(1)));
      }
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        _q.setFromEuler(_e.set(0.12, s * (0.12 + maul * 0.75), 0, "YXZ"));
        zange.setMatrixAt(i, _m.compose(_p.set(s * 0.17, -0.11, 0.16), _q, _s.set(s, 1, 1)));
      }
      zaehne.instanceMatrix.needsUpdate = zange.instanceMatrix.needsUpdate = true;
      for (const a of augen) a.takt(zeit, dt, { weite: 0.34 - wut * 0.12 + treffer * 0.25, glut: tot ? 1 - tot : 1.1 + wut * 0.4 + anlauf });
      // Beine: Dreifußgang. Füße am Boden wandern nach hinten, die anderen drei schwingen vor
      for (let i = 0; i < 6; i++) {
        const s = i % 2 ? 1 : -1, reihe = i >> 1, ph = (gang + ((i % 2) + reihe) % 2 * 0.5) % 1, schwung = ph > 0.5;
        const u = schwung ? weich((ph - 0.5) * 2) : 1 - ph * 2, hub = schwung ? Math.sin((ph - 0.5) * 2 * Math.PI) : 0;
        const zf = 0.2 - reihe * 0.24, strampeln = tot ? Math.sin(zeit * 26 + i * 1.7) * (1 - tot) : 0;
        huefte.set(s * 0.17, hoehe - 0.13, zf * 0.75);
        fuss.set(s * (0.47 + luft * 0.08 - tot * 0.2), 0.0 - koerper.position.y * (tot ? 0 : 1) * (1 - luft) + hub * 0.13 * lauf + luft * 0.12 + tot * 0.1 + strampeln * 0.1, zf * 1.35 + (u - 0.5) * 0.31 * lauf - luft * 0.22 + strampeln * 0.12);
        knie.lerpVectors(huefte, fuss, 0.45); knie.y += 0.24 - anlauf * 0.02; knie.x += s * 0.07;
        glied(beine, i * 2, huefte, knie, 0.04); glied(beine, i * 2 + 1, knie, fuss, 0.027);
      }
      beine.instanceMatrix.needsUpdate = true;
      k.licht.position.set(0, 0.45, -0.1); k.licht.material.opacity = 0.14 + wut * 0.12 + anlauf * 0.4;
      k.fleck.material.opacity = 0.45 - luft * 0.2;
      return sprung > 0 && sprung + dt * 3 >= 1 ? "aufprall" : null;
    },
  };
}

// ---------- Kippquader ----------

/** Ein Würfel aus acht Würfeln. Er läuft nicht, er kippt über seine Kanten; auf jeder Seite, die nach vorn kommt, öffnet sich ein Auge. */
function kippquader(weltId) {
  const S = stilVon("kippquader", weltId), k = rahmen({ glut: S.glut, scheinGroesse: 1.9, schatten: 0.7 }), { koerper } = k, H = 0.36;
  const block = new THREE.Group(); koerper.add(block);
  const kern = netz(block, wuerfel(), leuchten(S.kern));
  const steine = instanzen(block, wuerfel(), steinMat(S.kern), 8, true), kanten = instanzen(block, wuerfelKanten(0.07), kantenMat(S.kante), 8);
  const c = new THREE.Color(), saat = Math.floor(Math.random() * 8);
  for (let i = 0; i < 8; i++) steine.setColorAt(i, c.set(S.bunt[(i + saat) % 8]));
  const augen = quadratauge(block, 4, S.kern, 0.44);
  let f = 0, spalt = 0, stauch = 0, letzte = 0, ab = 0;
  return {
    ...k,
    takt(dt, z) {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, luft = Math.sin(sprung * Math.PI);
      let ereignis = null;
      if (sprung > 0) f = ab + sprung * 2;                                        // im Sprung überschlägt er sich einmal halb
      else if (z.tempo > 0.05) { f += (z.tempo * dt) / (2 * H); ab = Math.round(f); }
      else { f = zur(f, Math.round(f), dt * 9); if (Math.abs(f - Math.round(f)) < 0.01) f = Math.round(f); ab = Math.round(f); }
      // Kippen: in Ruhe wippt er auf der Kante, vor dem Sprung lehnt er sich zurück
      const ruhe = z.tempo > 0.05 || sprung > 0 || tot ? 0 : 1 - anlauf, wippen = Math.sin(zeit * 1.9);
      const g = f + ruhe * (wippen > 0 ? 0.24 : 0.07) * wippen * Math.abs(Math.sin(zeit * 0.45)) - anlauf * 0.24;
      const m = Math.floor(g), u = g - m, w = (sprung > 0 ? u : u ** 1.7) * Math.PI / 2;
      if (sprung <= 0 && m !== letzte && z.tempo > 0.05) { stauch = 1; ereignis = "aufprall"; }
      if (sprung > 0 && sprung + dt * 3 >= 1) { stauch = 1.6; ereignis = "aufprall"; }
      letzte = m; stauch = Math.max(0, stauch - dt * 7);
      block.position.set(zittern(zeit, anlauf * 0.018 + treffer * 0.04), H * (Math.cos(w) + Math.sin(w)) + luft * 0.75, H * (1 + Math.sin(w) - Math.cos(w)) - 2 * H * u);
      if (ruhe || anlauf) block.position.z += 2 * H * (g - f);                     // in Ruhe bleibt die Kante am Ort
      block.quaternion.setFromAxisAngle(X, (((m % 4) + 4) % 4) * Math.PI / 2 + w);
      koerper.scale.set(1 + stauch * 0.07, 1 - stauch * 0.1, 1 + stauch * 0.07);
      koerper.rotation.z = zittern(zeit, treffer * 0.18);
      spalt = zur(spalt, 0.012 + anlauf * 0.075 + treffer * 0.12 + luft * 0.05 + stauch * 0.02 + (1 - wut) * 0.008 * (1 + Math.sin(zeit * 2)), dt * 16);
      for (let i = 0; i < 8; i++) {
        const a = i & 1 ? 1 : -1, b = i & 2 ? 1 : -1, d = i & 4 ? 1 : -1, r = H / 2 + spalt;
        _p.set(a * r, b * r, d * r); _q.identity(); _s.setScalar(H * 0.985);
        if (treffer) _q.setFromEuler(_e.set((hash(i, 1, 7) - 0.5) * treffer, (hash(i, 2, 7) - 0.5) * treffer, 0));
        if (tot) { // zerfällt in seine acht Würfel
          _a.set(a * (1 + hash(i, 1, 9)), 1.2 + hash(i, 2, 9) * 2.6, d * (1 + hash(i, 3, 9))).multiplyScalar(1.05);
          _b.copy(_a).applyQuaternion(_q2.copy(block.quaternion).invert()); _p.addScaledVector(_b, tot); _d.set(0, -1, 0).applyQuaternion(_q2); _p.addScaledVector(_d, tot * tot * 3.4);
          _q.setFromEuler(_e.set(tot * _a.z * 2.5, tot * _a.y, tot * _a.x * 2.5)); _s.multiplyScalar(1 - weich((tot - 0.6) / 0.4));
        }
        _m.compose(_p, _q, _s); steine.setMatrixAt(i, _m); kanten.setMatrixAt(i, _m);
      }
      steine.instanceMatrix.needsUpdate = kanten.instanceMatrix.needsUpdate = true;
      const flackern = Math.sin(zeit * 21) > 0.55 ? 0.8 : 1;
      kern.scale.setScalar(Math.max(0.001, H * (1.25 + spalt * 3) * (0.9 + 0.1 * flackern) * (1 - weich(tot * 1.6))));
      const blinzeln = (zeit * 0.27) % 1 > 0.95 || treffer > 0.4;
      for (let j = 0; j < 4; j++) {
        const w0 = j * Math.PI / 2, vorn = Math.cos(w0 - (m * Math.PI) / 2 - w);
        _q.setFromAxisAngle(X, -w0); _p.set(0, 0, H * 1.032 + spalt + 0.012).applyQuaternion(_q);
        augen.m.setMatrixAt(j, _m.compose(_p, _q, _s.setScalar(Math.max(0.001, 1 - tot * 4))));
        augen.offen.array[j] = zur(augen.offen.array[j], blinzeln || vorn < 0.55 ? 0 : 0.86 - wut * 0.3 + anlauf * 0.35, dt * 20);
      }
      augen.m.instanceMatrix.needsUpdate = augen.offen.needsUpdate = true;
      augen.u.blick.value.set(Math.round(Math.sin(zeit * 0.9 + saat) * 1.4) * 0.5 * (1 - wut), 0); augen.u.weite.value = 0.3 - wut * 0.1 + treffer * 0.15; augen.u.glut.value = 1 + anlauf * 0.8;
      k.licht.position.copy(block.position); k.licht.material.opacity = (0.16 + wut * 0.12 + anlauf * 0.55 + treffer * 0.3) * flackern * (1 - tot);
      k.fleck.material.opacity = 0.45 - luft * 0.25;
      return ereignis;
    },
  };
}

// ---------- Wucherling ----------

const HUPF = 0.66, AM_BODEN = 0.36; // Dauer eines Hüpfers in Sekunden, Anteil am Boden

/** Eine Knolle aus krankem Gewebe, verwandt mit Malformis: Sie federt, blubbert und schaut mit einem großen und zwei gestielten Augen. */
function wucherling(weltId, fein) {
  const k = rahmen({ glut: "190,220,60", scheinGroesse: 1.6, schatten: 0.72 }), { koerper } = k;
  const wackeln = einmal("wuch-zeit", () => ({ value: 0 }));
  const form = (d) => 0.4 * (1 + Math.sin(d.x * 5.3 + 0.6) * Math.sin(d.y * 4.4 + 1) * Math.sin(d.z * 5.1 + 2) * 0.2 + Math.max(0, -d.y) * 0.16);
  const geo = einmal(`wuch-geo|${fein}`, () => {
    const g = new THREE.SphereGeometry(1, fein ? 40 : 24, fein ? 28 : 16), P = g.attributes.position, F = new Float32Array(P.count * 3), d = V3(), c = new THREE.Color();
    const gruen = new THREE.Color("#7d9426"), violett = new THREE.Color("#5e2a7c"), rosa = new THREE.Color("#a03a58"), hell = new THREE.Color("#d8e860");
    for (let i = 0; i < P.count; i++) {
      d.fromBufferAttribute(P, i).normalize();
      const n = Math.sin(d.x * 5.3 + 0.6) * Math.sin(d.y * 4.4 + 1) * Math.sin(d.z * 5.1 + 2), ader = Math.exp(-((Math.sin(d.x * 7 + Math.sin(d.y * 6) * 1.6 + d.z * 3) / 0.15) ** 2));
      c.copy(gruen).lerp(violett, weich(0.35 - n * 2.2 + d.y * 0.25)).lerp(rosa, 0.5 * weich((d.z - 0.55) * 2) * weich(0.5 - d.y)).lerp(hell, ader * 0.35);
      F.set([c.r, c.g, c.b], i * 3); d.multiplyScalar(form(d)); d.y = Math.max(d.y, -0.33); P.setXYZ(i, d.x, d.y, d.z);
    }
    g.setAttribute("color", new THREE.BufferAttribute(F, 3)); g.computeVertexNormals();
    const sp = g.parameters.widthSegments + 1, N = g.attributes.normal; // Naht glätten
    for (let y = 0; y <= g.parameters.heightSegments; y++) { const a = y * sp, b = a + sp - 1; _a.fromBufferAttribute(N, a).add(_b.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, _a.x, _a.y, _a.z); N.setXYZ(b, _a.x, _a.y, _a.z); }
    return g;
  });
  const haut = einmal("wuch-haut", () => {
    const m = randlicht(detailAuflegen(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }), "muskel"), "#c0f050", { staerke: 0.55, breite: 3, glanz: "#f0ffd0", glanzStaerke: 0.55 });
    const vor = m.onBeforeCompile, schl = m.customProgramCacheKey;
    m.onBeforeCompile = (s, r) => {
      vor.call(m, s, r); s.uniforms.wZeit = wackeln;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float wZeit;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float ph = wZeit + modelMatrix[3].x * 0.7; transformed += normal * (sin(position.x * 11.0 + ph * 3.1) * sin(position.y * 13.0 - ph * 2.6) * sin(position.z * 10.0 + ph * 2.0)) * 0.03; }");
    };
    m.customProgramCacheKey = () => `${schl.call(m)}|wuch`;
    return m;
  });
  netz(koerper, geo, haut, true);
  const lid = einmal("wuch-lid", () => randlicht(new THREE.MeshStandardMaterial({ color: "#5c5a24", roughness: 0.35, side: THREE.DoubleSide }), "#c0f050", { staerke: 0.4, glanz: "#f0ffd0", glanzStaerke: 0.7 }));
  const augeBauen = (r, opt) => new Auge(r, { iris: "#d0901a", innen: "#fbf28a", weiss: "#e2dfb4", adern: "#b03444", schlitz: true, irisWinkel: 0.78, folgen: 0.55, fein: false, ...opt });
  const auge = augeBauen(0.17, { lid, saat: 1 + Math.random() * 5 });
  auge.g.position.set(0.02, 0.16, 0.29); auge.g.rotation.x = -0.2; koerper.add(auge.g);
  const stiele = [[-1, 0.3], [1, 0.24]].map(([s, lang], i) => {
    const a = augeBauen(0.07, { iris: "#c8501a", saat: 3 + i * 2 }), f = schlauch(koerper, 7, 6, lid);
    koerper.add(a.g);
    return { s, lang, a, f, x: 0, v: 0 };
  });
  // Maul mit Zahnstummeln
  const maul = new THREE.Group(); maul.position.set(0, -0.1, 0.335); maul.rotation.x = 0.12; koerper.add(maul);
  const schlund = netz(maul, einmal("wuch-maul", () => new THREE.SphereGeometry(1, 18, 10)), einmal("wuch-schlund", () => new THREE.MeshStandardMaterial({ color: "#3a0818", emissive: "#5a1020", emissiveIntensity: 0.5, roughness: 0.25 })));
  const zaehne = instanzen(maul, einmal("wuch-zahn", () => new THREE.ConeGeometry(0.026, 0.08, 6).rotateX(Math.PI).translate(0, -0.03, 0)), einmal("wuch-knochen", () => new THREE.MeshStandardMaterial({ color: "#f0e8c0", roughness: 0.35 })), 9);
  // Blasen auf dem Rücken, Füßchen am Rand
  const NB = 13, blasen = instanzen(koerper, einmal("wuch-blase", () => new THREE.SphereGeometry(1, 10, 8)), einmal("wuch-blasen", () => randlicht(new THREE.MeshStandardMaterial({ color: "#b8cc30", roughness: 0.12, emissive: "#7a9a10", emissiveIntensity: 0.8 }), "#f4ff9a", { staerke: 0.9, glanz: "#ffffff", glanzStaerke: 0.9 })), NB), orte = [];
  for (let i = 0; orte.length < NB; i++) {
    const h = hash(i, 1, 61) * 1.3 - 0.35, w = hash(i, 2, 61) * 6.283, r = Math.sqrt(Math.max(0, 1 - h * h)), d = V3(Math.cos(w) * r, h, Math.sin(w) * r);
    if (d.z > 0.45) continue;
    orte.push({ p: d.clone().multiplyScalar(form(d) * 0.97), r: 0.03 + hash(i, 3, 61) * 0.055, v: hash(i, 4, 61) * 6 });
  }
  const NF = 7, fuesse = instanzen(koerper, einmal("wuch-fuss", () => new THREE.SphereGeometry(1, 10, 7)), lid, NF);
  let ph = Math.random(), hoch = 1, schnell = 0, aktiv = 0, platt = false;
  return {
    ...k,
    /** Vorwärts geht es nur in der Luft */
    schub() { return ph < AM_BODEN ? 0 : 1 / (1 - AM_BODEN); },
    takt(dt, z) {
      const { zeit, wut, anlauf, sprung, treffer, tot } = z, luft = Math.sin(sprung * Math.PI);
      let ereignis = null, hub = 0, soll = 1;
      wackeln.value = zeit % 600;
      const geht = z.tempo > 0.05 && !sprung;
      if (geht || (ph >= AM_BODEN && !sprung)) { ph += dt / HUPF; if (ph >= 1) { ph -= 1; schnell -= 4.5; ereignis = "aufprall"; } } else if (!sprung) ph = 0;
      aktiv = zur(aktiv, geht ? 1 : 0, dt * 10);
      if (ph < AM_BODEN) soll = 1 - 0.3 * Math.sin((ph / AM_BODEN) * Math.PI) * aktiv; else { const u = (ph - AM_BODEN) / (1 - AM_BODEN); hub = Math.sin(u * Math.PI) * 0.34; soll = 1 + 0.2 * Math.cos(u * Math.PI); }
      if (anlauf) { soll = 1 - anlauf * 0.42; hub = 0; } if (sprung) { hub = luft * 0.75; soll = 1.3 - sprung * 0.45; platt = true; } else if (platt) { platt = false; schnell -= 7; ereignis = "aufprall"; }
      soll += (1 - aktiv) * Math.sin(zeit * 2.6) * 0.035;
      if (treffer > 0.9) schnell -= 1.4;
      // Feder: Die Höhe schwingt über das Ziel hinaus, die Breite gleicht das Volumen aus
      for (let i = 0; i < 2; i++) { schnell += ((soll - hoch) * 420 - schnell * 13) * Math.min(0.02, dt / 2); hoch += schnell * Math.min(0.02, dt / 2); }
      hoch = klemm(hoch, 0.45, 1.55);
      let breit = 1 / Math.sqrt(hoch), gr = 1;
      if (tot) { gr = tot < 0.4 ? 1 + weich(tot / 0.4) * 0.6 + zittern(zeit, 0.03) : 0.001; if (tot >= 0.4 && !k.geplatzt) { k.geplatzt = true; ereignis = "platzen"; } } else k.geplatzt = false;
      koerper.scale.set(breit * gr, hoch * gr, breit * gr);
      koerper.position.set(zittern(zeit, treffer * 0.05 + anlauf * 0.015), 0.33 * hoch * gr + hub, 0);
      koerper.rotation.set(-luft * 0.3 + (sprung ? sprung * 0.4 : 0) - treffer * 0.3, 0, Math.sin(zeit * 2.1) * 0.05 + zittern(zeit, treffer * 0.15));
      auge.takt(zeit, dt, { offen: 0.72 + (1 - wut) * 0.1 + anlauf * 0.28, weite: 0.4 - wut * 0.16 + treffer * 0.2, zucken: treffer, glut: 1 + anlauf * 0.4 });
      for (const st of stiele) { // Stiele schwingen dem Körper nach
        st.v += (-(st.x) * 160 - st.v * 7 - schnell * 14 + Math.sin(zeit * 1.9 + st.s) * 6) * Math.min(0.033, dt); st.x = klemm(st.x + st.v * Math.min(0.033, dt), -1.2, 1.2);
        const kipp = st.s * (0.42 + st.x * 0.3 + anlauf * 0.4);
        st.f.formen((t, p) => p.set(st.s * 0.17 + Math.sin(kipp * t * 1.4) * st.lang * t, 0.3 + Math.cos(kipp * t) * st.lang * t, -0.02 + t * 0.05 + st.x * 0.12 * t), (t) => 0.045 - t * 0.018);
        st.a.g.position.copy(st.f.mitten[7]); st.a.takt(zeit, dt, { weite: 0.4 - wut * 0.15 + treffer * 0.3, zucken: 0 });
      }
      const auf = klemm(0.16 + 0.07 * Math.sin(zeit * 2.6) + wut * 0.16 + anlauf * 0.4 + luft * 0.7 + treffer * 0.35);
      schlund.scale.set(0.17 + auf * 0.03, 0.025 + auf * 0.15, 0.075);
      for (let i = 0; i < 9; i++) {
        const unten = i >= 5, x = unten ? (i - 6.5) * 0.075 : (i - 2) * 0.066, y = Math.sqrt(Math.max(0, 1 - (x / 0.19) ** 2));
        zaehne.setMatrixAt(i, _m.compose(_p.set(x, (unten ? -1 : 1) * (0.02 + auf * 0.14) * y, 0.045), _q.setFromAxisAngle(Z, unten ? Math.PI : 0), _s.setScalar(0.75 + hash(i, 1, 63) * 0.5)));
      }
      orte.forEach((o, i) => { const b = 0.6 + 0.4 * Math.sin(zeit * 1.5 + o.v) ** 2 + anlauf * 0.6 + tot * 1.5; blasen.setMatrixAt(i, _m.compose(o.p, _q.identity(), _s.setScalar(o.r * b))); });
      for (let i = 0; i < NF; i++) {
        const w = (i / NF) * Math.PI * 2 + 0.3, s = Math.sin(zeit * 3 + i * 2.4) * 0.03 * (1 - aktiv) + (hub > 0 ? -0.07 : 0.02);
        fuesse.setMatrixAt(i, _m.compose(_p.set(Math.sin(w) * (0.33 + s), -0.28 - (hub > 0 ? 0.03 : 0), Math.cos(w) * (0.33 + s)), _q.setFromAxisAngle(Y, w), _s.set(0.1, 0.055, 0.13)));
      }
      zaehne.instanceMatrix.needsUpdate = blasen.instanceMatrix.needsUpdate = fuesse.instanceMatrix.needsUpdate = true;
      k.licht.material.opacity = gr < 0.01 ? 0 : 0.13 + wut * 0.1 + anlauf * 0.45;
      k.fleck.material.opacity = gr < 0.01 ? 0 : 0.5 - hub * 0.4;
      return ereignis;
    },
  };
}

// ---------- Bauen und wiederverwenden ----------

const BAUER = {
  stoersonde: (weltId, fein) => (stilVon("stoersonde", weltId).bunt ? wuerfelsonde(weltId) : sonde(weltId, fein)),
  kommafresser, kippquader, wucherling,
};
const lager = new Map();

/** Baut einen kleinen Gegner oder holt ein freigegebenes Modell aus dem Lager. */
export function kleingegnerBauen(art, weltId, fein = true) {
  const schluessel = `${art}|${weltId}|${fein}`, frei = lager.get(schluessel);
  if (frei?.length) return frei.pop();
  const m = BAUER[art](weltId, fein), netze = [];
  m.gruppe.traverse((o) => {
    if (o !== m.treffer) o.raycast = () => {}; // Klicks prüfen nur die einfache Trefferkugel
    if (o.isMesh && o !== m.treffer && o.material.isMeshStandardMaterial) netze.push([o, o.material]);
  });
  /** Aufblitzen bei einem Treffer */
  m.weiss = (an) => { for (const [o, mat] of netze) o.material = an ? HELL : mat; };
  m.freigeben = () => {
    m.weiss(false); m.gruppe.removeFromParent();
    if (!lager.has(schluessel)) lager.set(schluessel, []);
    if (!lager.get(schluessel).includes(m)) lager.get(schluessel).push(m);
  };
  return m;
}
