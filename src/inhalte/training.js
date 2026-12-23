// Aufgaben für das Training im Bordcomputer (ui/training.js): zu jeder Regel mindestens drei eigene Aufgaben.
// Zusammen mit den Aufgaben aus geschafften Quests ergeben sie den Vorrat, aus dem das Training auswählt.
// Alle Sätze sind selbst geschrieben, meist aus Ausbildung und Beruf (nicht aus der Geschichte): Die Regel soll
// auch außerhalb des Spiels sitzen. Fehler in den Ablenkern stehen in docs/fehlerkatalog.md.
//
// Kurzformen: Bei wahl() steht die richtige Antwort immer vorn, beim Anzeigen wird gemischt.

const wahl = (regel, frage, optionen, erklaerung) => ({ typ: "auswahl", regel, frage, optionen, richtig: 0, erklaerung });
const zeichen = (regel, text, erklaerung, extra = {}) => ({ typ: "satzzeichen", regel, frage: "Setze die fehlenden Kommas.", text, erklaerung, ...extra });
const tippen = (regel, text, erklaerung, frage = "Tippe die Wörter an, bis alles richtig geschrieben ist.") => ({ typ: "umschalten", regel, frage, text, erklaerung });
const luecke = (regel, frage, text, ablenker, erklaerung) => ({ typ: "luecke", regel, frage, text, auswahl: true, ablenker, erklaerung });
const stimmt = (regel, frage, aussagen, erklaerung) => ({ typ: "richtigfalsch", regel, frage, aussagen, erklaerung });
const paare = (regel, frage, liste, erklaerung) => ({ typ: "zuordnen", regel, frage, paare: liste, erklaerung });
const bauen = (regel, teile, loesungen, erklaerung) => ({ typ: "ordnen", regel, frage: "Baue einen richtigen Satz.", teile, loesungen, erklaerung });

const neu = (regel, falsch, loesung, erklaerung, extra = {}) => ({ typ: "verbessern", regel, frage: "Schreib den Satz richtig auf.", falsch, loesung, erklaerung, ...extra });
const strom = (regel, text, erklaerung) => ({ typ: "datenstrom", regel, frage: "Setze Wortgrenzen und Großbuchstaben.", text, erklaerung });
const finden = (regel, text, erklaerung) => ({ typ: "fehlerfinden", regel, frage: "Finde die Fehler und verbessere sie.", text, erklaerung });

const KOMMA = "Welcher Satz ist richtig gesetzt?";
const KOMMAS = "Sind die Kommas richtig gesetzt?";
const SCHREIBUNG = "Welcher Satz ist richtig geschrieben?";
const SATZ = "Welcher Satz ist richtig?";
const FORMEN = "Tippe die Wörter an, bis alle Formen stimmen.";

