// Übersicht aller Quests mit Fehlerbereich – für die Statistik im Spiel und das Lehrerzimmer.
// Neue Quests hier eintragen (id = Schlüssel in zustand.erledigt und in der Statistik).
//
// Die Fehlerbereiche folgen den Korrekturzeichen am Rand (siehe docs/fehlerkatalog.md):
//   R = Rechtschreibung, Gr = Grammatik, Z = Zeichensetzung, Sb = Satzbau.
// Das Feld "reich" heißt aus dem Grundgerüst noch so und nennt den Ort, an dem der Bereich geübt wird.

export const FERTIGKEITEN = {
  r: { name: "Rechtschreibung (R)", reich: "Orthogon" },
  gr: { name: "Grammatik (Gr)", reich: "Station Orthos: Sprachlabor" },
  z: { name: "Zeichensetzung (Z)", reich: "Kolonios-Gürtel" },
  sb: { name: "Satzbau (Sb)", reich: "Station Orthos: Sprachlabor" },
};

export const QUESTS = [
  { id: "station_funkspruch", titel: "Der erste Funkspruch", ort: "Station: Kommandodeck", fertigkeit: "r", thema: "das oder dass" },
  { id: "station_logbuch", titel: "Das Logbuch", ort: "Station: Kommandodeck", fertigkeit: "z", thema: "Komma beim Nebensatz" },
  { id: "kolonios_landung", titel: "Die Landefreigabe", ort: "Kolonios-Gürtel: Landeplatz", fertigkeit: "z", thema: "Satzschlusszeichen, Abkürzungspunkt" },
  { id: "kolonios_schicht", titel: "Der Schichtbericht", ort: "Kolonios-Gürtel: Komma", fertigkeit: "z", thema: "Aufzählung, Satzreihe, Gegensatz, Nebensatz" },
  { id: "kolonios_diktat1", titel: "Diktat: Das Sprachprotokoll", ort: "Kolonios-Gürtel: Fragezeichen", fertigkeit: "z", thema: "Diktat – mehrere Nebensätze" },
  { id: "kolonios_labor", titel: "Das Messprotokoll", ort: "Kolonios-Gürtel: Fragezeichen", fertigkeit: "z", thema: "Infinitivgruppe, Einschub, Vergleich" },
  { id: "kolonios_funk", titel: "Der Funkmitschnitt", ort: "Kolonios-Gürtel: Doppelpunkt", fertigkeit: "z", thema: "wörtliche Rede, Doppelpunkt, Anrede" },
  { id: "kolonios_diktat2", titel: "Diktat: Die Warnung", ort: "Kolonios-Gürtel: Doppelpunkt", fertigkeit: "z", thema: "Diktat – wörtliche Rede" },
  { id: "kolonios_boss", titel: "Der Rauschkern", ort: "Kolonios-Gürtel: Ausrufezeichen", fertigkeit: "z", thema: "Endgegner: alle Kommaregeln gemischt" },
  { id: "orthogon_inschrift", titel: "Die Inschrift am Tor", ort: "Orthogon: Vorhof", fertigkeit: "r", thema: "Groß- und Kleinschreibung" },
  { id: "orthogon_saeulen", titel: "Das Wartungsprotokoll", ort: "Orthogon: Säulenhof", fertigkeit: "r", thema: "Doppelkonsonanten, ck und tz" },
  { id: "orthogon_diktat1", titel: "Diktat: Die Bauinschrift", ort: "Orthogon: Säulenhof", fertigkeit: "r", thema: "Diktat – Doppelkonsonanten, groß und klein" },
  { id: "orthogon_wasser", titel: "Das Wasserprotokoll", ort: "Orthogon: Brunnenhof", fertigkeit: "r", thema: "s, ss oder ß" },
  { id: "orthogon_katalog", titel: "Der Fundkatalog", ort: "Orthogon: Archivterrasse", fertigkeit: "r", thema: "Wortende, Endungen, gleich klingende Wörter" },
  { id: "orthogon_diktat2", titel: "Diktat: Die Archivstele", ort: "Orthogon: Archivterrasse", fertigkeit: "r", thema: "Diktat – Rechtschreibung gemischt" },
  { id: "orthogon_boss", titel: "Obliquus", ort: "Orthogon: Sanktum", fertigkeit: "r", thema: "Endgegner: Rechtschreibung gemischt" },
  // Sprachlabor auf der Station (Nebenquests zum Sprachsystem)
  { id: "station_wortarten", titel: "Der Wortscanner", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Wortarten" },
  { id: "station_satzglieder", titel: "Die Kursanweisung", ort: "Station: Sprachlabor", fertigkeit: "sb", thema: "Satzglieder, Umstellprobe" },
  { id: "station_tempus", titel: "Das Zeitarchiv", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Tempus, starke Verben" },
  { id: "station_passiv", titel: "Die Wartungsanleitung", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Aktiv und Passiv" },
  { id: "station_modi", titel: "Wirklichkeit oder Möglichkeit?", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Indikativ, Imperativ, Konjunktiv II" },
  { id: "station_redewiedergabe", titel: "Der Bericht an den Systemrat", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Redewiedergabe mit Konjunktiv I" },
];

/** Namen der Texte, die Lernende im Spiel schreiben (zustand.texte). */
export const TEXT_NAMEN = {};

// Was eine Quest übt. Wird über den Aufgaben als kurzer Hinweis gezeigt („✏️ …“).
export const BEZUG = {
  station_funkspruch: "Rechtschreibung R1: das oder dass",
  station_logbuch: "Zeichensetzung Z4/Z5: Komma zwischen Hauptsatz und Nebensatz",
  kolonios_landung: "Zeichensetzung Z13/Z14: Punkt, Frage- oder Ausrufezeichen? Punkt bei Abkürzungen",
  kolonios_schicht: "Zeichensetzung Z1–Z4: Aufzählung, Hauptsätze, aber/sondern, Nebensatz",
  kolonios_diktat1: "Zeichensetzung Z5/Z6 im Diktat: eingeschobene und mehrere Nebensätze",
  kolonios_labor: "Zeichensetzung Z7/Z9/Z10: Infinitivgruppe, Einschub, Vergleich mit als/wie",
  kolonios_funk: "Zeichensetzung Z8/Z11/Z15: Anrede, wörtliche Rede, Doppelpunkt",
  kolonios_diktat2: "Zeichensetzung Z11/Z15 im Diktat: wörtliche Rede",
  kolonios_boss: "Zeichensetzung Z1–Z14 gemischt",
  orthogon_inschrift: "Rechtschreibung R2–R4, R6: Nomen und Nominalisierungen, schuld sein, Tageszeiten, höfliche Anrede",
  orthogon_saeulen: "Rechtschreibung R11: doppelter Konsonant nach kurzem Vokal, ck und tz",
  orthogon_diktat1: "Rechtschreibung R11/R2 im Diktat: jedes Wort zählt",
  orthogon_wasser: "Rechtschreibung R10: s, ss oder ß",
  orthogon_katalog: "Rechtschreibung R12–R14: Verlängern, -ig/-lich, -nis/-in, seit/seid, wieder/wider",
  orthogon_diktat2: "Rechtschreibung R10–R14 im Diktat: jedes Wort zählt",
  orthogon_boss: "Rechtschreibung R2–R14 gemischt",
  station_wortarten: "Grammatik Gr6: Wortarten bestimmen (Nomen, Verb, Adjektiv, Adverb, Präposition, Konjunktion, Subjunktion)",
  station_satzglieder: "Satzbau Sb7: Satzglieder mit Umstell- und Frageprobe, Verb an zweiter Stelle",
  station_tempus: "Grammatik Gr7/Gr3: Tempusformen, Vorzeitigkeit mit nachdem, Präsens in der Textwiedergabe, starke Verben",
  station_passiv: "Grammatik Gr8: Vorgangs- und Zustandspassiv, „worden“, Passiv mit Modalverb",
  station_modi: "Grammatik Gr9: Indikativ, Imperativ, Konjunktiv II (Irreales, Höflichkeit, würde-Form)",
  station_redewiedergabe: "Grammatik Gr4: indirekte Rede mit Konjunktiv I, Ersatzform, Pronomen, Fragen und Aufforderungen",
};

/** Kurzer Hinweistext, was eine Quest übt, oder null. */
export function bezugHinweis(id) {
  return (id && BEZUG[id]) || null;
}
