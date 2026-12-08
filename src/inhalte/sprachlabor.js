// Nebenquests auf der Station Orthos: das Sprachlabor. Grundwissen über das Sprachsystem –
// Wortarten, Satzglieder, Tempus, Aktiv und Passiv, Modi und die Redewiedergabe mit dem Konjunktiv.
// Wer weiß, wie Sprache gebaut ist, kann Fehler nicht nur finden, sondern auch begründen.
//
// Alle Sätze sind selbst geschrieben. Jede Aufgabe nennt ihre Regel (Gr…, Sb…) und eine Probe in der Erklärung.

/** Dr. Lind: Der Wortscanner – Wortarten (Gr6) */
export const WORTARTEN = [
  {
    typ: "zuordnen",
    frage: "Der Scanner hat einen Funkspruch zerlegt: „Die neue Pilotin landet morgen auf dem Mond.“ Ordne jedem Wort seine Wortart zu.",
    beispiel: ["Die", "Artikel"],
    paare: [["Pilotin", "Nomen"], ["landet", "Verb"], ["neue", "Adjektiv"], ["auf", "Präposition"], ["morgen", "Adverb"]],
    ablenker: ["Konjunktion", "Pronomen"],
    erklaerung: "Nomen haben einen Artikel (die Pilotin), Verben lassen sich konjugieren (ich lande, du landest), Adjektive steigern (neu – neuer). Präpositionen stehen vor einem Nomen und bestimmen den Fall (auf dem Mond). Adverbien wie „morgen“ verändern ihre Form nie.",
    regel: "Gr6",
  },
  {
    typ: "auswahl",
    frage: "„Wir landen nicht, weil der Sturm zu stark ist.“ Welche Wortart ist „weil“?",
    optionen: [
      "Subjunktion – sie leitet einen Nebensatz ein, das Verb steht am Ende.",
      "Konjunktion – sie verbindet zwei Hauptsätze.",
      "Präposition – sie bestimmt den Fall des folgenden Nomens.",
    ],
    richtig: 0,
    mischen: false,
    erklaerung: "Probe mit der Verbstellung: Nach „weil“ steht das gebeugte Verb am Ende („… weil der Sturm zu stark ist“). Das zeigt eine Subjunktion. Nach der Konjunktion „denn“ bliebe der Hauptsatz normal: „denn der Sturm ist zu stark“.",
    regel: "Gr6",
  },
  {
    typ: "richtigfalsch",
    frage: "Stimmen die Notizen von Dr. Lind?",
    aussagen: [
      ["In „beim Reparieren“ ist „Reparieren“ ein Nomen.", true],
      ["„deshalb“ ist eine Konjunktion wie „und“.", false],
      ["In „Sie arbeitet schnell“ ist „schnell“ ein Adjektiv.", true],
      ["„trotz“ ist eine Präposition und verlangt den Genitiv.", true],
    ],
    erklaerung: "„beim Reparieren“: Ein Verb wird mit Artikel zum Nomen. „deshalb“ ist ein Adverb: Danach folgt sofort das Verb („Deshalb landen wir.“). „schnell“ lässt sich steigern (schneller) – es ist ein Adjektiv, das hier sagt, wie sie arbeitet. „trotz des Sturms“: Präposition mit Genitiv.",
    regel: ["Gr6", "Gr1"],
  },
  {
    typ: "luecke",
    frage: "Das Rauschen tauscht gern Wörter, die gleich klingen. Welche Wortart ist jeweils gemeint?",
    text: "In „Das Signal ist schwach“ ist „Das“ ein {Artikel}. In „Das glaube ich nicht“ ist „Das“ ein {Pronomen}. In „Ich hoffe, dass es klappt“ ist „dass“ eine {Subjunktion}.",
    auswahl: true,
    ablenker: ["Adverb", "Präposition"],
    erklaerung: "Ein Artikel begleitet ein Nomen (das Signal). Ein Pronomen steht für etwas und lässt sich durch „dies“ ersetzen (Dies glaube ich nicht). „dass“ leitet einen Nebensatz ein und lässt sich nicht ersetzen – deshalb schreibt man es mit ss (Regel R1).",
    regel: ["Gr6", "R1"],
  },
];

