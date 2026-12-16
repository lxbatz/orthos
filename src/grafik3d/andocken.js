// Andocken: Nach dem Prolog (neues Spiel) kommt das Shuttle an der Raumstation Orthos an.
//
//   1. Weltraum   die Station: Nabe, ein langsam drehender Wohnring mit Speichen, Solarflügel, Andockarm.
//                 Das Shuttle fliegt heran, bremst mit Steuerdüsen und dockt an; die Klammern schließen sich.
//   2. Station    auf dem Kommandodeck öffnet sich die Luftschleuse, die Spielfigur tritt heraus.
// Mit „Überspringen“ jederzeit abzubrechen; läuft je Spielstand einmal (zustand.szenen.andocken).

import * as THREE from "../../vendor/three.module.min.js";
import { shuttleBauen } from "./kolonios3d.js";
import { textur } from "./texturen.js";
import { hash } from "../grafik16/pinsel.js";
import { ton } from "../ton.js";
import { zustand, speichern } from "../zustand.js";
import { pause, bis, glatt, leinwand, hof, orthosPlanet, oberflaecheBauen } from "./anflug.js";

/** Metallplatten mit Fensterreihen (Farbe und Leuchtkarte). */
function rumpfTextur(fenster = true) {
  const [c, x] = leinwand(512, 256);
  const [l, lx] = leinwand(512, 256);
  x.fillStyle = "#9aa3ad"; x.fillRect(0, 0, 512, 256);
  lx.fillStyle = "#000"; lx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 90; i++) {
    x.fillStyle = `rgba(${hash(i, 1, 41) > 0.5 ? "70,78,90" : "200,206,214"},${0.18 + hash(i, 2, 41) * 0.25})`;
    x.fillRect(Math.floor(hash(i, 3, 41) * 16) * 32, Math.floor(hash(i, 4, 41) * 8) * 32, 32 * (1 + Math.floor(hash(i, 5, 41) * 3)), 32);
  }
  x.strokeStyle = "rgba(40,46,56,0.6)"; x.lineWidth = 2;
  for (let k = 0; k <= 512; k += 32) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 256); x.stroke(); }
  for (let k = 0; k <= 256; k += 64) { x.beginPath(); x.moveTo(0, k); x.lineTo(512, k); x.stroke(); }
  if (fenster) {
    for (const y of [96, 160]) for (let k = 6; k < 512; k += 16) {
      if (hash(k, y, 7) < 0.22) continue;
      const farbe = hash(k, y, 9) > 0.85 ? "#ffd27a" : "#bfefff";
      x.fillStyle = "#1a2430"; x.fillRect(k, y, 9, 12);
      lx.fillStyle = farbe; lx.fillRect(k, y, 9, 12);
    }
  }
  return { map: textur(c, { wiederholen: true }), leucht: textur(l, { wiederholen: true }) };
}

function metall(wiederholung = [1, 1], fenster = true) {
  const t = rumpfTextur(fenster);
  for (const k of [t.map, t.leucht]) k.repeat.set(...wiederholung);
  return new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.leucht, emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.55, metalness: 0.55 });
}

function solarTextur() {
  const [c, x] = leinwand(256, 128);
  x.fillStyle = "#14284a"; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = "#5a7ab0"; x.lineWidth = 2;
  for (let k = 0; k <= 256; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 128); x.stroke(); }
  for (let k = 0; k <= 128; k += 16) { x.beginPath(); x.moveTo(0, k); x.lineTo(256, k); x.stroke(); }
  return textur(c);
}

