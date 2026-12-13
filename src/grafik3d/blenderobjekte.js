// Objekte aus Blender (tools/blender/objekte.py): Geometrie mit eingebackener Umgebungsverschattung
// in den Vertexfarben. Ein gemeinsames Material für alle – feststehende Objekte fasst das Spiel später
// ohnehin zu wenigen Zeichenaufrufen zusammen (zusammenfassen.js).

import * as THREE from "../../vendor/three.module.min.js";
import { OBJEKTE } from "./objekte_daten.js";
import { detailAuflegen } from "./oberflaechen.js";

const cache = new Map();
const ausBase64 = (b64, Typ) => { const roh = atob(b64); const u8 = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) u8[i] = roh.charCodeAt(i); return new Typ(u8.buffer); };
export const OBJEKT_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25 });

function geometrie(name) {
  if (!cache.has(name)) {
    const o = OBJEKTE[name];
    if (!o) throw new Error(`Blender-Objekt fehlt: ${name}`);
    const g = new THREE.BufferGeometry();
    const roh = ausBase64(o.pos, Int16Array);
    const pos = new Float32Array(roh.length);
    for (let i = 0; i < roh.length; i++) pos[i] = roh[i] / o.skala;
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(ausBase64(o.nor, Int8Array), 3, true));
    g.setAttribute("color", new THREE.BufferAttribute(ausBase64(o.farbe, Uint8Array), 3, true));
    g.setIndex(new THREE.BufferAttribute(ausBase64(o.index, Uint16Array), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    cache.set(name, g);
  }
  return cache.get(name);
}

// Varianten mit Oberflächen-Details (oberflaechen.js), etwa abgenutztes Metall
const mitDetails = new Map();
function material(oberflaeche) {
  if (!oberflaeche) return OBJEKT_MAT;
  if (!mitDetails.has(oberflaeche)) mitDetails.set(oberflaeche, detailAuflegen(OBJEKT_MAT.clone(), oberflaeche));
  return mitDetails.get(oberflaeche);
}

/** Ein Blender-Objekt als Mesh (Ursprung wie im Skript: Mitte unten, Blick nach +z). */
export function blenderObjekt(name, { schatten = true, oberflaeche = null } = {}) {
  const m = new THREE.Mesh(geometrie(name), material(oberflaeche));
  m.castShadow = schatten;
  m.receiveShadow = true;
  return m;
}
