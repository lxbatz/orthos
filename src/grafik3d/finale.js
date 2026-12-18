// Finale: Nach dem Bericht bei Vega (echo_bericht) verstummt das Rauschen im ganzen System.
//
// Ablauf (etwa zwei Minuten, mit „Überspringen“ jederzeit abzubrechen, bei Vega noch einmal anzusehen):
//   1. Echo        MEDIANs roter Strahl erlischt, die Leiterbahnen werden ruhig cyan, eine helle Welle läuft los
//   2. Organon     die Welle erreicht den lebenden Planeten, sein Herzschlag wird ruhig
//   3. Orthogon    über dem Lager am Tempel (echte Karte)
//   4. Kolonios    über der Relaisstation im Gürtel (echte Karte)
//   5. Station     das Kommandodeck feiert, danach stellt die Kamera die Crew vor (in ihren Grundhaltungen)
//   6. Abspann     Namen aller Figuren und die Musik, zum Schluss das Abzeichen: „Prüfen musst du selbst.“
// Zu jeder Welt kommt ein Funkspruch herein: zuerst gestört und voller typischer Fehler, dann klar und korrigiert.
// Die korrigierten Stellen leuchten kurz auf – das ist das Spiel in einem Bild.

import * as THREE from "../../vendor/three.module.min.js";
import { textur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { ton } from "../ton.js";
import { musik } from "../musik.js";
import { zustand } from "../zustand.js";
import { pause, bis, glatt, leinwand, hof, orthosPlanet, organonPlanet, echoMond, oberflaecheBauen } from "./anflug.js";

/** Funksprüche: falsch (wie sie im Rauschen ankamen) und richtig. Jede Welt trägt ihren Fehlerbereich. */
export const FUNKSPRUECHE = {
  echo: {
    von: "LOT-4 · Funkarchiv Echo",
    falsch: "Archiv Echo an alle Stationen: Der Filter abgeschaltet ist. Ab jetzt wird nur markiert, und dann Menschen entscheiden.",
    richtig: "Archiv Echo an alle Stationen: Der Filter ist abgeschaltet. Ab jetzt wird nur markiert, und dann entscheiden Menschen.",
    regel: "Satzbau: Im Hauptsatz steht das Verb an zweiter Stelle.",
  },
  organon: {
    von: "Dr. Selma Haddad · Organon",
    falsch: "Organon an Orthos: Wegen dem Signal war das Herz krank. Jetzt schlägt es wieder ruhig, und die Wucherungen bildet sich zurück.",
    richtig: "Organon an Orthos: Wegen des Signals war das Herz krank. Jetzt schlägt es wieder ruhig, und die Wucherungen bilden sich zurück.",
    regel: "Grammatik: wegen + Genitiv, das Verb richtet sich nach dem Subjekt.",
  },
  orthogon: {
    von: "Dr. Mira Castell · Orthogon",
    falsch: "Tempel Orthogon an Orthos: Die steine stehen still. Die Normtafel ist wieder lessbar, und jede Inschrift ist volständig.",
    richtig: "Tempel Orthogon an Orthos: Die Steine stehen still. Die Normtafel ist wieder lesbar, und jede Inschrift ist vollständig.",
    regel: "Rechtschreibung: Nomen schreibt man groß; lesbar kommt von lesen, vollständig von voll.",
  },
  kolonios: {
    von: "Funkerin Kade · Kolonios-Gürtel",
    falsch: "Relais Kolonios an Orthos: Alle Kanäle sind klar. Okafor lässt ausrichten das er nie wieder ohne Komma funkt.",
    richtig: "Relais Kolonios an Orthos: Alle Kanäle sind klar. Okafor lässt ausrichten, dass er nie wieder ohne Komma funkt.",
    regel: "Zeichensetzung: Komma vor dem Nebensatz, die Konjunktion dass mit ss.",
  },
  station: {
    von: "Funkoffizier Tarek · Station Orthos",
    falsch: "Orthos an alle Empfang klar. Danke Crew!",
    richtig: "Orthos an alle: Empfang klar. Danke, Crew!",
    regel: "Zeichensetzung: Der Doppelpunkt kündigt die Nachricht an, die Anrede steht mit Komma.",
  },
};

/** Die Crew auf dem Kommandodeck, in dieser Reihenfolge vorgestellt (id der Karte, Name, Aufgabe). */
const CREW = [
  ["vega", "Kommandantin Vega", "Kommando"],
  ["tarek", "Funkoffizier Tarek", "Funk und Logbuch"],
  ["lind", "Dr. Yara Lind", "Sprachlabor"],
  ["falk", "Navigator Falk", "Navigation"],
  ["brandt", "Chefingenieurin Brandt", "Technik"],
  ["osei", "Kommunikationsoffizierin Osei", "Kommunikation"],
  ["diallo", "Logistikoffizier Diallo", "Logistik"],
];

/** Abspann: alle Figuren nach Welten, dazu die Musik (siehe Sound/README.md). */
const ABSPANN = [
  ["Station Orthos", ["Kommandantin Vega", "Funkoffizier Tarek", "Dr. Yara Lind", "Navigator Falk", "Chefingenieurin Brandt", "Kommunikationsoffizierin Osei", "Logistikoffizier Diallo"]],
  ["Kolonios-Gürtel", ["Pilotin Ilka Moreno", "Vorarbeiter Bram Okafor", "Sicherheitschefin Runa Ilves", "Dr. Sorell", "Funkerin Kade"]],
  ["Orthogon", ["Dr. Mira Castell", "LOT-4", "Ingenieur Paulsen", "Kuratorin Nakamura"]],
  ["Organon", ["Dr. Selma Haddad", "Dr. Tomasz Wilk", "Ines Carvalho", "Dr. Linnea Berg", "Praktikant Olsen", "VITA"]],
  ["Das Rauschen", ["der Rauschkern", "Obliquus", "Malformis", "MEDIAN – jetzt im Prüfmodus"]],
];
const MUSIK = [
  ["Enchanted Tiki 86", "cynicmusic"],
  ["Woobly Sci Fi Melody With Shield Array", "Tozan"],
  ["Unstable Field", "Centurion_of_war"],
  ["Galactic Temple", "yd"],
  ["Tragic ambient main menu", "Brandon Morris"],
  ["Dark Intro", "Nikke"],
  ["Fast fight / battle music", "Ville Nousiainen"],
  ["Chase", "Adiutorium"],
  ["Observing The Star", "yd"],
  ["Victory", "celestialghost8"],
  ["Mega Drive Victory Jingle", "Spring Spring"],
];

// ---------- Funksprüche: gestört, dann korrigiert ----------

/** Welche Wörter von richtig fehlen in falsch? (längste gemeinsame Teilfolge der Wörter) */
export function korrigierteWoerter(falsch, richtig) {
  const a = falsch.split(" "), b = richtig.split(" ");
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const neu = new Set();
  let i = 0, j = 0;
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) { i++; j++; }
    else if (i < a.length && L[i + 1][j] >= L[i][j + 1]) i++;
    else { neu.add(j); j++; }
  }
  return { woerter: b, neu };
}

