// Sonnenlicht als Nachbearbeitung (nur Grafikstufe „Hoch“, dort läuft ohnehin der Bloom-Effekt):
//   - Lichtstrahlen: Von der Sonne gehen Strahlen aus. Was vor der Sonne steht (Säulen, Asteroiden),
//     wirft Schattenstrahlen, weil nur helle Bildteile rund um die Sonne „strahlen“.
//   - Linsenreflexe: Lichtringe und farbige Flecken auf der Linie Sonne – Bildmitte, ein Halo und ein
//     waagerechter Lichtstreif. Sie verblassen, wenn die Sonne verdeckt ist oder aus dem Bild wandert.
// Eine Karte meldet ihre Sonne im Bauergebnis: sonne: { position: Vector3 (oder richtung), farbe: "#…", staerke? }.

import * as THREE from "../../vendor/three.module.min.js";
import { ShaderPass } from "../../vendor/three-addons/postprocessing/ShaderPass.js";

const SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    sonne: { value: new THREE.Vector2(0.5, 0.5) },
    staerke: { value: 0 },
    farbe: { value: new THREE.Color("#ffe0b0") },
    seiten: { value: 1.6 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 sonne;
    uniform float staerke, seiten;
    uniform vec3 farbe;
    varying vec2 vUv;

    float hell(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
    vec2 korr(vec2 d) { return vec2(d.x * seiten, d.y); }

    // weicher Fleck (Geisterbild der Linse)
    float fleck(vec2 p, vec2 m, float r, float weich) {
      float d = length(korr(p - m));
      return smoothstep(r, r * weich, d);
    }

    void main() {
      vec4 bild = texture2D(tDiffuse, vUv);
      if (staerke <= 0.001) { gl_FragColor = bild; return; }

      // Wie viel von der Sonne ist zu sehen? Helle Bildpunkte rund um die Sonnenposition zählen.
      float sicht = 0.0;
      for (int i = 0; i < 9; i++) {
        float w = float(i) * 0.6981;
        vec2 o = i == 0 ? vec2(0.0) : vec2(cos(w), sin(w)) * vec2(0.008 / seiten, 0.008);
        vec2 t = sonne + o;
        float drin = step(0.0, t.x) * step(t.x, 1.0) * step(0.0, t.y) * step(t.y, 1.0);
        sicht += smoothstep(0.75, 1.05, hell(texture2D(tDiffuse, t).rgb)) * drin;
      }
      sicht /= 9.0;

      // Lichtstrahlen: vom Bildpunkt in Richtung Sonne gehen und helles Licht in Sonnennähe sammeln
      vec3 strahl = vec3(0.0);
      vec2 schritt = (vUv - sonne) / 28.0 * 0.92;
      vec2 t = vUv;
      float abfall = 1.0;
      for (int i = 0; i < 28; i++) {
        t -= schritt;
        vec3 s = texture2D(tDiffuse, t).rgb;
        float nah = smoothstep(0.45, 0.0, length(korr(t - sonne)));
        strahl += max(s - 0.62, 0.0) * nah * abfall;
        abfall *= 0.95;
      }
      strahl *= 0.11;

      // Linsenreflexe auf der Linie Sonne → Mitte → gegenüber
      vec2 achse = vec2(0.5) - sonne;
      float flare = 0.0;
      vec3 flareFarbe = vec3(0.0);
      flareFarbe += vec3(0.5, 0.9, 1.0) * fleck(vUv, sonne + achse * 0.55, 0.035, 0.2) * 0.5;
      flareFarbe += vec3(1.0, 0.75, 0.4) * fleck(vUv, sonne + achse * 0.9, 0.06, 0.6) * 0.28;
      flareFarbe += vec3(0.6, 1.0, 0.7) * fleck(vUv, sonne + achse * 1.25, 0.025, 0.1) * 0.55;
      flareFarbe += vec3(0.8, 0.6, 1.0) * fleck(vUv, sonne + achse * 1.6, 0.09, 0.75) * 0.22;
      flareFarbe += vec3(1.0, 0.9, 0.6) * fleck(vUv, sonne + achse * 2.05, 0.05, 0.3) * 0.32;
      // Halo-Ring um die Sonne
      float d = length(korr(vUv - sonne));
      flareFarbe += vec3(0.7, 0.85, 1.0) * smoothstep(0.02, 0.0, abs(d - 0.24)) * 0.12;
      // waagerechter Lichtstreif und Glanz direkt an der Sonne
      vec2 dd = korr(vUv - sonne);
      flareFarbe += vec3(0.75, 0.88, 1.0) * exp(-abs(dd.y) * 260.0) * exp(-abs(dd.x) * 2.6) * 0.55;
      flareFarbe += farbe * exp(-d * 9.0) * 0.35;

      // Am Bildrand verblassen
      float rand = smoothstep(-0.15, 0.08, sonne.x) * smoothstep(1.15, 0.92, sonne.x) * smoothstep(-0.15, 0.08, sonne.y) * smoothstep(1.15, 0.92, sonne.y);

      vec3 dazu = strahl * farbe + flareFarbe * farbe * sicht * rand;
      gl_FragColor = vec4(bild.rgb + dazu * staerke, bild.a);
    }
  `,
};

const _p = new THREE.Vector3(), _blick = new THREE.Vector3(), _r = new THREE.Vector3();

export class Sonnenlicht {
  constructor() {
    this.pass = new ShaderPass(SHADER);
    this.pass.enabled = false;
    this.wert = 0;
  }

  /** Sonnenposition auf dem Bildschirm berechnen. sonne: { richtung, farbe, staerke } oder null */
  aktualisieren(kamera, sonne, breite, hoehe, dt = 0.016) {
    const u = this.pass.uniforms;
    if (!sonne) { this.pass.enabled = false; return; }
    if (sonne.position) _p.copy(sonne.position);
    else _p.copy(sonne.richtung).normalize().multiplyScalar(1000).add(kamera.position);
    kamera.getWorldDirection(_blick);
    const vorn = _blick.dot(_r.copy(_p).sub(kamera.position).normalize());
    _p.project(kamera);
    u.sonne.value.set(_p.x * 0.5 + 0.5, _p.y * 0.5 + 0.5);
    u.seiten.value = breite / Math.max(1, hoehe);
    u.farbe.value.set(sonne.farbe ?? "#ffe0b0");
    // Nur wenn die Sonne vor der Kamera steht; weich ein- und ausblenden
    const imBild = u.sonne.value.x > -0.45 && u.sonne.value.x < 1.45 && u.sonne.value.y > -0.45 && u.sonne.value.y < 1.45;
    const ziel = vorn > 0.05 && imBild ? (sonne.staerke ?? 1) : 0;
    this.wert += (ziel - this.wert) * Math.min(1, dt * 4);
    u.staerke.value = this.wert;
    this.pass.enabled = this.wert > 0.002;
  }
}