/** Navigator Falk: Die Kursanweisung – Satzglieder (Sb7) */
export const SATZGLIEDER = [
  {
    typ: "auswahl",
    frage: "Wie viele Satzglieder hat dieser Satz? „Der Frachter aus dem Gürtel erreicht morgen früh das Dock.“",
    optionen: ["vier", "sechs", "neun"],
    richtig: 0,
    mischen: false,
    erklaerung: "Umstellprobe: Was beim Umstellen zusammenbleibt, ist ein Satzglied. „Morgen früh | erreicht | der Frachter aus dem Gürtel | das Dock.“ – also vier: Subjekt, Prädikat, Adverbiale der Zeit, Akkusativobjekt.",
    regel: "Sb7",
  },
  {
    typ: "zuordnen",
    frage: "„Gestern hat Kommandantin Vega dem Piloten eine neue Route geschickt.“ Bestimme die Satzglieder mit der Frageprobe.",
    paare: [
      ["Kommandantin Vega", "Subjekt (wer?)"],
      ["hat … geschickt", "Prädikat"],
      ["dem Piloten", "Dativobjekt (wem?)"],
      ["eine neue Route", "Akkusativobjekt (wen oder was?)"],
      ["Gestern", "Adverbiale der Zeit (wann?)"],
    ],
    ablenker: ["Genitivobjekt (wessen?)"],
    erklaerung: "Frageprobe: Wer hat geschickt? – Kommandantin Vega. Wem? – dem Piloten. Wen oder was? – eine neue Route. Wann? – gestern. Das Prädikat besteht hier aus zwei Teilen (hat … geschickt) und bildet eine Klammer um den Satz.",
    regel: "Sb7",
  },
  {
    typ: "ordnen",
    frage: "Die Kursanweisung ist durcheinander. Bau den Aussagesatz: Er soll mit „Wegen des Sturms“ beginnen.",
    teile: ["Wegen des Sturms", "bleibt", "die Fähre", "bis morgen", "im Dock."],
    loesungen: ["Wegen des Sturms bleibt bis morgen die Fähre im Dock."],
    erklaerung: "Im Aussagesatz steht das gebeugte Verb immer an zweiter Stelle – egal, welches Satzglied vorne steht. Danach folgt meist das Subjekt: „Wegen des Sturms | bleibt | die Fähre …“.",
    regel: ["Sb7", "Sb2"],
  },
  {
    typ: "richtigfalsch",
    frage: "Navigator Falk testet dein Wissen. Richtig oder falsch?",
    aussagen: [
      ["In „Mir fehlt der Schlüssel“ ist „mir“ das Subjekt.", false],
      ["In „Den Bericht schreibt die Ingenieurin“ ist „die Ingenieurin“ das Subjekt.", true],
      ["Ein Satzglied kann aus mehreren Wörtern bestehen.", true],
      ["Im Aussagesatz steht das gebeugte Verb immer am Ende.", false],
    ],
    erklaerung: "Das Subjekt steht im Nominativ und antwortet auf „wer oder was?“: Wer oder was fehlt? – der Schlüssel. „mir“ ist Dativobjekt. Auch wenn das Objekt vorne steht, bleibt „die Ingenieurin“ Subjekt. Im Aussagesatz steht das gebeugte Verb an Stelle zwei, nur im Nebensatz am Ende.",
    regel: "Sb7",
  },
];