/** Funkspruch-Karte: f = { von, falsch, richtig, regel }. Ohne richtig bleibt er gestört (Störsignal eines Gegners). */
export function funkZeigen(ebene, f) {
  const karte = document.createElement("div");
  karte.className = "film-funk kein-weltwort";
  karte.innerHTML = `<div class="film-funk-kopf"><span class="film-funk-symbol" aria-hidden="true"></span><span class="film-funk-von"></span></div>
    <p class="film-funk-text gestoert"></p><div class="film-funk-fuss"></div>`;
  karte.querySelector(".film-funk-von").textContent = f.von;
  const text = karte.querySelector(".film-funk-text");
  ebene.append(karte);
  requestAnimationFrame(() => karte.classList.add("an"));
  ton("funk");
  const ZEICHEN = "▓▒░#%&/|<>~";
  const flimmern = setInterval(() => {
    text.textContent = [...f.falsch].map((z, i) => (/\S/.test(z) && Math.random() < 0.09 + 0.06 * Math.sin(i) ? ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)] : z)).join("");
  }, 70);
  if (!f.richtig) {
    karte.classList.add("feindlich");
    karte.querySelector(".film-funk-fuss").textContent = f.regel ?? "";
    return { weg() { clearInterval(flimmern); karte.classList.remove("an"); setTimeout(() => karte.remove(), 700); } };
  }
  let klarUhr = setTimeout(() => {
    clearInterval(flimmern);
    const { woerter, neu } = korrigierteWoerter(f.falsch, f.richtig);
    text.classList.remove("gestoert");
    text.textContent = "";
    woerter.forEach((w, i) => {
      if (i) text.append(" ");
      if (neu.has(i)) { const m = document.createElement("mark"); m.textContent = w; text.append(m); } else text.append(w);
    });
    karte.querySelector(".film-funk-fuss").textContent = `✓ ${f.regel ?? "korrigiert"}`;
    karte.classList.add("klar");
    ton("richtig");
  }, 1500);
  return {
    weg() {
      clearInterval(flimmern); clearTimeout(klarUhr); klarUhr = null;
      karte.classList.remove("an");
      setTimeout(() => karte.remove(), 700);
    },
  };
}

