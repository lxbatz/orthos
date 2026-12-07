// Feststehende Dinge zusammenfassen: Viele einzelne Teile (Mauern, Zäune, Felsen, Fackeln …) mit demselben
// Material werden zu einem großen Teil verschmolzen. Jedes Teil kostet sonst einen eigenen Zeichenaufruf –
// und für die Grafikkarte sind viele kleine Aufrufe teurer als wenige große.
//
// Sicherungen:
//   1. Probelauf: Was sich in den Animationen bewegt oder ein- und ausblendet, bleibt einzeln.
//   2. Ausnahmen: Interaktive Objekte, Figuren, durchsichtige Teile und Sonderfälle bleiben einzeln.
//   3. Wächter: Ändert sich ein zusammengefasstes Teil später doch (Eis taut, Festschmuck erscheint,
//      etwas wird verschoben oder ausgetauscht), kommt es sofort wieder als einzelnes Teil zurück.
//
// Die Originale bleiben in der Szene, werden aber über die Ebene (layers) nicht gezeichnet.
// So funktioniert aller übrige Code unverändert weiter.
//
// Kulisse wird zu Teilen direkt in der Szene zusammengefasst. In interaktiven Objekten (Tore, Stände, Portale …)
// werden nur Geschwister zusammengefasst; das neue Teil hängt dann am selben Elternteil und bewegt sich mit,
// wenn das Objekt verschoben, gedreht oder ausgeblendet wird. Anklicken funktioniert weiter (Treffer am Elternteil).

import * as THREE from "../../vendor/three.module.min.js";
import { mergeGeometries } from "../../vendor/three-addons/utils/BufferGeometryUtils.js";

const ZELLE = 24;              // Zusammengefasst wird je Material in Feldern von 24 × 24 m (sonst fehlt das Wegschneiden außerhalb des Bildes)
const MIN_TEILE = 2;           // Ein Verbund lohnt sich erst ab zwei Teilen
const PRUEF_JE_BILD = 250;     // so viele Originale prüft der Wächter pro Bild auf Verschiebung
const STANDARD_VOR_RENDER = THREE.Mesh.prototype.onBeforeRender;
const _pruef = new THREE.Matrix4();

function signatur(o) {
  const g = o.geometry;
  const attr = Object.keys(g.attributes).sort().map((n) => {
    const a = g.attributes[n];
    return `${n}:${a.itemSize}:${a.normalized ? 1 : 0}:${a.array.constructor.name}`;
  }).join(",");
  return `${o.material.uuid}|${g.index ? "i" : "n"}|${attr}|${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}|${o.frustumCulled ? 1 : 0}`;
}

function geeignet(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return false;
  if (Array.isArray(o.material) || !o.material || o.material.transparent) return false;
  if (o.userData.figur || o.userData.einzeln) return false;
  if (o.renderOrder !== 0 || o.layers.mask !== 1 || o.onBeforeRender !== STANDARD_VOR_RENDER) return false;
  const g = o.geometry;
  // Gruppen in der Form (z. B. bei Quadern) spielen bei nur einem Material keine Rolle
  if (!g?.attributes.position || Object.keys(g.morphAttributes).length) return false;
  if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
  if (g.attributes.position.count > 60000) return false;  // sehr große Teile bringen keinen Gewinn
  return true;
}

function sichtbarKette(o, bis = null) {
  for (let p = o; p && p !== bis; p = p.parent) if (!p.visible) return false;
  return true;
}

const _inv = new THREE.Matrix4();
/** Lage relativ zum Anker (Szene oder Elternteil im Objekt) */
function relativ(o, anker, ziel) {
  return anker.isScene ? ziel.copy(o.matrixWorld) : ziel.copy(_inv.copy(anker.matrixWorld).invert()).multiply(o.matrixWorld);
}

export class Zusammenfassung {
  /**
   * szene: die Szene der Karte
   * ausnahmen: { feste: Wurzeln, die ganz einzeln bleiben (Marker, Ring …), objekte: interaktive Objekte (nur Geschwister zusammenfassen) }
   * animationen: die Animationen der Karte (für den Probelauf)
   */
  constructor(szene, ausnahmen, animationen) {
    this.szene = szene;
    this.verbuende = [];
    this.mitglieder = [];        // { mesh, verbund, matrix, material, geometry }
    this.knoten = [];            // { obj, visible } – Originale und ihre Eltern, für den Sichtbarkeits-Wächter
    this.zeiger = 0;
    this.statistik = { kandidaten: 0, bewegt: 0, teile: 0, verbuende: 0, zurueck: 0, ms: 0 };
    const start = performance.now();
    this.bauen(ausnahmen, animationen);
    this.statistik.ms = Math.round(performance.now() - start);
  }