export const TRAINING = [
  // ---------- Zeichensetzung ----------
  zeichen("Z1", "Für die Reparatur brauchen wir zwei Dichtungen{,} einen Drehmomentschlüssel{,} Kontaktspray und eine zweite Person.",
    "Die Glieder einer Aufzählung trennt ein Komma, vor „und“ steht keins. Probe: Zwischen „Dichtungen“ und „Drehmomentschlüssel“ passt „und“ – also Komma."),
  wahl("Z1", KOMMA, [
    "Sowohl die Frühschicht als auch die Nachtschicht melden Störungen, Verzögerungen und Ausfälle.",
    "Sowohl die Frühschicht, als auch die Nachtschicht melden Störungen, Verzögerungen und Ausfälle.",
    "Sowohl die Frühschicht als auch die Nachtschicht melden Störungen, Verzögerungen, und Ausfälle."],
    "„sowohl … als auch“ verbindet wie „und“: kein Komma. Probe: Ersetze es durch „und“ – die Frühschicht und die Nachtschicht."),
  stimmt("Z1", KOMMAS, [
    ["Das war der letzte große Auftrag des Jahres.", true],
    ["Wir suchen eine zuverlässige, freundliche Kollegin.", true],
    ["Im Lager fehlen Schrauben, Muttern, und Unterlegscheiben.", false]],
    "Vor „und“ steht in einer Aufzählung kein Komma. Probe mit „und“: „zuverlässige und freundliche Kollegin“ passt, also Komma. „der letzte und große Auftrag“ passt nicht, also keins."),
  neu("Z1", "Im Koffer liegen eine Zange ein Hammer, und zwei Schraubendreher.", "Im Koffer liegen eine Zange, ein Hammer und zwei Schraubendreher.",
    "Zwischen den Gliedern steht ein Komma, vor „und“ nicht. Probe: Wo passt „und“ statt des Kommas?"),

  zeichen("Z2", "Die Pumpe läuft{,} der Druck steigt{,} die Anzeige blinkt{(,)} und niemand reagiert.",
    "Zwischen Hauptsätzen steht ein Komma, vor „und“ darf man es setzen oder weglassen. Probe: Jedes Paar aus Subjekt und Verb (Pumpe läuft, Druck steigt …) ist ein eigener Satz."),
  wahl("Z2", "In welchem Satz verbindet „und“ zwei vollständige Hauptsätze?", [
    "Die Technikerin prüft die Leitung und der Auszubildende notiert die Werte.",
    "Die Technikerin prüft die Leitung und notiert danach die gemessenen Werte.",
    "Die Technikerin prüft die Leitung und das Ventil am Ende des Ganges."],
    "Ein Hauptsatz braucht ein eigenes Subjekt und ein gebeugtes Verb. Probe: Technikerin prüft, Auszubildender notiert – zwei Paare, zwei Sätze. Hier dürfte vor „und“ auch ein Komma stehen."),
  stimmt("Z2", KOMMAS, [
    ["Die Kundin ruft an, der Monteur fährt sofort los.", true],
    ["Der Monteur fährt los, und wechselt das Teil.", false],
    ["Der Monteur fährt los und wechselt das Teil.", true]],
    "Vor „und“ darf nur dann ein Komma stehen, wenn ein vollständiger Hauptsatz folgt. Probe: „wechselt das Teil“ hat kein eigenes Subjekt – kein Komma."),

  zeichen("Z3", "Das Bauteil ist nicht defekt{,} sondern falsch eingebaut{,} aber der Kunde hat das nicht bemerkt.",
    "Vor „sondern“ und „aber“ steht ein Komma. Probe: Beide Wörter drücken einen Gegensatz aus."),
  wahl("Z3", KOMMA, [
    "Die neue Software ist nicht nur schneller, sondern auch sicherer.",
    "Die neue Software ist nicht nur schneller sondern auch sicherer.",
    "Die neue Software ist nicht nur schneller sondern, auch sicherer."],
    "Auch bei „nicht nur …, sondern auch“ steht das Komma vor „sondern“. Probe: Das Komma steht vor dem Gegensatzwort, nie dahinter."),
  zeichen("Z3", "Die Aufgabe war klein{,} doch sie kostete uns zwei Tage{,} allerdings ohne Mehrkosten für den Betrieb.",
    "Vor „doch“ und „allerdings“ beginnt ein Gegensatz: Komma. Probe: Lässt sich „aber“ einsetzen? Dann gehört ein Komma davor."),

  zeichen("Z4", "Obwohl die Lieferung pünktlich ankam{,} fehlten drei Ersatzteile{,} sodass wir die Montage verschieben mussten.",
    "Nebensätze trennt man durch Komma ab, vorn wie hinten. Probe: „Obwohl … ankam“ und „sodass … mussten“ haben ein Einleitewort und das gebeugte Verb am Ende."),
  wahl("Z4", KOMMA, [
    "Wir wissen noch nicht, ob der Termin bestätigt wird.",
    "Wir wissen noch nicht ob, der Termin bestätigt wird.",
    "Wir wissen noch nicht ob der Termin bestätigt wird."],
    "Das Komma steht vor dem Einleitewort „ob“. Probe: Wo beginnt der Nebensatz? Beim Einleitewort – genau davor gehört das Komma."),
  zeichen("Z4", "Bevor du die Maschine einschaltest{,} musst du prüfen{,} ob die Schutzhaube geschlossen ist.",
    "Zwei Nebensätze, zwei Kommas. Probe: Suche die gebeugten Verben: einschaltest – musst – ist. Zwischen je zwei Sätzen steht ein Komma."),
  neu("Z4", "Ich rufe Sie an sobald die Lieferung bei uns eintrifft.", "Ich rufe Sie an, sobald die Lieferung bei uns eintrifft.",
    "„sobald … eintrifft“ ist ein Nebensatz: Komma davor. Probe: Einleitewort vorn, gebeugtes Verb am Ende."),

  zeichen("Z5", "Der Auszubildende{,} der seit August bei uns arbeitet{,} hat den Fehler zuerst bemerkt.",
    "Ein eingeschobener Relativsatz braucht zwei Kommas. Probe: Lass ihn weg – „Der Auszubildende hat den Fehler zuerst bemerkt“ bleibt ein vollständiger Satz."),
  zeichen("Z5", "Die Messwerte{,} die wir heute Morgen aufgezeichnet haben{,} weichen deutlich vom Sollwert ab.",
    "Der Relativsatz endet hinter „haben“, dort steht das zweite Komma. Probe: Das zweite Komma folgt direkt auf das gebeugte Verb des Nebensatzes."),
  wahl("Z5", KOMMA, [
    "Der Vertrag, den die Kundin unterschrieben hat, gilt ab Montag.",
    "Der Vertrag, den die Kundin unterschrieben hat gilt ab Montag.",
    "Der Vertrag, den die Kundin, unterschrieben hat gilt ab Montag."],
    "Der Relativsatz „den die Kundin unterschrieben hat“ steht zwischen zwei Kommas. Probe: Weglassen – „Der Vertrag gilt ab Montag.“"),
  neu("Z5", "Die Kollegin, die mich eingearbeitet hat geht im Sommer in Rente.", "Die Kollegin, die mich eingearbeitet hat, geht im Sommer in Rente.",
    "Hinter „hat“ endet der Relativsatz: Hier fehlt das zweite Komma. Probe: Lass den Nebensatz weg."),

  zeichen("Z6", "Die Leitstelle meldet{,} dass die Drohne{,} die gestern abgestürzt ist{,} schon geborgen wurde.",
    "Der Relativsatz steckt im dass-Satz: Jeder Nebensatz wird abgetrennt. Probe: Drei gebeugte Verben (meldet, ist, wurde) bedeuten drei Sätze."),
  zeichen("Z6", "Ich glaube{,} dass wir schneller fertig werden{,} wenn alle mithelfen und niemand das Werkzeug suchen muss.",
    "Zwischen den Nebensätzen steht ein Komma. Die beiden wenn-Sätze verbindet „und“: kein Komma. Probe: Wo zwei Sätze ohne „und“ zusammenstoßen, gehört ein Komma hin."),
  wahl("Z6", KOMMA, [
    "Weil der Kollege, der den Schlüssel hat, krank ist, bleibt das Lager geschlossen.",
    "Weil der Kollege, der den Schlüssel hat krank ist, bleibt das Lager geschlossen.",
    "Weil der Kollege der den Schlüssel hat, krank ist bleibt das Lager geschlossen."],
    "Der Relativsatz steht mitten im weil-Satz. Probe: Lass ihn weg – „Weil der Kollege krank ist, bleibt das Lager geschlossen.“ Das letzte Komma beendet den weil-Satz."),

  zeichen("Z7", "Sie fuhr zur Werkstatt{,} um das Ersatzteil abzuholen{,} ohne vorher dort anzurufen.",
    "Infinitivgruppen mit „um“ und „ohne“ trennt man durch Komma ab. Probe: Die Gruppe beginnt bei „um“ oder „ohne“ – das Komma steht davor."),
  wahl("Z7", KOMMA, [
    "Du brauchst den Bericht nicht noch einmal zu schreiben.",
    "Du brauchst den Bericht, nicht noch einmal zu schreiben.",
    "Du brauchst, den Bericht nicht noch einmal zu schreiben."],
    "„brauchen“ bildet mit dem Infinitiv das Prädikat: kein Komma. Probe: Eine Umformung mit „dass“ geht hier nicht."),
  wahl("Z7", KOMMA, [
    "Wir haben beschlossen, die Wartung vorzuziehen.",
    "Wir haben beschlossen die Wartung vorzuziehen.",
    "Wir haben beschlossen die Wartung, vorzuziehen."],
    "Die Infinitivgruppe „die Wartung vorzuziehen“ wird als Ganzes abgetrennt. Probe: Umformen – „Wir haben beschlossen, dass wir die Wartung vorziehen.“"),
  neu("Z7", "Er hat vergessen die Rechnung rechtzeitig zu bezahlen.", "Er hat vergessen, die Rechnung rechtzeitig zu bezahlen.",
    "Die Infinitivgruppe wird abgetrennt. Probe: „Er hat vergessen, dass er die Rechnung bezahlen muss.“"),

  zeichen("Z8", "Frau Yilmaz{,} könnten Sie mir die Unterlagen noch heute schicken?",
    "Eine Anrede wird durch Komma abgetrennt. Probe: Ohne „Frau Yilmaz“ bleibt der Satz vollständig."),
  zeichen("Z8", "Nein{,} das Ersatzteil ist noch nicht da{,} Herr Novak.",
    "„Nein“ und die Anrede am Ende werden abgetrennt. Probe: Beide Teile lassen sich weglassen, ohne dass dem Satz etwas fehlt."),
  wahl("Z8", "Welche Nachricht ist richtig gesetzt?", [
    "Liebe Kolleginnen und Kollegen, die Besprechung fällt heute aus.",
    "Liebe Kolleginnen und Kollegen die Besprechung fällt heute aus.",
    "Liebe Kolleginnen, und Kollegen, die Besprechung fällt heute aus."],
    "Nach der ganzen Anrede steht ein Komma, innerhalb der Anrede verbindet „und“ ohne Komma. Probe: Wen spreche ich an? „Liebe Kolleginnen und Kollegen“ – dahinter das Komma."),

  zeichen("Z9", "Wir beginnen am Montag{,} und zwar pünktlich um sieben Uhr.",
    "„und zwar“ leitet eine nachgestellte Erläuterung ein: Komma davor. Probe: Der Teil lässt sich weglassen und erklärt „am Montag“ genauer."),
  zeichen("Z9", "Der Einsatz{,} so steht es im Protokoll{,} wurde vorzeitig abgebrochen.",
    "Ein Einschub in der Mitte braucht zwei Kommas. Probe: Weglassen – „Der Einsatz wurde vorzeitig abgebrochen.“"),
  wahl("Z9", KOMMA, [
    "Viele Geräte, vor allem die älteren Modelle, brauchen ein Update.",
    "Viele Geräte vor allem die älteren Modelle, brauchen ein Update.",
    "Viele Geräte, vor allem, die älteren Modelle brauchen ein Update."],
    "Die Erläuterung „vor allem die älteren Modelle“ bleibt zusammen und wird abgetrennt. Probe: Der ganze Teil lässt sich weglassen."),

  wahl("Z10", KOMMA, [
    "Die zweite Reparatur war teurer als die erste.",
    "Die zweite Reparatur war teurer, als die erste.",
    "Die zweite Reparatur, war teurer als die erste."],
    "Vor „als“ steht nur ein Komma, wenn ein Satz folgt. Probe: Nach „als“ kommt kein gebeugtes Verb – kein Komma."),
  zeichen("Z10", "Der Umbau war anstrengender{,} als wir erwartet hatten{,} aber das Ergebnis ist besser als beim letzten Mal.",
    "„als wir erwartet hatten“ ist ein Satz: Komma. „als beim letzten Mal“ ist nur ein Vergleich: kein Komma. Probe: Folgt nach „als“ ein gebeugtes Verb?", { regel: ["Z10", "Z3"] }),
  stimmt("Z10", KOMMAS, [
    ["Der neue Akku hält doppelt so lange wie der alte.", true],
    ["Der Akku hält so lange, wie der Hersteller versprochen hat.", true],
    ["Die Kollegin arbeitet genauso sorgfältig, wie ihr Vorgänger.", false]],
    "Vor „wie“ steht nur dann ein Komma, wenn ein ganzer Satz folgt. Probe: „wie ihr Vorgänger“ hat kein gebeugtes Verb – kein Komma."),

  wahl("Z11", KOMMA, [
    "„Ist die Lieferung schon da?“, fragte die Kundin.",
    "„Ist die Lieferung schon da“?, fragte die Kundin.",
    "„Ist die Lieferung schon da?“ fragte die Kundin."],
    "Das Fragezeichen gehört zur Rede und bleibt vor dem Schlusszeichen, dahinter folgt trotzdem ein Komma. Probe: Steht der Begleitsatz hinten? Dann Komma nach dem “."),
  wahl("Z11", KOMMA, [
    "Der Ausbilder sagte: „Schaltet zuerst den Strom ab.“",
    "Der Ausbilder sagte, „Schaltet zuerst den Strom ab.“",
    "Der Ausbilder sagte: „Schaltet zuerst den Strom ab“."],
    "Steht der Begleitsatz vorn, folgt ein Doppelpunkt, und der Punkt gehört in die Rede. Probe: Wo steht der Begleitsatz? Vorn – also Doppelpunkt."),
  wahl("Z11", KOMMA, [
    "„Wir warten noch auf das Ersatzteil“, erklärte der Monteur.",
    "„Wir warten noch auf das Ersatzteil.“, erklärte der Monteur.",
    "„Wir warten noch auf das Ersatzteil,“ erklärte der Monteur."],
    "Der Punkt der Rede entfällt, das Komma steht hinter dem Schlusszeichen. Probe: Erst die Rede mit “ schließen, dann das Komma setzen."),
  neu("Z11", "„Die Rechnung ist falsch!“ rief die Kundin.", "„Die Rechnung ist falsch!“, rief die Kundin.",
    "Vor dem Begleitsatz steht immer ein Komma, auch nach einem Ausrufezeichen. Probe: Folgt noch, wer spricht? Dann Komma."),

  wahl("Z12", "Welches Zitat ist richtig belegt?", [
    "Die Autorin nennt den Umbau „längst überfällig“ (Z. 8).",
    "Die Autorin nennt den Umbau „längst überfällig.“ (Z. 8)",
    "Die Autorin nennt den Umbau „längst überfällig“. (Z. 8)"],
    "Zuerst das Zitat, dann die Belegstelle in Klammern, zuletzt der Satzpunkt. Probe: Der Punkt beendet deinen ganzen Satz, also auch die Klammer."),
  wahl("Z12", "Im Text steht: „Die Werkstatt hat trotz vieler Warnungen zu lange gewartet.“ Wie kürzt man das Zitat richtig?", [
    "Im Bericht heißt es, die Werkstatt habe „trotz […] Warnungen zu lange gewartet“ (Z. 3).",
    "Im Bericht heißt es, die Werkstatt habe „trotz Warnungen zu lange gewartet“ (Z. 3).",
    "Im Bericht heißt es, die Werkstatt habe trotz […] Warnungen zu lange gewartet (Z. 3)."],
    "Ausgelassene Wörter zeigt man mit […], und Wörtliches steht in Anführungszeichen. Probe: Vergleiche Wort für Wort mit dem Text – was fehlt, braucht […]."),
  stimmt("Z12", "Was gilt beim Zitieren?", [
    ["Wörtlich übernommene Wörter stehen in Anführungszeichen.", true],
    ["Kürze ich ein Zitat in der Mitte, zeige ich das mit […].", true],
    ["Der Satzpunkt steht vor der Klammer mit der Zeilenangabe.", false]],
    "Reihenfolge: Zitat, Schlusszeichen, Klammer mit der Stelle, Punkt. Probe: Der Punkt kommt ganz zum Schluss."),
  wahl("Z12", "Der Zeuge sagt im Text: „Ich war überrascht.“ Welcher Satz baut das Zitat richtig ein?", [
    "Der Zeuge gibt an, er sei „überrascht“ gewesen (Z. 21).",
    "Der Zeuge gibt an, er sei „Ich war überrascht“ (Z. 21).",
    "Der Zeuge gibt an, „er war überrascht“ (Z. 21)."],
    "Ein Zitat darf nicht heimlich verändert werden und muss in deinen Satz passen. Probe: In den Anführungszeichen steht nur, was genau so im Text steht."),

  wahl("Z13", "Welcher Satz endet mit dem richtigen Zeichen?", [
    "Die Kundin möchte wissen, wann das Gerät fertig ist.",
    "Die Kundin möchte wissen, wann das Gerät fertig ist?",
    "Die Kundin möchte wissen: Wann ist das Gerät fertig."],
    "Eine indirekte Frage ist ein Aussagesatz und endet mit Punkt. Probe: Wird wirklich gefragt oder nur berichtet, dass jemand fragt?"),
  zeichen("Z13", "Können wir heute noch liefern{?} Der Kunde hat zweimal angerufen{.} Frag ihn{,#Z4} ob morgen auch reicht{.}",
    "Direkte Frage: Fragezeichen. Aussage und Aufforderung mit indirekter Frage: Punkt. Probe: Steht das Verb vorn und wird wirklich gefragt?",
    { frage: "Setze die fehlenden Satzzeichen.", zeichen: [",", ".", "?"], ende: [".", "?"] }),
  stimmt("Z13", "Ist das Satzschlusszeichen richtig?", [
    ["Weißt du, ob der Zug pünktlich ist?", true],
    ["Er fragte sich, warum niemand ans Telefon ging?", false],
    ["Mach bitte die Tür zu!", true]],
    "„Weißt du …“ ist eine echte Frage, „Er fragte sich …“ berichtet nur davon. Probe: Schau auf den Hauptsatz – ist er eine Frage?"),

  wahl("Z14", SCHREIBUNG, [
    "Bringen Sie Ihre Unterlagen mit, z. B. Zeugnisse, Zertifikate usw.",
    "Bringen Sie Ihre Unterlagen mit, z.B Zeugnisse, Zertifikate usw.",
    "Bringen Sie Ihre Unterlagen mit, z. B. Zeugnisse, Zertifikate usw.."],
    "Beide Teile von „z. B.“ bekommen einen Punkt, am Satzende steht aber nur einer. Probe: Ausgesprochen heißt es „zum Beispiel“ – zwei Wörter, zwei Punkte."),
  stimmt("Z14", "Sind die Abkürzungen richtig geschrieben?", [
    ["Das Paket wiegt 12 kg und ist 2 m lang.", true],
    ["Die Sprechstunde bei Dr. Arslan ist in Raum Nr. 4.", true],
    ["Die EU. fördert das Projekt mit 5 Mio. Euro.", false]],
    "Maßeinheiten und Buchstabenwörter (kg, m, EU) stehen ohne Punkt. Probe: Spreche ich das volle Wort („Doktor“, „Nummer“)? Dann mit Punkt."),
  wahl("Z14", "Welche Abkürzung steht immer ohne Punkt?", [
    "km (Kilometer)", "bzw (beziehungsweise)", "Nr (Nummer)"],
    "Maßeinheiten wie km, kg oder cm bekommen keinen Punkt, „bzw.“ und „Nr.“ schon. Probe: Ist es eine Maßeinheit? Dann ohne Punkt."),

  wahl("Z15", KOMMA, [
    "Für das Praktikum brauchst du drei Dinge: Sicherheitsschuhe, Handschuhe und Geduld.",
    "Für das Praktikum brauchst du drei Dinge, Sicherheitsschuhe, Handschuhe und Geduld.",
    "Für das Praktikum brauchst du: drei Dinge, Sicherheitsschuhe, Handschuhe und Geduld."],
    "„drei Dinge“ kündigt die Aufzählung an, danach steht der Doppelpunkt. Probe: Kannst du „nämlich“ einsetzen? Dann passt ein Doppelpunkt."),
  wahl("Z15", SCHREIBUNG, [
    "Das Ergebnis ist eindeutig: Alle Teilnehmer haben bestanden.",
    "Das Ergebnis ist eindeutig: alle Teilnehmer haben bestanden.",
    "Das Ergebnis ist: eindeutig, alle Teilnehmer haben bestanden."],
    "Folgt nach dem Doppelpunkt ein ganzer Satz, schreibt man groß weiter. Probe: „Alle Teilnehmer haben bestanden“ kann allein stehen."),
  stimmt("Z15", "Ist der Doppelpunkt richtig gesetzt?", [
    ["Unsere Regel ist einfach: Wer etwas kaputt macht, meldet es.", true],
    ["Die Schicht beginnt: um sechs Uhr.", false],
    ["Es fehlen noch zwei Angaben: Datum und Unterschrift.", true]],
    "Ein Doppelpunkt kündigt etwas an, er trennt nicht einfach einen Satz. Probe: Steht davor eine Ankündigung (Regel, zwei Angaben)?"),

  // ---------- Rechtschreibung ----------
  tippen("R1", "Ich hoffe, {das|*dass} {*das|dass} Ersatzteil, {dass|*das} wir bestellt haben, morgen kommt.",
    "Nach „hoffe“ leitet „dass“ den Nebensatz ein, davor und danach stehen Artikel und Relativpronomen. Probe: „dieses Ersatzteil, welches wir bestellt haben“."),
  tippen("R1", "{Das|*Dass} du den Fehler gefunden hast, freut mich. {Dass|*Das} hätte nicht jeder geschafft.",
    "Der erste Satz beginnt mit einem dass-Satz, der zweite mit einem Pronomen. Probe: „Dies hätte nicht jeder geschafft“ passt – also „Das“."),
  wahl("R1", SCHREIBUNG, [
    "Das Gerät, das im Lager steht, gehört der Kundin.",
    "Das Gerät, dass im Lager steht, gehört der Kundin.",
    "Dass Gerät, das im Lager steht, gehört der Kundin."],
    "Beide Wörter sind „das“: Artikel und Relativpronomen. Probe: „Dieses Gerät, welches im Lager steht …“ passt an beiden Stellen."),
  neu("R1", "Ich hoffe, das du das Paket, dass gestern kam, gefunden hast.", "Ich hoffe, dass du das Paket, das gestern kam, gefunden hast.",
    "Nach „Ich hoffe“ folgt „dass“. „das Paket, das …“: Hier passt „welches“. Probe: dieses, welches? Dann „das“."),

  tippen("R2", "Beim {aufräumen|*Aufräumen} der Werkstatt haben wir {*etwas|Etwas} {wichtiges|*Wichtiges} gefunden.",
    "Nach „beim“ wird das Verb zum Nomen, nach „etwas“ das Adjektiv: beide groß. Probe: beim = bei dem Aufräumen."),
  tippen("R2", "Das {*regelmäßige|Regelmäßige} {prüfen|*Prüfen} der Bremsen gehört zu den {*täglichen|Täglichen} Aufgaben.",
    "„Prüfen“ ist hier ein Nomen, der Artikel „das“ gehört dazu. „regelmäßige“ und „täglichen“ beschreiben nur ein Nomen: klein. Probe: Worauf bezieht sich der Artikel? Das … Prüfen."),
  wahl("R2", SCHREIBUNG, [
    "Im Großen und Ganzen sind wir mit der Lieferung zufrieden.",
    "Im großen und ganzen sind wir mit der Lieferung zufrieden.",
    "Im Großen und ganzen sind wir mit der Lieferung zufrieden."],
    "Nach „im“ (in dem) werden beide Adjektive zu Nomen. Probe: „in dem Großen und Ganzen“ – der Artikel steckt in „im“."),
  neu("R2", "Beim aufräumen hat sie nichts wichtiges gefunden.", "Beim Aufräumen hat sie nichts Wichtiges gefunden.",
    "Nach „beim“ und „nichts“ werden Verb und Adjektiv zu Nomen: groß. Probe: beim = bei dem Aufräumen."),
  strom("R2", "Im {Folgenden#R2} erkläre ich {das Wichtigste#R2} in Kürze.",
    "„im Folgenden“ und „das Wichtigste“ sind Nomen: groß. Probe: „im“ enthält den Artikel „dem“."),

  wahl("R3", SCHREIBUNG, [
    "Niemand ist schuld an dem Stromausfall.",
    "Niemand ist Schuld an dem Stromausfall.",
    "Niemand hat schuld an dem Stromausfall."],
    "Mit „sein“ schreibt man „schuld“ klein, mit „haben“ groß (Schuld haben). Probe: „Er ist die Schuld“ geht nicht – also klein."),
  tippen("R3", "Die Lieferung kam {Dank|*dank} der guten Planung pünktlich. Vorher war uns allen {Angst|*angst} und bange.",
    "„dank“ ist hier eine Präposition, „angst sein“ steht wie ein Adjektiv: beide klein. Probe: Ein Artikel davor klingt falsch (der Dank der guten Planung kam?)."),
  stimmt("R3", "Richtig geschrieben?", [
    ["Es tut mir leid, dass ich zu spät komme.", true],
    ["Er hat Angst vor der Prüfung.", true],
    ["Ich bin es Leid, immer zu warten.", false]],
    "Bei „leidtun“ und „etwas leid sein“ schreibt man klein, bei „Angst haben“ groß. Probe: „Er hat eine große Angst“ passt – dort ist es ein Nomen."),

  tippen("R4", "Die Besprechung findet immer {Montags|*montags} statt, diese Woche treffen wir uns aber erst am {dienstag|*Dienstag}.",
    "„montags“ ist ein Adverb mit -s: klein. „am Dienstag“ ist ein Nomen: groß. Probe: Steckt in „am“ ein Artikel (an dem)? Dann groß."),
  wahl("R4", SCHREIBUNG, [
    "Wir sehen uns morgen Vormittag in der Werkstatt.",
    "Wir sehen uns morgen vormittag in der Werkstatt.",
    "Wir sehen uns Morgen Vormittag in der Werkstatt."],
    "Nach heute, gestern und morgen schreibt man die Tageszeit groß, „morgen“ selbst (am nächsten Tag) klein. Probe: „morgen“ antwortet auf „wann?“ und ist ein Adverb."),
  tippen("R4", "Heute {morgen|*Morgen} war der Zug voll, {Abends|*abends} ist er meistens leer.",
    "„heute Morgen“: Tageszeit nach „heute“ groß. „abends“: Adverb mit -s klein. Probe: Endet das Wort auf -s und heißt „jeden Abend“? Dann klein."),
  neu("R4", "Wir treffen uns Morgen abend, weil ich Nachmittags arbeite.", "Wir treffen uns morgen Abend, weil ich nachmittags arbeite.",
    "„morgen“ ist hier ein Adverb: klein. Danach ist die Tageszeit ein Nomen: groß. Wörter auf -s wie „nachmittags“ schreibt man klein."),
  strom("R4", "Am {Dienstagabend#R4} ist Training, {freitags#R4} haben alle frei.",
    "„am Dienstagabend“ ist ein Nomen: zusammen und groß. „freitags“ endet auf -s und ist ein Adverb: klein."),

  tippen("R6", "Sehr geehrte Frau Krüger, vielen Dank für {ihre|*Ihre} Anfrage. Gern schicken wir {ihnen|*Ihnen} ein Angebot. Unsere Techniker bringen {Ihr|*ihr} eigenes Werkzeug mit.",
    "Die angesprochene Person schreibt man groß (Ihre, Ihnen). „ihr eigenes Werkzeug“ gehört den Technikern: klein. Probe: Meine ich die Person, der ich schreibe?"),
  wahl("R6", "Welcher Schlusssatz passt in eine Bewerbung?", [
    "Ich freue mich auf Ihre Antwort und stehe Ihnen gern zur Verfügung.",
    "Ich freue mich auf ihre Antwort und stehe Ihnen gern zur Verfügung.",
    "Ich freue mich auf Ihre Antwort und stehe ihnen gern zur Verfügung."],
    "Beide Wörter meinen die angeschriebene Person: groß. Probe: Lässt sich „deine“ und „dir“ einsetzen? Dann ist es die Anrede."),
  stimmt("R6", "Sind die Pronomen richtig geschrieben?", [
    ["Herr Demir, haben Sie Ihren Ausweis dabei?", true],
    ["Frau Lange sagt, sie habe ihren Ausweis vergessen.", true],
    ["Herr Demir, ich schicke ihnen den Vertrag.", false]],
    "Herr Demir wird angesprochen: „Ihnen“ groß. Über Frau Lange wird gesprochen: „sie“ und „ihren“ klein. Probe: Rede ich mit der Person oder über sie?"),
  neu("R6", "Sehr geehrte Frau Yilmaz, ich danke ihnen für ihre schnelle Antwort.", "Sehr geehrte Frau Yilmaz, ich danke Ihnen für Ihre schnelle Antwort.",
    "Frau Yilmaz wird direkt angesprochen: Ihnen und Ihre groß. Probe: Lässt sich „dir“ und „deine“ einsetzen?"),

  wahl("R7", SCHREIBUNG, [
    "Nach dem Unfall musste sie wieder laufen lernen.",
    "Nach dem Unfall musste sie wieder laufenlernen.",
    "Nach dem Unfall musste sie wieder Laufen lernen."],
    "Zwei Verben hintereinander schreibt man getrennt und klein. Probe: Steht ein Artikel oder „beim/zum“ davor? Hier nicht."),
  tippen("R7", "Beim {Auto fahren|*Autofahren|autofahren} darfst du nicht telefonieren, und im Winter solltest du besonders vorsichtig {autofahren|*Auto fahren|Autofahren}.",
    "Nach „beim“ ist es ein Nomen: zusammen und groß. Als Verb schreibt man „Auto fahren“ getrennt. Probe: beim = bei dem Autofahren."),
  tippen("R7", "Die Versammlung wird am Freitag {statt finden|*stattfinden|Statt finden}. Alle Auszubildenden müssen {*teilnehmen|Teil nehmen|teil nehmen}.",
    "In „stattfinden“ und „teilnehmen“ ist das Nomen verblasst: zusammen und klein. Probe: „eine Statt“ oder „einen Teil“ meint hier niemand mehr."),
  stimmt("R7", "Richtig geschrieben?", [
    ["Zum Radfahren brauchst du einen Helm.", true],
    ["Wir wollen am Samstag Rad fahren.", true],
    ["Das Kaffee trinken in der Werkstatt ist verboten.", false]],
    "Mit Artikel wird die ganze Verbindung zum Nomen: das Kaffeetrinken. Probe: Steht „das“, „beim“ oder „zum“ davor? Dann zusammen und groß."),
  wahl("R7", SCHREIBUNG, [
    "Das Treppensteigen fällt ihm noch schwer.",
    "Das Treppen steigen fällt ihm noch schwer.",
    "Das treppensteigen fällt ihm noch schwer."],
    "„das Treppensteigen“ ist ein Nomen: zusammen und groß. Probe: Der Artikel „das“ gehört zum ganzen Wort."),
  neu("R7", "Zum Fenster putzen brauchen wir morgen eine Leiter.", "Zum Fensterputzen brauchen wir morgen eine Leiter.",
    "Nach „zum“ wird die ganze Verbindung zum Nomen: zusammen und groß. Probe: das Fensterputzen."),
  strom("R7", "{Das Radfahren#R7} macht Spaß, aber heute will niemand {Rad fahren#R7}.",
    "Mit Artikel ein Nomen: das Radfahren. Als Verb getrennt: Rad fahren. Probe: Steht ein Artikel davor?"),

  wahl("R8", SCHREIBUNG, [
    "Das Gericht musste die Angeklagte freisprechen.",
    "Das Gericht musste die Angeklagte frei sprechen.",
    "Das Gericht musste die Angeklagte Frei sprechen."],
    "„freisprechen“ heißt hier für unschuldig erklären: neue Bedeutung, zusammen. Probe: „noch freier sprechen“ passt vor Gericht nicht."),
  tippen("R8", "Ein Referat sollte man {freisprechen|*frei sprechen|Frei sprechen}, nicht ablesen. Das ist mir am Anfang {schwer gefallen|*schwergefallen|Schwer gefallen}.",
    "„frei sprechen“ (ohne Notizen) ist wörtlich gemeint: getrennt. „schwerfallen“ (Mühe machen) hat eine neue Bedeutung: zusammen."),
  stimmt("R8", "Richtig geschrieben?", [
    ["Um acht Uhr müssen alle Bestellungen fertig sein.", true],
    ["Die Zeitung musste die falsche Angabe richtig stellen.", false],
    ["Er hat gestern blaugemacht und bekommt jetzt Ärger.", true]],
    "Mit „sein“ schreibt man getrennt. „richtigstellen“ (berichtigen) und „blaumachen“ (unentschuldigt fehlen) haben eine neue Bedeutung: zusammen."),
  neu("R8", "Wir wollen den Irrtum richtig stellen, sobald der Bericht fertigist.", "Wir wollen den Irrtum richtigstellen, sobald der Bericht fertig ist.",
    "„richtigstellen“ heißt berichtigen: zusammen. Verbindungen mit „sein“ schreibt man getrennt: fertig ist."),
  strom("R8", "Wir wollen diesen Fehler {richtigstellen#R8}, bevor er Folgen hat.",
    "„richtigstellen“ bedeutet berichtigen: zusammen und klein. Probe: „wie stellen?“ passt hier nicht."),

  wahl("R9", SCHREIBUNG, [
    "Solange die Ampel rot ist, bleiben wir stehen.",
    "So lange die Ampel rot ist, bleiben wir stehen.",
    "Solange die Ampel Rot ist, bleiben wir stehen."],
    "„solange“ leitet hier einen Nebensatz ein: zusammen. Probe: Das Verb „ist“ steht am Ende."),
  tippen("R9", "Wir haben {zuwenig|*zu wenig} Stühle und wissen nicht, {wieviele|*wie viele} Gäste kommen. {So bald|*Sobald} die Liste da ist, rufe ich an.",
    "„zu wenig“ und „wie viele“ schreibt man immer getrennt. „Sobald“ leitet einen Nebensatz ein: zusammen."),
  luecke("R9", "Zusammen oder getrennt?", "Er arbeitet {so lange}, bis alles fertig ist. {Solange} er arbeitet, bleibt das Licht an.", [],
    "„so lange, bis“ nennt eine Dauer: getrennt. „Solange er arbeitet“ ist ein Nebensatz: zusammen. Probe: Lässt sich „während“ einsetzen? Dann zusammen."),
  neu("R9", "Sobald du zuviel zutun hast, sag mir bitte Bescheid.", "Sobald du zu viel zu tun hast, sag mir bitte Bescheid.",
    "„zu viel“ schreibt man immer getrennt, ebenso „zu“ vor dem Infinitiv: zu tun. Probe: Sind beide Teile betont? Dann getrennt."),
  strom("R9", "{Soviel#R9} ich weiß, kostet der Umbau {zu viel#R9} Geld.",
    "„Soviel ich weiß“ ist ein Nebensatz: zusammen. „zu viel“ schreibt man immer getrennt."),

  tippen("R10", "Nach dem Regen war die {Strasse|*Straße|Strase} {naß|*nass}, und überall {floß|*floss|flos} Wasser.",
    "Langes a in „Straße“: ß. Kurzer Vokal in „nass“ und „floss“: ss. Probe: Vokal langsam sprechen – lang oder kurz?"),
  tippen("R10", "Er {muste|*musste|mußte} {draussen|*draußen|drausen} warten, obwohl es sehr {heiss|*heiß|heis} war.",
    "Kurzes u in „musste“: ss. Nach den Doppellauten au und ei steht ß. Probe: au und ei sind immer lang."),
  wahl("R10", "In welcher Reihe sind alle Wörter richtig geschrieben?", [
    "Gruß, Fluss, Spaß, Schluss",
    "Gruß, Fluß, Spaß, Schluß",
    "Gruss, Fluss, Spass, Schluss"],
    "Langer Vokal in „Gruß“ und „Spaß“: ß. Kurzer Vokal in „Fluss“ und „Schluss“: ss. Probe: Verlängern hilft – Grüße, Flüsse, Späße, Schlüsse."),
  neu("R10", "Der Fluß war so kalt, daß wir draussen bleiben mußten.", "Der Fluss war so kalt, dass wir draußen bleiben mussten.",
    "Kurzer Vokal: Fluss, dass, mussten. Doppellaut: draußen. Probe: Vokal langsam sprechen."),

  tippen("R11", "Bringen Sie das {Packet|*Paket|Pakett} zur {Trepe|*Treppe} neben der {Brüke|*Brücke|Brükke}.",
    "Kurzer Vokal: „Treppe“ mit pp, „Brücke“ mit ck statt kk. Im Wort „Paket“ steht ein einfaches k. Probe: Ist der betonte Vokal kurz? Dann doppelt."),
  wahl("R11", SCHREIBUNG, [
    "Die Werkbank steht am richtigen Platz.",
    "Die Werckbank steht am richtigen Platz.",
    "Die Werkbank steht am richtigen Plaz."],
    "Nach l, n, r steht nie ck („Werk“), nach kurzem Vokal steht tz („Platz“). Probe: Steht vor dem k ein r? Dann einfaches k."),
  tippen("R11", "Das {Program|*Programm} {stopt|*stoppt}, sobald jemand den {Hebbel|*Hebel} kippt.",
    "Kurzer Vokal in „Programm“ und „stoppt“: doppelt. Langes e in „Hebel“: einfach. Probe: Verwandte Wörter suchen – stoppen, Programme."),
  neu("R11", "Plözlich hat er den Stekker gefunden und komt zurück.", "Plötzlich hat er den Stecker gefunden und kommt zurück.",
    "Nach kurzem Vokal: tz, ck, mm. Probe: Ist der Vokal kurz und betont? Dann folgt mehr als ein Konsonant."),

  tippen("R12", "Am {Abent|*Abend} war der {Wint|*Wind} so stark, dass wir das {Zeld|*Zelt} abbauen mussten.",
    "Am Wortende klingen d und t gleich. Probe: Verlängern – die Abende, die Winde, die Zelte."),
  wahl("R12", "Welche Probe zeigt, dass „Betrieb“ mit b geschrieben wird?", [
    "die Betriebe: Beim Verlängern hört man das b.",
    "der Vertrieb: Das Wort reimt sich auf Betrieb.",
    "betriebsbereit: Das Wort steckt darin."],
    "Nur beim Verlängern wird der Laut am Wortende hörbar. Probe: Plural bilden – ein Betrieb, zwei Betriebe."),
  tippen("R12", "Der Behälter ist {runt|*rund}, {halp|*halb} voll und {gelp|*gelb} markiert.",
    "Am Wortende klingt b wie p und d wie t. Probe: Verlängern – ein runder, halber, gelber Behälter."),

  tippen("R13", "Die {Ergebnise|*Ergebnisse|Ergebniße} der {Ingenieurinen|*Ingenieurinnen} sind {wichtich|*wichtig}.",
    "Der Plural verdoppelt: -nisse und -innen. Adjektive enden nie auf -ich. Probe: Verlängern – wichtige Ergebnisse, man hört das g."),
  tippen("R13", "Sie antwortete {freundlig|*freundlich} und {ruich|*ruhig|ruhich}, obwohl das {Missverständniss|*Missverständnis} sie ärgerte.",
    "„freundlich“ hat die Endung -lich, „ruhig“ die Endung -ig, „-nis“ im Singular nur ein s. Probe: Verlängern – freundliche, ruhige, Missverständnisse."),
  wahl("R13", "Welches Paar ist richtig geschrieben?", [
    "das Zeugnis – die Zeugnisse",
    "das Zeugniss – die Zeugnisse",
    "das Zeugnis – die Zeugnise"],
    "Wörter auf -nis haben im Singular ein s, im Plural -nisse. Probe: Plural sprechen – das i ist kurz, also ss."),
  neu("R13", "Das Ergebniss war eindeutich und sehr erfreulig.", "Das Ergebnis war eindeutig und sehr erfreulich.",
    "-nis hat im Singular nur ein s. Probe: Verlängern: eindeutige, erfreuliche."),

  tippen("R14", "{Seid|*Seit} drei Wochen {seit|*seid} ihr für das Lager verantwortlich.",
    "„seit“ nennt eine Zeit, „seid“ gehört zu „sein“. Probe: „Ab dem Datum X …“ passt – seit. „ihr seid, wir sind“ – seid."),
  tippen("R14", "Die {Endscheidung|*Entscheidung} ist {entgültig|*endgültig}, auch wenn sie dem Kunden {wieder|*wider} Erwarten nicht gefällt.",
    "„endgültig“ kommt von „Ende“, „Entscheidung“ hat die Vorsilbe ent-. „wider“ heißt „gegen“. Probe: Passt „gegen die Erwartung“? Dann ohne e."),
  wahl("R14", SCHREIBUNG, [
    "Statt in der Stadt arbeitet sie jetzt auf dem Land.",
    "Stadt in der Stadt arbeitet sie jetzt auf dem Land.",
    "Statt in der Statt arbeitet sie jetzt auf dem Land."],
    "„statt“ heißt „anstelle von“, „Stadt“ ist der Ort. Probe: Lässt sich „anstatt“ einsetzen? Dann „statt“."),
  neu("R14", "Seid gestern suchen wir wider nach dem Schlüssel.", "Seit gestern suchen wir wieder nach dem Schlüssel.",
    "„seit“ meint die Zeit, „wieder“ heißt noch einmal. Probe: „ab gestern“, „noch einmal“ einsetzen."),

  // ---------- Grammatik ----------
  tippen("Gr1", "Wegen {dem Ausfall|*des Ausfalls|den Ausfall} der Klimaanlage arbeiten wir heute mit {den|*dem} mobilen Gerät.",
    "„wegen“ steht mit Genitiv, „mit“ mit Dativ. Probe: Einen Artikel einsetzen – wegen des Sturms, mit dem Zug.", FORMEN),
  wahl("Gr1", "Welcher Satz passt in eine Klausur?", [
    "Trotz des schlechten Wetters begann die Montage pünktlich.",
    "Trotz dem schlechten Wetter begann die Montage pünktlich.",
    "Trotz das schlechte Wetter begann die Montage pünktlich."],
    "In der Schriftsprache steht „trotz“ mit Genitiv. Probe: „trotz des Sturms“ – ebenso „trotz des schlechten Wetters“."),
  luecke("Gr1", "Setze die richtigen Artikel ein.", "Innerhalb {einer} Woche muss der Schaden behoben sein. Die Werkstatt liegt gegenüber {dem} Haupteingang.",
    ["eine", "des", "der", "den"], "„innerhalb“ verlangt den Genitiv, „gegenüber“ den Dativ. Probe: innerhalb eines Tages, gegenüber dem Hof."),
  neu("Gr1", "Wegen dem Stau kam sie trotz dem frühen Start zu spät.", "Wegen des {Staus|Staues} kam sie trotz des frühen {Starts|Startes} zu spät.",
    "„wegen“ und „trotz“ stehen im Schriftlichen mit Genitiv. Probe: Wegen wessen? Trotz wessen?"),

  luecke("Gr2", "Welche Präpositionen gehören dazu?", "Die Kundin interessiert sich {für} das Angebot, wartet aber noch {auf} die Zusage der Bank.",
    ["an", "über", "um"], "Feste Verbindungen: sich interessieren für, warten auf. Probe: Frage bilden – wofür interessiert sie sich? Worauf wartet sie?"),
  wahl("Gr2", SATZ, [
    "Die Kritik an dem Vorschlag war deutlich.",
    "Die Kritik gegen den Vorschlag war deutlich.",
    "Die Kritik über den Vorschlag war deutlich."],
    "Es heißt „Kritik an“ mit Dativ. Probe: Woran übt jemand Kritik? An dem Vorschlag."),
  wahl("Gr2", SATZ, [
    "Er ist für die Kasse verantwortlich.",
    "Er ist über die Kasse verantwortlich.",
    "Er ist zu der Kasse verantwortlich."],
    "Es heißt „verantwortlich für“. Probe: Wofür ist er verantwortlich? Für die Kasse."),

  tippen("Gr3", "Die Fahrerin {ladete|*lud} die Kisten aus und {schließte|*schloss} danach die Hallentür.",
    "„laden“ und „schließen“ sind starke Verben, ihr Stammvokal ändert sich. Probe: Laut sagen – gestern lud sie, gestern schloss sie.", FORMEN),
  wahl("Gr3", SATZ, [
    "Die Auszubildende erschrak, als der Alarm losging.",
    "Die Auszubildende erschreckte, als der Alarm losging.",
    "Die Auszubildende erschrakte, als der Alarm losging."],
    "Ohne Objekt ist das Verb stark: Sie erschrak. Mit Objekt ist es schwach: Der Alarm erschreckte sie. Probe: Wird jemand anderes erschreckt?"),
  tippen("Gr3", "Der Preis ist {gesinkt|*gesunken}, deshalb hat der Betrieb mehr Material {gebestellt|*bestellt|bestellen}.",
    "„sinken“ ist stark: gesunken. Verben mit be- bilden das Partizip ohne ge-: bestellt. Probe: ich habe besucht, bezahlt, bestellt.", FORMEN),
  neu("Gr3", "Sie frägt, wer gestern den Drucker ausgeschalten hat.", "Sie fragt, wer gestern den Drucker ausgeschaltet hat.",
    "„fragen“ und „ausschalten“ sind schwache Verben: sie fragt, ausgeschaltet. Probe: Präteritum bilden: fragte, schaltete aus."),

  wahl("Gr4", "Die Chefin sagt: „Der Auftrag ist abgeschlossen.“ Welche Wiedergabe passt in eine Klausur?", [
    "Die Chefin sagt, der Auftrag sei abgeschlossen.",
    "Die Chefin sagt, der Auftrag ist abgeschlossen.",
    "Die Chefin sagt, der Auftrag war abgeschlossen."],
    "Indirekte Rede steht im Konjunktiv I: sei. Probe: Gibst du nur wieder, was jemand gesagt hat? Dann Konjunktiv I."),
  luecke("Gr4", "Gib die Rede indirekt wieder: „Ich habe keine Zeit. Ich komme morgen.“", "Der Kollege sagt, er {habe} keine Zeit und {komme} morgen.",
    ["hat", "kommt", "hatte", "kam"], "Konjunktiv I: er habe, er komme. Probe: Der Stamm bleibt, die Endung ist -e (hab-e, komm-e)."),
  wahl("Gr4", "Die Techniker berichten: „Wir haben den Fehler gefunden.“ Welcher Satz zeigt eindeutig, dass es indirekte Rede ist?", [
    "Die Techniker berichten, sie hätten den Fehler gefunden.",
    "Die Techniker berichten, sie haben den Fehler gefunden.",
    "Die Techniker berichten, wir hätten den Fehler gefunden."],
    "„sie haben“ sieht aus wie der Indikativ, darum nimmt man den Konjunktiv II „hätten“. Das Pronomen wechselt von „wir“ zu „sie“. Probe: Klingt der Konjunktiv I wie der Indikativ? Dann Konjunktiv II."),
  neu("Gr4", "Der Kunde sagt, er hat keine Rechnung bekommen.", "Der Kunde sagt, er habe keine Rechnung bekommen.",
    "In der indirekten Rede steht der Konjunktiv I: er habe. Probe: Gibst du nur wieder, was ein anderer sagt?", { frage: "Schreib den Satz so auf, wie er in einen Bericht gehört.", loesungen: ["Der Kunde sagt, dass er keine Rechnung bekommen habe."] }),

  tippen("Gr5", "Die Liste der fehlenden Teile {liegen|*liegt} im Büro, und im Regal {steht|*stehen} noch zwei Kartons.",
    "Das Verb richtet sich nach dem Subjekt: die Liste liegt, zwei Kartons stehen. Probe: Wer oder was liegt? Wer oder was steht?", FORMEN),
  wahl("Gr5", SATZ, [
    "Jeder der Auszubildenden hat einen eigenen Spind.",
    "Jeder der Auszubildenden haben einen eigenen Spind.",
    "Jeder der Auszubildenden habt einen eigenen Spind."],
    "Das Subjekt ist „jeder“: Singular. Probe: Den Zusatz weglassen – „Jeder hat einen eigenen Spind.“"),
  tippen("Gr5", "Das Team {arbeiten|*arbeitet} von zu Hause, aber die Leiterin und ihr Stellvertreter {ist|*sind} vor Ort.",
    "„das Team“ ist Singular, zwei Personen mit „und“ sind Plural. Probe: Durch Pronomen ersetzen – es arbeitet, sie sind.", FORMEN),
  neu("Gr5", "Die Kosten für die Reparatur beträgt rund 300 Euro.", "Die Kosten für die Reparatur betragen rund 300 Euro.",
    "Das Subjekt ist „die Kosten“: Plural. Probe: Wer oder was beträgt? Nicht die Reparatur, sondern die Kosten."),
  finden("Gr5", ["Die Zahl der Anfragen {steigen|steigt#Gr5} jede Woche.", "Die Leitung und das Team {arbeitet|arbeiten#Gr5} deshalb eng zusammen.", "Jeder von uns übernimmt eine Aufgabe."],
    "„die Zahl“ ist Singular, „die Leitung und das Team“ sind zusammen Plural. Probe: Subjekt suchen, dann das Verb anpassen."),

  paare("Gr6", "Welche Wortart ist das? Ordne zu.", [
    ["deshalb", "Adverb"], ["weil", "Subjunktion"], ["wegen", "Präposition"], ["und", "Konjunktion"]],
    "Schau, was danach kommt: „deshalb“ – das Verb folgt direkt; „weil“ – Verb am Ende; „wegen“ – ein Nomen im Genitiv; „und“ – verbindet Gleiches. Probe: Bilde zu jedem Wort einen kurzen Satz."),
  wahl("Gr6", "„Das Messen dauert heute länger.“ Zu welcher Wortart gehört „Messen“ in diesem Satz?", [
    "Nomen (ein nominalisiertes Verb)", "Verb (im Infinitiv)", "Adjektiv (es beschreibt etwas)"],
    "Mit Artikel wird das Verb zum Nomen: das Messen. Probe: Der Artikel „das“ steht davor, und man schreibt groß."),
  wahl("Gr6", "In welchem Satz steht ein Relativpronomen?", [
    "Das Auto, das draußen steht, gehört mir.",
    "Das Auto steht draußen vor der Halle.",
    "Das habe ich vorher nicht gewusst."],
    "Ein Relativpronomen leitet einen Nebensatz ein und bezieht sich auf ein Nomen. Probe: „welches draußen steht“ passt."),

  luecke("Gr7", "Setze die richtigen Verbformen ein.", "Gestern lief alles glatt: Nachdem die Kundin den Vertrag unterschrieben {hatte}, {schickten} wir sofort die Rechnung.",
    ["hat", "schicken", "haben"], "Was zuerst geschah, steht eine Stufe früher: Plusquamperfekt, dann Präteritum. Probe: Zeitstrahl – erst unterschreiben, dann schicken."),
  wahl("Gr7", "Welcher Satz passt in eine Textanalyse?", [
    "Die Autorin beschreibt, wie ein Betrieb Energie spart.",
    "Die Autorin beschrieb, wie ein Betrieb Energie sparte.",
    "Die Autorin hatte beschrieben, wie ein Betrieb Energie sparte."],
    "Texte gibt man im Präsens wieder. Probe: Der Text sagt es immer noch, jedes Mal, wenn man ihn liest – also Präsens."),
  tippen("Gr7", "Am Dienstag {fällt|*fiel} die Heizung aus. Der Hausmeister {*rief|ruft} den Notdienst, der nach einer Stunde {eintrifft|*eintraf}.",
    "Ein Bericht bleibt durchgehend im Präteritum. Probe: Setze „damals“ davor und prüfe jedes Verb: fiel, rief, eintraf.", FORMEN),

  wahl("Gr8", SATZ, [
    "Das Ventil ist gestern ausgetauscht worden.",
    "Das Ventil ist gestern ausgetauscht geworden.",
    "Das Ventil ist gestern ausgetauscht wurde."],
    "Im Perfekt Passiv steht „worden“. Probe: Steht schon ein Partizip da (ausgetauscht)? Dann „worden“ ohne ge-."),
  wahl("Gr8", "Welcher Passivsatz passt zu „Der Betrieb liefert die Teile“?", [
    "Die Teile werden vom Betrieb geliefert.",
    "Die Teile wird vom Betrieb geliefert.",
    "Die Teile wurden vom Betrieb geliefert."],
    "Das Akkusativobjekt wird Subjekt, die Zeitform bleibt Präsens: werden geliefert. Probe: Was wird geliefert? Die Teile – Plural."),
  luecke("Gr8", "Setze das Passiv mit Modalverb ein.", "Die Bremsen müssen vor jeder Fahrt {geprüft} {werden}.",
    ["prüfen", "worden", "geworden"], "Mit Modalverb: Partizip II + „werden“ am Satzende. Probe: Man muss die Bremsen prüfen – sie müssen geprüft werden."),

  wahl("Gr9", SATZ, [
    "Wenn ich mehr Zeit hätte, würde ich dir helfen.",
    "Wenn ich mehr Zeit haben würde, würde ich dir helfen.",
    "Wenn ich mehr Zeit hätte, werde ich dir helfen."],
    "Unwirkliches steht im Konjunktiv II, „würde“ aber nicht doppelt. Probe: Hat das Verb eine eigene Form (hätte, wäre, könnte)? Dann nimm sie."),
  luecke("Gr9", "Setze höfliche Formen ein.", "{Könnten} Sie mir sagen, wo das Personalbüro ist? Ich {wäre} Ihnen sehr dankbar.",
    ["Konnten", "war", "bin gewesen"], "Höfliche Bitten stehen im Konjunktiv II mit Umlaut: könnten, wäre. Probe: Ist es eine Bitte und keine Vergangenheit? Dann Umlaut."),
  tippen("Gr9", "{Lese|*Lies|Les} zuerst die Anleitung und {nehm|*nimm|nehme} erst dann das Gerät in Betrieb.",
    "Verben mit Wechsel von e zu i behalten ihn im Imperativ: lies, nimm. Probe: du liest – lies!, du nimmst – nimm!", FORMEN),
  neu("Gr9", "Wenn ich mehr Zeit haben würde, würde ich den Kurs belegen.", "Wenn ich mehr Zeit hätte, {würde ich den Kurs belegen|belegte ich den Kurs}.",
    "„haben“ hat eine eigene Form im Konjunktiv II: hätte. Probe: Steht zweimal „würde“ hintereinander? Dann eines ersetzen."),

  tippen("Gr10", "Wir danken unserem neuen {Kollege|*Kollegen} und dem ganzen {*Team|Teams} für den {schnelle|*schnellen} Einsatz.",
    "„Kollege“ bekommt außer im Nominativ Singular immer -n. Nach dem Artikel endet das Adjektiv auf -en. Probe: Wem danken wir? Dem Kollegen.", FORMEN),
  tippen("Gr10", "Mit {großen|*großem} Aufwand hat die Firma den {defekte|*defekten} Motor eines {Kunde|*Kunden|Kundens} repariert.",
    "Ohne Artikel zeigt das Adjektiv den Fall: mit großem Aufwand. „Kunde“ gehört zur n-Deklination: des Kunden. Probe: Artikel einsetzen – mit dem Aufwand, also -em.", FORMEN),
  wahl("Gr10", SATZ, [
    "Bitte geben Sie Herrn Schulte den Schlüssel.",
    "Bitte geben Sie Herr Schulte den Schlüssel.",
    "Bitte geben Sie Herrn Schulte dem Schlüssel."],
    "„Herr“ bekommt außer im Nominativ ein -n. Probe: Wem gebe ich den Schlüssel? Herrn Schulte (Dativ)."),
  neu("Gr10", "Bitte gib dem neue Kollege den Schlüssel für das Lager.", "Bitte gib dem neuen Kollegen den Schlüssel für das Lager.",
    "Nach „dem“ endet das Adjektiv auf -en, „Kollege“ gehört zur n-Deklination. Probe: Wem? Dem neuen Kollegen."),

  wahl("Gr11", SATZ, [
    "Die Kundin, deren Auto wir repariert haben, ist zufrieden.",
    "Die Kundin, die ihr Auto wir repariert haben, ist zufrieden.",
    "Die Kundin, dessen Auto wir repariert haben, ist zufrieden."],
    "Besitz drückt das Relativpronomen im Genitiv aus: feminin „deren“, maskulin „dessen“. Probe: Wessen Auto? Das Auto der Kundin – deren."),
  tippen("Gr11", "Das ist alles, {das|*was} ich weiß. Die Kollegen, {die|*denen} ich geholfen habe, haben sich bedankt.",
    "Nach „alles“ steht „was“. „helfen“ verlangt den Dativ: denen. Probe: Wem habe ich geholfen? Den Kollegen.", FORMEN),
  wahl("Gr11", "Welcher Satz passt in eine Klausur?", [
    "Der Moment, in dem der Strom ausfiel, war gefährlich.",
    "Der Moment, wo der Strom ausfiel, war gefährlich.",
    "Der Moment, indem der Strom ausfiel, war gefährlich."],
    "„wo“ steht nur bei Orten, „indem“ (ein Wort) heißt „dadurch, dass“. Probe: Wann fiel der Strom aus? In dem Moment – in dem."),
  neu("Gr11", "Das ist alles, das ich über die Kunden weiß, die wir geholfen haben.", "Das ist alles, was ich über die Kunden weiß, denen wir geholfen haben.",
    "Nach „alles“ steht „was“. Man hilft jemandem, also Dativ Plural: denen. Probe: Wem haben wir geholfen?"),

  tippen("Gr12", "Wir brauchen {ein|*einen} neuen Drucker, aber dafür gibt es {kein|*keinen|keine} Platz.",
    "Akkusativ maskulin: einen, keinen. Probe: Ersetze durch „der“ – den Drucker, den Platz.", FORMEN),
  luecke("Gr12", "Setze die richtigen Formen von „ein“ ein.", "Sie hat gestern mit {einer} Kollegin und {einem} Praktikanten gesprochen.",
    ["ein", "einen", "eine"], "„mit“ verlangt den Dativ: einer Kollegin, einem Praktikanten. Probe: mit der Kollegin, mit dem Praktikanten."),
  wahl("Gr12", SATZ, [
    "Von den Monitoren funktioniert nur noch einer.",
    "Von den Monitoren funktioniert nur noch ein.",
    "Von den Monitoren funktioniert nur noch einen."],
    "Ohne Nomen wird „ein“ zum Pronomen und bekommt eine Endung: einer (der Monitor). Probe: Wer oder was funktioniert? Einer – Nominativ."),
  neu("Gr12", "Die Firma sucht ein Mitarbeiter mit ein Führerschein.", "Die Firma sucht einen Mitarbeiter mit einem Führerschein.",
    "Probe mit „der“: Sie sucht den Mitarbeiter, also einen. Mit dem Führerschein, also einem."),

  // ---------- Satzbau ----------
  bauen("Sb1", ["Wir schließen früher,", "weil", "heute", "kaum Kunden", "kommen."], ["Wir schließen früher, weil kaum Kunden heute kommen."],
    "Nach „weil“ steht das gebeugte Verb am Ende. Probe: Nebensatz erkannt (weil)? Dann Verb ganz nach hinten."),
  wahl("Sb1", SATZ, [
    "Ich bleibe zu Hause, denn ich bin krank.",
    "Ich bleibe zu Hause, denn ich krank bin.",
    "Ich bleibe zu Hause, weil ich bin krank."],
    "Nach „denn“ bleibt die Hauptsatzstellung, nach „weil“ steht das Verb am Ende. Probe: Der Teil nach „denn“ kann allein stehen – „Ich bin krank.“"),
  wahl("Sb1", SATZ, [
    "Sie kam zur Arbeit, obwohl sie erkältet war.",
    "Sie kam zur Arbeit, obwohl sie war erkältet.",
    "Sie kam zur Arbeit, trotzdem sie erkältet war."],
    "„obwohl“ leitet einen Nebensatz ein, das Verb steht am Ende. „trotzdem“ beginnt einen Hauptsatz. Probe: Trotzdem kam sie zur Arbeit – Verb an zweiter Stelle."),
  neu("Sb1", "Er bleibt heute zu Hause, weil er hat Fieber.", "Er bleibt heute zu Hause, weil er Fieber hat.",
    "Nach „weil“ steht das gebeugte Verb am Ende. Mit „denn“ bliebe die Reihenfolge: denn er hat Fieber.", { loesungen: ["Er bleibt heute {zu Hause|zuhause}, denn er hat Fieber.", "Er bleibt heute zuhause, weil er Fieber hat."] }),

  wahl("Sb2", SATZ, [
    "Deshalb müssen wir den Termin verschieben.",
    "Deshalb wir müssen den Termin verschieben.",
    "Deshalb den Termin müssen wir verschieben."],
    "„Deshalb“ besetzt die erste Stelle, das Verb folgt sofort. Probe: Satzglieder zählen – 1. Deshalb, 2. müssen, 3. wir."),
  bauen("Sb2", ["Wegen der Baustelle", "kommt", "der Bus", "heute", "zu spät."], ["Wegen der Baustelle kommt heute der Bus zu spät."],
    "Auch wenn der Satz mit „Wegen der Baustelle“ beginnt, bleibt das Verb an zweiter Stelle. Probe: „Wegen der Baustelle“ ist ein einziges Satzglied."),
  stimmt("Sb2", "Steht das Verb an der richtigen Stelle?", [
    ["Trotzdem hat sie die Prüfung bestanden.", true],
    ["Außerdem das Büro ist samstags geschlossen.", false],
    ["Gestern haben wir drei Bewerber eingeladen.", true]],
    "Nach dem ersten Satzglied folgt das gebeugte Verb: Außerdem ist das Büro geschlossen. Probe: Zähle bis zwei – dort muss das Verb stehen."),
  neu("Sb2", "Trotzdem wir haben den Termin noch geschafft.", "Trotzdem haben wir den Termin noch geschafft.",
    "„Trotzdem“ besetzt die erste Stelle, das Verb folgt sofort. Probe: Steht das Verb an Platz zwei?", { loesungen: ["Wir haben den Termin trotzdem noch geschafft.", "Wir haben trotzdem den Termin noch geschafft."] }),

  luecke("Sb3", "Welche Gelenkwörter passen?", "Die Firma stellt niemanden ein, {obwohl} sie viele Aufträge hat. {Deshalb} machen alle Überstunden.",
    ["weil", "damit", "Trotzdem"], "Viele Aufträge und keine neuen Leute: ein Gegengrund (obwohl). Die Überstunden sind die Folge (deshalb). Probe: Frage – trotz was? Mit welcher Folge?"),
  wahl("Sb3", "Er lernt jeden Abend, … er die Prüfung besteht. Welches Wort nennt den Zweck?", [
    "damit", "obwohl", "während"],
    "Der Zweck steht mit „damit“. Probe: Wozu lernt er? Damit er besteht."),
  paare("Sb3", "Was drückt das Gelenkwort aus? Ordne zu.", [
    ["weil", "Grund"], ["sodass", "Folge"], ["falls", "Bedingung"], ["obwohl", "Gegengrund"]],
    "Jedes Gelenkwort beantwortet eine Frage: warum? mit welcher Folge? unter welcher Bedingung? trotz was? Probe: Stelle die Frage zum Nebensatz."),

  wahl("Sb4", SATZ, [
    "Als ich gestern ankam, war das Büro leer.",
    "Wenn ich gestern ankam, war das Büro leer.",
    "Wann ich gestern ankam, war das Büro leer."],
    "Einmal in der Vergangenheit: „als“. Probe: Geschah es nur einmal (gestern)? Dann „als“, sonst „wenn“."),
  paare("Sb4", "Worauf antwortet der Nebensatz? Ordne zu.", [
    ["…, weil der Strom ausfiel.", "Grund"], ["…, damit nichts kaputtgeht.", "Zweck"], ["…, falls es regnet.", "Bedingung"], ["…, bevor wir öffnen.", "Zeit"]],
    "Das Einleitewort verrät die Art: weil (warum?), damit (wozu?), falls (unter welcher Bedingung?), bevor (wann?). Probe: Stelle die Frage und lies die Antwort."),
  luecke("Sb4", "Welche Einleitewörter passen?", "{Sobald} die Freigabe da ist, starten wir die Maschine, {damit} wir keine Zeit verlieren.",
    ["Obwohl", "weil", "als"], "„Sobald“ nennt die Zeit, „damit“ den Zweck. Probe: Wann starten wir? Wozu starten wir sofort?"),

  bauen("Sb5", ["Weil", "der Strom", "ausgefallen ist,", "steht", "die Produktion", "still."], [],
    "Im Nebensatz steht das gebeugte Verb am Ende (ist), danach beginnt der Hauptsatz mit seinem Verb (steht). Probe: Am Komma treffen sich die beiden Verben."),
  wahl("Sb5", "Verbinde: „Der Kunde wartet. Das Ersatzteil fehlt.“", [
    "Der Kunde wartet, weil das Ersatzteil fehlt.",
    "Der Kunde wartet, weil fehlt das Ersatzteil.",
    "Der Kunde wartet weil, das Ersatzteil fehlt."],
    "Gelenkwort wählen, Verb ans Ende, Komma vor das Gelenkwort. Probe: Warum wartet der Kunde? Weil das Ersatzteil fehlt."),
  wahl("Sb5", "Verbinde: „Das Gerät ist alt. Es funktioniert noch.“", [
    "Obwohl das Gerät alt ist, funktioniert es noch.",
    "Obwohl das Gerät ist alt, funktioniert es noch.",
    "Obwohl das Gerät alt ist, es funktioniert noch."],
    "Der Nebensatz endet mit „ist“, der Hauptsatz beginnt danach mit dem Verb. Probe: Der Nebensatz füllt die erste Stelle, das Verb des Hauptsatzes folgt sofort."),
  neu("Sb5", "Das Geschäft bleibt geschlossen. Die Verkäuferin ist krank.", "Das Geschäft bleibt geschlossen, weil die Verkäuferin krank ist.",
    "Verb ans Ende des Nebensatzes, Komma zwischen beide Sätze. Probe: Warum bleibt es geschlossen? Weil sie krank ist.", { frage: "Verbinde beide Sätze mit „weil“ zu einem Satz.", ueberschrift: "Zwei Sätze", loesungen: ["Weil die Verkäuferin krank ist, bleibt das Geschäft geschlossen."] }),

  wahl("Sb7", "„Den neuen Kollegen stellt morgen die Chefin vor.“ Was ist das Subjekt?", [
    "die Chefin", "den neuen Kollegen", "morgen"],
    "Das Subjekt muss nicht vorn stehen. Probe: Wer oder was stellt vor? Die Chefin."),
  paare("Sb7", "„Am Montag schickt die Firma dem Kunden die Rechnung.“ Ordne die Satzglieder zu.", [
    ["Am Montag", "Adverbiale"], ["die Firma", "Subjekt"], ["dem Kunden", "Dativobjekt"], ["die Rechnung", "Akkusativobjekt"]],
    "Frageprobe: Wann? Am Montag. Wer oder was? Die Firma. Wem? Dem Kunden. Wen oder was? Die Rechnung."),
  wahl("Sb7", "„Mir fehlt seit gestern der Schlüssel.“ Was ist das Subjekt?", [
    "der Schlüssel", "mir", "seit gestern"],
    "„mir“ steht im Dativ und kann kein Subjekt sein. Probe: Wer oder was fehlt? Der Schlüssel."),

  wahl("Sb8", SATZ, [
    "Der Grund ist, dass wir zu wenig Personal haben.",
    "Der Grund ist, weil wir zu wenig Personal haben.",
    "Der Grund ist, dass wir haben zu wenig Personal."],
    "Nach „Der Grund ist“ folgt ein dass-Satz mit dem Verb am Ende. Probe: Was ist der Grund? Dass …"),
  stimmt("Sb8", "Ist das ein vollständiger Satz?", [
    ["Weil der Zug ausgefallen ist.", false],
    ["Wir haben den Zug verpasst.", true],
    ["Den Bericht gestern abgeschickt.", false]],
    "Ein Satz braucht ein Subjekt und ein gebeugtes Verb, ein Nebensatz steht nicht allein. Probe: Kann der Satz ohne Vorgeschichte stehen?"),
  bauen("Sb8", ["Wir", "haben", "gestern", "den ganzen Bericht", "überarbeitet."], ["Wir haben den ganzen Bericht gestern überarbeitet."],
    "Das Prädikat bildet eine Klammer: „haben“ an zweiter Stelle, „überarbeitet“ am Ende. Probe: Steht das Partizip ganz hinten?"),
  neu("Sb8", "Der Grund ist, weil der Zug eine Stunde Verspätung hatte.", "Der Grund ist, dass der Zug eine Stunde Verspätung hatte.",
    "Nach „Der Grund ist“ folgt ein dass-Satz. Probe: Was ist der Grund? Dass …"),
];