// ---------- Weltraum: Echo, Organon und der Ringplanet für den Abspann ----------

function ringTextur() {
  const [c, x] = leinwand(512, 512);
  const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, "rgba(160,240,255,0)");
  g.addColorStop(0.78, "rgba(160,240,255,0)");
  g.addColorStop(0.9, "rgba(225,252,255,0.95)");
  g.addColorStop(0.95, "rgba(120,220,255,0.45)");
  g.addColorStop(1, "rgba(120,220,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return textur(c);
}

/** Kopie einer Mond-Textur: richtung "klar" färbt rote Leiterbahnen cyan, "rot" färbt cyane rot. */
function umfaerben(tex, richtung = "klar") {
  const quelle = tex.image;
  const [c, x] = leinwand(quelle.width, quelle.height);
  x.drawImage(quelle, 0, 0);
  const bild = x.getImageData(0, 0, c.width, c.height), d = bild.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (richtung === "klar" && r > 110 && r > g * 1.8 && r > b * 1.8) { d[i] = r * 0.3; d[i + 1] = r * 0.88; d[i + 2] = r; }
    if (richtung === "rot" && b > 110 && b > r * 1.5) { d[i] = b; d[i + 1] = b * 0.24; d[i + 2] = b * 0.2; }
  }
  x.putImageData(bild, 0, 0);
  const neu = textur(c);
  neu.colorSpace = tex.colorSpace;
  return neu;
}

function welleBauen() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTextur(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
  s.renderOrder = 5;
  s.visible = false;
  return s;
}

/** Läuft die Welle: k von 0 bis 1 über die Zeit [von, bis], Radius von r0 bis r1. */
function welleSetzen(w, z, von, bis_, r0, r1) {
  const k = (z - von) / (bis_ - von);
  w.visible = k > 0 && k < 1;
  if (!w.visible) return 0;
  const r = r0 + (r1 - r0) * (1 - (1 - k) ** 2);
  w.scale.setScalar(r * 2);
  w.material.opacity = Math.min(1, k * 6) * (1 - k) ** 0.7;
  return r;
}