/** Archivterminal: Das Zeitarchiv – Tempus (Gr7) und Verbformen (Gr3) */
export const TEMPUS = [
  {
    typ: "zuordnen",
    frage: "Im Zeitarchiv sind die Etiketten abgefallen. Ordne jede Form ihrem Tempus zu.",
    paare: [
      ["die Crew startet", "Präsens"],
      ["die Crew startete", "Präteritum"],
      ["die Crew ist gestartet", "Perfekt"],
      ["die Crew war gestartet", "Plusquamperfekt"],
      ["die Crew wird starten", "Futur I"],
    ],
    ablenker: ["Futur II"],
    erklaerung: "Präsens und Präteritum bestehen aus einem Wort. Perfekt: „haben/sein“ im Präsens + Partizip II. Plusquamperfekt: „haben/sein“ im Präteritum + Partizip II. Futur I: „werden“ + Infinitiv. (Futur II wäre: die Crew wird gestartet sein.)",
    regel: "Gr7",
  },
  {
    typ: "luecke",
    frage: "„nachdem“ verlangt eine frühere Zeitstufe im Nebensatz. Wähle die passende Form.",
    text: "Nachdem die Technikerin das Kabel {ausgetauscht hatte}, lief das System wieder. Nachdem sie das Protokoll {geschrieben hat}, geht sie in die Pause.",
    auswahl: true,
    ablenker: ["austauschte", "schreibt"],
    erklaerung: "Was vorher geschehen ist, steht eine Zeitstufe früher: Hauptsatz im Präteritum (lief) → Nebensatz im Plusquamperfekt (ausgetauscht hatte). Hauptsatz im Präsens (geht) → Nebensatz im Perfekt (geschrieben hat).",
    regel: "Gr7",
  },
  {
    typ: "auswahl",
    frage: "Aus einer Textanalyse im Bordarchiv: „In seinem Kommentar ___ der Autor, dass Funkverkehr ohne Regeln unmöglich sei.“ Welche Form passt?",
    optionen: ["behauptet", "behauptete", "hatte behauptet"],
    richtig: 0,
    mischen: false,
    erklaerung: "Wer einen Text wiedergibt oder analysiert, schreibt im Präsens: Der Text sagt das jetzt noch, jedes Mal, wenn man ihn liest. Probe: Kann ich „in diesem Text“ davorsetzen? Dann Präsens.",
    regel: "Gr7",
  },
  {
    typ: "umschalten",
    frage: "Die Stationschronik steht im Präteritum, aber das Rauschen hat einige Formen verbogen. Tippe die Verben an, bis alle stimmen.",
    text: "Am dritten Tag {empfang|*empfing#Gr3} die Station ein schwaches Signal. Funkoffizier Tarek {rufte|*rief#Gr3} sofort die Kommandantin. Vega {*erschrak|erschreckte#Gr3}, als sie die Daten {sieht|*sah#Gr7}: Die Sonde {hatte|*war#Gr7} schon vor Tagen vom Kurs abgekommen. Niemand {*wusste|weißte#Gr3}, wie lange sie schon durch das All {triebte|*trieb#Gr3}.",
    erklaerung: "Starke Verben ändern im Präteritum ihren Stammvokal: empfangen – empfing, rufen – rief, treiben – trieb, wissen – wusste. „erschrecken“ ohne Objekt ist stark (sie erschrak), mit Objekt schwach (sie erschreckte die Crew). Eine Erzählung bleibt im Präteritum (sah, nicht sieht). Verben der Bewegung bilden Perfekt und Plusquamperfekt mit „sein“: war abgekommen.",
    regel: ["Gr3", "Gr7"],
  },
];

