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
// werden; der Spielstand wird dabei als Testspielstand markiert. Die Klartext-Liste für die Lehrkraft
// liegt in tools/.lehrkraft/sprungcodes.md (bewusst so entschieden: Finden Lernende sie, ist das kein Schaden).

export const CODES = {
  // Sprungcodes (Klartext in tools/.lehrkraft/sprungcodes.md)
  "d4446226ff484b359558d516401d6a5688a2d986abbae973599abb1a6e26d17b": { sprung: "menue", grund: "Sprungmenü (alle Stellen)" },
  "474088f87d1a188145b091dbb57951731c8b204acd6c0275d13256f58bffd08e": { sprung: "station", grund: "Sprungcode" },
  "1ba1766acd2a3970404a6217f7a8da2cf2e915f0e746e9b10bafd59347829a05": { sprung: "station_quests", grund: "Sprungcode" },
  "89f83c82252dc00664ccea0b174fd2b080050bd1cda8e4433c0f53e4038f5ed3": { sprung: "station_ende", grund: "Sprungcode" },
  "fcabd034bd9a12ad10dbe7365002dfa8d8d873ce262aa502032a3f10da237263": { sprung: "kolonios", grund: "Sprungcode" },
  "fe830c42d87798bf7e295855bcbe0461bf9e7dc78b6c00ae51d96d6d6404b7c3": { sprung: "kolonios_frage", grund: "Sprungcode" },
  "4d47035c40fa3a43defa7a3a103c2b6a56fecbf93ab2b199bc15a91af0378f10": { sprung: "kolonios_doppel", grund: "Sprungcode" },
  "93a36bd67f2951e2287ae0dcddf460628b6291a6725276363eb2f71d095594ab": { sprung: "kolonios_boss", grund: "Sprungcode" },
  "d9967071ffd25b5518f739f56f9cd62ceaa60b48531bf93ac57e2b6b2d86b0c6": { sprung: "orthogon", grund: "Sprungcode" },
  "caab16e5678d4673bd2620b71d169108917d651b076b3ffe0dd6cc70be0d6f8c": { sprung: "orthogon_brunnen", grund: "Sprungcode" },
  "a24ef2159cd6f5ae6730e538692e90ba336346f4f2feca6954668950de4beabd": { sprung: "orthogon_archiv", grund: "Sprungcode" },
  "315b451782fbbfbd3e304b6039e9d1fddb7c7a6fba42cbc6e755552cf788d6bb": { sprung: "orthogon_boss", grund: "Sprungcode" },
  "3e934b664a7e129ec402158f7dd4a165d87fa6109dffb3db4b59f2039851f5e3": { sprung: "organon", grund: "Sprungcode" },
  "6c43906aa263fb45b88e2da0c8ce01322d85ae82558e54c8aa1cf42bc83c6393": { sprung: "organon_muskel", grund: "Sprungcode" },
  "176103f98e164be8cfc7773e2cbb4e460d998a0f73b803934ec14bb8586a9eaa": { sprung: "organon_wirbel", grund: "Sprungcode" },
  "46c97faa44f5df20a013537cd0d35cac1582e6be4b503f6397a0aa6f0f3bf647": { sprung: "organon_herz", grund: "Sprungcode" },
  "652ca971355f09893e78e44bef820b228568840075387b3be0b51323caf773cd": { sprung: "echo", grund: "Sprungcode" },
  "fa726375f30f025f0fd566bda2b91cd3f353e3690782905ae18939e79121a5bc": { sprung: "echo_woerter", grund: "Sprungcode" },
  "23fe28c43d99b73af43af86de8ca492e8e3429d6f89923b39235ab59babf13d8": { sprung: "echo_saetze", grund: "Sprungcode" },
  "19cacace7e8a31de6eb325fbe9f6a6047a8ccbf53e96c0f3ea475e1c4819c9f9": { sprung: "echo_kern", grund: "Sprungcode" },
  "d02dd1476dc5cd1d62db913159485c54dd1e85b8776a24527d3b374e0da097c8": { sprung: "station_klausur", grund: "Sprungcode" },
};