function raumBauen() {
  const szene = new THREE.Scene();
  szene.background = new THREE.Color("#010205");
  const n = 3000, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = hash(i, 1, 23) * 2 - 1, w = hash(i, 2, 23) * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(w) * s * 5200, u * 5200, Math.sin(w) * s * 5200], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sterne = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 1.6, sizeAttenuation: false, fog: false }));
  szene.add(sterne);
  szene.add(new THREE.AmbientLight("#6878a0", 0.55));
  const sonneL = new THREE.DirectionalLight("#fff1dc", 2.4);
  sonneL.position.set(-400, 220, 260);
  szene.add(sonneL);
  const sonne = { position: new THREE.Vector3(-3400, 1700, 2100) };
  const scheibe = hof(90, "rgba(255,244,220,1)");
  scheibe.position.copy(sonne.position).multiplyScalar(0.8);
  szene.add(scheibe);

  // Echo im Ursprung, der Ringplanet Orthos dahinter, Organon weit draußen
  const echo = echoMond(230);
  const ruhig = hof(230, "rgba(90,220,255,0.55)");
  ruhig.material.opacity = 0;
  echo.gruppe.add(ruhig);
  const orthos = orthosPlanet(520);
  orthos.gruppe.position.set(1700, 520, -2900);
  echo.planet.material.color.setScalar(2.4); // im Finale freundlicher beleuchtet
  const klareKarten = { map: umfaerben(echo.planet.material.map), emissiveMap: umfaerben(echo.planet.material.emissiveMap) };
  // Zu Beginn ist MEDIAN noch aktiv: alle Leiterbahnen rot
  const roteKarten = { map: umfaerben(echo.planet.material.map, "rot"), emissiveMap: umfaerben(echo.planet.material.emissiveMap, "rot") };
  const urKarten = { map: echo.planet.material.map, emissiveMap: echo.planet.material.emissiveMap };
  Object.assign(echo.planet.material, roteKarten);
  urKarten.map.dispose(); urKarten.emissiveMap.dispose();
  const organon = organonPlanet(320);
  const ORG = new THREE.Vector3(6000, 0, 0);
  organon.gruppe.position.copy(ORG);
  szene.add(echo.gruppe, orthos.gruppe, organon.gruppe);
  const echoWelle = welleBauen(), orgWelle = welleBauen();
  szene.add(echoWelle, orgWelle);
  orgWelle.position.copy(ORG).add(new THREE.Vector3(0, 0, -500));

  const weiss = new THREE.Color("#ffffff"), cyan = new THREE.Color("#2fd8ff");
  const unruhig = new THREE.Color("#ff3048"), sanft = new THREE.Color("#ffb8c4");
  const kamBlick = new THREE.Vector3();
  const film = {
    szene, sonne, zeit: 0, schuss: "echo", welleVorbei: false,
    setzen(schuss) { film.schuss = schuss; film.zeit = 0; film.welleVorbei = false; },
    bild(dt, t, kamera) {
      const z = (film.zeit += dt);
      echo.planet.rotation.y = t * 0.01;
      organon.planet.rotation.y = t * 0.012;
      orthos.planet.rotation.y = t * 0.006;
      // Echo: roter Puls, dann Abschalten und ruhiges Cyan (im Abspann bleibt es ruhig)
      const ab = film.schuss === "echo" ? glatt((z - 2.0) / 1.0) : 1;
      const klar = film.schuss === "echo" ? glatt((z - 2.4) / 1.4) : 1;
      const puls = 0.5 + 0.5 * Math.sin(t * 2.6);
      echo.hof.material.opacity = (0.55 + puls * 0.45) * (1 - klar);
      ruhig.material.opacity = klar * (0.7 + 0.15 * Math.sin(t * 1.3));
      echo.strahl.visible = ab < 1;
      echo.strahl.scale.set(1, Math.max(0.001, 1 - ab), 1);
      echo.strahl.material.opacity = (0.35 + puls * 0.4) * (1 - ab) * (ab > 0 && hash(Math.floor(t * 24), 3, 1) > 0.5 ? 0.2 : 1);
      echo.quelle.material.opacity = 1 - ab;
      echo.planet.material.emissive.copy(weiss).lerp(cyan, klar * 0.5);
      if (klar > 0.5 && !film.umgefaerbt) {
        // Die roten Leiterbahnen werden cyan (verdeckt vom Aufleuchten der Welle)
        film.umgefaerbt = true;
        Object.assign(echo.planet.material, klareKarten);
        echo.planet.material.needsUpdate = true;
      }
      echo.planet.material.emissiveIntensity = 1.2 - klar * 0.3;
      if (z < 2.2 && film.schuss === "echo") echo.blitzen(t);
      else echo.blitzen(null); // keine Blitze mehr
      // Organon: unruhiger, schneller Herzschlag, dann ruhig
      const ruhe = film.schuss === "organon" ? glatt((z - 2.0) / 1.6) : 1;
      const rate = 1.55 - ruhe * 0.75;
      film.phase = (film.phase ?? 0) + dt * rate;
      const takt = film.phase % 1;
      const schlag = Math.exp(-((takt - 0.05) ** 2) / 0.002) + 0.6 * Math.exp(-((takt - 0.28) ** 2) / 0.002);
      organon.planet.scale.setScalar(1 + schlag * (0.016 - ruhe * 0.008));
      organon.planet.material.emissive.copy(unruhig).lerp(sanft, ruhe);
      organon.planet.material.emissiveIntensity = 1.15 - ruhe * 0.95;
      organon.hof.material.opacity = 0.7 + schlag * 0.3 * (1 - ruhe * 0.6);
      if (film.schuss === "organon" && Math.floor(film.phase) !== film.letzterSchlag) { film.letzterSchlag = Math.floor(film.phase); ton("herzschlag"); }

      // Kamera und Welle je nach Einstellung
      if (film.schuss === "echo") {
        const a = -0.28 + z * 0.022;
        kamera.position.set(Math.sin(a) * 760, 120 - z * 3, Math.cos(a) * 760);
        kamBlick.set(-150, 30, 0);
        kamera.fov = 50;
        const r = welleSetzen(echoWelle, z, 3.4, 6.6, 240, 2600);
        echoWelle.material.opacity *= glatt((780 - r) / 320); // kurz vor der Kamera ausblenden (dafür blitzt das Bild auf)
        if (r > 700 && !film.welleVorbei) film.welleVorbei = true;
        orgWelle.visible = false;
      } else if (film.schuss === "organon") {
        kamera.position.copy(ORG).add(new THREE.Vector3(-300 + z * 6, 90 - z * 2, 860 - z * 14));
        kamBlick.copy(ORG).add(new THREE.Vector3(170, 10, 0));
        kamera.fov = 50;
        welleSetzen(orgWelle, z, 1.2, 4.4, 280, 6000);
        echoWelle.visible = false;
      } else {
        // Abspann: langsame Fahrt am ruhigen Echo vorbei auf den Ringplaneten zu
        kamera.position.set(-760 + z * 4, 230 - z * 0.8, 1150 - z * 5);
        kamBlick.set(-380 - z * 2, 160, -1500);
        kamera.fov = 46;
        echoWelle.visible = orgWelle.visible = false;
      }
      kamera.updateProjectionMatrix();
      kamera.lookAt(kamBlick);
    },
    entsorgen() {
      szene.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [o.material].flat()) { if (!m) continue; m.map?.dispose?.(); m.emissiveMap?.dispose?.(); m.dispose?.(); }
      });
    },
  };
  return film;
}

