// Kleinere Zwischensequenzen mit Kinobalken auf den echten Karten (je einmal pro Spielstand):
//
//   boss   Auftritt eines Endgegners, bevor man ihn zum ersten Mal anspricht: Die Kamera fährt auf ihn zu,
//          er bäumt sich auf, sein Name erscheint groß, dazu ein Störsignal voller Fehler aus seinem Bereich.
//   sieg   Nach dem Sieg: Der Gegner zerfällt, das Rauschen steigt vom Boden auf und verfliegt, eine helle Welle
//          läuft über das Land, die Station meldet sich – zuerst gestört, dann klar.
//
// Aufruf aus den Welten: await welt.film?.("boss", { id: "rauschkern" }) bzw. welt.film?.("sieg", { id: "kolonios" }).
// Die Kamera führt spiel.filmKarteZeigen(); die Spielfigur bleibt stehen.

import * as THREE from "../../vendor/three.module.min.js";
import { ton } from "../ton.js";
import { zustand, speichern } from "../zustand.js";
import { pause, bis, glatt, oberflaecheBauen } from "./anflug.js";
import { funkZeigen } from "./finale.js";

/** Die Endgegner: Karte, Name, Farbe, Störsignal (mit den typischen Fehlern ihres Bereichs). */
export const BOSSE = {
  rauschkern: {
    karte: "kolonios", name: "Rauschkern", unter: "Störsender auf dem Ausrufezeichen", farbe: "#ff5a3a",
    signal: "Wer braucht schon Kommas wenn man auch so versteht was gemeint ist",
    bereich: "Bereich Z · Zeichensetzung",
  },
  obliquus: {
    karte: "orthogon", name: "Obliquus", unter: "Der Verdreher der Normtafel", farbe: "#ffc43a",
    signal: "Ob man das oder dass schreibt, ist doch egal. Hauptsache, man weis ungefähr, was gemeint ist.",
    bereich: "Bereich R · Rechtschreibung",
    // Hände und Tafelsplitter schweben weit neben dem Kopf: Kamera auf Gesichtshöhe, mit Abstand
    kamera: { abstand: 8.5, hoehe: 2.6, blick: 4.1 },
  },
  malformis: {
    karte: "organon", name: "Malformis", unter: "Parasit am Herzen von Organon", farbe: "#c46aff",
    signal: "Wegen dem Herz bin ich hier. Die Formen gehört jetzt mir.",
    bereich: "Bereich Gr · Grammatik",
  },
  median: {
    karte: "echo", name: "MEDIAN", unter: "Die Stimme des Durchschnitts", farbe: "#ff3030",
    signal: "Ich habe alle eure Texte gelesen. Die meisten schreiben so, also das ist richtig.",
    bereich: "Alle Bereiche · R, Gr, Z, Sb",
    // Der Körper schwebt hoch über dem Boden, um ihn kreisen Platten und Wörter: Kamera weiter weg
    kamera: { abstand: 12.5, hoehe: 4.2, blick: 7 },
  },
};

/** Nach dem Sieg: die Station meldet sich (zuerst mit Fehlern aus dem Bereich der Welt). */
export const SIEGE = {
  kolonios: {
    boss: "rauschkern", kran: { hoch: 24, zurueck: 18 }, titel: "Kolonios-Gürtel", unter: "Funkkontakt zur Station wiederhergestellt",
    funk: {
      von: "Funkoffizier Tarek · Station Orthos",
      falsch: "Orthos an Kolonios: Wir empfangen Sie klar und deutlich Kade. Gut gemacht",
      richtig: "Orthos an Kolonios: Wir empfangen Sie klar und deutlich, Kade. Gut gemacht!",
      regel: "Zeichensetzung: Die Anrede wird mit Komma abgetrennt.",
    },
  },
  orthogon: {
    boss: "obliquus", kran: { hoch: 26, zurueck: 10 }, titel: "Orthogon", unter: "Die Normtafel sendet wieder",
    funk: {
      von: "Funkoffizier Tarek · Station Orthos",
      falsch: "Orthos an Orthogon: Ihr Signal ist wieder deutlig. Die Normtafel sendet fehlerfrei, dass freut uns sehr.",
      richtig: "Orthos an Orthogon: Ihr Signal ist wieder deutlich. Die Normtafel sendet fehlerfrei, das freut uns sehr.",
      regel: "Rechtschreibung: deutlich mit -lich; das als Pronomen (ersetzbar durch dies) mit s.",
    },
  },
  organon: {
    boss: "malformis", kran: { hoch: 5, zurueck: 7 }, titel: "Organon", unter: "Das Herz schlägt wieder gleichmäßig",
    funk: {
      von: "Funkoffizier Tarek · Station Orthos",
      falsch: "Orthos an Organon: Wir hören Sie wieder. Die Messwerte von Dr. Haddad kommt vollständig an.",
      richtig: "Orthos an Organon: Wir hören Sie wieder. Die Messwerte von Dr. Haddad kommen vollständig an.",
      regel: "Grammatik: Das Verb richtet sich nach dem Subjekt (die Messwerte → kommen).",
    },
  },
};

