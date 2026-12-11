// Bewegtes Wasser: Wellenringe um eine Quelle (Brunnen), Windwellen, Lichtreflexe der Sonne,
// Spiegelung des Himmels (je flacher man draufschaut, desto stärker), Lichtmuster am Grund und Schaum.
// Dazu ein fallender Wasserschleier und spritzende Tropfen für Brunnen.
//
//   const w = wasserMaterial({ zentren: [[x, z]], sonne, flach, tief, himmel });
//   animationen.push((zeit) => w.uniforms.zeit.value = zeit);

import * as THREE from "../../vendor/three.module.min.js";

const HOEHE = /* glsl */ `
  uniform float zeit;
  uniform vec2 zentren[2];
  uniform float anzahl;
  // Wellenringe um die Quellen und leichter Wind
  float hoehe(vec2 p) {
    float h = 0.0;
    for (int i = 0; i < 2; i++) {
      if (float(i) >= anzahl) break;
      float d = length(p - zentren[i]);
      float ring = sin(d * 3.4 - zeit * 3.6) * 0.055 + sin(d * 7.1 - zeit * 6.3) * 0.018;
      h += ring * exp(-d * 0.13) * smoothstep(2.3, 3.3, d);
    }
    h += sin(p.x * 0.9 + zeit * 1.3) * 0.016 + sin(p.y * 1.3 - zeit * 1.1 + p.x * 0.4) * 0.012;
    h += sin((p.x + p.y) * 2.3 + zeit * 2.1) * 0.006 + sin((p.x - p.y) * 3.1 - zeit * 2.6) * 0.004;
    return h;
  }
`;

const VERTEX = /* glsl */ `
  ${HOEHE}
  varying vec3 vWelt;
  varying vec2 vUv;
  #include <fog_pars_vertex>
  void main() {
    vUv = uv;
    vec4 welt = modelMatrix * vec4(position, 1.0);
    welt.y += hoehe(welt.xz);
    vWelt = welt.xyz;
    vec4 mvPosition = viewMatrix * welt;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const FRAGMENT = /* glsl */ `
  ${HOEHE}
  uniform vec3 sonne, sonnenFarbe, flach, tief, himmel;
  varying vec3 vWelt;
  varying vec2 vUv;
  #include <fog_pars_fragment>

  // feine Kräuselung nur für das Licht (nicht für die Form)
  float kraeusel(vec2 p) {
    return sin(p.x * 9.0 + zeit * 3.1 + sin(p.y * 4.0)) * 0.004 + sin(p.y * 11.0 - zeit * 2.7 + sin(p.x * 5.0)) * 0.004;
  }

  void main() {
    vec2 p = vWelt.xz;
    float e = 0.04;
    float hx = (hoehe(p + vec2(e, 0.0)) + kraeusel(p + vec2(e, 0.0))) - (hoehe(p - vec2(e, 0.0)) + kraeusel(p - vec2(e, 0.0)));
    float hz = (hoehe(p + vec2(0.0, e)) + kraeusel(p + vec2(0.0, e))) - (hoehe(p - vec2(0.0, e)) + kraeusel(p - vec2(0.0, e)));
    vec3 n = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)));
    vec3 v = normalize(cameraPosition - vWelt);

    // Tiefe: am Rand flach und hell, in der Mitte dunkler
    float rand = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    vec3 farbe = mix(flach, tief, smoothstep(0.0, 0.35, rand));

    // Lichtnetz am Grund (Kaustik)
    vec2 q = p * 1.6;
    float k = abs(sin(q.x + sin(q.y * 1.3 + zeit * 0.9) * 1.4 + zeit * 0.6) * sin(q.y + sin(q.x * 1.1 - zeit * 0.8) * 1.4 - zeit * 0.5));
    farbe += vec3(0.45, 0.85, 0.9) * pow(1.0 - k, 10.0) * 0.18;

    // Wellenkämme der Ringe etwas heller, damit man sie auch von oben sieht
    float kamm = 0.0;
    for (int i = 0; i < 2; i++) {
      if (float(i) >= anzahl) break;
      float d = length(p - zentren[i]);
      kamm += max(sin(d * 3.4 - zeit * 3.6), 0.0) * exp(-d * 0.16) * smoothstep(2.3, 3.4, d);
    }
    farbe += vec3(0.25, 0.45, 0.45) * pow(kamm, 3.0) * 0.5;

    // Spiegelung des Himmels und Sonnenglitzern
    float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    farbe = mix(farbe, himmel, clamp(0.04 + fres * 0.55, 0.0, 0.6));
    vec3 r = reflect(-sonne, n);
    float glanz = pow(max(dot(r, v), 0.0), 400.0) * 3.0 + pow(max(dot(r, v), 0.0), 60.0) * 0.035;
    farbe += sonnenFarbe * glanz;

    // Schaum, wo der Wasserschleier aufschlägt
    float schaum = 0.0;
    for (int i = 0; i < 2; i++) {
      if (float(i) >= anzahl) break;
      float d = length(p - zentren[i]);
      float flecken = 0.5 + 0.5 * sin(atan(p.y - zentren[i].y, p.x - zentren[i].x) * 13.0 + zeit * 2.0 + d * 6.0);
      schaum += smoothstep(3.5, 2.7, d) * (0.45 + 0.55 * flecken);
    }
    farbe = mix(farbe, vec3(0.85, 0.95, 0.97), clamp(schaum, 0.0, 1.0) * 0.45);

    gl_FragColor = vec4(farbe, 0.9);
    #include <fog_fragment>
  }