/** Die Raumstation Orthos von außen. Andockpunkt: (0, -8, 22), Blick der Öffnung nach +z. */
function stationBauen() {
  const g = new THREE.Group();
  const lichter = [];
  // Nabe
  const nabe = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 34, 32), metall([4, 3]));
  g.add(nabe);
  for (const y of [-17, 17]) {
    const kappe = new THREE.Mesh(new THREE.SphereGeometry(5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), metall([2, 1], false));
    kappe.position.y = y; if (y < 0) kappe.rotation.x = Math.PI;
    g.add(kappe);
  }
  // Antenne oben mit Funkschüssel (die Funkzentrale des Systems)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 16, 8), new THREE.MeshStandardMaterial({ color: "#c8d0da", metalness: 0.6, roughness: 0.4 }));
  mast.position.y = 30; g.add(mast);
  const schuessel = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.32), new THREE.MeshStandardMaterial({ color: "#e4e8ee", metalness: 0.4, roughness: 0.45, side: THREE.DoubleSide }));
  schuessel.position.y = 34; schuessel.rotation.x = Math.PI * 0.62; g.add(schuessel);
  const spitze = hof(0.8, "rgba(255,80,70,1)"); spitze.position.y = 38.2; g.add(spitze); lichter.push([spitze, 0]);
  // Wohnring mit Speichen und Modulen (dreht sich)
  const ring = new THREE.Group();
  ring.position.y = 8;
  const torus = new THREE.Mesh(new THREE.TorusGeometry(40, 3.4, 18, 120), metall([24, 1]));
  torus.rotation.x = Math.PI / 2;
  ring.add(torus);
  for (let i = 0; i < 4; i++) {
    const w = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const speiche = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 35, 12), metall([1, 4], false));
    speiche.rotation.z = Math.PI / 2;
    speiche.position.set(Math.cos(w) * 22.5, 0, Math.sin(w) * 22.5);
    speiche.rotation.y = -w;
    ring.add(speiche);
  }
  for (let i = 0; i < 12; i++) {
    const w = (i / 12) * Math.PI * 2;
    const modul = new THREE.Mesh(new THREE.BoxGeometry(7, 5.4, 9), metall([1, 1]));
    modul.position.set(Math.cos(w) * 40, 0, Math.sin(w) * 40);
    modul.rotation.y = -w;
    ring.add(modul);
    const l = hof(0.55, i % 2 ? "rgba(255,90,80,1)" : "rgba(120,255,150,1)");
    l.position.set(Math.cos(w) * 44.2, 3, Math.sin(w) * 44.2);
    ring.add(l);
    lichter.push([l, i * 0.7]);
  }
  g.add(ring);
  // Solarflügel
  const solar = new THREE.MeshStandardMaterial({ map: solarTextur(), roughness: 0.35, metalness: 0.5, emissive: "#0a1a3a", emissiveIntensity: 0.6 });
  for (const s of [-1, 1]) {
    const traeger = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 20, 8), new THREE.MeshStandardMaterial({ color: "#aab2bc", metalness: 0.6, roughness: 0.4 }));
    traeger.rotation.z = Math.PI / 2; traeger.position.set(s * 15, -14, 0); g.add(traeger);
    for (const k of [0, 1]) {
      const fluegel = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 9), solar);
      fluegel.position.set(s * (14 + k * 15), -14, 0);
      fluegel.rotation.x = 0.35;
      g.add(fluegel);
    }
  }
  // Andockarm mit Öffnung
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 17, 16), metall([2, 2]));
  arm.rotation.x = Math.PI / 2; arm.position.set(0, -8, 13.5);
  g.add(arm);
  const kragen = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2, 24), metall([2, 1], false));
  kragen.rotation.x = Math.PI / 2; kragen.position.set(0, -8, 21);
  g.add(kragen);
  const rahmenMat = new THREE.MeshBasicMaterial({ color: "#7ae4f4", toneMapped: false });
  const rahmen = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 10, 40), rahmenMat);
  rahmen.position.set(0, -8, 22.05);
  g.add(rahmen);
  const anflugLichter = [];
  for (let i = 0; i < 6; i++) {
    const l = hof(0.45, "rgba(120,230,255,1)");
    l.position.set(0, -8 - 3.4, 30 + i * 9);
    g.add(l);
    anflugLichter.push(l);
  }
  return { gruppe: g, ring, lichter, rahmenMat, anflugLichter };
}

