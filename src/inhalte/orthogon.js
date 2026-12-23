// Aufgaben auf Orthogon (Rechtschreibung, R). Alle Sätze sind selbst geschrieben.
// Schwerpunkte sind die großen Fehlertypen: Groß- und Kleinschreibung (R2–R4, R6), Doppelkonsonanten (R11),
// s/ss/ß (R10), Wortende und Endungen (R12, R13) und gleich klingende Wörter (R14).
// Getrennt- und Zusammenschreibung (R7) kommt nur am Rand vor.
//
// Typ „umschalten“ (ui/umschalten.js): {falsch|*richtig#R2} – Wort antippen wechselt die Schreibweise,
// die erste steht am Anfang im Text, die mit * ist richtig.
// Diktate mit pruefe: "alles" – jedes Wort muss stimmen. In Diktaten stehen keine Weltwörter.

/** Dr. Mira Castell, Vorhof: Die Inschrift am Tor – Groß- und Kleinschreibung */
export const INSCHRIFT = [
  {
    typ: "umschalten",
    frage: "Castells Grabungstagebuch hat das Rauschen durcheinandergebracht. Groß oder klein? Tippe die Wörter an, bis alles stimmt.",
    text: "Seit {montag|*Montag|Mondtag|mondtag#R4} dokumentieren wir die Inschriften am Tor. Wir fangen {*morgens|Morgens|morgends|Morgends#R4} früh an, weil es am {nachmittag|*Nachmittag|Nachmitag|nachmitag#R4} zu heiß wird. Beim {abzeichnen|*Abzeichnen|ab zeichnen|Ab zeichnen#R2} der Zeichen ist uns {*etwas|Etwas|etwaß#R2} {merkwürdiges|*Merkwürdiges|Merkwürtiges#R2} aufgefallen: Alle Linien treffen sich im {*rechten|Rechten#R2} Winkel. Das {schwierigste|*Schwierigste|Schwirigste|schwirigste#R2} sind die Stellen, die der Sand abgeschliffen hat.",
    regel: ["R2", "R4"],
    erklaerung: "„Montag“ und „am Nachmittag“ sind Nomen (am = an dem), „morgens“ ist ein Adverb (Endung -s, Frage: wann?). „Beim Abzeichnen“: beim = bei dem, das Verb wird zum Nomen. „etwas Merkwürdiges“: Nach etwas, nichts, viel, alles wird das Adjektiv zum Nomen. „das Schwierigste“: Artikel davor. „rechten“ bleibt klein, denn es beschreibt das Nomen „Winkel“.",
  },
  {
    typ: "auswahl",
    frage: "Castell diktiert ihren Bericht in den Bordcomputer. Welcher Satz ist richtig geschrieben?",
    optionen: [
      "Am Ausfall der Messgeräte ist nur der feine Sand schuld.",
      "Am Ausfall der Messgeräte ist nur der feine Sand Schuld.",
      "Am Ausfall der Messgeräte ist nur der Feine Sand schuld.",
    ],
    richtig: 0,
    regel: "R3",
    erklaerung: "In „schuld sein“ ist „schuld“ kein Nomen mehr – also klein. Groß wäre es mit Artikel: „Der Sand hat die Schuld.“ „fein“ beschreibt den Sand und bleibt klein.",
  },
  {
    typ: "luecke",
    frage: "Castell schreibt an Kommandantin Vega. Setze das Wort in Klammern richtig ein: groß oder klein?",
    text: "Sehr geehrte Frau Vega, vielen Dank für {Ihre} (ihre) Nachricht. Wir freuen uns, {Sie} (sie) bald auf Orthogon zu begrüßen. Leider haben wir noch nichts {Neues} (neues) über das Rauschen herausgefunden. Zum {Öffnen} (öffnen) der Tore brauchen wir Hilfe. Meine Leute bitten {Sie} (sie), {ihnen} (ihnen) Werkzeug mitzubringen.",
    regel: ["R6", "R2"],
    erklaerung: "„Ihre“ und „Sie“ sind die höfliche Anrede an Frau Vega – groß. „ihnen“ meint Castells Leute, nicht Frau Vega – klein. „nichts Neues“: Nach „nichts“ wird das Adjektiv zum Nomen. „Zum Öffnen“: zum = zu dem, das Verb wird zum Nomen.",
  },
  {
    typ: "richtigfalsch",
    frage: "Die Schilder im Lager der Forschungsgruppe: Stimmt die Groß- und Kleinschreibung?",
    aussagen: [
      ["Proben bitte nur vormittags ins Labor bringen.", true],
      ["Die Kisten werden am Freitagabend abgeholt.", true],
      ["Das abgleichen der Messdaten dauert bis Mittwoch.", false],
      ["Besprechung heute abend am Tor.", false],
      ["Vor dem Betreten des Tempels bitte die Schuhe reinigen.", true],
    ],
    regel: ["R2", "R4"],
    erklaerung: "„vormittags“ ist ein Adverb (-s) – klein. „am Freitagabend“ ist ein Nomen – groß. „Das Abgleichen“: Artikel davor, also Nomen. „heute Abend“: Nach heute, gestern und morgen schreibt man die Tageszeit groß. „vor dem Betreten“: Artikel davor – groß.",
  },
  {
    typ: "datenstrom",
    frage: "Die älteste Tafel am Tor kennt weder Lücken noch Großbuchstaben. Mach sie lesbar.",
    text: "{Beim Messen#R2} zeigt sich {das Gute#R2}, {beim Eilen#R2} nur {der Fehler#R2}.",
    regel: "R2",
    erklaerung: "„beim Messen“ und „beim Eilen“ sind Verben als Nomen, „das Gute“ ist ein Adjektiv als Nomen: alle groß. Probe: Artikel oder „beim“ davor? Dann groß.",
  },
];

