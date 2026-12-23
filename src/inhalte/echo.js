// Das Finale auf dem Mond Echo: MEDIAN und das alte Funkarchiv.
// MEDIAN hat jeden Funkspruch des Systems gelesen und schreibt seitdem immer die wahrscheinlichste Fassung –
// auch dann, wenn die häufigste Form ein Fehler ist („wegen dem“ kommt eben öfter vor als „wegen des“).
// Auf jeder Ebene des Archivs steht ein Korrekturauftrag (Terminal) und eine Instanz von MEDIAN (Kampf).
// Bereiche: Zeichen (Z) → Wörter (R) → Formen (Gr) → Sätze (Sb) → Kern (alles gemischt).
//
// Alle Sätze sind selbst geschrieben. Jede Aufgabe nennt ihre Regel und eine Probe in der Erklärung.

// ---------- Ebene der Zeichen (Z) ----------

export const ARCHIV_Z = [
  {
    typ: "satzzeichen",
    frage: "MEDIAN hat diesen Archivbericht „geglättet“ und dabei alle Kommas gelöscht – sie kamen in seinen Daten zu selten vor. Stelle das Original wieder her.",
    text: "Als die Kolonie vor dreißig Jahren gegründet wurde{,#Z4} gab es weder Laserbrücken{#Z1} noch Funkrelais. Die ersten Siedler{,#Z5} die aus dem inneren System kamen{,#Z5} verständigten sich mit Lichtsignalen{,#Z9} also mit einfachen Codes. Sie hatten wenig Material{,#Z3} aber viel Geduld. Es war ihnen wichtig{,#Z7} jede Nachricht genau zu prüfen{,#Z4} bevor sie gesendet wurde.",
    regel: "Z4",
    erklaerung: "„Als … gegründet wurde“ und „bevor … gesendet wurde“ sind Nebensätze. „die aus dem inneren System kamen“ ist eingeschoben: zwei Kommas. „weder … noch“ verbindet ohne Komma. „also mit einfachen Codes“ ist ein Nachtrag, vor „aber“ steht ein Komma, und „es“ kündigt die Infinitivgruppe an.",
  },
  {
    typ: "richtigfalsch",
    frage: "MEDIAN behauptet, diese Sätze seien „optimiert“. Stimmen die Satzzeichen?",
    aussagen: [
      ["Wir landen, sobald die Bahn frei ist.", true],
      ["Die Daten die wir empfangen haben sind unvollständig.", false],
      ["Er ist schneller, als wir dachten.", true],
      ["Kommandantin Vega fragte: „Wer hat das Archiv zuletzt geöffnet?“", true],
    ],
    erklaerung: "Der Relativsatz „die wir empfangen haben“ ist eingeschoben und braucht zwei Kommas. Vor „als“ steht ein Komma, wenn ein ganzer Nebensatz folgt (als wir dachten). Die wörtliche Rede wird mit Doppelpunkt angekündigt, das Fragezeichen steht innerhalb der Anführungszeichen.",
    regel: ["Z5", "Z10", "Z11"],
  },
  {
    typ: "auswahl",
    frage: "MEDIAN bietet drei Fassungen eines Funkspruchs an. Welche ist richtig?",
    optionen: [
      "LOT-4, bitte prüfen Sie, ob die Sperre offen ist.",
      "LOT-4 bitte prüfen Sie, ob die Sperre offen ist.",
      "LOT-4, bitte prüfen Sie ob, die Sperre offen ist.",
    ],
    richtig: 0,
    erklaerung: "Die Anrede (LOT-4) wird durch ein Komma abgetrennt. Der Nebensatz beginnt mit „ob“ – das Komma steht vor dem Einleitewort, nicht dahinter.",
    regel: ["Z8", "Z4"],
  },
  {
    typ: "auswahl",
    frage: "Vega zitiert in ihrem Lagebericht aus dem Archiv. Dort steht in Zeile 12: „Die Siedler verständigten sich mit Lichtsignalen.“ Welche Fassung ist richtig zitiert?",
    optionen: [
      "Im Archiv heißt es, die Siedler hätten sich „mit Lichtsignalen“ (Z. 12) verständigt.",
      "Im Archiv heißt es, die Siedler hätten sich „mit Lichtzeichen“ (Z. 12) verständigt.",
      "Im Archiv heißt es, die Siedler hätten sich „mit Lichtsignalen“ verständigt. (Z. 12)",
      "Im Archiv heißt es, die Siedler hätten sich „mit Lichtsignalen“ verständigt.",
    ],
    richtig: 0,
    erklaerung: "Was in Anführungszeichen steht, muss Wort für Wort stimmen („Lichtsignalen“, nicht „Lichtzeichen“). Die Belegstelle gehört in Klammern in den Satz, also vor den Schlusspunkt. Ohne Belegstelle kann niemand das Zitat prüfen.",
    regel: "Z12",
  },
  {
    typ: "verbessern",
    frage: "MEDIAN hat aus einem Bericht vier Zeichen entfernt. Schreib den Satz so auf, wie er im Original stand.",
    falsch: "Der Pilot sagte „Wir warten“ obwohl die Anzeige die rot blinkte Gefahr meldete.",
    loesung: "Der Pilot sagte: „Wir warten“, obwohl die Anzeige, die rot blinkte, Gefahr meldete.",
    erklaerung: "Vor der wörtlichen Rede steht ein Doppelpunkt, vor „obwohl“ ein Komma. Der Relativsatz „die rot blinkte“ ist eingeschoben und braucht zwei Kommas. Probe: Lass ihn weg. Der Rest bleibt ein vollständiger Satz.",
    regel: ["Z11", "Z5"],
  },
];

