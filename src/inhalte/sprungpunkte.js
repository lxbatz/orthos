// Sprungpunkte für Lehrkräfte: Mit einem Sprungcode (siehe codes.js) springt man direkt an
// eine Stelle im Spiel, ohne vorher alle Aufgaben zu lösen. Der Spielstand wird dabei so
// gesetzt, als wäre alles davor erledigt (XP, Gegenstände, Beispieltexte) und als
// „Testspielstand“ markiert – das Lehrerzimmer zeigt ihn mit 🧪 an.

// Fortschritt für die Sprungpunkte: [Markierung, XP, Gegenstand]. Die drei Welten sind im Spiel frei wählbar;
// ein Sprung nach Orthogon oder Organon setzt die davor aufgelisteten Welten als geschafft (wie bisher).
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
  ["kolonios_bericht", 30],
  ["orthogon_start", 0],
  ["orthogon_inschrift", 50],
  ["orthogon_saeulen", 50],
  ["orthogon_diktat1", 40],
  ["orthogon_wasser", 50],
  ["orthogon_katalog", 50],
  ["orthogon_diktat2", 40],
  ["orthogon_boss", 160],
  ["orthogon_bericht", 30],
  ["organon_start", 0],
  ["organon_proben", 50],
  ["organon_knochen", 50],
  ["organon_gelenke", 50],
  ["organon_muskel", 50],
  ["organon_reflex", 50],
  ["organon_nerven", 50],
  ["organon_synapse", 50],
  ["organon_wirbel", 50],
  ["organon_diktat", 40],
  ["organon_boss", 180],
  ["organon_bericht", 30],
  ["echo_auftrag", 0],
  ["echo_start", 0],
  ["echo_briefing", 20],
  ["echo_archiv_z", 50],
  ["echo_instanz_z", 80],
  ["echo_archiv_r", 50],
  ["echo_instanz_r", 80],
  ["echo_archiv_gr", 50],
  ["echo_instanz_gr", 80],
  ["echo_archiv_sb", 50],
  ["echo_instanz_sb", 80],
  ["echo_boss", 250],
  ["echo_bericht", 50, "orden"],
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
  { id: "orthogon", name: "Orthogon: Landeplatz (Dr. Castell)", bis: "orthogon_start", karte: "orthogon", spawn: "landung" },
  { id: "orthogon_brunnen", name: "Orthogon: Brunnenhof (Paulsen)", bis: "orthogon_diktat1", karte: "orthogon", spawn: "brunnenhof" },
  { id: "orthogon_archiv", name: "Orthogon: Archivterrasse (Nakamura und Archivstele)", bis: "orthogon_wasser", karte: "orthogon", spawn: "archiv" },
  { id: "orthogon_boss", name: "Orthogon: Sanktum, vor Obliquus", bis: "orthogon_diktat2", karte: "orthogon", spawn: "sanktum" },
  { id: "organon", name: "Organon: Atemhöhle (Dr. Haddad)", bis: "organon_start", karte: "organon", spawn: "landung" },
  { id: "organon_muskel", name: "Organon: Muskelstränge (Carvalho und Reflexbogen)", bis: "organon_gelenke", karte: "organon", spawn: "muskel" },
  { id: "organon_wirbel", name: "Organon: Wirbelsäule (VITA und Signalknoten)", bis: "organon_synapse", karte: "organon", spawn: "wirbel" },
  { id: "organon_herz", name: "Organon: Herzkammer, vor Malformis", bis: "organon_diktat", karte: "organon", spawn: "herz" },
  { id: "echo", name: "Echo: Kraterrand (Vega und LOT-4)", bis: "echo_start", karte: "echo", spawn: "landung" },
  { id: "echo_woerter", name: "Echo: Ebene der Wörter", bis: "echo_instanz_z", karte: "echo", spawn: "woerter" },
  { id: "echo_saetze", name: "Echo: Ebene der Sätze", bis: "echo_instanz_gr", karte: "echo", spawn: "saetze" },
  { id: "echo_kern", name: "Echo: Kern, vor MEDIAN", bis: "echo_instanz_sb", karte: "echo", spawn: "kern" },
  { id: "station_klausur", name: "Station: nach dem Finale, Abschlussklausur bei Vega", bis: "echo_bericht", karte: "station", spawn: "start" },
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
