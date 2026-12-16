// KASI – die Roboterkatze. Ein Geschenk aus dem Flurfunk-Projekt (Dezember 2026).
// Laufzeit: Skelett aus robokatze_daten.js, Haltungen und Verhalten wie die Schulkatze Minka in Flurfunk,
// dazu der Sprechmodus: Wer KASI anspricht, bekommt eine Salve Grammatik-Fachbegriffe in zufälliger Reihenfolge.
//
// Benutzung (Beispiel):
//   import { Robokatze } from "./robokatze.js";
//   const kasi = new Robokatze({ x, z, istFrei: (x, z) => begehbar(x, z) });
//   szene.add(kasi.gruppe);
//   // je Bild:  kasi.update(dt, spielerPosition /* THREE.Vector3 */);
//   // Interaktion: if (kasi.kannAngesprochenWerden(spielerPosition)) text = kasi.ansprechen();

import * as THREE from "../../vendor/three.module.min.js";
import { ROBOKATZE } from "./robokatze_daten.js";

/* ---------- Grammatik-Fachbegriffe (Deutsch) ---------- */
export const GRAMMATIK = [
  // Wortarten
  "Nomen", "Substantiv", "Verb", "Adjektiv", "Adverb", "Artikel", "Pronomen", "Personalpronomen", "Possessivpronomen",
  "Demonstrativpronomen", "Relativpronomen", "Reflexivpronomen", "Interrogativpronomen", "Indefinitpronomen", "Präposition",
  "Konjunktion", "Subjunktion", "Interjektion", "Numerale", "Partikel", "Modalpartikel", "Negationspartikel", "Hilfsverb",
  "Modalverb", "Vollverb", "Kopulaverb", "Funktionsverbgefüge",
  // Flexion
  "Kasus", "Nominativ", "Genitiv", "Dativ", "Akkusativ", "Numerus", "Singular", "Plural", "Genus", "Maskulinum", "Femininum",
  "Neutrum", "Deklination", "Konjugation", "Kongruenz", "Rektion", "Valenz", "Komparation", "Positiv", "Komparativ", "Superlativ",
  "starke Flexion", "schwache Flexion", "Ablaut", "Umlaut", "Stammvokal", "Personalendung",
  // Verb
  "Tempus", "Präsens", "Präteritum", "Perfekt", "Plusquamperfekt", "Futur I", "Futur II", "Modus", "Indikativ", "Konjunktiv I",
  "Konjunktiv II", "Imperativ", "Genus Verbi", "Aktiv", "Passiv", "Vorgangspassiv", "Zustandspassiv", "Infinitiv", "Partizip I",
  "Partizip II", "finites Verb", "infinites Verb", "trennbares Verb", "reflexives Verb", "transitives Verb", "intransitives Verb",
  // Satzglieder
  "Satzglied", "Subjekt", "Prädikat", "Objekt", "Akkusativobjekt", "Dativobjekt", "Genitivobjekt", "Präpositionalobjekt",
  "Adverbiale", "Temporaladverbiale", "Lokaladverbiale", "Kausaladverbiale", "Modaladverbiale", "Finaladverbiale",
  "Konzessivadverbiale", "Attribut", "Apposition", "Prädikativ", "Satzgliedteil",
  // Proben
  "Umstellprobe", "Ersatzprobe", "Weglassprobe", "Erweiterungsprobe", "Frageprobe",
  // Sätze
  "Hauptsatz", "Nebensatz", "Satzgefüge", "Satzreihe", "Relativsatz", "Konjunktionalsatz", "Infinitivgruppe", "Partizipgruppe",
  "Subjektsatz", "Objektsatz", "Adverbialsatz", "Attributsatz", "Konditionalsatz", "Kausalsatz", "Konzessivsatz", "Finalsatz",
  "Temporalsatz", "Konsekutivsatz", "Modalsatz", "Aussagesatz", "Fragesatz", "Ausrufesatz", "Aufforderungssatz", "Ellipse",
  "Parenthese", "Vorfeld", "Mittelfeld", "Nachfeld", "Satzklammer", "Verbzweitstellung", "Verbletztstellung", "Verberststellung",
  "indirekte Rede", "direkte Rede", "Redewiedergabe", "Tempusfolge",
  // Wortbildung
  "Morphem", "Lexem", "Wortstamm", "Präfix", "Suffix", "Affix", "Derivation", "Komposition", "Kompositum", "Fugenelement",
  "Konversion", "Nominalisierung", "Kurzwort", "Determinativkompositum",
  // Laut und Schrift
  "Phonem", "Graphem", "Silbe", "Diphthong", "Konsonant", "Vokal", "Auslautverhärtung", "Dehnungs-h", "Getrenntschreibung",
  "Zusammenschreibung", "Großschreibung", "Bindestrich", "Apostroph",
  // Zeichensetzung und Text
  "Komma", "Semikolon", "Doppelpunkt", "Gedankenstrich", "Anführungszeichen", "Einschub", "Aufzählung", "Konnektor",
  "Kohäsion", "Kohärenz", "Anapher", "Katapher",
];