const gesehen = (schluessel) => Boolean(zustand.szenen?.[schluessel]);
function merken(schluessel) {
  zustand.szenen = { ...(zustand.szenen ?? {}), [schluessel]: true };
  speichern();
}

/** Mitte, Größe und Bodenhöhe eines Modells. */
function masse(modell) {
  const box = new THREE.Box3().setFromObject(modell);
  const mitte = box.getCenter(new THREE.Vector3());
  const groesse = box.getSize(new THREE.Vector3());
  // Radius aus der Höhe (Fangarme und Kabel machen die Box sonst riesig), begrenzt
  return { mitte, radius: Math.min(4.5, Math.max(1.2, groesse.y / 2)), boden: box.min.y, hoehe: groesse.y };
}

/** Waagrechte Richtung von a nach b (Einheitsvektor). */
function richtung(a, b) {
  const d = new THREE.Vector3(b.x - a.x, 0, b.z - a.z);
  return d.lengthSq() < 1e-4 ? new THREE.Vector3(0, 0, 1) : d.normalize();
}

/** Gemeinsamer Rahmen: Kinobalken, Überspringen, Aufräumen. */
async function rahmen(spiel, inhalt, art = {}) {
  const kamera = spiel.kamera;
  const fovVorher = kamera.fov;
  const zustandAb = { abbruch: false };
  const ui = oberflaecheBauen({ titel: "", unter: "", ...art }, () => { zustandAb.abbruch = true; });
  document.body.classList.add("kino", "film");
  const warten = async (sek) => {
    const ende = performance.now() + sek * 1000;
    await bis(() => zustandAb.abbruch || performance.now() >= ende);
    return !zustandAb.abbruch;
  };
  const aufraeumen = [];
  try {
    await inhalt({ ui, warten, aufraeumen, ab: zustandAb });
  } finally {
    for (const f of aufraeumen) { try { f(); } catch { /* egal */ } }
    if (zustandAb.abbruch) { spiel.blende.classList.add("an"); await pause(300); }
    spiel.filmKarteEnde();
    kamera.fov = fovVorher; kamera.updateProjectionMatrix();
    ui.titel(false);
    ui.entfernen();
    document.body.classList.remove("kino", "film");
    spiel.blende.classList.remove("an");
  }
}

// ---------- Auftritt eines Endgegners ----------

