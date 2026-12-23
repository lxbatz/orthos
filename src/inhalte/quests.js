// Übersicht aller Quests mit Fehlerbereich – für die Statistik im Spiel und das Lehrerzimmer.
// Neue Quests hier eintragen (id = Schlüssel in zustand.erledigt und in der Statistik).
//
// Die Fehlerbereiche folgen den Korrekturzeichen am Rand (siehe docs/fehlerkatalog.md):
//   R = Rechtschreibung, Gr = Grammatik, Z = Zeichensetzung, Sb = Satzbau.
// Das Feld "reich" heißt aus dem Grundgerüst noch so und nennt den Ort, an dem der Bereich geübt wird.

export const FERTIGKEITEN = {
  r: { name: "Rechtschreibung (R)", reich: "Orthogon" },
  gr: { name: "Grammatik (Gr)", reich: "Organon, Sprachlabor und Echo" },
  z: { name: "Zeichensetzung (Z)", reich: "Kolonios-Gürtel" },
  sb: { name: "Satzbau (Sb)", reich: "Organon, Sprachlabor und Echo" },
};

export const QUESTS = [
  { id: "station_funkspruch", titel: "Der erste Funkspruch", ort: "Station: Kommandodeck", fertigkeit: "r", thema: "das oder dass" },
  { id: "station_logbuch", titel: "Das Logbuch", ort: "Station: Kommandodeck", fertigkeit: "z", thema: "Komma beim Nebensatz" },
  { id: "kolonios_landung", titel: "Die Landefreigabe", ort: "Kolonios-Gürtel: Landeplatz", fertigkeit: "z", thema: "Satzschlusszeichen, Abkürzungspunkt" },
  { id: "kolonios_schicht", titel: "Der Schichtbericht", ort: "Kolonios-Gürtel: Komma", fertigkeit: "z", thema: "Aufzählung, Satzreihe, Gegensatz, Nebensatz" },
  { id: "kolonios_diktat1", titel: "Diktat: Das Sprachprotokoll", ort: "Kolonios-Gürtel: Fragezeichen", fertigkeit: "z", thema: "Diktat – mehrere Nebensätze" },
  { id: "kolonios_labor", titel: "Das Messprotokoll", ort: "Kolonios-Gürtel: Fragezeichen", fertigkeit: "z", thema: "Infinitivgruppe, Einschub, Vergleich" },
  { id: "kolonios_infinitiv", titel: "Die Sicherheitsordnung", ort: "Kolonios-Gürtel: Komma (Nebenquest)", fertigkeit: "z", thema: "Komma bei Infinitivgruppen mit zu" },
  { id: "kolonios_funk", titel: "Der Funkmitschnitt", ort: "Kolonios-Gürtel: Doppelpunkt", fertigkeit: "z", thema: "wörtliche Rede, Doppelpunkt, Anrede" },
  { id: "kolonios_diktat2", titel: "Diktat: Die Warnung", ort: "Kolonios-Gürtel: Doppelpunkt", fertigkeit: "z", thema: "Diktat – wörtliche Rede" },
  { id: "kolonios_boss", titel: "Der Rauschkern", ort: "Kolonios-Gürtel: Ausrufezeichen", fertigkeit: "z", thema: "Endgegner: alle Kommaregeln gemischt" },
  { id: "orthogon_inschrift", titel: "Die Inschrift am Tor", ort: "Orthogon: Vorhof", fertigkeit: "r", thema: "Groß- und Kleinschreibung" },
  { id: "orthogon_saeulen", titel: "Das Wartungsprotokoll", ort: "Orthogon: Säulenhof", fertigkeit: "r", thema: "Doppelkonsonanten, ck und tz" },
  { id: "orthogon_diktat1", titel: "Diktat: Die Bauinschrift", ort: "Orthogon: Säulenhof", fertigkeit: "r", thema: "Diktat – Doppelkonsonanten, groß und klein" },
  { id: "orthogon_wasser", titel: "Das Wasserprotokoll", ort: "Orthogon: Brunnenhof", fertigkeit: "r", thema: "s, ss oder ß" },
  { id: "orthogon_katalog", titel: "Der Fundkatalog", ort: "Orthogon: Archivterrasse", fertigkeit: "r", thema: "Wortende, Endungen, gleich klingende Wörter" },
  { id: "orthogon_diktat2", titel: "Diktat: Die Archivstele", ort: "Orthogon: Archivterrasse", fertigkeit: "r", thema: "Diktat – Rechtschreibung gemischt" },
  { id: "orthogon_fugen", titel: "Die Fugen", ort: "Orthogon: Vorhof (Nebenquest)", fertigkeit: "r", thema: "Getrennt- und Zusammenschreibung" },
  { id: "orthogon_boss", titel: "Obliquus", ort: "Orthogon: Sanktum", fertigkeit: "r", thema: "Endgegner: Rechtschreibung gemischt" },
  { id: "organon_proben", titel: "Die Probenberichte", ort: "Organon: Atemhöhle", fertigkeit: "gr", thema: "Präpositionen und Kasus" },
  { id: "organon_knochen", titel: "Das Labortagebuch", ort: "Organon: Knochenhalle", fertigkeit: "gr", thema: "Deklination: Endungen, n-Deklination" },
  { id: "organon_gelenke", titel: "Das Kugelgelenk", ort: "Organon: Knochenhalle", fertigkeit: "gr", thema: "Feste Präpositionen" },
  { id: "organon_artikel", titel: "Die Berichte des Praktikanten", ort: "Organon: Atemhöhle, Lager (Nebenquest)", fertigkeit: "gr", thema: "ein und kein: Endungen in allen Fällen" },
  { id: "organon_muskel", titel: "Die Messberichte", ort: "Organon: Muskelstränge", fertigkeit: "gr", thema: "Konjugation: starke und schwache Verben, Imperativ" },
  { id: "organon_reflex", titel: "Der Reflexbogen", ort: "Organon: Muskelstränge", fertigkeit: "gr", thema: "Tempus und Konjunktiv" },
  { id: "organon_nerven", titel: "Die Signalprotokolle", ort: "Organon: Nervenbahnen", fertigkeit: "gr", thema: "Kongruenz: Subjekt und Verb" },
  { id: "organon_synapse", titel: "Die Synapse", ort: "Organon: Nervenbahnen", fertigkeit: "gr", thema: "Bezug: Relativpronomen und Pronomen" },
  { id: "organon_wirbel", titel: "Das Behandlungsprotokoll", ort: "Organon: Wirbelsäule", fertigkeit: "sb", thema: "Verbstellung, Satzklammer, vollständige Sätze" },
  { id: "organon_diktat", titel: "Diktat: Das Nervensignal", ort: "Organon: Wirbelsäule", fertigkeit: "gr", thema: "Diktat – Endungen, Verbformen, Satzbau" },
  { id: "organon_boss", titel: "Malformis", ort: "Organon: Herzkammer", fertigkeit: "gr", thema: "Endgegner: Grammatik und Satzbau gemischt" },
  { id: "echo_archiv_z", titel: "Die geglätteten Berichte", ort: "Echo: Ebene der Zeichen", fertigkeit: "z", thema: "Finale: Zeichensetzung gemischt" },
  { id: "echo_instanz_z", titel: "Instanz der Zeichen", ort: "Echo: Ebene der Zeichen", fertigkeit: "z", thema: "Kampf: Kommaregeln" },
  { id: "echo_archiv_r", titel: "Die häufigsten Schreibungen", ort: "Echo: Ebene der Wörter", fertigkeit: "r", thema: "Finale: Rechtschreibung gemischt" },
  { id: "echo_instanz_r", titel: "Instanz der Wörter", ort: "Echo: Ebene der Wörter", fertigkeit: "r", thema: "Kampf: Rechtschreibung" },
  { id: "echo_archiv_gr", titel: "Die natürlichen Formen", ort: "Echo: Ebene der Formen", fertigkeit: "gr", thema: "Präpositionen und Kasus, feste Präpositionen, indirekte Rede" },
  { id: "echo_instanz_gr", titel: "Instanz der Formen", ort: "Echo: Ebene der Formen", fertigkeit: "gr", thema: "Kampf: Grammatik" },
  { id: "echo_archiv_sb", titel: "Und dann, und dann", ort: "Echo: Ebene der Sätze", fertigkeit: "sb", thema: "Verbstellung, Gelenkwörter, Satzgefüge" },
  { id: "echo_instanz_sb", titel: "Instanz der Sätze", ort: "Echo: Ebene der Sätze", fertigkeit: "sb", thema: "Kampf: Satzbau" },
  { id: "echo_boss", titel: "MEDIAN", ort: "Echo: Kern", fertigkeit: "sb", thema: "Endgegner: alle Bereiche gemischt" },
  // Sprachlabor auf der Station (Nebenquests zum Sprachsystem)
  { id: "station_wortarten", titel: "Der Wortscanner", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Wortarten" },
  { id: "station_satzglieder", titel: "Die Kursanweisung", ort: "Station: Sprachlabor", fertigkeit: "sb", thema: "Satzglieder, Umstellprobe" },
  { id: "station_tempus", titel: "Das Zeitarchiv", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Tempus, starke Verben" },
  { id: "station_passiv", titel: "Die Wartungsanleitung", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Aktiv und Passiv" },
  { id: "station_modi", titel: "Wirklichkeit oder Möglichkeit?", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Indikativ, Imperativ, Konjunktiv II" },
  { id: "station_redewiedergabe", titel: "Der Bericht an den Systemrat", ort: "Station: Sprachlabor", fertigkeit: "gr", thema: "Redewiedergabe mit Konjunktiv I" },
  { id: "station_adverbial", titel: "Der Einsatzplan", ort: "Station: Kommandodeck (Nebenquest)", fertigkeit: "sb", thema: "Adverbialsätze bestimmen, Einleitewörter, Kommas" },
  { id: "station_zitate", titel: "Die Quellenangaben", ort: "Station: Kommandodeck (Nebenquest)", fertigkeit: "z", thema: "Zitieren: Anführungszeichen, Zeilenangabe, Auslassungen" },
  // Abschluss nach dem Finale: Jeder Fehler zählt bei seinem eigenen Bereich (Feld „bereich“ im Protokoll)
  { id: "station_klausur", titel: "Abschlussklausur", ort: "Station: Kommandodeck (nach dem Finale)", fertigkeit: "sb", thema: "einen Text selbst überarbeiten: R, Gr, Z und Sb gemischt" },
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
  kolonios_infinitiv: "Zeichensetzung Z7: Komma bei Infinitivgruppen – nach um/ohne/statt, Nomen, Hinweiswort oder Verb",
  kolonios_funk: "Zeichensetzung Z8/Z11/Z15: Anrede, wörtliche Rede, Doppelpunkt",
  kolonios_diktat2: "Zeichensetzung Z11/Z15 im Diktat: wörtliche Rede",
  kolonios_boss: "Zeichensetzung Z1–Z14 gemischt",
  orthogon_inschrift: "Rechtschreibung R2–R4, R6: Nomen und Nominalisierungen, schuld sein, Tageszeiten, höfliche Anrede",
  orthogon_saeulen: "Rechtschreibung R11: doppelter Konsonant nach kurzem Vokal, ck und tz",
  orthogon_diktat1: "Rechtschreibung R11/R2 im Diktat: jedes Wort zählt",
  orthogon_wasser: "Rechtschreibung R10: s, ss oder ß",
  orthogon_katalog: "Rechtschreibung R12–R14: Verlängern, -ig/-lich, -nis/-in, seit/seid, wieder/wider",
  orthogon_diktat2: "Rechtschreibung R10–R14 im Diktat: jedes Wort zählt",
  orthogon_fugen: "Rechtschreibung R7–R9: Nomen und Verb, Adjektiv und Verb, zu viel, sobald, zusammensetzen",
  orthogon_boss: "Rechtschreibung R2–R14 gemischt",
  organon_proben: "Grammatik Gr1: Präpositionen mit Genitiv, Dativ und Akkusativ (wegen des, seit dem, ohne den)",
  organon_knochen: "Grammatik Gr10: Adjektivendungen, n-Deklination (dem Kollegen), Genitiv statt „dem … sein“",
  organon_gelenke: "Grammatik Gr2: feste Präpositionen nach Verben, Adjektiven und Nomen",
  organon_artikel: "Grammatik Gr12: ein und kein in allen Fällen (einen, einem, eines, keinen, keinem …)",
  organon_muskel: "Grammatik Gr3: starke und schwache Verben, Partizip II, Vokalwechsel im Präsens und Imperativ",
  organon_reflex: "Grammatik Gr7/Gr9/Gr4: Plusquamperfekt mit nachdem, Konjunktiv II, Konjunktiv I in der indirekten Rede",
  organon_nerven: "Grammatik Gr5: Kongruenz von Subjekt und Verb, seit oder seid",
  organon_synapse: "Grammatik Gr11: Relativpronomen (dessen, deren, denen), alles, was, eindeutiger Bezug",
  organon_wirbel: "Satzbau Sb1/Sb2/Sb8: Verbstellung, Satzklammer, vollständige Sätze, „Der Grund ist, dass …“",
  organon_diktat: "Grammatik und Satzbau im Diktat: jede Endung zählt",
  organon_boss: "Grammatik Gr1–Gr11 und Satzbau gemischt",
  echo_archiv_z: "Zeichensetzung Z1–Z12 gemischt: das Original wiederherstellen",
  echo_instanz_z: "Zeichensetzung Z1–Z11 gemischt",
  echo_archiv_r: "Rechtschreibung R1–R14 gemischt: häufig ist nicht gleich richtig",
  echo_instanz_r: "Rechtschreibung R1–R14 gemischt",
  echo_archiv_gr: "Grammatik Gr1/Gr2/Gr4: Präpositionen mit Genitiv und Dativ, feste Präpositionen, indirekte Rede",
  echo_instanz_gr: "Grammatik Gr1–Gr9 gemischt",
  echo_archiv_sb: "Satzbau Sb1–Sb5: Verbstellung nach weil/denn, Gelenkwörter, Adverbialsätze, Satzgefüge",
  echo_instanz_sb: "Satzbau Sb1–Sb5 gemischt",
  echo_boss: "Alle Bereiche gemischt: R, Gr, Z und Sb",
  station_wortarten: "Grammatik Gr6: Wortarten bestimmen (Nomen, Verb, Adjektiv, Adverb, Präposition, Konjunktion, Subjunktion)",
  station_satzglieder: "Satzbau Sb7: Satzglieder mit Umstell- und Frageprobe, Verb an zweiter Stelle",
  station_tempus: "Grammatik Gr7/Gr3: Tempusformen, Vorzeitigkeit mit nachdem, Präsens in der Textwiedergabe, starke Verben",
  station_passiv: "Grammatik Gr8: Vorgangs- und Zustandspassiv, „worden“, Passiv mit Modalverb",
  station_modi: "Grammatik Gr9: Indikativ, Imperativ, Konjunktiv II (Irreales, Höflichkeit, würde-Form)",
  station_adverbial: "Satzbau Sb4/Sb1 und Zeichensetzung Z4: Adverbialsätze bestimmen, passende Einleitewörter, als oder wenn, Kommas",
  station_zitate: "Zeichensetzung Z12: direkt und indirekt zitieren, Zeilenangabe, […], Zitat im Zitat",
  station_klausur: "Alle Bereiche gemischt, ohne Markierung: R, Gr, Z und Sb wie am Klausurrand",
  station_redewiedergabe: "Grammatik Gr4: indirekte Rede mit Konjunktiv I, Ersatzform, Pronomen, Fragen und Aufforderungen",
};

/** Kurzer Hinweistext, was eine Quest übt, oder null. */
export function bezugHinweis(id) {
  return (id && BEZUG[id]) || null;
}