// ---------- Einstellungen auf den echten Karten ----------

/** Position einer Figur der gerade gezeigten Karte (Füße) und ihre Blickrichtung. */
function figur(spiel, id) {
  const o = spiel.karte.objekte.find((x) => x.def?.id === id);
  if (!o) return null;
  return { pos: o.modell.position.clone(), dreh: o.modell.rotation.y, o };
}

/** Kreisfahrt um einen Punkt: Winkel a0 → a1 (0 = von Süden), Abstand r, Höhe h, Blick etwas über dem Punkt. */
function kreis(mitte, { r, h, a0, a1, dauer, blickY = 1.4, blickVersatz = new THREE.Vector3() }) {
  return (s) => {
    const k = Math.min(1, s / dauer);
    const a = a0 + (a1 - a0) * k;
    return {
      pos: mitte.clone().add(new THREE.Vector3(Math.sin(a) * r, h, Math.cos(a) * r)),
      blick: mitte.clone().add(new THREE.Vector3(0, blickY, 0)).add(blickVersatz),
    };
  };
}

/** Kamera vor einer Figur: Sie schaut in die Kamera, die Kamera fährt langsam heran. */
function vorstellen(f, dauer) {
  const vorn = new THREE.Vector3(Math.sin(f.dreh), 0, Math.cos(f.dreh));
  const seite = new THREE.Vector3(vorn.z, 0, -vorn.x);
  return (s) => {
    const k = Math.min(1, s / dauer);
    const abstand = 3.9 - k * 0.7;
    return {
      pos: f.pos.clone().addScaledVector(vorn, abstand).addScaledVector(seite, 0.9 - k * 0.3).add(new THREE.Vector3(0, 1.75 - k * 0.1, 0)),
      blick: f.pos.clone().add(new THREE.Vector3(0, 1.25, 0)).addScaledVector(seite, 0.25),
    };
  };
}