const PIEP = ["Piep!", "Bzzzt.", "Piep piep!", "Brrrp!", "Klick.", "Dü-dü-dü!"];
/** Eine Salve Fachbegriffe in zufälliger Reihenfolge, z. B. „Piep! Plusquamperfekt, Adverb … Kasus! Numerus, Genus.“ */
export function grammatikSalve(anzahl = 9) {
  const pool = GRAMMATIK.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const trenner = [", ", ", ", " … ", "! ", ". "];
  let s = Math.random() < 0.6 ? PIEP[Math.floor(Math.random() * PIEP.length)] + " " : "";
  pool.slice(0, anzahl).forEach((w, i) => {
    s += (i && /[.!]\s$/.test(s) ? w.charAt(0).toUpperCase() + w.slice(1) : w);   // nach Punkt/Ausrufezeichen groß
    s += i < anzahl - 1 ? trenner[Math.floor(Math.random() * trenner.length)] : (Math.random() < 0.5 ? "!" : ".");
  });
  return s;
}

/* ---------- Geometrie aus den Daten ---------- */
const ausBase64 = (b64, Typ) => { const roh = atob(b64); const u8 = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) u8[i] = roh.charCodeAt(i); return new Typ(u8.buffer); };
function geometrie(d) {
  const g = new THREE.BufferGeometry(), roh = ausBase64(d.pos, Int16Array), pos = new Float32Array(roh.length);
  for (let i = 0; i < roh.length; i++) pos[i] = roh[i] / d.skala;
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(ausBase64(d.nor, Int8Array), 3, true));
  g.setAttribute("color", new THREE.BufferAttribute(ausBase64(d.farbe, Uint8Array), 3, true));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(ausBase64(d.knochen, Uint8Array), 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(ausBase64(d.gewicht, Uint8Array), 4, true));
  g.setIndex(new THREE.BufferAttribute(ausBase64(d.index, Uint16Array), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(-0.1, 0.25, 0), 0.75);   // auch für gestreckte und sitzende Haltungen
  return g;
}

/* ---------- Haltungen (1:1 aus Flurfunk, Minka) ----------
   Knochenwinkel [x, y, z] im Katzen-Rahmen (x vorn, y oben, z rechts):
   z > 0 hebt die Nase / schwingt das Bein nach vorn / senkt den Schwanz; y > 0 dreht nach links; x = Rollen. */
