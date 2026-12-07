// Übersicht aller Quests mit Fehlerbereich – für die Statistik im Spiel und das Lehrerzimmer.
// Neue Quests hier eintragen (id = Schlüssel in zustand.erledigt und in der Statistik).
//
// Die Fehlerbereiche folgen den Korrekturzeichen am Rand (siehe docs/fehlerkatalog.md):
//   R = Rechtschreibung, Gr = Grammatik, Z = Zeichensetzung, Sb = Satzbau.
// Das Feld "reich" heißt aus dem Grundgerüst noch so und nennt den Ort, an dem der Bereich geübt wird.

export const FERTIGKEITEN = {
  r: { name: "Rechtschreibung (R)", reich: "Station Orthos" },
  gr: { name: "Grammatik (Gr)", reich: "Station Orthos" },
  z: { name: "Zeichensetzung (Z)", reich: "Station Orthos" },
  sb: { name: "Satzbau (Sb)", reich: "Station Orthos" },
};

export const QUESTS = [
  { id: "station_funkspruch", titel: "Der erste Funkspruch", ort: "Station: Kommandodeck", fertigkeit: "r", thema: "das oder dass" },
  { id: "station_logbuch", titel: "Das Logbuch", ort: "Station: Kommandodeck", fertigkeit: "z", thema: "Komma beim Nebensatz" },
];

/** Namen der Texte, die Lernende im Spiel schreiben (zustand.texte). */
export const TEXT_NAMEN = {};

// Was eine Quest übt. Wird über den Aufgaben als kurzer Hinweis gezeigt („✏️ …“).
export const BEZUG = {
  station_funkspruch: "Rechtschreibung R1: das oder dass",
  station_logbuch: "Zeichensetzung Z4/Z5: Komma zwischen Hauptsatz und Nebensatz",
};

/** Kurzer Hinweistext, was eine Quest übt, oder null. */
export function bezugHinweis(id) {
  return (id && BEZUG[id]) || null;
}