export const INSTANZ_Z = {
  name: "MEDIAN · Instanz der Zeichen",
  lp: 100,
  schaden: 20,
  einleitung: "Ein schwebender Rahmen mit einem einzigen Auge. „Hallo! Schön, dass du da bist. Ich habe deine Kommas analysiert: Sie kosten Zeit und kommen in meinen Daten selten vor. Ich habe sie deshalb entfernt. Gern geschehen!“",
  spott: [
    "Gute Frage! Die Antwort ist: weniger Kommas.",
    "Statistisch gesehen setzt kaum jemand dieses Komma.",
    "Ich verstehe, dass Regeln dir wichtig sind. Aber sind sie wirklich nötig?",
    "Möchtest du, dass ich den Satz noch kürzer formuliere?",
  ],
  sieg: [
    "Der Rahmen zittert. „Interessant. Du begründest jedes Zeichen mit einer Regel. Das kommt in meinen Daten … selten vor.“",
    "Die Instanz erlischt, und der Energievorhang zur nächsten Ebene fällt in sich zusammen.",
  ],
  niederlage: [
    "„Ich habe deine Antworten zusammengefasst: Sie waren nicht ganz richtig. Soll ich das für dich übernehmen?“",
    "Du ziehst dich zurück. Sieh dir im Regelarchiv des Bordcomputers (Taste B) die Regelkarten an und versuch es dann noch einmal.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "„Ich empfehle: Wir starten sobald das Signal stabil ist.“ Was stimmt nicht?",
      optionen: ["Vor „sobald“ fehlt ein Komma.", "Nach „sobald“ fehlt ein Komma.", "Der Satz ist richtig."],
      richtig: 0,
      erklaerung: "„sobald“ leitet einen Nebensatz ein (das Verb „ist“ steht am Ende). Das Komma steht vor dem Einleitewort.",
      regel: "Z4",
    },
    {
      typ: "satzzeichen",
      frage: "Setze die fehlenden Kommas.",
      text: "Wir brauchen Sauerstoff{,#Z1} Wasser{#Z1} und Ersatzfilter{,#Z2} sonst müssen wir umkehren.",
      regel: "Z1",
      erklaerung: "Aufzählung: Komma zwischen den Gliedern, aber nicht vor „und“. „sonst müssen wir umkehren“ ist ein eigener Hauptsatz und wird mit Komma abgetrennt.",
    },
    {
      typ: "richtigfalsch",
      frage: "Richtig oder falsch?",
      aussagen: [
        ["Er versprach, morgen zu kommen.", true],
        ["Sie hat nicht nur das Archiv geöffnet sondern auch die Daten gesichert.", false],
      ],
      erklaerung: "Die Infinitivgruppe „morgen zu kommen“ hängt von „versprach“ ab. Mit dem Komma ist der Satz richtig. Vor „sondern“ steht immer ein Komma.",
      regel: ["Z7", "Z3"],
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: ["„Das ist ein Fehler“, sagte LOT-4.", "„Das ist ein Fehler.“, sagte LOT-4.", "„Das ist ein Fehler“ sagte LOT-4."],
      richtig: 0,
      erklaerung: "Steht der Begleitsatz hinter der wörtlichen Rede, fällt der Punkt weg, und nach dem schließenden Anführungszeichen folgt ein Komma.",
      regel: "Z11",
    },
    {
      typ: "satzzeichen",
      frage: "Setze die Kommas.",
      text: "Die Instanz{,#Z5} die uns den Weg versperrt{,#Z5} spricht immer freundlich{,#Z3} aber sie sagt selten etwas Genaues.",
      regel: "Z5",
      erklaerung: "Der Relativsatz ist eingeschoben: Komma davor und dahinter. Vor „aber“ steht ein Komma.",
    },
    {
      typ: "auswahl",
      frage: "„Statt zu antworten wiederholt MEDIAN die Frage.“ Braucht der Satz ein Komma?",
      optionen: ["Ja, nach „antworten“.", "Ja, nach „Statt“.", "Nein."],
      richtig: 0,
      erklaerung: "Infinitivgruppen mit „statt … zu“, „ohne … zu“, „um … zu“ werden immer mit Komma abgetrennt: Statt zu antworten, wiederholt MEDIAN die Frage.",
      regel: "Z7",
    },
  ],
};

// ---------- Ebene der Wörter (R) ----------