export async function bossAuftritt(spiel, { id } = {}) {
  const b = BOSSE[id];
  if (!b || gesehen(`boss_${id}`) || !spiel.karte) return;
  const obj = spiel.karte.objekte.find((o) => o.def?.id === id);
  if (!obj?.modell?.visible) return;
  merken(`boss_${id}`);
  const m = masse(obj.modell);
  const held = spiel.held.gruppe.position.clone();
  const d = richtung(m.mitte, held);
  const seite = new THREE.Vector3(d.z, 0, -d.x);
  const kam0 = spiel.kamera.position.clone();
  const blick0 = (spiel.blickPunkt ?? m.mitte).clone();
  const abstandFigur = Math.hypot(held.x - m.mitte.x, held.z - m.mitte.z);
  const nah = b.kamera?.abstand ?? Math.min(m.radius * 2.2 + 2.6, Math.max(3, abstandFigur * 0.85));
  const blickPunkt = b.kamera ? new THREE.Vector3(m.mitte.x, m.boden + b.kamera.blick, m.mitte.z) : m.mitte.clone().add(new THREE.Vector3(0, m.radius * 0.12, 0));
  // A endet über der Schulter der Figur (dort ist sicher Platz), leicht seitlich
  const zwischen = held.clone().addScaledVector(d, 1.6).addScaledVector(seite, 1.3).add(new THREE.Vector3(0, 2.6, 0));
  let ruckBis = 0;
  const wackel = new THREE.Vector3();

  await rahmen(spiel, async ({ ui, warten, aufraeumen }) => {
    const titel = document.createElement("div");
    titel.className = "film-boss kein-weltwort";
    titel.style.setProperty("--boss", b.farbe);
    titel.innerHTML = `<div class="film-boss-name"></div><div class="film-boss-unter"></div>`;
    titel.querySelector(".film-boss-name").textContent = b.name;
    titel.querySelector(".film-boss-unter").textContent = b.unter;
    ui.ebene.append(titel);
    ui.status(`⚠ Unbekanntes Signal · ${spiel.karte.def.name.split(" – ")[0]}`, true);
    ui.stoerung(0.06, 0.15);
    let funk = null;
    aufraeumen.push(() => funk?.weg());

    spiel.filmKarteZeigen(spiel.karte.id, (s) => {
      if (s < 1.8) {
        // A: Die Kamera löst sich von der Figur und fährt auf den Gegner zu
        const k = glatt(s / 1.8);
        return { pos: kam0.clone().lerp(zwischen, k), blick: blick0.clone().lerp(blickPunkt, k) };
      }
      // B: Schnitt – nah und leicht von unten, langsame Kreisfahrt
      const k = Math.min(1, (s - 1.8) / 6);
      const w = 0.5 + k * 0.3; // seitlich, damit die Figur nicht im Bild steht
      const r = new THREE.Vector3().addScaledVector(d, Math.cos(w)).addScaledVector(seite, Math.sin(w));
      const pos = m.mitte.clone().addScaledVector(r, nah * (1 - k * 0.12));
      pos.y = b.kamera ? m.boden + b.kamera.hoehe : Math.max(m.boden + 1.1, m.mitte.y - m.radius * 0.3);
      if (performance.now() < ruckBis) pos.add(wackel.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.35));
      return { pos, blick: blickPunkt.clone() };
    });

    if (!(await warten(1.8))) return;
    // Der Gegner bäumt sich auf
    ton("bossauftritt");
    ui.blitz("rgba(255,255,255,.35)");
    ruckBis = performance.now() + 700;
    spiel.karte.effekte.explosion?.(m.mitte.clone(), b.farbe, 70, Math.min(6, m.radius * 1.4));
    const s0 = obj.modell.scale.clone();
    const t0 = performance.now();
    const puls = () => {
      const k = (performance.now() - t0) / 900;
      if (k >= 1) { obj.modell.scale.copy(s0); return; }
      obj.modell.scale.copy(s0).multiplyScalar(1 + Math.sin(k * Math.PI) * 0.12);
      requestAnimationFrame(puls);
    };
    puls();
    obj.modell.userData.angriff?.();
    aufraeumen.push(() => obj.modell.scale.copy(s0));
    if (!(await warten(0.4))) return;
    titel.classList.add("an");
    if (!(await warten(1.6))) return;
    funk = funkZeigen(ui.ebene, { von: `⚠ Störsignal · ${b.name}`, falsch: b.signal, regel: `${b.bereich} · Die Fehler zeigen, womit du rechnen musst.` });
    if (!(await warten(4.6))) return;
    titel.classList.remove("an");
    funk.weg(); funk = null;
    await warten(0.5);
  }, { bedrohlich: true });
}

// ---------- Nach dem Sieg ----------