  bauen(ausnahmen, animationen) {
    const szene = this.szene;
    szene.updateMatrixWorld(true);
    const kandidaten = [];
    const anker = new Map();     // Teil → Anker (Szene oder Elternteil innerhalb eines Objekts)
    const sammeln = (o, inObjekt) => {
      if (ausnahmen.feste.has(o)) return;
      const objekt = inObjekt || ausnahmen.objekte.has(o);
      // In Objekten zählt nur die Sichtbarkeit bis zum Anker: Ist das ganze Objekt gerade ausgeblendet, verschwindet das Verbundteil mit ihm
      if (geeignet(o) && sichtbarKette(o, objekt ? o.parent : null)) { kandidaten.push(o); anker.set(o, objekt ? o.parent : szene); }
      for (const k of o.children) sammeln(k, objekt);
    };
    for (const k of szene.children) sammeln(k, false);

    // Zweiter möglicher Anker für Kulisse: die oberste Gruppe (z. B. eine schwebende Insel, die als Ganzes wippt)
    const oben = (o) => { let p = o; while (p.parent && p.parent !== szene) p = p.parent; return p; };
    const zweit = new Map();
    for (const o of kandidaten) if (anker.get(o) === szene && oben(o) !== o) zweit.set(o, oben(o));

    // Probelauf: Animationen zu verschiedenen Zeiten abspielen und sehen, was sich ändert
    const stand = (o, a) => ({ m: relativ(o, a, new THREE.Matrix4()), v: sichtbarKette(o, a), mat: o.material });
    const vorher = kandidaten.map((o) => stand(o, anker.get(o)));
    const vorher2 = new Map([...zweit].map(([o, a]) => [o, stand(o, a)]));
    const bewegt = new Set(), bewegt2 = new Set();
    const _m = new THREE.Matrix4();
    const anders = (o, a, v) => !relativ(o, a, _m).equals(v.m) || sichtbarKette(o, a) !== v.v || o.material !== v.mat;
    for (const t of [0.4, 1.3, 2.9, 6.1, 11.7, 23.3]) {
      for (const a of animationen) { try { a(t, 0.016); } catch { /* Probelauf: Fehler egal */ } }
      szene.updateMatrixWorld(true);
      kandidaten.forEach((o, i) => {
        if (!bewegt.has(o) && anders(o, anker.get(o), vorher[i])) bewegt.add(o);
        if (zweit.has(o) && !bewegt2.has(o) && anders(o, zweit.get(o), vorher2.get(o))) bewegt2.add(o);
      });
    }
    // Was sich nur mit seiner obersten Gruppe bewegt, wird innerhalb dieser Gruppe zusammengefasst
    for (const o of bewegt) {
      if (zweit.has(o) && !bewegt2.has(o)) { bewegt.delete(o); anker.set(o, zweit.get(o)); }
    }
    for (const a of animationen) { try { a(0, 0.016); } catch { /* egal */ } }
    szene.updateMatrixWorld(true);

    // Gruppieren: gleiches Material und gleicher Aufbau, im selben Feld
    const gruppen = new Map();
    const _p = new THREE.Vector3();
    for (const o of kandidaten) {
      const a = anker.get(o);
      if (bewegt.has(o) || !sichtbarKette(o, a.isScene ? null : a)) continue;
      const g = o.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      _p.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
      const feld = a.isScene ? `${Math.floor(_p.x / ZELLE)}:${Math.floor(_p.z / ZELLE)}` : a.uuid;
      const key = `${signatur(o)}|${feld}`;
      (gruppen.get(key) ?? gruppen.set(key, []).get(key)).push(o);
    }

    const knotenSet = new Set();
    for (const liste of gruppen.values()) {
      if (liste.length < MIN_TEILE) continue;
      const vorlage = liste[0];
      const a = anker.get(vorlage);
      const verbund = { teile: liste.slice(), mesh: null, vorlage, anker: a };
      if (!this.verbundBauen(verbund)) continue;
      this.verbuende.push(verbund);
      for (const o of liste) {
        o.layers.mask = 0;                      // Original nicht mehr zeichnen (auch nicht im Schatten)
        this.mitglieder.push({ mesh: o, verbund, matrix: relativ(o, a, new THREE.Matrix4()), material: o.material, geometry: o.geometry });
        for (let p = o; p && p !== a; p = p.parent) knotenSet.add(p);
      }
    }
    this.knoten = [...knotenSet].map((obj) => ({ obj, visible: obj.visible }));
    this.statistik.kandidaten = kandidaten.length;
    this.statistik.bewegt = bewegt.size;
    this.bewegt = bewegt;   // zur Fehlersuche
    this.statistik.teile = this.mitglieder.length;
    this.statistik.verbuende = this.verbuende.length;
  }

