// Wer wirft einen Schatten? Der Schatten ist ein zweites Rendern aller Schattenwerfer –
// deshalb werfen nur Dinge einen Schatten, bei denen man es auch sieht.
//   - Kleine Teile (Hände, Krallen, Knöpfe, Kleinkram unter ca. 12 cm) werfen nie einen Schatten.
//   - Figuren werfen ihren Schatten nur in der Nähe der Kamera. Große Figuren (Bosse) immer.

import * as THREE from "../../vendor/three.module.min.js";

const KLEIN = 0.12;          // Radius der Hüllkugel in Metern
const NAH = 28;              // Figuren weiter weg als das werfen keinen Schatten
const GROSS = 4;             // Figuren, die größer sind als das, werfen immer einen Schatten
const TAKT = 10;             // nur jedes 10. Bild prüfen

const _kugel = new THREE.Sphere(), _box = new THREE.Box3(), _groesse = new THREE.Vector3(), _pos = new THREE.Vector3();

export class Schattenwerfer {
  constructor() { this.szene = null; this.anzahl = -1; this.figuren = []; this.bildNr = 0; }

  /** Einmal nach dem Bau oder wenn neue Dinge in die Szene kommen. */
  ordnen(szene) {
    this.szene = szene;
    this.anzahl = szene.children.length;
    this.figuren = [];
    szene.updateMatrixWorld(true);
    for (const wurzel of szene.children) {
      const meshes = [];
      let figur = false;
      wurzel.traverse((o) => {
        if (!o.isMesh || !o.castShadow || o.isInstancedMesh) return;
        if (o.userData.schattenGeprueft) { if (o.userData.figur) { figur = true; meshes.push(o); } return; }
        o.userData.schattenGeprueft = true;
        const g = o.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        _kugel.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
        if (_kugel.radius < KLEIN) { o.castShadow = false; return; }
        if (o.userData.figur) { figur = true; meshes.push(o); }
      });
      if (!figur || !meshes.length) continue;
      _box.setFromObject(wurzel).getSize(_groesse);
      if (Math.max(_groesse.x, _groesse.y, _groesse.z) > GROSS) continue;
      this.figuren.push({ wurzel, meshes, an: true });
    }
  }

  /** Jedes Bild aufrufen. */
  bild(szene, kamera) {
    if (szene !== this.szene || szene.children.length !== this.anzahl) this.ordnen(szene);
    if (++this.bildNr % TAKT) return;
    for (const f of this.figuren) {
      f.wurzel.getWorldPosition(_pos);
      const an = _pos.distanceTo(kamera.position) < NAH;
      if (an === f.an) continue;
      f.an = an;
      for (const m of f.meshes) m.castShadow = an;
    }
  }
}