/** LOT-4, Säulenhof: Das Wartungsprotokoll – Doppelkonsonanten, ck und tz */
export const SAEULEN = [
  {
    typ: "umschalten",
    frage: "LOT-4s Wartungsprotokoll ist verrauscht. Einfacher oder doppelter Konsonant? Tippe die Wörter an.",
    text: "Die Säule an der Ostseite ist um zwei Grad {gekipt|*gekippt|gekibbt#R11}. An der {Stele|*Stelle#R11}, wo sie auf dem Sockel {sizt|*sitzt|sitst#R11}, ist die {*Kante|Kannte|Kande#R11} abgebrochen. Der {*Schaden|Schadden|Schahden#R11} ist zum {*Glück|Glük|Glükk#R11} gering. Für die Reparatur brauche ich einen {Hamer|*Hammer|Hahmer#R11} und genug {*Platz|Plaz|Plats#R11} für ein Gerüst.",
    regel: "R11",
    erklaerung: "Nach kurzem Vokal folgt ein doppelter Konsonant: gekippt (kippen), Stelle, Hammer. Statt zz steht tz (sitzt, Platz), statt kk steht ck (Glück). Nach langem Vokal (Schaden) und nach n (Kante) wird nicht verdoppelt. „kannte“ ist ein anderes Wort: die Vergangenheit von „kennen“.",
  },
  {
    typ: "luecke",
    frage: "In LOT-4s Speicher fehlen Buchstaben. Ergänze: einfacher oder doppelter Konsonant, k oder ck, z oder tz?",
    text: "Die Tre{pp}e zum Brunnenhof hat zehn Stufen. Auf der o{b}ersten Stufe liegt eine Pla{tt}e mit einer Inschrift. Daneben ste{ck}t ein alter Haken in der Wand. Der Stein ist an der Spi{tz}e abgebrochen, aber das Muster ist noch gut zu erke{nn}en. Castell hat das Stü{ck} mit einem Pin{s}el gereinigt.",
    regel: "R11",
    erklaerung: "Kurzer Vokal → doppelt: Treppe, Platte, erkennen. Statt kk steht ck (steckt, Stück), statt zz steht tz (Spitze). „oberste“ hat ein langes o – also nur ein b. „Pinsel“: Nach n wird nicht verdoppelt.",
  },
  {
    typ: "richtigfalsch",
    frage: "LOT-4 hat Notizen für die Forschungsgruppe hinterlassen. Stimmt die Schreibung?",
    aussagen: [
      ["Die Kammer im Westflügel ist leer.", true],
      ["Die Arbeiter kommen erst nach der Mitagspause.", false],
      ["Der Boden ist an dieser Stelle zu glat.", false],
      ["Für die Fugen brauchen wir Kitt und einen Spachtel.", true],
      ["Der Riegel klemmt, deshalb geht die Tür nicht auf.", true],
    ],
    regel: "R11",
    erklaerung: "Kammer, Kitt, klemmt: kurzer Vokal → doppelter Konsonant. „Mittag“ kommt von „Mitte“ – kurzes i, also tt. „glatt“ hat ein kurzes a (glätten) – auch tt. „Spachtel“: Nach ch wird nicht verdoppelt.",
  },
  {
    typ: "auswahl",
    frage: "Welcher Satz aus dem Protokoll ist richtig?",
    optionen: [
      "Der Tempel steht auf einem starcken Fundament.",
      "Der Tempel steht auf einem starken Fundament.",
      "Der Tempel steht auf einem starrken Fundament.",
    ],
    richtig: 1,
    regel: "R11",
    erklaerung: "Nach einem Konsonanten (hier r) steht nie ck und nie tz, und es wird nicht verdoppelt: stark, Bank, Holz, Herz.",
  },
];

