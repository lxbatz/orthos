// Alle Gegenstände des Spiels.
// effekt: optionale Spielwirkung (wird im Code ausgewertet):
//   "hinweis_buchstabe" – zeigt in Lückentexten den ersten Buchstaben
//   "extra_herz"        – +1 Herz in Bosskämpfen
// lesen: optionaler Text, der im Inventar gelesen werden kann.

export const GEGENSTAENDE = {
  heldenpass: {
    name: "Crewausweis",
    icon: "🪪",
    text: "Dein Ausweis als Mitglied der Crew von Station Orthos.",
  },
  orden: {
    name: "Orden der Station Orthos",
    icon: "🎖️",
    text: "Von Kommandantin Vega für das Ende der Funkstille. Auf der Rückseite steht: „Prüfen musst du selbst.“",
  },
  grammatikmodul: {
    name: "Grammatikmodul",
    icon: "🧩",
    text: "Von Dr. Lind aus dem Sprachlabor. Es prüft im Hintergrund mit und schenkt dir in Kämpfen ein zusätzliches Herz.",
    effekt: "extra_herz",
  },
};