/** Chefingenieurin Brandt: Die Wartungsanleitung – Aktiv und Passiv (Gr8) */
export const PASSIV = [
  {
    typ: "auswahl",
    frage: "Welcher Satz steht im Vorgangspassiv?",
    optionen: ["Die Luke wird geschlossen.", "Die Luke ist geschlossen.", "Die Luke schließt sich."],
    richtig: 0,
    mischen: false,
    erklaerung: "Vorgangspassiv: „werden“ + Partizip II – jemand ist gerade dabei, die Luke zu schließen. „Die Luke ist geschlossen“ ist Zustandspassiv („sein“ + Partizip II): Das Ergebnis ist schon da. „schließt sich“ ist Aktiv mit Reflexivpronomen.",
    regel: "Gr8",
  },
  {
    typ: "luecke",
    frage: "Brandt schreibt die Anleitung ins Passiv um. Ergänze die fehlenden Verbteile.",
    text: "Aktiv: Die Technikerin prüft die Leitungen. → Passiv: Die Leitungen {werden} von der Technikerin {geprüft}. Aktiv: Der Roboter reinigte den Filter. → Passiv: Der Filter {wurde} vom Roboter {gereinigt}. Aktiv: Man hat die Ventile ausgetauscht. → Passiv: Die Ventile sind ausgetauscht {worden}.",
    erklaerung: "Das Akkusativobjekt des Aktivsatzes wird im Passiv zum Subjekt. Das Tempus bleibt gleich: prüft → werden geprüft, reinigte → wurde gereinigt. Im Perfekt Passiv heißt es „worden“, nicht „geworden“: sind ausgetauscht worden.",
    regel: "Gr8",
  },
  {
    typ: "richtigfalsch",
    frage: "Brandts Notizen zum Passiv. Richtig oder falsch?",
    aussagen: [
      ["Im Passiv kann man die handelnde Person mit „von“ nennen oder ganz weglassen.", true],
      ["„Das Dock ist seit gestern gesperrt.“ steht im Vorgangspassiv.", false],
      ["„Die Proben sind analysiert geworden.“ ist richtig.", false],
      ["Anleitungen stehen oft im Passiv, weil die Handlung wichtiger ist als die Person.", true],
    ],
    erklaerung: "„von“ nennt, wer handelt (von der Technikerin), man kann es aber weglassen. „ist gesperrt“ beschreibt einen Zustand (Zustandspassiv). Im Perfekt Passiv steht „worden“: Die Proben sind analysiert worden. In Anleitungen zählt, was getan wird, nicht wer es tut.",
    regel: "Gr8",
  },
  {
    typ: "auswahl",
    frage: "Formuliere die Wartungsregel im Passiv: „Man muss den Druck täglich kontrollieren.“",
    optionen: [
      "Der Druck muss täglich kontrolliert werden.",
      "Der Druck wird täglich kontrollieren müssen.",
      "Der Druck muss täglich kontrolliert worden.",
    ],
    richtig: 0,
    erklaerung: "Passiv mit Modalverb: Modalverb + Partizip II + „werden“ am Ende (muss kontrolliert werden). Das „man“ des Aktivsatzes fällt im Passiv weg.",
    regel: "Gr8",
  },
];