/** Stele im Säulenhof: Diktat – Doppelkonsonanten und Großschreibung */
export const DIKTAT_BAU = [
  {
    typ: "diktat",
    pruefe: "alles",
    frage: "Die Bauinschrift ist zu verwittert zum Lesen. Der Übersetzer kann sie nur noch vorsprechen. Schreib mit – jedes Wort muss stimmen.",
    sprecher: "Bauinschrift (Übersetzung)",
    text: "Die Bauinschrift berichtet von einem Volk, das alles im rechten Winkel errichtete. Zum Messen benutzten die Baumeister ein Lot und ein Winkelmaß. Wer eine Säule schief stellte, musste sie wieder abreißen. Etwas Krummes galt bei ihnen als Fehler.",
    regel: ["R11", "R2", "R10"],
    erklaerung: "Doppelter Konsonant nach kurzem Vokal: stellte (stellen), Krummes (krumm), musste. Groß: „Zum Messen“ (zum = zu dem) und „Etwas Krummes“ (Signalwort etwas). Klein: „rechten“ beschreibt den Winkel. ß nach langem Vokal oder Doppellaut: Winkelmaß, abreißen.",
  },
];

/** Ingenieur Paulsen, Brunnenhof: Das Wasserprotokoll – s, ss oder ß */
export const WASSER = [
  {
    typ: "umschalten",
    frage: "Paulsens Wartungsbericht stammt aus einem alten Schreibprogramm. s, ss oder ß? Tippe die Wörter an, bis alles stimmt.",
    text: "Seit gestern {fliest|fliesst|*fließt#R10} wieder {*Wasser|Waßer|Waser#R10} durch die Leitungen. Das {Schloß|*Schloss|Schlos#R10} am Hauptventil war verrostet, deshalb {muste|mußte|*musste#R10} ich es {aufschweissen|*aufschweißen|aufschweisen#R10}. Jetzt {*passt|paßt|past#R10} der Druck, und das {grosse|*große|grose#R10} Becken füllt sich. Nur der {Abfluß|*Abfluss|Abflus#R10} im Westen ist noch verstopft.",
    regel: "R10",
    erklaerung: "fließen, aufschweißen, groß: langer Vokal oder Doppellaut (ie, ei, langes o) → ß. Wasser, Schloss, musste, passt, Abfluss: kurzer Vokal → ss. „Schloß, mußte, paßt“ ist alte Schreibung und gilt nicht mehr. „grosse“ ist Schweizer Schreibung – in Deutschland schreibt man „große“.",
  },
  {
    typ: "luecke",
    frage: "Paulsens Notizblock ist nass geworden. Ergänze s, ss oder ß.",
    text: "Der Durchflu{ss} im großen Becken ist zu gering. Ich habe die Wa{ss}ermenge gemessen: Es flie{ß}en nur zwölf Liter pro Minute. Schuld ist ein Ri{ss} im Rohr, der etwa so gro{ß} ist wie ein Daumennagel. Ich lö{s}e jetzt die Schrauben und schlie{ß}e das Ventil.",
    regel: "R10",
    erklaerung: "Kurzer Vokal → ss: Durchfluss, Wasser, Riss. Langer Vokal oder Doppellaut → ß: fließen, groß, schließen. „lösen“: Das s klingt weich (stimmhaft) – einfaches s.",
  },
  {
    typ: "auswahl",
    frage: "Paulsen fragt LOT-4 nach dem Gewicht des Brunnensteins. Welche Antwort ist richtig geschrieben?",
    optionen: [
      "Der Stein hat eine Masse von drei Tonnen.",
      "Der Stein hat eine Maße von drei Tonnen.",
      "Der Stein hat eine Mase von drei Tonnen.",
    ],
    richtig: 0,
    regel: "R10",
    erklaerung: "„die Masse“ (kurzes a) ist das Gewicht. „die Maße“ (langes a) sind Länge, Breite und Höhe. Der Vokal davor entscheidet über ss oder ß.",
  },
  {
    typ: "richtigfalsch",
    frage: "Paulsen hat Warnschilder am Brunnen angebracht. Stimmt die Schreibung?",
    aussagen: [
      ["Vorsicht: Die Quelle unter dem Tempel ist heiß.", true],
      ["Bitte den Schlauch nicht selbst anschliesen.", false],
      ["Die Fliesen am Beckenrand sind nass und rutschig.", true],
      ["Ein grosser Teil der Leitungen ist wieder dicht.", false],
      ["Bis zum Schluss der Arbeiten bleibt das Becken gesperrt.", true],
    ],
    regel: "R10",
    erklaerung: "heiß, anschließen, großer: Doppellaut oder langer Vokal → ß. „Fliesen“: langes i und weiches s (die Fliese) – einfaches s. „nass“, „Schluss“: kurzer Vokal → ss.",
  },
  {
    typ: "verbessern",
    frage: "Der letzte Eintrag kommt von einem Gerät ohne ß. Danach hat jemand geraten. Schreib ihn richtig auf.",
    falsch: "Ausserdem mußte der grosse Filter am Abfluß gereinigt werden.",
    loesung: "Außerdem musste der große Filter am Abfluss gereinigt werden.",
    erklaerung: "Nach langem Vokal oder Doppellaut steht ß (große, außerdem), nach kurzem Vokal ss (musste, Abfluss). Probe: Sprich den Vokal langsam. Lang oder kurz?",
    regel: "R10",
  },
];