const RATE = { walk: 6, sit: 5, groom: 5, loaf: 3, sleep: 2, stretch: 3, talk: 6 };
function haltung(c, dt) {
  const T = {}, set = (n, x, y, z) => { T[n] = [x || 0, y || 0, z || 0]; }, ph = c.phase, t = c.t, m = c.mode, S = c.S;
  let lift = 0, bodyZ = 0;
  if (m === "walk") {
    const run = c.speed > 1.4, amp = Math.min(run ? 0.75 : 0.5, 0.22 + c.speed * 0.4);
    [["fl", 0], ["hr", 0.25], ["fr", 0.5], ["hl", 0.75]].forEach(([L, o]) => {
      const f = ph + o * 6.2832, sw = Math.sin(f), up = Math.max(0, Math.cos(f));
      if (L[0] === "f") { set(L + "1", 0, 0, amp * sw * 0.9); set(L + "2", 0, 0, -up * 0.75 * (amp / 0.5)); set(L + "3", 0, 0, up * 0.7); }
      else { set(L + "1", 0, 0, amp * sw * 0.8); set(L + "2", 0, 0, up * 0.55 * (amp / 0.5)); set(L + "3", 0, 0, -up * 0.55); }
    });
    set("chest", 0, Math.sin(ph) * 0.07, 0); set("hips", 0, -Math.sin(ph) * 0.07, 0); lift = -Math.abs(Math.sin(ph)) * 0.008 * S;
    set("neck", 0, 0, (run ? -0.1 : 0.12) + Math.sin(ph * 2) * 0.03); set("head", 0, 0, run ? 0.05 : -0.12);
    const up = run ? -0.25 : -0.85;
    for (let i = 1; i <= 5; i++) set("tail" + i, 0, Math.sin(ph * 0.5 - i * 0.8) * (run ? 0.1 : 0.16), i === 1 ? up : run ? 0.05 : [0, 0, 0.3, 0.35, 0.3, 0.25][i]);
  } else if (m === "sit" || m === "groom" || m === "talk") {
    bodyZ = 0.66; lift = -0.072 * S;
    set("fl1", 0, 0, -0.62); set("fr1", 0, 0, -0.62); set("fl3", 0, 0, 0.62); set("fr3", 0, 0, 0.62);
    set("hl1", 0, 0, 0.25); set("hr1", 0, 0, 0.25); set("hl2", 0, 0, -1.25); set("hr2", 0, 0, -1.25); set("hl3", 0, 0, 1.45); set("hr3", 0, 0, 1.45);
    set("neck", 0, 0, -0.38); set("head", 0, Math.sin(t * 0.37) * 0.3, -0.22 + Math.sin(t * 0.23) * 0.06);
    set("tail1", 0, 0.35, 0.75); set("tail2", 0, 0.55, 0.15); set("tail3", 0, 0.6, 0.05); set("tail4", 0, 0.55, 0); set("tail5", 0, 0.45 + Math.sin(t * 1.3) * 0.15, -0.1);
    if (m === "groom") {
      const lk = Math.sin(t * 9);
      set("fl1", 0, -0.1, 0.55); set("fl2", 0, 0, -1.9); set("fl3", 0, 0, -0.5);
      set("neck", 0, 0.3, -0.15); set("head", 0.15, 0.35, -0.55 + lk * 0.12);
    }
    if (m === "talk") {   // eifrig erklären: Kopf nickt und legt sich schief, Ohren zucken, Schwanz wedelt, eine Pfote gestikuliert
      set("head", Math.sin(t * 4.1) * 0.22, c.lookY * 0.7, 0.05 + Math.sin(t * 9) * 0.1);
      set("earL", Math.sin(t * 13) * 0.35, 0, 0); set("earR", Math.sin(t * 13 + 1.6) * 0.35, 0, 0);
      set("fl1", 0, 0, 0.35 + Math.sin(t * 6) * 0.25); set("fl2", 0, 0, -1.1); set("fl3", 0, 0, 0.4);
      for (let i = 2; i <= 5; i++) set("tail" + i, 0, 0.35 + Math.sin(t * 7 - i) * 0.3, 0.1);
    }
  } else if (m === "loaf" || m === "sleep") {
    lift = -0.112 * S; const br = Math.sin(t * (m === "sleep" ? 1.6 : 2.4)) * 0.004;
    set("fl1", 0, 0, -1.4); set("fr1", 0, 0, -1.4); set("fl2", 0, 0, 2.5); set("fr2", 0, 0, 2.5); set("fl3", 0, 0, 0.3); set("fr3", 0, 0, 0.3);
    set("hl1", 0, 0, 1.2); set("hr1", 0, 0, 1.2); set("hl2", 0, 0, -2.1); set("hr2", 0, 0, -2.1); set("hl3", 0, 0, 0.9); set("hr3", 0, 0, 0.9);
    set("chest", 0, 0, br); set("neck", 0, 0, 0.05); set("head", 0, Math.sin(t * 0.3) * 0.35, -0.1);
    set("tail1", 0, 0.3, 0.3); set("tail2", 0, 0.55, 0); set("tail3", 0, 0.55, 0); set("tail4", 0, 0.5, 0); set("tail5", 0, 0.45, 0);
    if (m === "sleep") { set("chest", 0, 0.38, br); set("hips", 0, -0.38, 0); set("neck", 0.15, 0.75, -0.22); set("head", 0.55, 0.6, 0.02); for (let i = 2; i <= 5; i++) set("tail" + i, 0, 0.62, 0); }
  } else if (m === "stretch") {
    const k = Math.min(1, t / 0.6) * Math.min(1, Math.max(0, (2.6 - t) / 0.6));
    bodyZ = -0.33 * k; lift = -0.015 * k * S;
    set("fl1", 0, 0, 1.25 * k); set("fr1", 0, 0, 1.25 * k); set("fl3", 0, 0, -0.3 * k); set("fr3", 0, 0, -0.3 * k);
    set("hl1", 0, 0, 0.33 * k); set("hr1", 0, 0, 0.33 * k); set("neck", 0, 0, 0.45 * k); set("head", 0, 0, -0.05);
    set("tail1", 0, 0, -1.0 * k); set("tail2", 0, 0, 0.2); set("tail3", 0, 0, 0.3);
  }
  // Blick zur Person, wenn jemand in der Nähe ist (nicht im Schlaf, nicht beim Putzen)
  if (m !== "sleep" && m !== "groom" && m !== "talk" && c.look > 0.01) {
    const h = T.head || [0, 0, 0], n = T.neck || [0, 0, 0];
    T.head = [h[0], h[1] * (1 - c.look) + c.lookY * 0.55 * c.look, h[2] + c.lookP * 0.5 * c.look]; T.neck = [n[0], n[1] * (1 - c.look) + c.lookY * 0.45 * c.look, n[2]];
  }
  if (c.ear > 0 && m !== "talk") { const e = Math.sin(c.ear * 40) * 0.5 * c.ear; set(c.earS ? "earL" : "earR", e, 0, 0); }
  T.body = [0, 0, bodyZ];
  const r = Math.min(1, dt * (RATE[m] || 5));
  for (const n in c.B) { const b = c.B[n], q = T[n] || [0, 0, 0]; b.rotation.x += (q[0] - b.rotation.x) * r; b.rotation.y += (q[1] - b.rotation.y) * r; b.rotation.z += (q[2] - b.rotation.z) * r; }
  c.lift += (lift - c.lift) * r;
}