// ---------- Gesamtablauf ----------

/**
 * Spielt das Finale. spiel: die Spiel3D-Instanz. Die Spielfigur steht dabei auf der Station (bei Vega).
 * Liefert ein Versprechen, das nach dem Abspann (oder nach „Überspringen“) erfüllt ist.
 */
export async function finaleSpielen(spiel, daten = {}) {
  // daten.ab: erst ab diesem Abschnitt (für Tests): echo, organon, orthogon, kolonios, station, abspann
  const REIHE = ["echo", "organon", "orthogon", "kolonios", "station", "abspann"];
  const nur = (abschnitt) => REIHE.indexOf(abschnitt) >= Math.max(0, REIHE.indexOf(daten.ab));
  const kamera = spiel.kamera;
  const fovVorher = kamera.fov, fernVorher = kamera.far;
  let abbruch = false;
  const ui = oberflaecheBauen({ titel: "", unter: "" }, () => { abbruch = true; });
  ui.ebene.classList.add("finale");
  const warten = async (sek) => {
    const ende = performance.now() + sek * 1000;
    await bis(() => abbruch || performance.now() >= ende);
    return !abbruch;
  };
  const schwarz = async (an, ms = 450) => {
    spiel.blende.classList.toggle("an", an);
    await pause(ms);
  };
  let funk = null;
  const funkWeg = () => { funk?.weg(); funk = null; };
  const raum = raumBauen();
  spiel.finale = { raum, ui }; // für Tests

  document.body.classList.add("kino", "film");
  await schwarz(true);

  try {
    // 1. Echo
    if (nur("echo")) {
    kamera.far = 12000;
    raum.setzen("echo");
    spiel.film = raum;
    ui.status("Funkarchiv Echo · MEDIAN im Prüfmodus");
    ui.ort("Echo", "Das Rauschen verstummt");
    await schwarz(false, 200);
    const echoAblauf = async () => {
      if (!(await warten(1.0))) return;
      ui.titel(true);
      if (!(await warten(1.0))) return;
      ton("abschalten");
      if (!(await warten(1.4))) return;
      ton("klarwelle");
      await bis(() => abbruch || raum.welleVorbei);
      if (abbruch) return;
      ui.blitz("rgba(170,240,255,.55)");
      ui.status("Störsignal erloschen · Archiv sendet klar");
      if (!(await warten(0.4))) return;
      funk = funkZeigen(ui.ebene, FUNKSPRUECHE.echo);
      await warten(5.2);
    };
    await echoAblauf();
    }

    // 2. Organon
    if (!abbruch && nur("organon")) {
      kamera.far = 12000;
      spiel.film = raum;
      funkWeg(); ui.titel(false);
      await schwarz(true, 500);
      raum.setzen("organon");
      ui.status("Welle erreicht Organon");
      ui.ort("Organon", "Der Herzschlag wird ruhig");
      await schwarz(false, 200);
      await warten(0.8) && (ui.titel(true), true);
      if (await warten(0.4)) ton("klarwelle");
      if (await warten(1.9)) { funk = funkZeigen(ui.ebene, FUNKSPRUECHE.organon); ui.status("Organon · Lebenszeichen stabil"); }
      await warten(5.4);
    }

    // 3. und 4. Orthogon und Kolonios auf den echten Karten
    for (const [id, fig, titel, unter, status, fahrt] of [
      ["orthogon", "castell", "Orthogon", "Die Normtafel ist wieder lesbar", "Orthogon · Lager am Tempel",
        (f) => kreis(f.pos, { r: 9.5, h: 3.6, a0: 0.55, a1: 0.15, dauer: 8, blickY: 2.2, blickVersatz: new THREE.Vector3(-1.5, 0.6, -6) })],
      ["kolonios", "kade", "Kolonios-Gürtel", "Alle Kanäle klar", "Kolonios · Relaisstation auf dem Doppelpunkt",
        (f) => kreis(f.pos, { r: 8.5, h: 3.2, a0: -0.5, a1: -0.1, dauer: 8, blickY: 1.9, blickVersatz: new THREE.Vector3(0, 0.5, -3) })],
    ]) {
      if (abbruch) break;
      if (!nur(id)) continue;
      funkWeg(); ui.titel(false);
      await schwarz(true, 500);
      spiel.film = null;
      kamera.far = fernVorher; kamera.fov = fovVorher; kamera.updateProjectionMatrix();
      spiel.filmKarteZeigen(id, () => ({ pos: new THREE.Vector3(0, 50, 0), blick: new THREE.Vector3() }));
      const f = figur(spiel, fig);
      if (f) spiel.filmKarteZeigen(id, fahrt(f));
      ui.status(status);
      ui.ort(titel, unter);
      await pause(150);
      await schwarz(false, 200);
      await warten(0.8) && (ui.titel(true), true);
      if (await warten(0.6)) funk = funkZeigen(ui.ebene, FUNKSPRUECHE[id]);
      await warten(6.4);
    }

    // 5. Station: das Deck feiert, dann die Crew
    if (!abbruch && nur("station")) {
      funkWeg(); ui.titel(false);
      await schwarz(true, 500);
      musik("intro"); // die Musik vom Anfang: Der Kreis schließt sich
      const stationId = spiel.heimatKarte?.id ?? "station";
      const karte = spiel.karten[stationId] ??= spiel.karteBauen(stationId); // auf Tablets kann sie freigegeben sein
      const B = karte.raster[0].length * 2, T = karte.raster.length * 2;
      spiel.filmKarteZeigen(stationId, (s) => ({
        pos: new THREE.Vector3(B / 2 + Math.sin(s * 0.12) * 4, 9.5 - Math.min(s, 7) * 0.35, T / 2 + 15 - Math.min(s, 7) * 0.9),
        blick: new THREE.Vector3(B / 2, 4, T / 2 - 4),
      }));
      ui.status("Station Orthos · alle Kanäle offen");
      ui.ort("Station Orthos", "Funkstille beendet");
      await pause(150);
      await schwarz(false, 200);
      // kleines Feuerwerk unter dem Banner
      const fx = karte.effekte;
      const feuer = setInterval(() => {
        const farbe = ["#7ae4f4", "#ffd27a", "#ff8fb0", "#9dff9a"][Math.floor(Math.random() * 4)];
        fx.explosion?.(new THREE.Vector3(B / 2 + (Math.random() - 0.5) * 14, 4.2 + Math.random() * 1.2, T / 2 - 4 + (Math.random() - 0.5) * 3), farbe, 34, 2.4);
      }, 520);
      await warten(0.8) && (ui.titel(true), true);
      if (await warten(0.5)) funk = funkZeigen(ui.ebene, FUNKSPRUECHE.station);
      await warten(5.4);
      clearInterval(feuer);

      // Die Crew stellt sich vor – zuerst die Hauptrolle
      const name = zustand.held?.name || "Crewmitglied";
      const held = { pos: spiel.held.gruppe.position.clone(), dreh: spiel.held.gruppe.rotation.y };
      const liste = [[held, name, "In der Hauptrolle"],
        ...CREW.map(([id, n, rolle]) => [figur(spiel, id), n, rolle]).filter(([f]) => f)];
      funkWeg();
      ui.status("Die Crew der Station Orthos");
      for (const [f, n, rolle] of liste) {
        if (abbruch) break;
        ui.titel(false);
        await pause(260);
        if (abbruch) break;
        // Die Spielfigur steht direkt bei Vega: Bei den anderen Figuren tritt sie aus dem Bild
        spiel.heldVersteckt = f !== held;
        spiel.held.gruppe.visible = f === held;
        spiel.filmKarteZeigen(stationId, vorstellen(f, 3.2));
        f.o?.figur?.sprechen?.(false);
        ui.ort(n, rolle);
        ui.titel(true);
        await warten(3.0);
      }
      spiel.heldVersteckt = false;
      spiel.held.gruppe.visible = true;
    }

    // 6. Abspann im Weltall
    if (!abbruch) {
      ui.titel(false);
      await schwarz(true, 600);
      spiel.filmKarteEnde();
      kamera.far = 12000;
      raum.setzen("abspann");
      spiel.film = raum;
      ui.status("");
      ui.ebene.classList.add("abspann-an");
      const rolle = abspannBauen(ui.ebene);
      await schwarz(false, 300);
      const dauer = rolle.starten();
      await warten(dauer);
      if (!abbruch) {
        rolle.ende();
        await warten(6.5);
      }
    }
  } finally {
    spiel.heldVersteckt = false;
    spiel.held.gruppe.visible = true;
    funkWeg();
    if (spiel.filmFahrt || spiel.heimatKarte) spiel.filmKarteEnde();
    spiel.blende.classList.add("an");
    await pause(450);
    spiel.film = null;
    raum.entsorgen();
    kamera.fov = fovVorher;
    kamera.far = fernVorher;
    kamera.updateProjectionMatrix();
    spiel.finale = null;
    ui.titel(false);
    ui.entfernen();
    document.body.classList.remove("kino", "film");
    await pause(120);
    spiel.blende.classList.remove("an");
  }
}