/** Kuratorin Nakamura, Archivterrasse: Der Fundkatalog – Wortende, Endungen, gleich klingende Wörter */
export const KATALOG = [
  {
    typ: "umschalten",
    frage: "Ein Eintrag im Fundkatalog. Das Rauschen hat Endungen und Buchstaben am Wortende vertauscht. Tippe die Wörter an.",
    text: "Fundstück 112: eine {*eckige|eckiche|ekige#R13} Tafel aus rotem Stein. Sie lag {seid|*seit|seidt#R14} Jahrhunderten im {Sant|*Sand|Sandt#R12} neben dem {*Weg|Wek|Weeg#R12} zum Sanktum. Das {Ergebniss|*Ergebnis|Ergebniß#R13} der Reinigung ist {*erstaunlich|erstaunlig|erstaunlisch#R13}: Die Inschrift ist {vollständich|*vollständig|volständig|vollstendig#R13} erhalten.",
    regel: ["R12", "R13", "R14"],
    erklaerung: "eckig, vollständig: Adjektive enden nie auf -ich (verlängern: eckige, vollständige). „erstaunlich“ endet auf -lich (erstaunliche – kein g zu hören). Sand – Sande, Weg – Wege: Erst beim Verlängern hört man d und g. „Ergebnis“ hat im Singular ein s, erst der Plural hat ss. „seit“ gibt eine Zeit an, „seid“ ist eine Form von „sein“ (ihr seid).",
  },
  {
    typ: "luecke",
    auswahl: true,
    frage: "Nakamura spricht ihre Notizen ein, die Spracherkennung schreibt mit – und verwechselt gleich klingende Wörter. Wähle das richtige Wort.",
    text: "{Seit} drei Wochen arbeiten wir im Archiv. Ihr {seid} die ersten Besucher, die nicht über den Staub klagen. Die Tafeln, die das Rauschen beschädigt hat, setzen wir {wieder} zusammen. {Statt} zu raten, vergleichen wir jedes Zeichen mit der Normtafel im Sanktum. So haben wir {endlich} eine Spur.",
    ablenker: ["Seid", "seit", "wider", "Stadt", "entlich"],
    regel: "R14",
    erklaerung: "„Seit drei Wochen“ ist eine Zeitangabe. „Ihr seid“ ist eine Form von „sein“. „wieder“ = noch einmal, „wider“ = gegen (widersprechen). „Statt“ = anstatt, „die Stadt“ ist ein Ort. „endlich“ kommt von „Ende“ – mit d.",
  },
  {
    typ: "luecke",
    frage: "Ergänze die Endungen im Fundkatalog: -ig oder -lich, -nis oder -nisse, -in oder -innen?",
    text: "Die Funde aus dem Archiv sind wicht{ig}. Besonders freund{lich} waren die beiden Restaurator{innen}, die uns geholfen haben. Ihre Ergeb{nisse} sind eindeut{ig}: Die Tafeln sind älter als der Tempel. Das Geheim{nis} der Erbauer ist aber noch nicht gelöst.",
    regel: "R13",
    erklaerung: "wichtig, eindeutig: Beim Verlängern hört man das g (wichtige, eindeutige). „freundlich“ ist aus „Freund“ und -lich gebildet. Plural von -in ist -innen (Restauratorinnen), Plural von -nis ist -nisse (Ergebnisse). Im Singular hat „Geheimnis“ nur ein s.",
  },
  {
    typ: "auswahl",
    frage: "Welche Notiz zum Fundort ist richtig?",
    optionen: [
      "Das Grap des Baumeisters liegt am Rand der Terrasse.",
      "Das Grab des Baumeisters liegt am Rant der Terrasse.",
      "Das Grab des Baumeisters liegt am Rand der Terrasse.",
    ],
    richtig: 2,
    regel: "R12",
    erklaerung: "Verlängern: Grab – Gräber, Rand – Ränder. Am Wortende klingt b wie p und d wie t – erst die längere Form verrät den Buchstaben.",
  },
];