/* ---------- Sprechblase (eigene, falls das Spiel keine eigene Anzeige nutzt) ---------- */
function blase() {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  sp.scale.set(1.3, 0.65, 1); sp.renderOrder = 20; sp.visible = false;
  const zeichnen = (text) => {
    const g = cv.getContext("2d"); g.clearRect(0, 0, 1024, 512);
    g.font = "600 44px sans-serif";
    const zeilen = []; let z = "";
    for (const w of text.split(" ")) { const t = z ? z + " " + w : w; if (g.measureText(t).width > 900 && z) { zeilen.push(z); z = w; } else z = t; }
    if (z) zeilen.push(z);
    const lh = 54, h = zeilen.length * lh + 40, top = 470 - h;
    g.fillStyle = "rgba(14,20,32,0.9)"; g.strokeStyle = "#38d0e0"; g.lineWidth = 6;
    g.beginPath(); g.roundRect(20, top, 984, h, 28); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(480, top + h); g.lineTo(512, 505); g.lineTo(544, top + h); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#e9f7fa"; g.textAlign = "center"; g.textBaseline = "middle";
    zeilen.forEach((t, i) => g.fillText(t, 512, top + 20 + lh / 2 + i * lh));
    tex.needsUpdate = true;
  };
  return { sp, zeichnen };
}