/** Kommunikationsoffizierin Osei: Wirklichkeit oder Möglichkeit? – Modi (Gr9) */
export const MODI = [
  {
    typ: "zuordnen",
    frage: "Osei sortiert die Funksprüche des Tages. Welcher Modus steckt in welchem Satz?",
    paare: [
      ["Die Fähre landet um acht Uhr.", "Indikativ: Wirklichkeit"],
      ["Schließen Sie bitte die Luke!", "Imperativ: Aufforderung"],
      ["Wenn wir mehr Treibstoff hätten, könnten wir starten.", "Konjunktiv II: nicht wirklich"],
      ["Könnten Sie mir den Bericht schicken?", "Konjunktiv II: höfliche Bitte"],
      ["Vega sagt, die Fähre lande um acht.", "Konjunktiv I: indirekte Rede"],
    ],
    erklaerung: "Der Indikativ stellt etwas als wirklich dar. Der Imperativ fordert auf. Der Konjunktiv II zeigt, dass etwas nicht wirklich ist (hätten, könnten), oder macht eine Bitte höflicher. Der Konjunktiv I gibt wieder, was jemand gesagt hat.",
    regel: ["Gr9", "Gr4"],
  },
  {
    typ: "luecke",
    frage: "Ergänze die Formen im Konjunktiv II.",
    text: "Wenn das Rauschen nicht {wäre}, {hätten} wir längst Kontakt zur Kolonie. Ich {würde} gern wissen, wer es erzeugt.",
    auswahl: true,
    ablenker: ["ist", "haben", "werde"],
    erklaerung: "Der Satz beschreibt etwas, das nicht wirklich ist: Das Rauschen ist ja da. Darum Konjunktiv II: sein → wäre, haben → hätten. Bei den meisten anderen Verben nimmt man die würde-Form (würde wissen).",
    regel: "Gr9",
  },
  {
    typ: "auswahl",
    frage: "Welcher Satz ist sprachlich am besten?",
    optionen: [
      "Wenn ich mehr Zeit hätte, würde ich den Kurs wiederholen.",
      "Wenn ich mehr Zeit haben würde, würde ich den Kurs wiederholen.",
      "Wenn ich mehr Zeit habe, hätte ich den Kurs wiederholt.",
    ],
    richtig: 0,
    erklaerung: "Bei „haben“, „sein“ und den Modalverben nimmt man die eigene Form des Konjunktivs II (hätte, wäre, könnte). Zwei „würde“ in einem Satz klingen schwerfällig. Im dritten Satz passen die Zeitstufen nicht zusammen.",
    regel: "Gr9",
  },
  {
    typ: "richtigfalsch",
    frage: "Richtig oder falsch?",
    aussagen: [
      ["„Komm sofort zurück!“ steht im Imperativ.", true],
      ["„käme“ ist der Konjunktiv II von „kommen“.", true],
      ["Den Konjunktiv II bildet man immer mit „würde“.", false],
      ["„Ich hätte gern einen Kaffee.“ ist eine höfliche Bitte im Konjunktiv II.", true],
    ],
    erklaerung: "Viele starke Verben haben eine eigene Form des Konjunktivs II: kommen – käme, gehen – ginge, wissen – wüsste. Die würde-Form ist ein Ersatz, wenn die eigene Form ungewohnt klingt oder wie das Präteritum aussieht (sie arbeiteten → sie würden arbeiten).",
    regel: "Gr9",
  },
];

