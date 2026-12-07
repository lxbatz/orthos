// Sprungpunkte für Lehrkräfte: Mit einem Sprungcode (siehe codes.js) springt man direkt an
// eine Stelle im Spiel, ohne vorher alle Aufgaben zu lösen. Der Spielstand wird dabei so
// gesetzt, als wäre alles davor erledigt (XP, Gegenstände, Beispieltexte) und als
// „Testspielstand“ markiert – das Lehrerzimmer zeigt ihn mit 🧪 an.

// Fortschritt in Spielreihenfolge: [Markierung, XP, Gegenstand]
const SCHRITTE = [
  ["station_ausweis", 20, "heldenpass"],
  ["station_funkspruch", 40],
  ["station_logbuch", 40],
  ["station_ende", 0],
  ["kolonios_start", 0],
  ["kolonios_landung", 50],
  ["kolonios_schicht", 50],
  ["kolonios_diktat1", 40],
  ["kolonios_labor", 50],
  ["kolonios_funk", 50],
  ["kolonios_diktat2", 40],
  ["kolonios_boss", 150],
];

/** Beispieltexte für Schreibaufgaben, die beim Springen übersprungen werden (id -> Text). */
export const BEISPIELTEXTE = {};
const TEXT_ZU = {};

export const SPRUNGPUNKTE = [
  { id: "station", name: "Station: Anfang (Crewausweis bei Kommandantin Vega)", bis: null, karte: "station", spawn: "start" },
  { id: "station_quests", name: "Station: Ausweis fertig, Funkkonsole und Logbuch offen", bis: "station_ausweis", karte: "station", spawn: "start" },
  { id: "station_ende", name: "Station: beide Quests gelöst, zurück zu Vega", bis: "station_logbuch", karte: "station", spawn: "start" },
  { id: "kolonios", name: "Kolonios-Gürtel: Landeplatz", bis: "kolonios_start", karte: "kolonios", spawn: "landung" },
  { id: "kolonios_frage", name: "Kolonios-Gürtel: Fragezeichen (Diktat und Sorell offen)", bis: "kolonios_schicht", karte: "kolonios", spawn: "fragezeichen" },
  { id: "kolonios_doppel", name: "Kolonios-Gürtel: Doppelpunkt (Kade und Funkarchiv offen)", bis: "kolonios_labor", karte: "kolonios", spawn: "doppelpunkt" },
  { id: "kolonios_boss", name: "Kolonios-Gürtel: vor dem Rauschkern", bis: "kolonios_diktat2", karte: "kolonios", spawn: "ausruf" },
];

const TESTHELD = {
  name: "Testheld", alter: "19", land: "Erde, Köln", wohnort: "Deck 1", sprachen: "Deutsch, Englisch",
  hobbys: "Lesen", beruf: "Lehrer", klasse: "ingenieur", kennung: "TEST",
};

/**
 * Baut den Spielstand für einen Sprungpunkt. alt: bisheriger Spielstand (Held, Spieler-ID und Statistik bleiben).
 */
export function sprungZustand(punkt, alt) {
  const ende = punkt.bis ? SCHRITTE.findIndex(([id]) => id === punkt.bis) : -1;
  if (punkt.bis && ende < 0) throw new Error(`Unbekannte Markierung: ${punkt.bis}`);
  const jetzt = new Date().toISOString();
  const erledigt = {}, texte = {}, gegenstaende = [];
  let xp = 0;
  for (const [id, punkte, gegenstand] of SCHRITTE.slice(0, ende + 1)) {
    erledigt[id] = true;
    xp += punkte;
    if (gegenstand && !gegenstaende.includes(gegenstand)) gegenstaende.push(gegenstand);
    const t = TEXT_ZU[id];
    if (t) texte[t] = alt.texte?.[t] ?? { text: BEISPIELTEXTE[t], datum: jetzt };
  }
  for (const id of punkt.extra ?? []) erledigt[id] = true;
  return {
    ...alt,
    held: punkt.bis ? (alt.held ?? { ...TESTHELD }) : alt.held,
    xp,
    gegenstaende,
    erledigt,
    texte,
    ort: { karte: punkt.karte, spawn: punkt.spawn },
    protokoll: [...(alt.protokoll ?? []), { xp: 0, grund: `Sprungcode: ${punkt.name}`, datum: jetzt }],
    testmodus: true,
  };
}