function raumBauen() {
  const szene = new THREE.Scene();
  szene.background = new THREE.Color("#010205");
  const n = 2600, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = hash(i, 1, 51) * 2 - 1, w = hash(i, 2, 51) * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(w) * s * 4000, u * 4000, Math.sin(w) * s * 4000], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  szene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 1.6, sizeAttenuation: false, fog: false })));
  szene.add(new THREE.AmbientLight("#7080a0", 0.7));
  const sonneL = new THREE.DirectionalLight("#fff1dc", 2.6);
  sonneL.position.set(-300, 160, 220);
  szene.add(sonneL);
  const sonne = { position: new THREE.Vector3(-2600, 1300, 1900) };
  const scheibe = hof(80, "rgba(255,244,220,1)");
  scheibe.position.copy(sonne.position).multiplyScalar(0.8);
  szene.add(scheibe);
  const planet = orthosPlanet(620);
  planet.gruppe.position.set(-900, -700, -2600);
  szene.add(planet.gruppe);

  const st = stationBauen();
  szene.add(st.gruppe);
  const animationen = [];
  const shuttle = shuttleBauen(animationen);
  shuttle.children[0].rotation.y = Math.PI; // Bug nach -z
  szene.add(shuttle);
  const duesen = [];
  for (const [x, y, z] of [[-0.9, 1.1, -2.6], [0.9, 1.1, -2.6], [0, 2.1, -2.4]]) {
    const d = hof(0.4, "rgba(230,245,255,1)");
    d.position.set(x, y, z);
    d.material.opacity = 0;
    shuttle.add(d);
    duesen.push(d);
  }
  const START = new THREE.Vector3(10, -3, 150), ZIEL = new THREE.Vector3(0, -9.2, 26.4);
  const DAUER = 8.6;
  const kam = new THREE.Vector3(), blick = new THREE.Vector3();
  const film = {
    szene, sonne, zeit: 0, DAUER, angedockt: false,
    bild(dt, t, kamera) {
      const z = (film.zeit += dt);
      for (const f of animationen) f(t, dt);
      st.ring.rotation.y = t * 0.05;
      planet.planet.rotation.y = t * 0.006;
      for (const [l, v] of st.lichter) l.material.opacity = Math.sin(t * 3 + v) > 0.2 ? 1 : 0.15;
      st.anflugLichter.forEach((l, i) => { l.material.opacity = ((t * 1.6 - i * 0.18) % 1) < 0.25 ? 1 : 0.12; });
      // Shuttle: gleitet heran und bremst (Steuerdüsen am Bug in den letzten Sekunden)
      const k = Math.min(1, z / DAUER);
      const weg = 1 - (1 - k) ** 3;
      shuttle.position.lerpVectors(START, ZIEL, weg);
      shuttle.position.y += Math.sin(t * 1.3) * 0.08 * (1 - k);
      shuttle.rotation.z = Math.sin(t * 0.9) * 0.05 * (1 - k);
      shuttle.rotation.y = (1 - weg) * 0.12;
      const bremsen = z > DAUER * 0.45 && z < DAUER - 0.2;
      for (const [i, d] of duesen.entries()) d.material.opacity = bremsen && Math.sin(t * 30 + i * 2) > -0.2 ? 0.9 : 0;
      if (z >= DAUER && !film.angedockt) film.angedockt = true;
      st.rahmenMat.color.set(film.angedockt ? "#60ff90" : "#7ae4f4");
      // Kamera: 1. hinter dem Shuttle, die Station voraus  2. seitlich am Andockarm
      if (z < 4.4) {
        kam.copy(shuttle.position).add(new THREE.Vector3(7 - z * 0.5, 3.2, 15));
        blick.set(0, 2, 0).lerp(shuttle.position, 0.25);
        kamera.fov = 52;
      } else {
        const s = z - 4.4;
        kam.set(17 - s * 0.4, -4.2, 38 - s * 0.3);
        blick.copy(shuttle.position).lerp(ZIEL, 0.4).add(new THREE.Vector3(0, 0.6, 0));
        kamera.fov = 46;
      }
      kamera.updateProjectionMatrix();
      kamera.position.copy(kam);
      kamera.lookAt(blick);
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

/** Spielt das Andocken. Die Karte der Station ist schon gesetzt, die Spielfigur steht am Startpunkt. */
export async function andockenSpielen(spiel) {
  if (zustand.szenen?.andocken) return;
  zustand.szenen = { ...(zustand.szenen ?? {}), andocken: true };
  speichern();
  const kamera = spiel.kamera;
  const fovVorher = kamera.fov, fernVorher = kamera.far;
  let abbruch = false;
  const ui = oberflaecheBauen({ titel: "Raumstation Orthos", unter: "Funkzentrale des Systems · Andockarm 1" }, () => { abbruch = true; });
  const warten = async (sek) => {
    const ende = performance.now() + sek * 1000;
    await bis(() => abbruch || performance.now() >= ende);
    return !abbruch;
  };
  document.body.classList.add("kino", "film");
  spiel.blende.classList.add("an");
  await pause(300);
  const raum = raumBauen();
  const held = spiel.held.gruppe;
  const ziel = held.position.clone();
  const schleuse = spiel.karte.objekte.find((o) => o.def?.id === "schleuse");
  try {
    kamera.far = 9000;
    spiel.film = raum;
    ui.status("Anflug auf Station Orthos · Andockfreigabe erteilt");
    ton("triebwerk");
    await pause(80);
    spiel.blende.classList.remove("an");
    if (await warten(1.2)) ui.titel(true);
    await bis(() => abbruch || raum.zeit >= raum.DAUER);
    if (!abbruch) {
      ton("aufsetzen");
      ui.status("Andocken abgeschlossen · Klammern geschlossen");
      await warten(1.6);
    }
    ui.titel(false);
    spiel.blende.classList.add("an");
    await pause(450);
    spiel.film = null;
    kamera.fov = fovVorher; kamera.far = fernVorher; kamera.updateProjectionMatrix();

    // 2. Auf dem Deck: Die Schleuse öffnet sich, die Figur tritt heraus
    if (!abbruch && schleuse) {
      const tuer = schleuse.modell.position;
      const start = new THREE.Vector3(tuer.x, ziel.y, tuer.z - 0.4);
      held.position.copy(start);
      held.rotation.y = Math.PI;
      schleuse.modell.userData.setzeLeuchten?.(true);
      ui.status("Willkommen an Bord · Kommandodeck");
      ui.ort("Station Orthos", "Kommandodeck");
      const kamPos = new THREE.Vector3(ziel.x + 3.4, ziel.y + 2.6, ziel.z - 6.5);
      spiel.kino = { pos: kamPos.clone(), blick: start.clone().add(new THREE.Vector3(0, 1.4, 0)), direkt: true };
      spiel.filmTakt = (dt) => {
        spiel.kino.blick.lerp(held.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 1 - Math.exp(-dt * 4));
        kamPos.lerp(new THREE.Vector3(ziel.x + 2.6, ziel.y + 2.2, ziel.z - 4.8), 1 - Math.exp(-dt * 0.5));
        spiel.kino.pos.copy(kamPos);
      };
      await pause(150);
      spiel.blende.classList.remove("an");
      spiel.karte.effekte.rauch?.aussenden?.(start.clone().add(new THREE.Vector3(0, 0.4, 0)), new THREE.Vector3(0, 0.6, -1.2), { farbe: [0.85, 0.9, 0.95], groesse: 1.4, dauer: 1.6 });
      if (await warten(0.6)) ui.titel(true);
      if (await warten(0.5)) spiel.skriptLauf = { punkt: ziel.clone(), fertig: () => {}, zeit: 0, fest: 0 };
      await warten(3.2);
    }
  } finally {
    spiel.filmTakt = null;
    spiel.skriptLauf = null;
    if (abbruch) { spiel.blende.classList.add("an"); await pause(250); }
    spiel.film = null;
    raum.entsorgen();
    kamera.fov = fovVorher; kamera.far = fernVorher; kamera.updateProjectionMatrix();
    held.position.copy(ziel);
    held.rotation.y = Math.PI;
    spiel.kino = null;
    spiel.aktualisieren(); // Schleuse wieder im Zustand des Spielstands
    ui.titel(false);
    ui.entfernen();
    document.body.classList.remove("kino", "film");
    spiel.blende.classList.remove("an");
  }
}
