// Erfundene Beispielklasse für das Lehrerzimmer (zum Ausprobieren, ohne echte Daten).
// Benutzt die echten Aufgaben des Spiels, damit Stolpersteine und Statistiken realistisch aussehen.

import { FUNKSPRUCH, LOGBUCH } from "../src/inhalte/station.js";

const PERSONEN = [
  ["Mira", "wissenschaft", 0.82, 22], ["Ahmad", "ingenieur", 0.9, 32], ["Oksana", "taktik", 0.7, 15],
  ["Luca", "kommunikation", 0.55, 9], ["Yaren", "ingenieur", 0.76, 18], ["Tomasz", "wissenschaft", 0.6, 6],
  ["Amina", "kommunikation", 0.88, 27], ["Diego", "taktik", 0.48, 4], ["Sara", "ingenieur", 0.68, 13],
  ["Nikola", "wissenschaft", 0.72, 11], ["Fatima", "taktik", 0.84, 24], ["Jonas", "kommunikation", 0.5, 1],
];

// Wie schwer ist eine Aufgabe? (für die Beispieldaten: manche Aufgaben sind schwerer)
const SCHWER = { "station_logbuch#2": 0.3, "station_funkspruch#2": 0.2 };

function zufallsquelle(saat) {
  let a = saat;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function beispielKlasse() {
  const jetzt = Date.now();
  const tag = 864e5;
  return PERSONEN.map(([name, klasse, koennen, questZahl], p) => {
    const r = zufallsquelle(1000 + p * 77);
    const held = { name, klasse, alter: "19", land: "Erde, Dortmund", wohnort: "Deck 4", sprachen: "Deutsch, Englisch", hobbys: "Basketball", beruf: "Mechatronikerin", kennung: `FOS13-${String(p + 1).padStart(2, "0")}` };
    const z = { version: 1, held, xp: 0, gegenstaende: ["heldenpass"], erledigt: {}, texte: {}, codes: [], ort: { karte: "station", spawn: "start" }, protokoll: [], spielerId: `beispiel-${p}`, statistik: { quests: {}, kaempfe: [], spielzeit: 0, tage: {} } };
    const start = jetzt - (24 + Math.floor(r() * 4)) * tag;
    const schritt = (22 * tag) / 3;
    let t = start;
    const folge = [
      ["station_ausweis", [], 20],
      ["station_funkspruch", FUNKSPRUCH, 40],
      ["station_logbuch", LOGBUCH, 40],
    ];
    folge.slice(0, Math.min(3, Math.ceil(questZahl / 8) + 1)).forEach(([id, aufgaben, xp, gegner], i) => {
      t += schritt * (0.5 + r());
      if (t > jetzt - 3600e3) t = jetzt - 3600e3 * (1 + r());
      const fertig = i < Math.ceil(questZahl / 8);
      if (aufgaben === null) {
        // Bosskampf: erst ein verlorener Kampf bei schwächeren Spielern
        const kaempfe = koennen < 0.75 ? [false, true] : [true];
        for (const sieg of kaempfe) {
          const fragen = gegner.fragen.slice(0, sieg ? 5 : 4).map((f, k) => ({ frage: f.frage, typ: f.typ, ok: sieg ? k !== 2 || r() < koennen : k % 2 === 0 }));
          z.statistik.kaempfe.push({ gegner: gegner.name, quest: id, datum: new Date(t).toISOString(), sieg, richtig: fragen.filter((f) => f.ok).length, falsch: fragen.filter((f) => !f.ok).length, fragen });
          t += 600e3;
        }
        if (fertig) { z.erledigt[id] = true; z.xp += xp; z.protokoll.push({ xp, grund: "Bosskampf gewonnen", datum: new Date(t).toISOString() }); }
        return;
      }
      const ergebnis = aufgaben.map((a, k) => {
        const schwer = SCHWER[`${id}#${k + 1}`] ?? 0;
        const erster = a.typ === "freitext" || r() < koennen - schwer;
        const fehler = erster ? 0 : 1 + Math.floor(r() * 2.4);
        return { nr: k + 1, frage: a.frage, typ: a.typ, fehler, ersterVersuch: erster, loesungGezeigt: fehler >= 2 && r() < 0.5, sekunden: Math.round(30 + r() * 110 + (a.typ === "freitext" ? 400 : 0)) };
      });
      const lauf = { datum: new Date(t).toISOString(), aufgaben: ergebnis };
      z.statistik.quests[id] = fertig
        ? { durchgaenge: 1, abgebrochen: r() < 0.2 ? 1 : 0, erster: lauf, letzter: lauf }
        : { durchgaenge: 0, abgebrochen: 1, erster: null, letzter: null };
      if (fertig) {
        z.erledigt[id] = true;
        z.xp += xp;
        z.protokoll.push({ xp, grund: `Quest: ${id}`, datum: new Date(t).toISOString() });
      }
    });
    // Spielzeit pro Tag
    for (let d = start; d < jetzt; d += tag) {
      const aktiv = r() < Math.min(0.85, questZahl / 40 + 0.15) * (d > jetzt - 7 * tag ? 1.1 : 0.8);
      if (!aktiv || (questZahl < 4 && d > jetzt - 9 * tag)) continue;
      const sek = Math.round((8 + r() * 35) * 60);
      z.statistik.tage[new Date(d).toLocaleDateString("sv-SE")] = sek;
      z.statistik.spielzeit += sek;
    }
    if (r() < 0.4) { z.codes.push("beispiel"); z.xp += 20; z.protokoll.push({ xp: 20, grund: "Lehrercode: Teamarbeit", datum: new Date(t).toISOString() }); }
    // Erfundene Messwerte: Schul-PCs mit einfacher Grafik, einzelne Laptops und ein PC ohne Grafikbeschleunigung
    const gpus = ["Intel(R) UHD Graphics 610", "Intel(R) UHD Graphics 610", "Intel(R) HD Graphics 520", "NVIDIA GeForce GTX 1050", "Microsoft Basic Render Driver"];
    const gpu = gpus[Math.floor(r() * gpus.length)], faktor = /NVIDIA/.test(gpu) ? 2.2 : /Basic/.test(gpu) ? 0.35 : 1;
    const last = { station: 1 };
    const reiche = {};
    for (const [id, l] of Object.entries(last)) {
      const sek = 300 + r() * 1500, fps = Math.min(60, (28 + r() * 14) * l * faktor);
      reiche[id] = { sekunden: sek, bilder: Math.round(sek * fps), zaeh: sek * Math.max(0, Math.min(1, (40 - fps) / 30)), ruckler: Math.round(sek / 60 * (fps < 30 ? 4 : 0.5) * r()), stufen: { [fps < 30 ? "niedrig" : "mittel"]: sek }, aufrufe: Math.round(300 + 500 * (1 - l)), dreiecke: Math.round(150000 + 250000 * (1 - l)) };
    }
    z.statistik.leistung = { geraet: { gpu, kerne: 4, speicher: 8, bildschirm: "1920×1080", pixeldichte: 1, browser: "Edge 131" }, reiche, abgesenkt: faktor < 1 ? 2 : r() < 0.5 ? 1 : 0 };
    const zuletzt = Math.max(t, ...Object.keys(z.statistik.tage).map((d) => new Date(d).getTime() + 18 * 3600e3));
    z._gespeichert = new Date(Math.min(jetzt, zuletzt + 3600e3)).toISOString();
    return z;
  });
}