/** Kommunikationsoffizierin Osei: Der Bericht an den Systemrat – Redewiedergabe mit Konjunktiv I (Gr4) */
export const REDEWIEDERGABE = [
  {
    typ: "auswahl",
    frage: "Vega sagt: „Das Rauschen ist kein Naturphänomen.“ Wie gibt Osei das im Bericht wieder?",
    optionen: [
      "Vega sagt, das Rauschen sei kein Naturphänomen.",
      "Vega sagt, das Rauschen ist kein Naturphänomen.",
      "Vega sagt, das Rauschen wäre kein Naturphänomen.",
    ],
    richtig: 0,
    mischen: false,
    erklaerung: "In der indirekten Rede steht der Konjunktiv I: ist → sei. Damit zeigt man: Das hat Vega gesagt – der Bericht gibt es nur wieder. Der Indikativ ist umgangssprachlich, im Bericht und in der Textanalyse ist er ein Fehler. Den Konjunktiv II nimmt man nur, wenn der Konjunktiv I wie der Indikativ aussieht.",
    regel: "Gr4",
  },
  {
    typ: "zuordnen",
    frage: "Osei legt eine Liste an: Indikativ links, Konjunktiv I rechts. Ordne zu.",
    paare: [["er hat", "er habe"], ["sie kann", "sie könne"], ["es wird", "es werde"], ["sie ist", "sie sei"], ["er weiß", "er wisse"]],
    ablenker: ["er hätte", "sie wäre"],
    erklaerung: "Den Konjunktiv I bildet man vom Infinitivstamm + e: hab-e, könn-e, werd-e, wiss-e. „sein“ ist besonders: sei. „hätte“ und „wäre“ sind Formen des Konjunktivs II (vom Präteritum: hatte → hätte, war → wäre).",
    regel: "Gr4",
  },
  {
    typ: "luecke",
    frage: "Osei schreibt den Bericht. Wähle die richtige Form. Achtung: Sieht der Konjunktiv I aus wie der Indikativ, nimmt man den Konjunktiv II.",
    text: "Die Ingenieure erklären, sie {hätten} den Fehler gefunden. Kommandantin Vega betont, die Station {sei} sicher. Sie fügt hinzu, die Crew {arbeite} rund um die Uhr.",
    auswahl: true,
    ablenker: ["haben", "ist", "arbeitet"],
    erklaerung: "„sie haben“ ist im Konjunktiv I auch „sie haben“ – man könnte es für den Indikativ halten. Darum weicht man auf den Konjunktiv II aus: sie hätten. „sei“ und „arbeite“ sind eindeutig Konjunktiv I.",
    regel: "Gr4",
  },
  {
    typ: "umschalten",
    frage: "Vega sagte: „Ich habe die Peilung gestartet. Wir wissen noch nicht, wer das Rauschen erzeugt. Aber ich bin sicher, dass wir es finden.“ Das Rauschen hat Oseis Wiedergabe verdreht. Tippe die Wörter an, bis alles stimmt.",
    text: "Kommandantin Vega erklärte, {ich|*sie#Gr4} {hat|*habe#Gr4} die Peilung gestartet. Die Crew {weiß|*wisse#Gr4} noch nicht, wer das Rauschen {*erzeuge|erzeugt#Gr4}. Aber {ich|*sie#Gr4} {bin|*sei#Gr4} sicher, dass {wir|*man#Gr4} es finden {wird|*werde#Gr4}.",
    erklaerung: "In der indirekten Rede ändern sich die Pronomen: Aus „ich“ wird „sie“ (Vega), aus „wir“ wird „man“ oder „die Crew“. Die Verben stehen im Konjunktiv I: habe, wisse, erzeuge, sei, werde – auch in Nebensätzen und indirekten Fragen.",
    regel: "Gr4",
  },
  {
    typ: "auswahl",
    frage: "Tarek fragt: „Kommt die Fähre heute noch?“ Wie lautet die indirekte Frage?",
    optionen: [
      "Tarek fragt, ob die Fähre heute noch komme.",
      "Tarek fragt, die Fähre komme heute noch.",
      "Tarek fragt, ob kommt die Fähre heute noch.",
    ],
    richtig: 0,
    erklaerung: "Eine Ja-Nein-Frage wird in der indirekten Rede mit „ob“ eingeleitet, eine W-Frage mit dem Fragewort (wann, warum …). Danach folgt ein Nebensatz: Das Verb steht am Ende, im Konjunktiv I (komme).",
    regel: "Gr4",
  },
  {
    typ: "auswahl",
    frage: "Vega befiehlt: „Schließen Sie sofort alle Luken!“ Wie gibt man diese Aufforderung wieder?",
    optionen: [
      "Vega befiehlt, man solle sofort alle Luken schließen.",
      "Vega befiehlt, schließen Sie sofort alle Luken.",
      "Vega befiehlt, man würde sofort alle Luken schließen.",
    ],
    richtig: 0,
    erklaerung: "Aufforderungen gibt man mit „sollen“ (oder höflicher „mögen“) im Konjunktiv I wieder: man solle …, sie möge … Der Imperativ bleibt nur in der wörtlichen Rede mit Anführungszeichen.",
    regel: "Gr4",
  },
  {
    typ: "richtigfalsch",
    frage: "Zum Schluss: Wozu braucht man die indirekte Rede außerhalb der Station? Richtig oder falsch?",
    aussagen: [
      ["In einer Textanalyse gibt man die Position des Autors im Konjunktiv I wieder.", true],
      ["Mit dem Konjunktiv I zeigt man, dass man die Aussage für falsch hält.", false],
      ["Sieht der Konjunktiv I aus wie der Indikativ, nimmt man den Konjunktiv II.", true],
      ["Nach „dass“ darf in der indirekten Rede kein Konjunktiv stehen.", false],
    ],
    erklaerung: "Der Konjunktiv I ist neutral: Er zeigt nur, dass man fremde Worte wiedergibt, nicht, ob man zustimmt. Deshalb ist er in Textanalyse und Erörterung so wichtig („Der Autor meint, Bildung sei …“). Auch nach „dass“ ist er richtig: Sie sagt, dass sie komme.",
    regel: "Gr4",
  },
];