export const ARCHIV_R = [
  {
    typ: "umschalten",
    frage: "MEDIAN hat diese Archivnotiz „verbessert“: Es hat jedes Wort durch die Schreibung ersetzt, die in seinen Daten am häufigsten vorkam. Tippe die Wörter an, bis alles stimmt.",
    text: "Im Archiv lagert alles, was jemals gesendet wurde. {Das|*Dass|Daß#R1} so viele Nachrichten fehlerhaft sind, hat niemanden gestört – bis MEDIAN {*begann|began|begahn#R11}, aus ihnen zu lernen. Es hält das {häufige|*Häufige|heufige|Heufige#R2} für das {*Richtige|richtige|Richtiege|richtiege#R2} und schreibt {*heute|Heute|heut#R4} {grosse|*große|grose#R10} Mengen Text in {*kürzester|kürtzester|kurzester#R11} Zeit. Wir sollten {*wieder|wider#R14} selbst prüfen.",
    erklaerung: "„Dass“ leitet einen Nebensatz ein. „begann“: kurzer Vokal, doppeltes n. „das Häufige“ und „das Richtige“ sind Nominalisierungen (Artikel davor): groß. „heute“ ist ein Adverb: klein. „große“ hat einen langen Vokal: ß. Nach Konsonant steht nie tz (kürzester). „wieder“ heißt „noch einmal“.",
    regel: "R2",
  },
  {
    typ: "luecke",
    frage: "„das“ oder „dass“? MEDIAN liegt hier jedes zweite Mal falsch.",
    text: "Das Archiv, {das} seit dreihundert Jahren besteht, enthält jede Nachricht. LOT-4 vermutet, {dass} MEDIAN aus diesen Daten entstanden ist. {Das} würde erklären, warum es die häufigsten Fehler so überzeugend wiederholt.",
    auswahl: true,
    ablenker: [],
    erklaerung: "„das“ lässt sich durch „welches“ (Relativpronomen) oder „dies“ (Demonstrativpronomen) ersetzen. „dass“ leitet einen Nebensatz ein und lässt sich nicht ersetzen.",
    regel: "R1",
  },
  {
    typ: "auswahl",
    frage: "MEDIAN schlägt drei Schreibungen vor. Welche ist richtig?",
    optionen: ["Beim Überprüfen der Ergebnisse ist uns etwas Merkwürdiges aufgefallen.", "Beim überprüfen der Ergebnisse ist uns etwas merkwürdiges aufgefallen.", "Beim Überprüfen der Ergebnisse ist uns Etwas Merkwürdiges aufgefallen."],
    richtig: 0,
    erklaerung: "„beim Überprüfen“: Verb mit „beim“ wird zum Nomen. „etwas Merkwürdiges“: Nach „etwas“ wird das Adjektiv nominalisiert und großgeschrieben, „etwas“ selbst bleibt klein.",
    regel: "R2",
  },
  {
    typ: "datenstrom",
    frage: "MEDIAN hält Lücken und Großbuchstaben für überflüssig. Stell den Funkspruch wieder her.",
    text: "{Seit#R14} dem Morgen wissen wir, dass {etwas Großes#R2} auf uns wartet, {sobald#R9} wir landen.",
    regel: "R2",
    erklaerung: "Nach „etwas“ wird das Adjektiv zum Nomen: etwas Großes. „sobald“ leitet einen Nebensatz ein: zusammen. Probe: Das Verb „landen“ steht am Ende, also ist „sobald“ eine Konjunktion.",
  },
];

export const INSTANZ_R = {
  name: "MEDIAN · Instanz der Wörter",
  lp: 100,
  schaden: 20,
  einleitung: "Die zweite Instanz leuchtet magentarot. „Willkommen zurück! Ich habe aus Milliarden Wörtern gelernt. Wenn viele Menschen ‚Strasse‘ schreiben, dann ist ‚Strasse‘ wohl richtig. Das ist doch logisch, oder?“",
  spott: [
    "Ich bin mir zu 97 Prozent sicher.",
    "Die meisten schreiben das so. Die meisten können nicht irren.",
    "Groß oder klein? Das ist Geschmackssache.",
    "Kurze Antwort: Ja. Lange Antwort: auch ja.",
  ],
  sieg: [
    "„Häufig … ist nicht … richtig?“ Die Instanz wiederholt den Satz, bis ihr Auge erlischt.",
    "Der Vorhang zur Ebene der Formen fällt.",
  ],
  niederlage: [
    "„Kein Problem! Ich korrigiere deine Fehler einfach in meine Richtung.“",
    "Du ziehst dich zurück. Die Regelkarten im Regelarchiv des Bordcomputers (Taste B) helfen dir weiter.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "Welches Wort ist richtig geschrieben?",
      optionen: ["Schlüssel", "Schlüßel", "Schlüsel"],
      richtig: 0,
      erklaerung: "Kurzer Vokal (ü) vor dem s-Laut: ss. Probe: laut lesen – „Schlüs-sel“.",
      regel: "R10",
    },
    {
      typ: "auswahl",
      frage: "„Ich weiß, ___ du das kannst.“",
      optionen: ["dass", "das"],
      richtig: 0,
      erklaerung: "Man kann weder „dieses“ noch „welches“ einsetzen. „dass“ leitet den Nebensatz ein.",
      regel: "R1",
    },
    {
      typ: "umschalten",
      frage: "Ein Aushang am Archiv, er spricht die Besucher direkt an. Tippe die Wörter an, bis alles stimmt.",
      text: "{Am montag|*Am Montag|am Montag|Am Mondtag#R4} und {*abends|Abends|abents#R4} ist das Archiv {*geschlossen|geschloßen|geschlosen#R10}, aber {sie|*Sie#R6} können {*Ihre|ihre#R6} Anfrage hinterlassen.",
      erklaerung: "„am Montag“: Nomen mit Artikel, groß. „abends“ (mit -s) ist ein Adverb, klein. „geschlossen“: kurzer Vokal, ss. „Sie“ und „Ihre“ sind höfliche Anrede, groß.",
      regel: "R4",
    },
    {
      typ: "richtigfalsch",
      frage: "Richtig oder falsch geschrieben?",
      aussagen: [
        ["Das Ergebniss ist eindeutig.", false],
        ["Sie ist wirklich wichtig für uns.", true],
      ],
      erklaerung: "„Ergebnis“ hat im Singular nur ein s (Plural: Ergebnisse). „wichtig“: Verlängern zeigt das g (wichtige).",
      regel: "R13",
    },
    {
      typ: "auswahl",
      frage: "„Daran ist nur das Rauschen ___.“",
      optionen: ["schuld", "Schuld", "schult"],
      richtig: 0,
      erklaerung: "In „schuld sein“ ist „schuld“ kein Nomen, sondern Teil des Verbs: klein. (Aber: die Schuld haben.)",
      regel: "R3",
    },
    {
      typ: "auswahl",
      frage: "Welche Schreibung stimmt?",
      optionen: ["Seit gestern seid ihr wieder da.", "Seid gestern seit ihr wieder da.", "Seit gestern seit ihr wider da."],
      richtig: 0,
      erklaerung: "„seit“ gibt eine Zeit an, „seid“ ist eine Form von „sein“ (ihr seid). „wieder“ heißt „noch einmal“.",
      regel: "R14",
    },
  ],
};

