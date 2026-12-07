// Beispielaufgaben für das Grundgerüst (Raumstation Orthos, Kommandodeck).
// Sie zeigen, wie Quests aufgebaut sind. Die richtigen Inhalte kommen aus dem Fehlerkatalog
// (docs/fehlerkatalog.md), sobald die Übungsmaterialien ausgewertet sind.
//
// Alle Sätze sind selbst geschrieben. Erklärungen nennen immer die Regel und eine Probe,
// damit man nicht nur rät.

/** Funkkonsole: Der erste Funkspruch – das oder dass (Rechtschreibung, R) */
export const FUNKSPRUCH = [
  {
    typ: "auswahl",
    frage: "Im Funkspruch fehlt ein Wort: „Die Kommandantin meldet, ___ der Kontakt zur Sonde abgebrochen ist.“",
    optionen: ["dass", "das"],
    richtig: 0,
    mischen: false,
    erklaerung: "„dass“ leitet hier einen Nebensatz ein (Konjunktion). Probe: Kannst du „dieses“ oder „welches“ einsetzen? Nein – also „dass“.",
  },
  {
    typ: "luecke",
    frage: "Setze „das“ oder „dass“ ein.",
    text: "Das Signal, {das} wir gestern empfangen haben, war verrauscht. Wir hoffen, {dass} die Antenne bald repariert ist, denn {das} wäre eine große Hilfe.",
    auswahl: true,
    ablenker: [],
    erklaerung: "„das“ kann man durch „welches“ (das Signal, welches …) oder „dies“ (denn dies wäre …) ersetzen. „dass“ lässt sich nicht ersetzen: Es verbindet einen Nebensatz mit dem Hauptsatz (wir hoffen, dass …).",
  },
];

/** Funkoffizier Tarek: Das Logbuch – Kommas bei Nebensätzen (Zeichensetzung, Z) */
export const LOGBUCH = [
  {
    typ: "auswahl",
    frage: "Welcher Logbuch-Eintrag ist richtig geschrieben?",
    optionen: [
      "Wir starten, sobald das Signal stabil ist.",
      "Wir starten sobald, das Signal stabil ist.",
      "Wir starten sobald das Signal, stabil ist.",
    ],
    richtig: 0,
    erklaerung: "Der Nebensatz beginnt mit „sobald“ und endet mit dem konjugierten Verb („ist“). Das Komma steht vor dem Einleitewort, also zwischen Hauptsatz und Nebensatz.",
  },
  {
    typ: "richtigfalsch",
    frage: "Stimmen die Kommas in diesen Einträgen?",
    aussagen: [
      ["Weil der Sensor ausfiel, mussten wir umkehren.", true],
      ["Die Crew, die auf dem Mond arbeitet meldet sich jeden Abend.", false],
      ["Ich glaube, dass wir den Fehler gefunden haben.", true],
    ],
    erklaerung: "Ein Nebensatz wird vom Hauptsatz durch Komma getrennt. Steht er mitten im Satz (eingeschoben), braucht er zwei Kommas: „Die Crew, die auf dem Mond arbeitet, meldet sich …“",
  },
];