`;

/** Material für eine Wasserfläche. zentren: bis zu zwei Quellen [x, z] in Weltkoordinaten. */
export function wasserMaterial({ zentren = [], sonne = new THREE.Vector3(0.4, 0.8, 0.3), sonnenFarbe = "#fff0d8", flach = "#5ad8d0", tief = "#14708a", himmel = "#f8c8a8" } = {}) {
  const z = [...zentren, [1e5, 1e5], [1e5, 1e5]].slice(0, 2).map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      zeit: { value: 0 },
      zentren: { value: z },
      anzahl: { value: Math.min(2, zentren.length) },
      sonne: { value: sonne.clone().normalize() },
      sonnenFarbe: { value: new THREE.Color(sonnenFarbe) },
      flach: { value: new THREE.Color(flach) },
      tief: { value: new THREE.Color(tief) },
      himmel: { value: new THREE.Color(himmel) },
    }]),
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    fog: true,
  });
}

/** Wasserfläche als fein unterteilte Ebene (damit sich die Wellen auch in der Form zeigen). */
export function wasserFlaeche(breite, tiefe, material) {
  const geo = new THREE.PlaneGeometry(breite, tiefe, Math.max(2, Math.round(breite * 3)), Math.max(2, Math.round(tiefe * 3))).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, material);
  m.renderOrder = 1;
  return m;
}

/** Fallender Wasserschleier: senkrechte Streifen, die nach unten ziehen. */
export function schleierMaterial(farbe = "#bff6ff") {
  return new THREE.ShaderMaterial({
    uniforms: { zeit: { value: 0 }, farbe: { value: new THREE.Color(farbe) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float zeit;
      uniform vec3 farbe;
      varying vec2 vUv;
      float rausch(float x) { return fract(sin(x * 127.1) * 43758.5453); }
      void main() {
        // weiche, lange Wasserfäden, die nach unten ziehen
        float x = vUv.x * 9.0;
        float spalte = floor(x);
        float inSpalte = fract(x);
        float tempo = 0.9 + rausch(spalte) * 0.6;
        float faden = smoothstep(0.0, 0.5, inSpalte) * smoothstep(1.0, 0.5, inSpalte);
        float zug = 0.5 + 0.5 * sin((vUv.y + zeit * tempo) * 9.0 + rausch(spalte + 7.0) * 6.28);
        float s = faden * (0.55 + 0.45 * zug);
        float kante = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        float a = (0.08 + 0.32 * s) * kante * (0.5 + 0.5 * vUv.y);
        gl_FragColor = vec4(farbe * (0.75 + s * 0.45), a);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * Spritzende Tropfen am Fuß eines Brunnens: fliegen im Bogen nach außen und fallen ins Becken.
 * Liefert { punkte, animieren(zeit, dt) }.
 */
export function spritzer({ x, y, z, radius = 2.6, anzahl = 160, farbe = "#e8fdff" }) {
  const pos = new Float32Array(anzahl * 3);
  const tropfen = [];
  const neu = (t) => {
    const w = Math.random() * Math.PI * 2;
    t.x = x + Math.sin(w) * radius; t.z = z + Math.cos(w) * radius; t.y = y + 0.05;
    const raus = 0.6 + Math.random() * 1.1;
    t.vx = Math.sin(w) * raus; t.vz = Math.cos(w) * raus; t.vy = 1.2 + Math.random() * 1.6;
    t.leben = 0;
  };
  for (let i = 0; i < anzahl; i++) { const t = {}; neu(t); t.leben = -Math.random() * 1.2; tropfen.push(t); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const punkte = new THREE.Points(geo, new THREE.PointsMaterial({ color: farbe, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false }));
  punkte.frustumCulled = false;
  const animieren = (zeit, dt = 0.016) => {
    const s = Math.min(dt, 0.05);
    for (let i = 0; i < anzahl; i++) {
      const t = tropfen[i];
      t.leben += s;
      if (t.leben < 0) { pos[i * 3 + 1] = -1000; continue; }
      t.vy -= 9.0 * s;
      t.x += t.vx * s; t.y += t.vy * s; t.z += t.vz * s;
      if (t.y < y) neu(t);
      pos[i * 3] = t.x; pos[i * 3 + 1] = t.y; pos[i * 3 + 2] = t.z;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return { punkte, animieren };
}