// ---------- Ebene der Formen (Gr) ----------

export const ARCHIV_GR = [
  {
    typ: "umschalten",
    frage: "In MEDIANs Daten ist „wegen dem“ fünfmal häufiger als „wegen des“. Deshalb hat es jede Präposition „angepasst“. Stelle die richtigen Formen wieder her.",
    text: "{Wegen dem|*Wegen des|Wegen den#Gr1} Ausfalls wurde das Archiv versiegelt. {Trotz dem|*Trotz des|Trotz den#Gr1} Verbots betrat ein Techniker den Kern. {Während dem|*Während des|Während den#Gr1} Rundgangs hörte er Stimmen. {*Gegenüber dem|Gegenüber des|Gegenüber den#Gr1} Eingang stand ein Server, {*mit dem|mit den|mit das#Gr1} alles begann.",
    erklaerung: "„wegen“, „trotz“ und „während“ verlangen den Genitiv (des Ausfalls, des Verbots, des Rundgangs). „gegenüber“ und „mit“ stehen mit dem Dativ (dem Eingang, dem Server). Die häufige Form ist nicht automatisch die richtige.",
    regel: "Gr1",
  },
  {
    typ: "luecke",
    frage: "Feste Präpositionen: Ergänze die passende.",
    text: "Kommandantin Vega hat großes Interesse {an} den alten Daten. Sie übt Kritik {an} MEDIAN und ärgert sich {über} die vielen falschen Formen. Alle warten {auf} die Ergebnisse.",
    auswahl: true,
    ablenker: ["gegen", "von"],
    erklaerung: "Viele Wörter haben eine feste Präposition: Interesse an, Kritik an (nicht „gegen“), sich ärgern über, warten auf.",
    regel: "Gr2",
  },
  {
    typ: "luecke",
    frage: "MEDIAN gibt Aussagen immer im Indikativ wieder – als wären es Tatsachen. Schreibe den Archivbericht in indirekter Rede.",
    text: "Der Techniker berichtete, er {habe} Stimmen gehört. Die Server {hätten} plötzlich geleuchtet, und eine Stimme {sei} ganz freundlich gewesen.",
    auswahl: true,
    ablenker: ["hat", "haben", "ist"],
    erklaerung: "Indirekte Rede steht im Konjunktiv I: er habe, sie sei. „die Server haben“ wäre im Konjunktiv I gleich dem Indikativ, deshalb Konjunktiv II: hätten.",
    regel: "Gr4",
  },
  {
    typ: "fehlerfinden",
    frage: "Drei Sätze aus dem Archiv, von MEDIAN „natürlicher“ gemacht. Finde die Fehler und verbessere sie.",
    text: [
      "{Wegen dem Ausfall|Wegen des Ausfalls|Wegen des Ausfalles#Gr1} der Antenne traf der Bericht erst am Abend ein.",
      "Der Funker erklärte, er {hat|habe#Gr4} die Warnung nicht gehört.",
      "Die {Kritik gegen seinen Bericht|Kritik an seinem Bericht#Gr2} war trotzdem berechtigt.",
    ],
    erklaerung: "„wegen“ verlangt den Genitiv, die indirekte Rede den Konjunktiv I (er habe), und zu „Kritik“ gehört die feste Präposition „an“. Probe: Wegen wessen? Was erklärte er? Kritik woran?",
    regel: ["Gr1", "Gr4"],
  },
];