/** Archivstele: Diktat – alles gemischt */
export const DIKTAT_ARCHIV = [
  {
    typ: "diktat",
    pruefe: "alles",
    frage: "Die Archivstele öffnet das Tor zum Sanktum erst, wenn ihr Text fehlerfrei vorliegt. Hör zu und schreib mit – jedes Wort muss stimmen.",
    sprecher: "Archivstele",
    text: "Seit dem Morgen sitzen wir über den Tafeln. Die Zeichen sind winzig, aber gut erhalten. Auf der größten Tafel steht, dass die Baumeister jedes Wort gemessen haben, bevor sie es in Stein schlugen. Wer falsch schrieb, musste die ganze Tafel neu anfertigen.",
    regel: ["R14", "R13", "R10", "R11"],
    erklaerung: "„Seit“ gibt eine Zeit an. „dem Morgen“ ist ein Nomen – groß. sitzen (tz), gemessen, musste: kurzer Vokal → doppelter Konsonant. „winzig“: verlängern (winzige) – also -ig. „größten“: langer Vokal → ß. „dass“ leitet einen Nebensatz ein.",
  },
];

/** Endgegner im Sanktum: Obliquus */
export const OBLIQUUS = {
  name: "Obliquus",
  lp: 120,
  schaden: 20,
  einleitung: "Ein Wesen aus Würfeln, keiner davon gerade. Es dreht sich, kippt, verschiebt sich – und mit ihm flackert die Normtafel. „Rechte Winkel? Regeln? Schreib einfach, wie es dir einfällt. Verstehen wird man dich schon.“ Jede richtige Antwort rückt einen seiner Würfel gerade.",
  spott: [
    "Groß, klein – wen interessiert das?",
    "ss, ß, s – ist doch alles dasselbe!",
    "Die Autokorrektur macht das schon.",
    "Hauptsache, man versteht ungefähr, was gemeint ist.",
    "Neunzig Grad sind so langweilig.",
  ],
  sieg: [
    "Ein Würfel nach dem anderen rastet ein, bis Obliquus als gerader Block in sich zusammenfällt.",
    "Die Normtafel hört auf zu flackern. Rund um den Tempel richten sich die schwebenden Quader auf.",
  ],
  niederlage: [
    "Obliquus kippt alles um dich herum, bis dir schwindlig wird. Du ziehst dich zurück.",
    "Schau dir die Regelkarten im Regelarchiv des Bordcomputers (Taste B) an und versuch es dann noch einmal.",
  ],
  fragen: [
    {
      typ: "umschalten",
      frage: "Obliquus verdreht die Inschrift der Normtafel. Stell sie richtig!",
      text: "Beim {*Schreiben|schreiben#R2} kommt es auf jedes Wort an. Wer {Etwas|*etwas|etwaß#R2} {wichtiges|*Wichtiges|Wichtieges#R2} {mitteillt|*mitteilt|miteilt#R11}, {*muss|muß|mus#R10} es richtig schreiben.",
      regel: ["R2", "R10"],
      erklaerung: "„Beim Schreiben“: beim = bei dem → Nomen. „etwas“ ist klein, aber das Adjektiv danach wird zum Nomen: „etwas Wichtiges“. „mitteilt“ hat nur ein l (mitteilen, langes ei). „muss“: kurzes u → ss.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Wir treffen uns morgen früh am großen Becken.",
        "Wir treffen uns Morgen früh am grossen Becken.",
        "Wir treffen uns Morgen Früh am großen Becken.",
      ],
      richtig: 0,
      regel: ["R4", "R10"],
      erklaerung: "„morgen“ ist hier ein Adverb (wann? morgen) – klein. Bei „früh“ ist beides erlaubt (morgen früh, morgen Früh). „groß“ schreibt man mit ß: langer Vokal.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Bitte nehmen Sie den Schlüssel mit, wenn Sie gehen.",
        "Bitte nehmen sie den Schlüssel mit, wenn sie gehen.",
        "Bitte nehmen Sie den Schlüßel mit, wenn Sie gehen.",
      ],
      richtig: 0,
      regel: ["R6", "R10"],
      erklaerung: "Die höfliche Anrede „Sie“ schreibt man immer groß. „Schlüssel“: kurzes ü → ss.",
    },
    {
      typ: "richtigfalsch",
      frage: "Obliquus behauptet, diese Sätze seien richtig. Stimmt das?",
      aussagen: [
        ["Das Ergebniss der Messung ist eindeutig.", false],
        ["Die Treppe ist an der obersten Stufe glatt.", true],
        ["Seid gestern funktioniert die Pumpe wieder.", false],
      ],
      regel: ["R13", "R14", "R11"],
      erklaerung: "„Ergebnis“ hat im Singular nur ein s (Plural: Ergebnisse). „Treppe“, „glatt“: kurzer Vokal → doppelt. „Seit gestern“ ist eine Zeitangabe – mit t.",
    },
    {
      typ: "umschalten",
      frage: "Obliquus hat das Wartungsprotokoll schief gestellt. Richte die Wörter gerade!",
      text: "Der {Sant|*Sand|Sandt#R12} hat die {*Brücke|Brüke|Brükke#R11} zum Archiv fast {zugeschütet|*zugeschüttet|zugeschütted#R11}. Mit einem {*Besen|Bessen|Behsen#R11} kommen wir nicht weit, wir brauchen einen {*Bagger|Bager|Bakker#R11}.",
      regel: ["R11", "R12"],
      erklaerung: "„Sand“: verlängern (die Sande) – d. „Brücke“: ck nach kurzem ü. „zugeschüttet“: von „schütten“ – kurzes ü, tt. „Bagger“: kurzes a, gg. „Besen“ hat ein langes e – nur ein s.",
    },
    {
      typ: "auswahl",
      frage: "Welches Wort fehlt? „Die beiden ___ haben die Tafel restauriert.“",
      optionen: ["Archäologinnen", "Archäologinen", "Archäologienen"],
      richtig: 0,
      regel: "R13",
      erklaerung: "Die Endung -in wird im Plural zu -innen: die Archäologin – die Archäologinnen.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Das Beste an der Arbeit ist das Entdecken.",
        "Das beste an der Arbeit ist das entdecken.",
        "Das Beste an der Arbeit ist das entdecken.",
      ],
      richtig: 0,
      regel: "R2",
      erklaerung: "„das Beste“ und „das Entdecken“: Mit Artikel werden Adjektive und Verben zu Nomen – groß.",
    },
    {
      typ: "richtigfalsch",
      frage: "Stimmt die Schreibung?",
      aussagen: [
        ["Er wusste nicht, dass die Leitung undicht war.", true],
        ["Der Tempel ist ziemlich gross.", false],
        ["Beim Treppensteigen merkt man das Alter der Steine.", true],
      ],
      regel: ["R10", "R7"],
      erklaerung: "„wusste“: kurzes u → ss. „groß“: langes o → ß. „beim Treppensteigen“: Als Nomen schreibt man Nomen und Verb zusammen und groß.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Endlich ist die Inschrift wieder lesbar.",
        "Entlich ist die Inschrift wieder lesbar.",
        "Endlich ist die Inschrift wider lesbar.",
      ],
      richtig: 0,
      regel: "R14",
      erklaerung: "„endlich“ kommt von „Ende“ – mit d. „wieder“ heißt „noch einmal“, „wider“ heißt „gegen“.",
    },
  ],
};