/* ---------- Die Katze ---------- */
export class Robokatze {
  /**
   * @param {object} o
   * @param {number} o.x, o.z      Startpunkt (Meter, Boden y = 0 oder o.y)
   * @param {(x:number,z:number)=>boolean} o.istFrei   begehbar? (Kollision der Station)
   * @param {()=>({x:number,z:number}|null)} [o.zufallsZiel]  eigenes Ziel-Würfeln; sonst zufällig im Umkreis o.radius um den Start
   * @param {boolean} [o.sprechblase=true]  eigene Sprechblase über dem Kopf zeigen
   * @param {AudioContext} [o.ton]  optional: kurze Pieptöne beim Sprechen
   */
  constructor({ x = 0, y = 0, z = 0, istFrei = () => true, zufallsZiel = null, radius = 6, sprechblase = true, ton = null } = {}) {
    const sk = ROBOKATZE.skelett, bones = sk.knochen.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), B = {};
    sk.knochen.forEach((n, i) => {
      const pv = sk.drehpunkte[i], pi = sk.eltern[i] ? sk.knochen.indexOf(sk.eltern[i]) : -1, pp = pi >= 0 ? sk.drehpunkte[pi] : [0, 0, 0];
      bones[i].position.set(pv[0] - pp[0], pv[1] - pp[1], pv[2] - pp[2]); if (pi >= 0) bones[pi].add(bones[i]); B[n] = bones[i];
    });
    this.matKoerper = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.2 });
    this.matLeucht = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const koerper = new THREE.Group(), skelett = new THREE.Skeleton(bones);
    koerper.add(bones[0]);
    const k = new THREE.SkinnedMesh(geometrie(ROBOKATZE.koerper), this.matKoerper), l = new THREE.SkinnedMesh(geometrie(ROBOKATZE.leucht), this.matLeucht);
    k.castShadow = true; k.receiveShadow = true; koerper.add(k, l); koerper.updateMatrixWorld(true); k.bind(skelett); l.bind(skelett);
    this.gruppe = new THREE.Group(); this.gruppe.add(koerper); this.gruppe.position.set(x, y, z); this.gruppe.name = "KASI";
    this.koerper = koerper; this.istFrei = istFrei; this.zufallsZiel = zufallsZiel; this.home = { x, z }; this.radius = radius; this.ton = ton;
    this.c = { B, S: 1.15, x, z, yaw: Math.random() * 6.28, tx: x, tz: z, mode: "sit", timer: 3, speed: 0, phase: 0, t: 0, lift: 0, ear: 0, earS: false, look: 0, lookY: 0, lookP: 0, ckT: 0, ckx: x, ckz: z, rede: 0 };
    if (sprechblase) { this.blase = blase(); this.blase.sp.position.set(0, 0.95, 0); this.gruppe.add(this.blase.sp); }
    this.text = "";
  }

  ziel() {
    if (this.zufallsZiel) { const p = this.zufallsZiel(); if (p) { this.c.tx = p.x; this.c.tz = p.z; return; } }
    for (let k = 0; k < 30; k++) {
      const a = Math.random() * 6.28, r = 1 + Math.random() * this.radius, x = this.home.x + Math.cos(a) * r, z = this.home.z + Math.sin(a) * r;
      if (this.istFrei(x, z)) { this.c.tx = x; this.c.tz = z; return; }
    }
  }
  /** Steckt sie fest (in einer Wand oder kommt nicht voran), springt sie an einen freien Platz. */
  losmachen() {
    const c = this.c;
    for (let k = 0; k < 60; k++) {
      const a = Math.random() * 6.28, r = Math.random() * this.radius, x = this.home.x + Math.cos(a) * r, z = this.home.z + Math.sin(a) * r;
      if (this.istFrei(x, z) && this.istFrei(x + 0.4, z) && this.istFrei(x - 0.4, z) && this.istFrei(x, z + 0.4) && this.istFrei(x, z - 0.4)) {
        c.x = c.tx = c.ckx = x; c.z = c.tz = c.ckz = z; break;
      }
    }
    c.mode = "sit"; c.timer = 2 + Math.random() * 3; c.speed = 0; c.ckT = 0;
  }

  kannAngesprochenWerden(spieler, abstand = 2.2) { return Math.hypot(spieler.x - this.c.x, spieler.z - this.c.z) < abstand; }

  /** Ansprechen: KASI setzt sich, schaut her und sprudelt Grammatikbegriffe hervor. Gibt den Text zurück. */
  ansprechen(anzahl = 8 + Math.floor(Math.random() * 5)) {
    const c = this.c; this.text = grammatikSalve(anzahl);
    c.mode = "talk"; c.t = 0; c.timer = 3.2 + this.text.length / 22; c.speed = 0;
    if (this.blase) { this.blase.zeichnen(this.text); this.blase.sp.visible = true; }
    if (this.ton) this.piepen(Math.min(14, 4 + Math.floor(this.text.length / 12)));
    return this.text;
  }
  piepen(n) {
    const a = this.ton, t0 = a.currentTime + 0.02;
    for (let i = 0; i < n; i++) {
      const o = a.createOscillator(), g = a.createGain(), t = t0 + i * 0.11;
      o.type = "square"; o.frequency.setValueAtTime(700 + Math.random() * 900, t); o.frequency.exponentialRampToValueAtTime(400 + Math.random() * 600, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.1);
    }
  }

  update(dt, spieler) {
    const c = this.c; if (dt <= 0) return;
    c.t += dt; c.timer -= dt; c.ear = Math.max(0, c.ear - dt * 2.5);
    if (c.ear <= 0 && Math.random() < dt * 0.25) { c.ear = 1; c.earS = Math.random() < 0.5; }
    if (c.timer <= 0) {
      const m = c.mode;
      if (m === "talk") { c.mode = "sit"; c.timer = 2 + Math.random() * 3; if (this.blase) this.blase.sp.visible = false; }
      else if (m === "loaf" || m === "sleep") { c.mode = "stretch"; c.t = 0; c.timer = 2.6; }
      else if (m !== "walk") { c.mode = "walk"; this.ziel(); }
    }
    c.ckT += dt;
    if (!this.istFrei(c.x, c.z)) this.losmachen();
    else if (c.ckT >= 1.4) { if (c.mode === "walk" && Math.hypot(c.x - c.ckx, c.z - c.ckz) < 0.2) this.losmachen(); c.ckT = 0; c.ckx = c.x; c.ckz = c.z; }
    let want = 0;
    if (c.mode === "walk") {
      const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz);
      if (d < 0.25) {
        const r = Math.random(); c.t = 0;
        if (r < 0.32) { c.mode = "sit"; c.timer = 4 + Math.random() * 6; } else if (r < 0.52) { c.mode = "groom"; c.timer = 4 + Math.random() * 5; }
        else if (r < 0.82) { c.mode = "loaf"; c.timer = 8 + Math.random() * 10; } else { c.mode = "sleep"; c.timer = 15 + Math.random() * 20; }
      } else {
        want = 0.65;
        const ty = Math.atan2(-dz, dx); let dy = ty - c.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
        c.yaw += Math.max(-dt * 4, Math.min(dt * 4, dy));
        if (Math.abs(dy) > 1.2) want *= 0.4;
        const nx = c.x + Math.cos(c.yaw) * c.speed * dt, nz = c.z - Math.sin(c.yaw) * c.speed * dt;
        if (this.istFrei(nx, nz)) { c.x = nx; c.z = nz; } else this.ziel();
      }
    }
    c.speed += (want - c.speed) * Math.min(1, dt * 4);
    c.phase += dt * (c.speed > 0.05 ? 3.2 + c.speed * 6.5 : 0);
    // Kopf folgt der Person in der Nähe; beim Sprechen dreht sich der ganze Körper langsam zu ihr
    if (spieler) {
      const vx = spieler.x - c.x, vz = spieler.z - c.z, dist = Math.hypot(vx, vz);
      let rel = Math.atan2(-vz, vx) - c.yaw; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
      if (c.mode === "talk") c.yaw += Math.max(-dt * 2, Math.min(dt * 2, rel * 0.6));
      const wantLook = dist < 5 && Math.abs(rel) < 2.0 ? 1 : 0;
      c.look += (wantLook - c.look) * Math.min(1, dt * 2); c.lookY = Math.max(-1.1, Math.min(1.1, rel));
      c.lookP = Math.max(-0.2, Math.min(0.6, Math.atan2((spieler.y || 1.6) - 0.35, dist) * 0.6));
    }
    haltung(c, dt);
    // Leuchten: ruhiges Atmen, beim Sprechen Flackern, im Schlaf gedimmt
    const puls = c.mode === "talk" ? 1.35 + 0.65 * Math.abs(Math.sin(c.t * 17)) * (0.6 + 0.4 * Math.sin(c.t * 5.3))
      : c.mode === "sleep" ? 0.35 + 0.15 * Math.sin(c.t * 1.6) : 1 + 0.15 * Math.sin(c.t * 2.2);
    this.matLeucht.color.setScalar(puls);
    this.gruppe.position.x = c.x; this.gruppe.position.z = c.z; this.koerper.position.y = c.lift; this.gruppe.rotation.y = c.yaw;
    if (this.blase) this.blase.sp.position.set(0, 0.95, 0);
  }
}