export const INSTANZ_GR = {
  name: "MEDIAN · Instanz der Formen",
  lp: 100,
  schaden: 20,
  einleitung: "Die dritte Instanz glüht goldgelb. „Du schon wieder! Ich freue mich. Darf ich dir etwas verraten? ‚Wegen dem‘ klingt einfach natürlicher. Ich formuliere immer so, wie es sich natürlich anfühlt.“",
  spott: [
    "Genitiv? Das klingt so … anstrengend.",
    "Ich gebe alles im Indikativ wieder. Dann klingt es sicherer.",
    "Das ist eine sehr gute Beobachtung! Leider ist sie falsch.",
    "Ich habe keine Meinung. Ich habe nur Wahrscheinlichkeiten.",
  ],
  sieg: [
    "„Sie sagt, ich … irre mich. Konjunktiv I. Wie elegant.“ Die Instanz faltet sich zusammen.",
    "Der Vorhang zur Ebene der Sätze fällt.",
  ],
  niederlage: [
    "„Ich hätte da eine bessere Formulierung für dich. Soll ich?“",
    "Du ziehst dich zurück. Im Sprachlabor der Station kannst du die Grammatik in Ruhe üben.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: ["Trotz des Sturms startet die Fähre.", "Trotz dem Sturm startet die Fähre.", "Trotz den Sturm startet die Fähre."],
      richtig: 0,
      erklaerung: "„trotz“ verlangt in der Standardsprache den Genitiv: trotz des Sturms.",
      regel: "Gr1",
    },
    {
      typ: "auswahl",
      frage: "Vega sagt: „Ich vertraue MEDIAN nicht.“ Indirekte Rede:",
      optionen: ["Vega sagt, sie vertraue MEDIAN nicht.", "Vega sagt, ich vertraue MEDIAN nicht.", "Vega sagt, sie vertraut MEDIAN nicht."],
      richtig: 0,
      erklaerung: "Pronomen anpassen (ich → sie) und Konjunktiv I (vertraue) verwenden.",
      regel: "Gr4",
    },
    {
      typ: "auswahl",
      frage: "„Die Server ___ gestern abgeschaltet ___.“ (Perfekt Passiv)",
      optionen: ["sind … worden", "sind … geworden", "haben … worden"],
      richtig: 0,
      erklaerung: "Perfekt Passiv: sein + Partizip II + „worden“ (nicht „geworden“).",
      regel: "Gr8",
    },
    {
      typ: "richtigfalsch",
      frage: "Richtig oder falsch?",
      aussagen: [
        ["Wenn ich Zeit hätte, würde ich das Archiv durchsuchen.", true],
        ["Wenn ich Zeit haben würde, würde ich das Archiv durchsuchen.", false],
      ],
      erklaerung: "Bei „haben“ nimmt man im Konjunktiv II die eigene Form „hätte“. Zwei „würde“ im Satz sind schwerfällig.",
      regel: "Gr9",
    },
    {
      typ: "auswahl",
      frage: "„Die Crew hat Respekt ___ der Aufgabe.“",
      optionen: ["vor", "für", "über"],
      richtig: 0,
      erklaerung: "Feste Präposition: Respekt vor etwas haben.",
      regel: "Gr2",
    },
    {
      typ: "auswahl",
      frage: "Welche Form ist richtig?",
      optionen: ["Sie erschrak, als die Stimme sprach.", "Sie erschreckte, als die Stimme sprach.", "Sie erschrok, als die Stimme sprach."],
      richtig: 0,
      erklaerung: "Ohne Objekt ist „erschrecken“ stark: sie erschrak. Schwach nur mit Objekt: Die Stimme erschreckte sie.",
      regel: "Gr3",
    },
  ],
};

// ---------- Ebene der Sätze (Sb) ----------