/** Restaurator Winkler (Nebenquest): Die Fugen – getrennt oder zusammen? (R7–R9) */
export const FUGEN = [
  {
    typ: "datenstrom",
    frage: "Die Erbauer ließen zwischen den Wörtern keine Lücken. Setz Wortgrenzen und Großbuchstaben, damit man die Tafel lesen kann.",
    text: "{Beim Treppensteigen#R7} muss jeder auf die Fugen achten.",
    regel: "R7",
    erklaerung: "Nach „beim“ (bei dem) wird die ganze Verbindung zum Nomen: das Treppensteigen, zusammen und groß. Probe: Lässt sich „das“ davorsetzen?",
  },
  {
    typ: "zuordnen",
    frage: "Eine Fuge ändert die Bedeutung. Was passt zusammen?",
    paare: [
      ["einen Bericht richtigstellen", "einen Irrtum berichtigen"],
      ["eine Säule richtig stellen", "an die korrekte Stelle rücken"],
      ["jemanden freisprechen", "für unschuldig erklären"],
      ["vor der Gruppe frei sprechen", "ohne Notizen reden"],
      ["Das ist mir schwergefallen.", "Es hat mich Mühe gekostet."],
    ],
    ablenker: ["heftig stürzen"],
    erklaerung: "Wörtlich gemeint schreibt man getrennt, bei neuer Bedeutung zusammen. Probe: Kann man das Adjektiv steigern? „noch freier sprechen“ geht bei einem Vortrag, aber nicht vor Gericht.",
    regel: "R8",
  },
  {
    typ: "umschalten",
    frage: "Eine Notiz für das Grabungsteam. Tippe die Wörter an, bis alle Fugen stimmen.",
    text: "Die Besprechung wird morgen {statt finden|*stattfinden|Statt finden#R7}. Wer nicht {Teil nehmen|teil nehmen|*teilnehmen#R7} kann, soll mir bitte {bescheidgeben|bescheid geben|*Bescheid geben#R7}. Den Lageplan muss ich noch {richtig stellen|*richtigstellen#R8}: Ein Maß war falsch. Danach werden wir endlich {fertigsein|*fertig sein#R8}.",
    erklaerung: "In „stattfinden“ und „teilnehmen“ ist das Nomen verblasst: zusammen und klein. „Bescheid geben“ ist Nomen und Verb: getrennt, Nomen groß. „richtigstellen“ heißt hier berichtigen: zusammen. Mit „sein“ immer getrennt.",
    regel: ["R7", "R8"],
  },
  {
    typ: "luecke",
    frage: "Winklers Werkbank-Notizen: Welche Schreibung passt?",
    text: "{Sobald} der Mörtel trocken ist, setzen wir die Platte ein. Im Moment liegt hier {so viel} Schutt, dass wir {zu wenig} Platz haben. {Soviel} ich weiß, kommt morgen Verstärkung.",
    auswahl: true,
    ablenker: ["So bald", "zuwenig"],
    erklaerung: "„sobald“ und „soviel“ leiten hier einen Nebensatz ein: zusammen. „so viel Schutt“ und „zu wenig Platz“ nennen eine Menge: immer getrennt. Probe: Steht das gebeugte Verb am Ende des Teilsatzes? Dann ist es eine Konjunktion.",
    regel: "R9",
  },
  {
    typ: "datenstrom",
    frage: "Noch eine Tafel ohne Lücken. Achtung: Hier geht es um einen Vortrag, nicht um ein Gericht.",
    text: "Wer {frei sprechen#R8} kann, braucht {beim Vortragen#R2} keinen Zettel.",
    regel: "R8",
    erklaerung: "„frei sprechen“ ist wörtlich gemeint, also getrennt. Probe: Man kann freier oder weniger frei sprechen. Nach „beim“ wird das Verb zum Nomen: beim Vortragen.",
  },
  {
    typ: "richtigfalsch",
    frage: "Winkler hat Beschriftungen gesammelt. Richtig geschrieben?",
    aussagen: [
      ["Bis Freitag muss die Tafel fertig sein.", true],
      ["Beim Zusammen setzen der Platten bitte Handschuhe tragen.", false],
      ["Wieviel Steine fehlen in Reihe vier?", false],
      ["Bitte die Kiste nach dem Öffnen wieder zumachen.", true],
    ],
    erklaerung: "„beim Zusammensetzen“ ist ein Nomen: zusammen und groß. „wie viel“ und „wie viele“ schreibt man immer getrennt. „zumachen“ ist vorn betont: zusammen. Mit „sein“ schreibt man getrennt.",
    regel: ["R9", "R7"],
  },
  {
    typ: "fehlerfinden",
    frage: "Der Arbeitsplan für die Woche. Fünf Fugen sitzen falsch. Finde und verbessere sie.",
    text: [
      "Am Montag wollen wir alle Bruchstücke der großen Tafel {zusammen setzen|zusammensetzen#R9}.",
      "{Beim Kaffee trinken|Beim Kaffeetrinken#R7} bleiben die Kisten geschlossen, denn schon ein Fleck wäre {zuviel|zu viel#R9}.",
      "Wer mit dem Gleiter kommt, kann ihn am Tor {~stehen lassen|stehenlassen}.",
      "{So bald|Sobald#R9} alle da sind, klären wir, wer den Fehler im Katalog {richtig stellt|richtigstellt#R8}.",
    ],
    erklaerung: "zusammensetzen: vorn betont, also zusammen. Kaffeetrinken: nach „beim“ ein Nomen. zu viel: immer getrennt. Sobald: Hier beginnt ein Nebensatz. richtigstellen: bedeutet berichtigen, also zusammen.",
    regel: ["R9", "R7"],
  },
  {
    typ: "verbessern",
    frage: "Das letzte Schild am Lager. Schreib es richtig auf.",
    falsch: "Das Rad fahren ist im Säulenhof verboten, weil dort schon zuviele Platten zerbrochen sind.",
    loesung: "Das Radfahren ist im Säulenhof verboten, weil dort schon zu viele Platten zerbrochen sind.",
    erklaerung: "„das Radfahren“ hat einen Artikel: Nomen, zusammen und groß. „zu viele“ schreibt man immer getrennt. Probe: Kann „sehr viele“ dort stehen? Dann ist es eine Mengenangabe.",
    regel: ["R7", "R9"],
  },
];