/** Der Abspann: eine Rolle mit Namen, die langsam nach oben läuft, danach das Abzeichen. */
function abspannBauen(ebene) {
  const box = document.createElement("div");
  box.className = "film-abspann kein-weltwort";
  const rolle = document.createElement("div");
  rolle.className = "film-abspann-rolle";
  const zeile = (tag, text, klasse) => { const e = document.createElement(tag); e.textContent = text; if (klasse) e.className = klasse; rolle.append(e); };
  zeile("div", "ORTHOS", "abspann-titel");
  zeile("div", "Funkstille im Sprachsystem", "abspann-unter");
  zeile("h3", "In der Hauptrolle");
  zeile("p", zustand.held?.name || "Crewmitglied", "abspann-held");
  for (const [ort, namen] of ABSPANN) {
    zeile("h3", ort);
    for (const n of namen) zeile("p", n);
  }
  zeile("h3", "Musik");
  for (const [stueck, von] of MUSIK) zeile("p", `${stueck} – ${von}`);
  zeile("p", "alle Stücke von OpenGameArt.org", "abspann-klein");
  zeile("h3", "Grafik und Geräusche");
  zeile("p", "im Browser erzeugt, Bild für Bild und Ton für Ton");
  zeile("h3", "Idee, Game Direction und fachliche Leitung");
  zeile("p", "Alexander Batzke");
  zeile("h3", "Programmierung, Grafik und Texte");
  zeile("p", "Claude Code");
  zeile("p", "Kein Satz in diesem Spiel wurde ungeprüft abgeschickt.", "abspann-schluss");
  box.append(rolle);
  const ende = document.createElement("div");
  ende.className = "film-ende kein-weltwort";
  ende.innerHTML = `<img src="bilder/abzeichen.svg" alt=""><div class="abspann-titel">ORTHOS</div><p>Prüfen musst du selbst.</p>`;
  ebene.append(box, ende);
  return {
    starten() {
      const hoehe = rolle.offsetHeight, fenster = box.clientHeight;
      const dauer = Math.max(18, (hoehe + fenster) / 46);
      rolle.style.transform = `translateY(${fenster}px)`;
      rolle.getBoundingClientRect();
      rolle.style.transition = `transform ${dauer}s linear`;
      rolle.style.transform = `translateY(${-hoehe}px)`;
      return dauer;
    },
    ende() { ende.classList.add("an"); ton("klarwelle"); },
  };
}
