// Lehrercodes: Die Lehrkraft verteilt Codes für Leistungen im Unterricht
// (Teamarbeit, mündliche Beiträge, korrigierte Texte, ...).
//
// NEU: tools/lehrercodes.html erzeugt Codes mit eingebauter Prüfsumme (src/codesignatur.js).
// Diese funktionieren sofort, hier muss nichts mehr eingetragen werden.
// Die Liste unten enthält nur noch ältere Codes und die Sprungcodes – als SHA-256-Prüfsummen,
// nicht die Codes selbst.
//
// Hinweis: Jeder Code kann pro Gerät nur einmal eingelöst werden.
// Auf einem anderen Gerät funktioniert derselbe Code noch einmal –
// deshalb Codes am besten einzeln an Personen ausgeben.
//
// Format:  "<sha256 des Codes>": { xp: <Zahl>, grund: "<Text>", gegenstand?: "<id>" },
//
// Sprungcodes (nur für Lehrkräfte): { sprung: "<id aus sprungpunkte.js>" } springt an eine Stelle
// im Spiel, { sprung: "menue" } zeigt eine Liste aller Stellen. Sie können beliebig oft benutzt
// werden; der Spielstand wird dabei als Testspielstand markiert. Die Codes selbst stehen nicht im
// Repository – die Lehrkraft hat die Liste.

export const CODES = {
  // Noch keine Codes. Sprungcodes kommen hinzu, sobald es mehr Stationen gibt.
};