  /** Baut das zusammengefasste Mesh eines Verbunds (neu). */
  verbundBauen(verbund) {
    if (verbund.mesh) {
      verbund.mesh.removeFromParent();
      verbund.mesh.geometry.dispose();
      verbund.mesh = null;
    }
    if (!verbund.teile.length) return false;
    const geos = verbund.teile.map((o) => {
      const g = o.geometry.clone();
      g.clearGroups();
      for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal" && n !== "uv" && n !== "uv1" && n !== "uv2" && n !== "color" && n !== "tangent") g.deleteAttribute(n);
      g.applyMatrix4(relativ(o, verbund.anker, new THREE.Matrix4()));
      return g;
    });
    const geo = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!geo) return false;
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    const v = verbund.vorlage;
    const m = new THREE.Mesh(geo, v.material);
    m.name = "zusammengefasst";
    m.castShadow = v.castShadow;
    m.receiveShadow = v.receiveShadow;
    m.frustumCulled = v.frustumCulled;
    m.matrixAutoUpdate = false;
    m.userData.zusammengefasst = true;
    m.userData.schattenGeprueft = true;
    verbund.anker.add(m);
    m.updateMatrixWorld();
    verbund.mesh = m;
    return true;
  }

  /** Ein Teil kommt als einzelnes Mesh zurück (weil es sich geändert hat). */
  zurueck(eintrag) {
    if (eintrag.weg) return;
    eintrag.weg = true;
    const o = eintrag.mesh;
    o.layers.mask = 1;
    o.userData.einzeln = true;
    const v = eintrag.verbund;
    v.teile = v.teile.filter((t) => t !== o);
    if (v.vorlage === o && v.teile.length) v.vorlage = v.teile[0];
    if (v.teile.length < MIN_TEILE) {
      for (const t of v.teile) {
        const e = this.mitglieder.find((x) => x.mesh === t && !x.weg);
        if (e) { e.weg = true; t.layers.mask = 1; }
      }
      v.teile = [];
    }
    this.verbundBauen(v);
    this.statistik.zurueck++;
  }

  /** Jedes Bild: Hat sich etwas geändert, das zusammengefasst ist? */
  bild() {
    if (!this.mitglieder.length) return;
    // Sichtbarkeit (auch der Eltern) – billig, daher in jedem Bild
    let geaendert = null;
    for (const k of this.knoten) {
      if (k.obj.visible !== k.visible) { k.visible = k.obj.visible; (geaendert ??= new Set()).add(k.obj); }
    }
    if (geaendert) {
      for (const e of this.mitglieder) {
        if (e.weg) continue;
        for (let p = e.mesh; p && p !== e.verbund.anker; p = p.parent) if (geaendert.has(p)) { this.zurueck(e); break; }
      }
    }
    // Lage, Material, Form, Herauslösen aus der Szene – reihum ein Teil der Originale
    const n = this.mitglieder.length;
    for (let i = 0; i < Math.min(PRUEF_JE_BILD, n); i++) {
      const e = this.mitglieder[this.zeiger = (this.zeiger + 1) % n];
      if (e.weg) continue;
      const o = e.mesh;
      if (o.material !== e.material || o.geometry !== e.geometry || o.layers.mask !== 0 || !this.unterAnker(o, e.verbund.anker)
        || !relativ(o, e.verbund.anker, _pruef).equals(e.matrix)) this.zurueck(e);
    }
  }

  /** Hängt das Teil noch (über seine Eltern) am Anker und der Anker in der Szene? */
  unterAnker(o, anker) {
    let p = o, drin = false;
    while (p.parent) { p = p.parent; if (p === anker) drin = true; }
    return (drin || anker === o) && p === this.szene;
  }
}