/** Rauschen als Wolke flackernder Punkte über dem Boden; steigt auf und verfliegt. */
function rauschwolke(mitte, radius) {
  const n = 900;
  const pos = new Float32Array(n * 3), farbe = new Float32Array(n * 3), tempo = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const w = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * radius;
    pos.set([mitte.x + Math.cos(w) * r, mitte.y + Math.random() * 14, mitte.z + Math.sin(w) * r], i * 3);
    const rot = Math.random() < 0.6;
    farbe.set(rot ? [1, 0.28, 0.2] : [0.95, 0.95, 1], i * 3);
    tempo[i] = 3 + Math.random() * 7;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(farbe, 3));
  const mat = new THREE.PointsMaterial({ size: 0.32, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const punkte = new THREE.Points(geo, mat);
  punkte.frustumCulled = false;
  return {
    punkte,
    takt(k, dt, aufsteigen) {
      const a = geo.attributes.position;
      for (let i = 0; i < n; i++) {
        const y = a.getY(i) + (aufsteigen ? tempo[i] * dt : 0);
        a.setXYZ(i, a.getX(i) + (Math.random() - 0.5) * 0.25, y, a.getZ(i) + (Math.random() - 0.5) * 0.25);
      }
      a.needsUpdate = true;
      mat.opacity = (0.55 + Math.random() * 0.4) * (1 - k);
      mat.size = 0.32 + Math.random() * 0.12;
    },
    entsorgen() { geo.dispose(); mat.dispose(); },
  };
}

/** Eine helle Welle als Ring über dem Boden. */
function bodenwelle(mitte) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 128), new THREE.MeshBasicMaterial({
    color: "#9ff0ff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.copy(mitte);
  ring.renderOrder = 4;
  return ring;
}

export async function bossSieg(spiel, { id } = {}) {
  const s = SIEGE[id];
  if (!s || gesehen(`sieg_${id}`) || !spiel.karte) return;
  const obj = spiel.karte.objekte.find((o) => o.def?.id === s.boss);
  if (!obj) return;
  merken(`sieg_${id}`);
  const m = masse(obj.modell);
  const held = spiel.held.gruppe.position.clone();
  const d = richtung(m.mitte, held);
  const boden = new THREE.Vector3(m.mitte.x, Math.min(m.boden, held.y) + 0.35, m.mitte.z);
  const abstandFigur = Math.hypot(held.x - m.mitte.x, held.z - m.mitte.z);
  const weit = Math.min(Math.max(6, m.radius * 2.2 + 3), abstandFigur + 2);
  const szene = spiel.karte.szene;
  const wolke = rauschwolke(boden, 26);
  const welle = bodenwelle(boden);
  szene.add(wolke.punkte, welle);

  await rahmen(spiel, async ({ ui, warten, aufraeumen }) => {
    aufraeumen.push(() => { szene.remove(wolke.punkte, welle); wolke.entsorgen(); welle.geometry.dispose(); welle.material.dispose(); spiel.filmTakt = null; });
    let funk = null;
    aufraeumen.push(() => funk?.weg());
    ui.status(`${s.titel} · Störquelle abgeschaltet`);
    ui.ort(s.titel, s.unter);
    let zeit = 0, aufsteigen = false, welleAb = Infinity;
    spiel.filmTakt = (dt) => {
      zeit += dt;
      const k = aufsteigen ? glatt((zeit - 2.2) / 3.2) : 0;
      wolke.takt(k, dt, aufsteigen);
      ui.stoerung(0.15 * (1 - k), 0);
      const w = (zeit - welleAb) / 3.4;
      welle.material.opacity = w > 0 && w < 1 ? (1 - w) * 0.9 : 0;
      if (w > 0) welle.scale.setScalar(1 + (1 - (1 - Math.min(1, w)) ** 2) * 95);
    };
    spiel.filmKarteZeigen(spiel.karte.id, (sek) => {
      // Kranfahrt: zuerst hinauf, dann zurück (so fährt die Kamera über Hindernisse hinweg)
      const hoch = glatt((sek - 2.0) / 3.4), zurueck = glatt((sek - 3.0) / 4.5);
      const k = hoch;
      return {
        pos: m.mitte.clone().addScaledVector(d, weit + zurueck * s.kran.zurueck).add(new THREE.Vector3(0, 1.5 + hoch * s.kran.hoch, 0)),
        blick: boden.clone().add(new THREE.Vector3(0, m.radius * 0.8 * (1 - k) + 1, 0)).addScaledVector(d, -k * Math.min(8, s.kran.hoch * 0.3)),
      };
    }, { direkt: false });
    if (!(await warten(2.2))) return;
    // Das Rauschen steigt auf, eine helle Welle läuft los
    aufsteigen = true;
    welleAb = zeit;
    ton("klarwelle");
    ui.blitz("rgba(170,240,255,.35)");
    if (!(await warten(0.8))) return;
    ui.titel(true);
    if (!(await warten(0.8))) return;
    funk = funkZeigen(ui.ebene, s.funk);
    ui.status(`${s.titel} · Funkkontakt zur Station Orthos`);
    await warten(5.6);
  }, { rauschen: true });
}