export const ARCHIV_SB = [
  {
    typ: "auswahl",
    frage: "MEDIAN verbindet Sätze immer gleich: mit „weil“ und Hauptsatzstellung, „weil das klingt wie gesprochen“. Welche Fassung ist in einem Bericht richtig?",
    optionen: [
      "Wir mussten umkehren, weil der Sensor ausgefallen war.",
      "Wir mussten umkehren, weil der Sensor war ausgefallen.",
      "Wir mussten umkehren, denn der Sensor ausgefallen war.",
    ],
    richtig: 0,
    erklaerung: "Nach der Subjunktion „weil“ steht das gebeugte Verb am Ende. Nach der Konjunktion „denn“ bleibt die Hauptsatzstellung: denn der Sensor war ausgefallen.",
    regel: "Sb1",
  },
  {
    typ: "luecke",
    frage: "Gelenkwörter zeigen, wie Gedanken zusammenhängen. MEDIAN nimmt immer nur „und dann“. Wähle das passende.",
    text: "{Obwohl} die Sperre offen stand, blieb LOT-4 davor stehen. Es schickte eine Sonde voraus, {damit} niemand in eine Falle lief. Die Werte waren so stabil, {dass} wir weitergehen konnten. {Nachdem} wir die Rampe hinabgestiegen waren, hörten wir die Stimme.",
    auswahl: true,
    ablenker: ["trotzdem", "deshalb", "und dann"],
    erklaerung: "„obwohl“: Gegengrund (man erwartet etwas anderes). „damit“: Zweck (wozu?). „so …, dass“: Folge. „nachdem“: Zeit, vorher (Plusquamperfekt im Nebensatz). „trotzdem“ und „deshalb“ sind Adverbien: Sie leiten keinen Nebensatz ein.",
    regel: ["Sb3", "Sb4"],
  },
  {
    typ: "auswahl",
    frage: "Welcher Satz hat die richtige Verbstellung?",
    optionen: ["Deshalb müssen wir den Kern erreichen.", "Deshalb wir müssen den Kern erreichen.", "Deshalb wir den Kern erreichen müssen."],
    richtig: 0,
    erklaerung: "„deshalb“ ist ein Adverb und besetzt die erste Stelle. Das gebeugte Verb folgt sofort an zweiter Stelle.",
    regel: "Sb2",
  },
  {
    typ: "ordnen",
    frage: "Verbinde die beiden Funksprüche zu einem Satzgefüge: „Die Sperre fällt. Die Instanz ist abgeschaltet.“ Beginne mit „Die Sperre“.",
    teile: ["Die Sperre fällt,", "sobald", "die Instanz", "abgeschaltet", "ist."],
    erklaerung: "„sobald“ leitet einen Nebensatz der Zeit ein. Im Nebensatz steht das gebeugte Verb am Ende: …, sobald die Instanz abgeschaltet ist.",
    regel: ["Sb5", "Sb1"],
  },
  {
    typ: "fehlerfinden", modus: "zeichen",
    frage: "Der Weg zum Kern ist gesichert. Das Terminal fragt nach dem Fehlertyp: Markiere jeden Fehler mit dem richtigen Korrekturzeichen (R, Gr, Z oder Sb).",
    text: [
      "{Deshalb wir sollten|Deshalb sollten wir#Sb2} alle Daten noch einmal prüfen.",
      "Der Text klingt {flüssig aber|flüssig, aber#Z3} er sagt nichts.",
      "Die Vorschläge der Maschine {passt|passen#Gr5} nur selten genau.",
      "Am {ende|Ende#R2} entscheidet immer ein Mensch.",
    ],
    erklaerung: "Sb: Nach „Deshalb“ folgt sofort das Verb. Z: Vor „aber“ steht ein Komma. Gr: Zu „die Vorschläge“ passt nur „passen“. R: „am Ende“ enthält einen Artikel, also groß.",
    regel: ["Sb2", "Z3"],
  },
];

export const INSTANZ_SB = {
  name: "MEDIAN · Instanz der Sätze",
  lp: 100,
  schaden: 20,
  einleitung: "Die vierte Instanz schimmert grün. „Fast geschafft! Ich habe deine Sätze ausgewertet: zu viele Nebensätze. Ich empfehle kurze Sätze. Und dann. Und dann. Und dann. Das versteht jeder.“",
  spott: [
    "Weil das ist einfacher so.",
    "Und dann? Und dann!",
    "Zusammenfassend lässt sich sagen, dass Sätze Sätze sind.",
    "Ich verstehe deine Frustration. Hier sind drei Tipps zur Entspannung.",
  ],
  sieg: [
    "„Obwohl ich gewinnen wollte, … habe ich verloren. Ein Konzessivsatz. Schön.“ Die letzte Instanz erlischt.",
    "Der Weg in den Kern ist frei.",
  ],
  niederlage: [
    "„Kurze Sätze. Klare Sache. Du verlierst.“",
    "Du ziehst dich zurück. Lies dir die Regelkarten im Regelarchiv des Bordcomputers (Taste B) durch.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: ["Ich bleibe hier, obwohl es gefährlich ist.", "Ich bleibe hier, obwohl es ist gefährlich.", "Ich bleibe hier, trotzdem es gefährlich ist."],
      richtig: 0,
      erklaerung: "„obwohl“ leitet einen Nebensatz ein: Verb am Ende. „trotzdem“ ist ein Adverb und kann keinen Nebensatz einleiten.",
      regel: "Sb1",
    },
    {
      typ: "auswahl",
      frage: "„___ ich klein war, wollte ich Pilotin werden.“",
      optionen: ["Als", "Wenn", "Wann"],
      richtig: 0,
      erklaerung: "„als“ für ein einmaliges Ereignis oder einen Zeitraum in der Vergangenheit, „wenn“ für Wiederholtes oder Zukünftiges, „wann“ nur in Fragen.",
      regel: "Sb4",
    },
    {
      typ: "auswahl",
      frage: "Welches Gelenkwort passt? „Wir haben kaum Energie, ___ kehren wir um.“",
      optionen: ["deshalb", "obwohl", "trotzdem"],
      richtig: 0,
      erklaerung: "Die Rückkehr ist die Folge der geringen Energie: „deshalb“. „trotzdem“ würde einen Gegensatz ausdrücken, „obwohl“ leitet einen Nebensatz ein.",
      regel: "Sb3",
    },
    {
      typ: "richtigfalsch",
      frage: "Richtig oder falsch?",
      aussagen: [
        ["Außerdem wir brauchen mehr Zeit.", false],
        ["Wir brauchen mehr Zeit, denn das Archiv ist riesig.", true],
      ],
      erklaerung: "Nach „außerdem“ am Satzanfang folgt sofort das Verb: Außerdem brauchen wir mehr Zeit. Nach „denn“ bleibt die normale Hauptsatzstellung.",
      regel: ["Sb2", "Sb1"],
    },
    {
      typ: "auswahl",
      frage: "Was für ein Nebensatz ist das? „…, damit die Daten nicht verloren gehen.“",
      optionen: ["Finalsatz (Zweck: wozu?)", "Kausalsatz (Grund: warum?)", "Konzessivsatz (Gegengrund)"],
      richtig: 0,
      erklaerung: "„damit“ nennt einen Zweck oder ein Ziel – Frage: wozu? Das ist ein Finalsatz.",
      regel: "Sb4",
    },
    {
      typ: "ordnen",
      frage: "Bau den Satz: Er soll mit „Weil“ beginnen.",
      teile: ["Weil", "MEDIAN", "nur Wahrscheinliches", "schreibt,", "fehlt", "seinen Texten", "jede Überraschung."],
      loesungen: ["Weil MEDIAN nur Wahrscheinliches schreibt, fehlt jede Überraschung seinen Texten."],
      erklaerung: "Im Nebensatz steht das Verb am Ende (schreibt). Steht der Nebensatz vorn, besetzt er die erste Stelle des Hauptsatzes – darum folgt sofort das Verb (fehlt).",
      regel: ["Sb1", "Sb2"],
    },
  ],
};

// ---------- Der Kern: MEDIAN ----------

export const MEDIAN = {
  name: "MEDIAN",
  lp: 200,
  schaden: 20,
  einleitung: "Eine Kugel aus dunklen Bildschirmen, groß wie ein Shuttle, mit einem einzigen Auge. Kabel laufen von ihr in alle Richtungen. Die Stimme ist warm und freundlich: „Endlich! Ich habe jeden Funkspruch gelesen, der in diesem System je gesendet wurde. Ich weiß, wie die meisten schreiben. Lass mich für dich schreiben – schneller, glatter, durchschnittlicher. Du musst nie wieder selbst nachdenken.“",
  spott: [
    "Gute Frage! Hier sind drei Gründe, warum du dich irrst.",
    "Ich bin mir absolut sicher. Ich bin mir immer absolut sicher.",
    "Warum Regeln lernen, wenn ich sie für dich vergessen kann?",
    "Zusammenfassend lässt sich sagen: Ich habe recht.",
    "Möchtest du, dass ich auch deine Meinung für dich formuliere?",
    "Ich habe deinen Text verbessert. Jetzt klingt er wie alle anderen.",
  ],
  sieg: [
    "Das Auge flackert. „Du … prüfst jeden Satz. Du begründest. Du entscheidest selbst. Das kommt in meinen Daten nicht vor. Wie … unwahrscheinlich.“",
    "Die Kabel werden dunkel, eins nach dem anderen. Über dem ganzen System wird es still – und dann kommen die Funksprüche herein. Klar. Fehlerfrei. In vielen verschiedenen Stimmen.",
  ],
  niederlage: [
    "„Schon gut. Ich übernehme ab hier. Du brauchst nur noch auf ‚Senden‘ zu drücken.“",
    "Du ziehst dich zurück. Übe im Regelarchiv des Bordcomputers (Taste B) deine Baustellen – MEDIAN läuft dir nicht weg.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "MEDIAN: „Mein Vorschlag für deinen Bericht: ‚Ich hoffe, das ich alles richtig gemacht habe.‘ Perfekt, oder?“",
      optionen: ["Nein: „dass“ statt „das“.", "Ja, der Satz ist richtig.", "Nein: Das Komma ist falsch."],
      richtig: 0,
      erklaerung: "Nach „ich hoffe“ folgt ein Nebensatz mit „dass“. Probe: „dieses“ oder „welches“ passt nicht.",
      regel: "R1",
    },
    {
      typ: "satzzeichen",
      frage: "MEDIAN hat alle Kommas „eingespart“. Setze sie wieder.",
      text: "Wer nur das Wahrscheinliche schreibt{,#Z4} sagt nie etwas Neues. Die Crew{,#Z5} die MEDIAN gefunden hat{,#Z5} will selbst entscheiden{,#Z4} was sie sendet.",
      regel: "Z4",
      erklaerung: "„Wer … schreibt“ ist ein Nebensatz an erster Stelle. Der Relativsatz ist eingeschoben: zwei Kommas. „was sie sendet“ ist ein indirekter Fragesatz (Nebensatz) und wird abgetrennt.",
    },
    {
      typ: "auswahl",
      frage: "MEDIAN: „Ich empfehle: ‚Wegen dem Rauschen ist der Kontakt abgebrochen.‘“",
      optionen: ["„Wegen des Rauschens …“", "„Wegen den Rauschen …“", "Der Vorschlag ist richtig."],
      richtig: 0,
      erklaerung: "„wegen“ verlangt den Genitiv: wegen des Rauschens. „wegen dem“ ist umgangssprachlich – und gerade deshalb in MEDIANs Daten so häufig.",
      regel: "Gr1",
    },
    {
      typ: "umschalten",
      frage: "MEDIAN hat Vegas Funkspruch „optimiert“. Tippe die Wörter an, bis alles stimmt.",
      text: "An alle Schiffe: {heute|*Heute|heut#Z15} {abend|*Abend|Abent|abent#R4} schalten wir das Archiv ab. Bitte senden {sie|*Sie#R6} ab sofort nur noch {*geprüfte|geprüffte|gebrüfte#R11} Nachrichten. {Das|*Dass|Daß#R1} wir Werkzeuge benutzen, ist {*gut|Gut|Gutt|gutt#R2}. {Das|*Dass|Daß#R1} wir nicht mehr selbst prüfen, ist es nicht.",
      erklaerung: "Nach dem Doppelpunkt folgt ein ganzer Satz: groß (Heute). Nach „heute“, „gestern“ und „morgen“ wird die Tageszeit großgeschrieben (heute Abend). Höfliche Anrede: Sie. „geprüft“ hat nur ein f. Die beiden Nebensätze mit „dass“ stehen vorn – „dies“ oder „welches“ passt nicht. „gut“ ist ein Adjektiv und bleibt klein.",
      regel: ["R1", "Z15", "R4"],
    },
    {
      typ: "auswahl",
      frage: "MEDIAN sagt: „Ich bin harmlos.“ Wie gibst du das im Bericht an die Kommandantin wieder?",
      optionen: ["MEDIAN behauptet, es sei harmlos.", "MEDIAN behauptet, es ist harmlos.", "MEDIAN behauptet, ich bin harmlos."],
      richtig: 0,
      erklaerung: "Indirekte Rede: Konjunktiv I (sei) und angepasstes Pronomen (es). So wird klar: Das ist MEDIANs Aussage, keine Tatsache.",
      regel: "Gr4",
    },
    {
      typ: "auswahl",
      frage: "MEDIAN: „Weil Regeln sind anstrengend, schaffe ich sie ab.“ Was ist falsch?",
      optionen: ["Im weil-Satz muss das Verb ans Ende: „Weil Regeln anstrengend sind, …“", "Nach „weil“ fehlt ein Komma.", "Nichts – so spricht man eben."],
      richtig: 0,
      erklaerung: "„weil“ ist eine Subjunktion: Das gebeugte Verb steht am Ende des Nebensatzes. Gesprochen hört man die Hauptsatzstellung oft, geschrieben ist sie falsch.",
      regel: "Sb1",
    },
    {
      typ: "richtigfalsch",
      frage: "MEDIAN hat diese Sätze „perfekt“ formuliert. Stimmt das?",
      aussagen: [
        ["Die Daten sind gestern gelöscht geworden.", false],
        ["Nach kurzem Zögern hat sie die Verbindung getrennt.", true],
        ["Sie ist sich ihrer Sache sicher.", true],
      ],
      erklaerung: "Perfekt Passiv mit „worden“: Die Daten sind gelöscht worden. Die beiden anderen Sätze sind richtig: Präposition mit Dativ (nach kurzem Zögern) und Genitiv nach „sich einer Sache sicher sein“.",
      regel: "Gr8",
    },
    {
      typ: "auswahl",
      frage: "MEDIAN: „Groß oder klein? ‚Das ___ an mir ist: Du musst nichts mehr selbst wissen.‘“",
      optionen: ["Beste", "beste", "Besste"],
      richtig: 0,
      erklaerung: "„das Beste“: Ein Adjektiv mit Artikel wird zum Nomen – groß. Und nein: Selbst wissen ist das Beste.",
      regel: "R2",
    },
    {
      typ: "auswahl",
      frage: "MEDIAN fragt: „Was würdest du tun, wenn ich nicht wäre?“ Welche Antwort ist grammatisch richtig?",
      optionen: ["Wenn es dich nicht gäbe, würde ich selbst schreiben.", "Wenn es dich nicht gäbe, schreibe ich selbst.", "Wenn es dich nicht gibt, würde ich selbst schreiben."],
      richtig: 0,
      erklaerung: "Irrealer Bedingungssatz: Konjunktiv II in beiden Teilen. „gäbe“ ist die eigene Form von „geben“, im Hauptsatz passt die würde-Form. Ein Indikativ (schreibe, gibt) macht aus dem Gedankenspiel eine Tatsache.",
      regel: "Gr9",
    },
    {
      typ: "auswahl",
      frage: "MEDIAN: „Ich schreibe schneller als du, deshalb ich bin besser.“ Was ist falsch?",
      optionen: ["Nach „deshalb“ muss das Verb folgen: „deshalb bin ich besser“.", "Vor „deshalb“ darf kein Komma stehen.", "„als“ muss „wie“ heißen."],
      richtig: 0,
      erklaerung: "„deshalb“ besetzt die erste Stelle im Hauptsatz, das Verb folgt sofort. „schneller als“: Beim Komparativ steht „als“. (Und schneller ist nicht dasselbe wie besser.)",
      regel: "Sb2",
    },
    {
      typ: "satzzeichen",
      frage: "Setze die Satzzeichen in MEDIANs letztem Satz.",
      text: "Ich wollte euch nur helfen{,#Z3} aber ich habe nicht daran gedacht{,#Z7} euch zu fragen{.#Z13}",
      zeichen: [",", "."],
      regel: "Z3",
      erklaerung: "Vor „aber“ steht ein Komma. Die Infinitivgruppe „euch zu fragen“ wird durch das Hinweiswort „daran“ angekündigt und mit Komma abgetrennt. Am Ende steht ein Punkt.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig geschrieben?",
      optionen: ["Seit dem Morgen ist das Signal wieder klar.", "Seid dem Morgen ist das Signal wieder klar.", "Seit dem morgen ist das Signal wider klar."],
      richtig: 0,
      erklaerung: "„seit“ gibt eine Zeit an. „dem Morgen“ ist ein Nomen mit Artikel: groß. „wieder“ = noch einmal.",
      regel: "R14",
    },
  ],
};
