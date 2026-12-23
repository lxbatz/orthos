// Regelkarten: Sie erscheinen nach einem Fehler unter der Rückmeldung.
// Die Kennungen und Texte folgen docs/fehlerkatalog.md (Regel, Probe, Beispiel – alle Beispiele selbst geschrieben).
// Eine Aufgabe nennt ihre Regel mit  regel: "Z4"  (oder mehrere: ["Z4", "Z5"]).
// Im Aufgabentyp „satzzeichen“ kann jede Lücke ihre eigene Regel haben: {,#Z5}

export const REGELN = {
  Z1: {
    titel: "Aufzählung",
    regel: "Gleichrangige Wörter oder Wortgruppen trennt man durch Komma – außer, sie sind mit und, oder, sowie, bzw., weder … noch oder entweder … oder verbunden.",
    probe: "Kann ich „und“ einsetzen? Dann ist es eine Aufzählung.",
    beispiel: "An Bord sind Wasser, Treibstoff, Ersatzteile und zwei Medipacks.",
  },
  Z2: {
    titel: "Hauptsatz neben Hauptsatz",
    regel: "Vollständige Hauptsätze trennt man durch Komma. Vor und/oder ist das Komma freigestellt.",
    probe: "Subjekt und gebeugtes Verb suchen: Zwei Paare bedeuten zwei Sätze.",
    beispiel: "Der Motor brummt, die Lichter flackern, die Crew wartet.",
  },
  Z3: {
    titel: "Gegensatz: aber, sondern, doch, jedoch",
    regel: "Vor entgegensetzenden Konjunktionen wie aber, sondern, doch und jedoch steht ein Komma.",
    probe: "Drückt das Wort einen Gegensatz aus? Dann Komma davor.",
    beispiel: "Das Signal ist schwach, aber lesbar.",
  },
  Z4: {
    titel: "Hauptsatz und Nebensatz",
    regel: "Ein Nebensatz wird durch Komma vom Hauptsatz getrennt – egal, ob er vorn, hinten oder in der Mitte steht.",
    probe: "Nebensätze beginnen mit einem Einleitewort (weil, dass, ob, wenn, obwohl, nachdem …) und enden mit dem gebeugten Verb. Das Komma steht VOR dem Einleitewort.",
    beispiel: "Nachdem die Antenne repariert war, kam die erste Nachricht an.",
  },
  Z5: {
    titel: "Eingeschobener Nebensatz",
    regel: "Steht ein Nebensatz (oft ein Relativsatz) mitten im Hauptsatz, braucht er zwei Kommas: eins davor und eins danach.",
    probe: "Lass den Nebensatz weg. Der Rest muss ein vollständiger Satz sein. Das zweite Komma steht direkt hinter dem gebeugten Verb des Nebensatzes.",
    beispiel: "Die Sonde, die gestern gestartet ist, sendet schon Bilder.",
  },
  Z6: {
    titel: "Mehrere Nebensätze",
    regel: "Auch Nebensätze untereinander trennt man durch Komma, wenn sie nicht mit und/oder verbunden sind.",
    probe: "Jedes gebeugte Verb gehört zu einem eigenen Satz. Zwischen zwei Sätzen steht ein Komma.",
    beispiel: "Weil der Funkspruch, den Tarek empfangen hatte, verrauscht war, schickte Vega einen Scanner los.",
  },
  Z7: {
    titel: "Infinitivgruppe mit zu",
    regel: "Eine Infinitivgruppe (zu + Infinitiv + mindestens ein weiteres Wort) trennt man durch Komma ab – egal, ob sie mit um, ohne, statt … beginnt oder von einem Nomen, Hinweiswort oder Verb abhängt (amtliche Regel seit 2024). Kein Komma steht, wenn der Infinitiv zum Prädikat gehört: Du brauchst nicht zu warten. Das Signal scheint schwächer zu werden.",
    probe: "Lässt sich die Gruppe in einen Nebensatz mit „dass“ oder „damit“ umformen? Dann Komma vor der ganzen Gruppe, nicht hinter „um“. Nach brauchen, scheinen, pflegen und drohen geht das nicht: kein Komma.",
    beispiel: "Die Crew trainiert täglich, um im Notfall bereit zu sein. – Tarek hat vergessen, die Antenne zu prüfen.",
  },
  Z8: {
    titel: "Anrede und Ausruf",
    regel: "Anreden, Ausrufe und Stellungnahmen wie ja, nein, doch werden durch Komma abgetrennt.",
    probe: "Kann ich das Wort weglassen, ohne dass der Satz unvollständig wird? Dann abtrennen.",
    beispiel: "Kommandantin, der Kontakt steht. – Ja, ich höre Sie.",
  },
  Z9: {
    titel: "Einschub und Nachtrag",
    regel: "Einschübe und nachgestellte Erläuterungen trennt man ab, oft eingeleitet durch und zwar, nämlich, vor allem, insbesondere, d. h., z. B. Ein Einschub in der Mitte braucht zwei Kommas. Nur nach Erläuterungen wie „vor allem …“ oder „insbesondere …“ darf das zweite Komma auch fehlen.",
    probe: "Lässt sich der Teil weglassen und erklärt er etwas genauer? Dann Kommas.",
    beispiel: "Wir landen morgen, und zwar auf dem Nordkontinent.",
  },
  Z10: {
    titel: "Vergleich mit wie und als",
    regel: "Vor wie und als steht nur dann ein Komma, wenn ein ganzer Satz mit gebeugtem Verb folgt.",
    probe: "Folgt nach wie/als ein gebeugtes Verb? Dann Komma, sonst nicht.",
    beispiel: "Das Schiff ist schneller als die Sonde. – Das Schiff ist schneller, als wir dachten.",
  },
  Z11: {
    titel: "Wörtliche Rede",
    regel: "Begleitsatz vorn: Doppelpunkt, dann „…“. Begleitsatz hinten: „…“, dann Komma. Frage- und Ausrufezeichen bleiben in der Rede, das Komma folgt trotzdem („Halt!“, rief sie). Nur der Punkt der Rede entfällt.",
    probe: "Wo steht der Begleitsatz (sagt, fragt, meldet …)? Davor Doppelpunkt, danach Komma hinter dem schließenden Anführungszeichen.",
    beispiel: "Vega fragt: „Wie stark ist das Signal?“ – „Stark genug“, meldet Tarek. – „Abschalten!“, rief Okafor.",
  },
  Z12: {
    titel: "Zitieren",
    regel: "Zitate stehen in Anführungszeichen, die Belegstelle folgt in Klammern. Der Satzpunkt steht hinter der Klammer. Auslassungen kennzeichnet man mit […].",
    probe: "Steht alles Wörtliche in „…“ und ist die Stelle angegeben?",
    beispiel: "Im Bericht heißt es, das Signal sei „deutlich schwächer […] als erwartet“ (Z. 12).",
  },
  Z13: {
    titel: "Satzschlusszeichen",
    regel: "Aussagen enden mit Punkt, direkte Fragen mit Fragezeichen, Aufforderungen und Ausrufe mit Ausrufezeichen. Eine indirekte Frage (…, ob …; …, wann …) ist ein Aussagesatz und endet mit Punkt.",
    probe: "Steht das Verb am Satzanfang oder ein Fragewort vorn, und wird wirklich gefragt? Dann Fragezeichen. Ist die Frage nur berichtet (ob, wann, wie im Nebensatz)? Dann Punkt.",
    beispiel: "Tarek will wissen, ob das Signal stabil ist. – Ist das Signal stabil?",
  },
  Z14: {
    titel: "Punkt bei Abkürzungen",
    regel: "Abkürzungen, die man beim Lesen ausspricht wie das volle Wort (z. B., usw., d. h., bzw., Nr., Dr.), bekommen einen Punkt. Buchstabenwörter und Maßeinheiten (EU, LKW, km, kg) bekommen keinen. Am Satzende steht nur ein Punkt.",
    probe: "Spreche ich die Abkürzung als ganzes Wort aus („zum Beispiel“)? Dann Punkt.",
    beispiel: "Die Crew braucht Ersatzteile, z. B. Filter, Dichtungen usw.",
  },
  Z15: {
    titel: "Doppelpunkt",
    regel: "Ein Doppelpunkt kündigt etwas an: eine Aufzählung, eine Erklärung, eine Zusammenfassung oder wörtliche Rede. Folgt ein ganzer Satz, schreibt man groß weiter.",
    probe: "Folgt etwas, das vorher angekündigt wurde (Folgendes, nämlich, Ergebnis)? Dann Doppelpunkt.",
    beispiel: "Für den Außeneinsatz braucht ihr drei Dinge: Helm, Sauerstoff und Funkgerät.",
  },
  R1: {
    titel: "das oder dass",
    regel: "„das“ ist Artikel oder Pronomen, „dass“ ist eine Konjunktion und leitet einen Nebensatz ein.",
    probe: "Lässt sich „dieses“, „welches“ oder „dies“ einsetzen? Dann „das“. Sonst „dass“.",
    beispiel: "Das Signal, das wir empfangen, zeigt, dass jemand antwortet.",
  },
  R2: {
    titel: "Großschreibung: Nomen und Nominalisierungen",
    regel: "Nomen schreibt man groß – auch Verben und Adjektive, die als Nomen gebraucht werden (das Lesen, beim Messen, etwas Neues).",
    probe: "Steht ein Artikel davor oder passt einer hin (das, beim = bei dem, zum = zu dem)? Oder ein Signalwort wie etwas, nichts, viel, alles? Dann groß.",
    beispiel: "Beim Vermessen der Säulen ist uns etwas Merkwürdiges aufgefallen.",
  },
  R3: {
    titel: "Kleinschreibung trotz Nomen-Form",
    regel: "Manche Wörter sehen aus wie Nomen, sind aber keine: In „schuld sein“, „angst sein“, „leid sein“ und bei Präpositionen wie „dank“ und „kraft“ schreibt man klein.",
    probe: "Lässt sich ein Artikel davorsetzen, ohne dass der Satz falsch wird? „Er ist der Schuld“ geht nicht – also klein.",
    beispiel: "Dank der neuen Pumpe ist nicht mehr der Druck schuld an den Ausfällen.",
  },
  R4: {
    titel: "Tageszeiten und Wochentage",
    regel: "Als Nomen groß (am Morgen, heute Abend, der Montag), als Adverb mit -s klein (morgens, abends, montags).",
    probe: "Endet das Wort auf -s und beantwortet es „wann? / wie oft?“, ist es ein Adverb: klein.",
    beispiel: "Heute Abend kommt das Shuttle, sonst fliegt es nur dienstags.",
  },
  R6: {
    titel: "Höfliche Anrede",
    regel: "Die höfliche Anrede Sie, Ihnen, Ihr, Ihre schreibt man immer groß. Kleingeschrieben ist „sie“ die 3. Person (sie = die Archäologin, die Leute).",
    probe: "Ist die Person gemeint, mit der ich spreche oder der ich schreibe? Dann groß.",
    beispiel: "Vielen Dank für Ihre Nachricht. Die Forscher bitten Sie, ihnen die Daten zu schicken.",
  },
  R10: {
    titel: "s, ss oder ß",
    regel: "Nach kurzem Vokal schreibt man ss (Wasser, musste, Fluss). Nach langem Vokal oder Doppellaut (au, ei, eu) ß (Straße, fließen, heiß). Wird das s beim Verlängern weich gesprochen, bleibt es s (Gras – Gräser).",
    probe: "Vokal davor kurz oder lang? Und: Wort verlängern (Haus – Häuser, groß – größer).",
    beispiel: "Das Wasser fließt durch einen schmalen Fluss in das große Becken.",
  },
  R11: {
    titel: "Doppelkonsonant nach kurzem Vokal",
    regel: "Nach einem kurzen, betonten Vokal folgt ein doppelter Konsonant (kommen, Stelle, Treppe). Statt kk steht ck (Brücke), statt zz steht tz (Platz). Nach langem Vokal, nach Doppellaut und nach l, n, r wird nicht verdoppelt (Tal, Haken, heizen, Holz, stark).",
    probe: "Wort langsam sprechen: Ist der Vokal kurz? Dann doppelt. Verwandte Wörter helfen: kommen – kommt, fallen – fällt.",
    beispiel: "Die Stelle an der Treppe muss man mit einem Hammer kurz zurechtklopfen.",
  },
  R12: {
    titel: "Wortende: b, d, g oder p, t, k?",
    regel: "Am Wortende klingen b, d und g wie p, t und k (Sand, Tag, Grab). Welcher Buchstabe stimmt, hört man erst, wenn man das Wort verlängert.",
    probe: "Verlängern: Sand – die Sande, Tag – die Tage, rund – runder, er gibt – geben.",
    beispiel: "Der Wind treibt feinen Sand über den Weg zum Grab.",
  },
  R13: {
    titel: "Endungen: -ig, -lich, -isch, -nis, -in",
    regel: "Adjektive enden auf -ig, -lich oder -isch, aber nie auf -ich. Ob -ig oder -lich, zeigt das Verlängern (eilig – eiliger: weiches g). Nomen auf -nis haben im Plural -nisse, Nomen auf -in haben -innen.",
    probe: "Verlängern: wichtig – wichtige (g hörbar), freundlich – freundliche. Plural bilden: Ergebnis – Ergebnisse, Ingenieurin – Ingenieurinnen.",
    beispiel: "Die Ergebnisse der Ingenieurinnen sind wichtig und ziemlich erfreulich.",
  },
  R14: {
    titel: "Gleich klingende Wörter",
    regel: "Manche Wörter klingen gleich, bedeuten aber etwas anderes: seit (Zeit) – seid (Verb sein), wieder (noch einmal) – wider (gegen), Tod (Nomen) – tot (Adjektiv), end- (Ende) – ent- (Vorsilbe), Stadt – statt.",
    probe: "Ersatzprobe: seit → „von … an“, seid → „ihr seid“, wieder → „noch einmal“, wider → „gegen“. Bei end-/ent-: Hat das Wort mit „Ende“ zu tun?",
    beispiel: "Seit gestern seid ihr wieder da – endlich, statt erst morgen.",
  },
  R7: {
    titel: "Zusammen oder getrennt: Verb mit Nomen oder Verb",
    regel: "Meist getrennt: Rad fahren, laufen lernen. Als Nomen gebraucht schreibt man alles zusammen und groß: das Radfahren, beim Laufenlernen. Zusammen auch, wenn das Nomen verblasst ist: teilnehmen, stattfinden.",
    probe: "Steht ein Artikel oder „beim/zum“ davor? Dann ist es ein Nomen: zusammen und groß.",
    beispiel: "Beim Treppensteigen merkt man, wie alt der Tempel ist.",
  },
  R8: {
    titel: "Zusammen oder getrennt: Adjektiv mit Verb",
    regel: "Wörtlich gemeint schreibt man getrennt: frei sprechen (ohne Notizen). Entsteht eine neue, übertragene Bedeutung, schreibt man zusammen: freisprechen (für unschuldig erklären). Verbindungen mit „sein“ schreibt man immer getrennt: fertig sein.",
    probe: "Lässt sich das Adjektiv steigern oder mit „wie?“ erfragen (noch freier sprechen)? Dann getrennt.",
    beispiel: "Den Fehler im Protokoll muss sie richtigstellen, danach will sie die Tafel richtig hinstellen.",
  },
  R9: {
    titel: "Partikel mit Verb, zu viel, sobald",
    regel: "Liegt die Betonung vorn auf der Partikel, schreibt man zusammen: zumachen, zusammensetzen. Immer getrennt: zu viel, zu wenig, wie viel, so viel. Die Konjunktionen sobald, solange, soweit und soviel leiten einen Nebensatz ein und werden zusammengeschrieben.",
    probe: "Laut lesen: Nur vorn betont? Zusammen. Bei „so …“: Beginnt damit ein Nebensatz mit dem Verb am Ende? Zusammen.",
    beispiel: "Sobald wir so viel Platz haben, setzen wir die Platten zusammen.",
  },
  Gr1: {
    titel: "Präpositionen und Kasus",
    regel: "Jede Präposition verlangt einen bestimmten Fall. Mit Genitiv: wegen, trotz, während, aufgrund, innerhalb. Mit Dativ: mit, nach, seit, von, zu, aus, bei, gegenüber.",
    probe: "Präposition mit dem Artikel „der“ testen: wegen des Sturms (Genitiv), mit dem Shuttle (Dativ).",
    beispiel: "Trotz des Sturms startet die Fähre, gegenüber dem Hangar wartet die Crew.",
  },
  Gr3: {
    titel: "Starke und schwache Verben",
    regel: "Schwache Verben bilden das Präteritum mit -te (holte, geholt). Starke Verben ändern ihren Stammvokal (rief, gerufen; trieb, getrieben). Manche Verben gibt es in beiden Formen mit verschiedener Bedeutung: sie erschrak (ohne Objekt) – sie erschreckte die Crew (mit Objekt).",
    probe: "Laut sagen: „gestern …, ich habe …“. Klingt es fremd (rufte, gerufte), ist das Verb stark.",
    beispiel: "Tarek rief die Kommandantin, und sie erschrak über die Daten.",
  },
  Gr4: {
    titel: "Indirekte Rede: Konjunktiv I",
    regel: "Was jemand gesagt hat, gibt man im Konjunktiv I wieder (er sei, sie habe, man könne). Sieht der Konjunktiv I aus wie der Indikativ (sie haben), nimmt man den Konjunktiv II (sie hätten). Pronomen werden angepasst (ich → er/sie), Fragen mit „ob“ oder einem Fragewort, Aufforderungen mit „sollen“.",
    probe: "Ist es wiedergegebene Rede? Dann Konjunktiv I. Klingt er wie der Indikativ? Dann Konjunktiv II.",
    beispiel: "Vega sagt, die Station sei sicher; die Ingenieure hätten den Fehler gefunden.",
  },
  Gr6: {
    titel: "Wortarten",
    regel: "Veränderbar sind Nomen (mit Artikel), Verben (konjugierbar), Adjektive (steigerbar), Artikel und Pronomen. Unveränderbar sind Adverbien (morgen, deshalb), Präpositionen (auf, wegen), Konjunktionen (und, aber, denn) und Subjunktionen (weil, dass, obwohl – Verb am Ende).",
    probe: "Kann ich das Wort beugen? Artikel davor (Nomen)? Konjugieren (Verb)? Steigern (Adjektiv)? Wenn nichts geht: Verbstellung danach prüfen.",
    beispiel: "Die neue Pilotin landet morgen, weil der Sturm nachlässt.",
  },
  Gr7: {
    titel: "Tempus",
    regel: "Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I und II. Erzählungen und Berichte stehen im Präteritum, Textwiedergabe und Analyse im Präsens. Was vorher geschah, steht eine Zeitstufe früher (nachdem … hatte → Präteritum, nachdem … hat → Präsens).",
    probe: "Zeitstrahl: Was passiert zuerst? Diese Handlung bekommt die frühere Zeitstufe.",
    beispiel: "Nachdem der Funkspruch angekommen war, startete die Fähre.",
  },
  Gr8: {
    titel: "Aktiv und Passiv",
    regel: "Vorgangspassiv: werden + Partizip II (die Luke wird geschlossen). Zustandspassiv: sein + Partizip II (die Luke ist geschlossen). Im Perfekt Passiv steht „worden“, nicht „geworden“. Die handelnde Person kann mit „von“ genannt werden oder wegfallen.",
    probe: "Akkusativobjekt des Aktivsatzes wird Subjekt: Man prüft die Leitung → Die Leitung wird geprüft.",
    beispiel: "Die Ventile sind gestern ausgetauscht worden und müssen heute getestet werden.",
  },
  Gr9: {
    titel: "Modi: Indikativ, Imperativ, Konjunktiv II",
    regel: "Indikativ: Wirklichkeit. Imperativ: Aufforderung (Komm! Kommen Sie!). Konjunktiv II: Unwirkliches, Wünsche, höfliche Bitten (wäre, hätte, könnte, käme). Bei den meisten Verben nimmt man die würde-Form, aber nicht doppelt im wenn-Satz.",
    probe: "Ist es wirklich so? Wenn nicht: Konjunktiv II.",
    beispiel: "Wenn das Rauschen nicht wäre, könnten wir die Kolonie längst erreichen.",
  },
  Sb2: {
    titel: "Verb an zweiter Stelle",
    regel: "Im Aussagesatz steht das gebeugte Verb an zweiter Stelle – auch wenn ein anderes Satzglied als das Subjekt vorne steht (deshalb, gestern, wegen des Sturms).",
    probe: "Satzglieder zählen: Das Verb ist das zweite.",
    beispiel: "Deshalb müssen wir landen.",
  },
  Sb7: {
    titel: "Satzglieder",
    regel: "Satzglieder sind die Bausteine des Satzes: Subjekt (wer oder was?), Prädikat (das Verb, oft zweiteilig), Objekte (wen oder was? wem?) und Adverbiale (wann? wo? warum? wie?). Ein Satzglied kann aus vielen Wörtern bestehen.",
    probe: "Umstellprobe: Was beim Umstellen zusammenbleibt, ist ein Satzglied. Frageprobe: Wer? Wen? Wem? Wann?",
    beispiel: "Gestern | hat | Vega | dem Piloten | eine neue Route | geschickt.",
  },
  Gr2: {
    titel: "Feste Präpositionen",
    regel: "Viele Verben, Adjektive und Nomen haben eine feste Präposition: Interesse an, Kritik an, Respekt vor, warten auf, sich freuen über (Gegenwärtiges) oder auf (Zukünftiges), stolz auf, geeignet für.",
    probe: "Nicht übersetzen oder raten, sondern die feste Verbindung als Ganzes lernen. Im Zweifel: Wörterbuch.",
    beispiel: "Die Crew hat Respekt vor der Aufgabe und wartet auf die Ergebnisse.",
  },
  Sb1: {
    titel: "Verbstellung: weil oder denn?",
    regel: "Nach Subjunktionen (weil, obwohl, dass, wenn, sobald, damit) steht das gebeugte Verb am Ende des Nebensatzes. Nach Konjunktionen (denn, aber, und, oder, sondern) bleibt die Hauptsatzstellung.",
    probe: "Wo steht das Verb? Nebensatz: hinten. Hauptsatz: an zweiter Stelle.",
    beispiel: "Wir kehren um, weil der Sensor ausgefallen ist. – Wir kehren um, denn der Sensor ist ausgefallen.",
  },
  Sb3: {
    titel: "Das passende Gelenkwort",
    regel: "Gelenkwörter zeigen, wie Gedanken zusammenhängen: Grund (weil, da, denn), Folge (sodass, deshalb), Gegengrund (obwohl, trotzdem), Zweck (damit, um … zu), Gegensatz (aber, während), Bedingung (wenn, falls).",
    probe: "Frage nach dem Zusammenhang: warum? mit welcher Folge? trotz was? wozu?",
    beispiel: "Obwohl die Sperre offen war, wartete LOT-4, damit niemand in eine Falle lief.",
  },
  Sb4: {
    titel: "Adverbialsätze",
    regel: "Nebensätze antworten auf Fragen: wann? (als, nachdem, sobald, bevor), warum? (weil, da), wozu? (damit), unter welcher Bedingung? (wenn, falls), trotz was? (obwohl), mit welcher Folge? (sodass). „als“ steht für Einmaliges in der Vergangenheit, „wenn“ für Wiederholtes.",
    probe: "Welche Frage beantwortet der Nebensatz?",
    beispiel: "Als wir landeten, war es still. Wenn das Signal kommt, starten wir.",
  },
  Sb5: {
    titel: "Satzgefüge bilden",
    regel: "Zwei Hauptsätze werden mit einem passenden Gelenkwort zu einem Satzgefüge verbunden. Im Nebensatz wandert das gebeugte Verb ans Ende, und ein Komma trennt die Sätze.",
    probe: "Gelenkwort wählen, Verb ans Ende, Komma setzen.",
    beispiel: "Die Sperre fällt. Die Instanz ist abgeschaltet. → Die Sperre fällt, sobald die Instanz abgeschaltet ist.",
  },
  Gr5: {
    titel: "Kongruenz: Subjekt und Verb",
    regel: "Das gebeugte Verb richtet sich in Person und Zahl nach dem Subjekt – nicht nach dem Wort, das zufällig davor steht. Zwei Subjekte mit „und“ → Plural. „jeder“, „einer“, „das Team“ → Singular. Aufpassen bei seit (Zeit) und seid (ihr seid).",
    probe: "Wer oder was tut etwas? Dieses Wort ist das Subjekt. Steht es hinter dem Verb, zuerst suchen, dann anpassen.",
    beispiel: "Die Daten der letzten Messung zeigen ein Muster. Im Labor arbeiten drei Assistenten.",
  },
  Gr10: {
    titel: "Deklination: Endungen",
    regel: "Artikel, Adjektiv und Nomen passen ihre Endung an Fall, Zahl und Geschlecht an. Nach dem bestimmten Artikel endet das Adjektiv auf -e oder -en (mit dem neuen Scanner), nach „ein“ oder ohne Artikel zeigt das Adjektiv den Fall (ein neuer Scanner, in frischem Wasser). Nomen wie Kollege, Kunde, Patient, Praktikant, Assistent, Herr bekommen außer im Nominativ Singular -(e)n.",
    probe: "Den Fall bestimmen (wer? wessen? wem? wen?) und die ganze Wortgruppe prüfen: Artikel – Adjektiv – Nomen.",
    beispiel: "Wir danken dem neuen Kollegen. Das ist das Messgerät des Assistenten.",
  },
  Gr11: {
    titel: "Bezug: Pronomen und Relativpronomen",
    regel: "Das Relativpronomen richtet sich in Geschlecht und Zahl nach seinem Bezugswort, im Fall nach seiner Rolle im Relativsatz (der Patient, dessen …; die Kunden, denen …). Nach alles, nichts, das Einzige und Superlativen steht „was“. „wo“ nur für Orte. Ein Pronomen muss eindeutig auf ein Wort zeigen.",
    probe: "Pfeil vom Pronomen zum Bezugswort ziehen: Passt es? Gibt es zwei mögliche Ziele, den Satz umbauen.",
    beispiel: "Das Team, das die Messung leitet, schickt alles, was es findet, an die Ärztin, deren Labor im Osten liegt.",
  },
  Gr12: {
    titel: "ein und kein: die richtige Endung",
    regel: "„ein“ und „kein“ bekommen je nach Fall und Geschlecht eine Endung. Maskulin: ein – einen – einem – eines. Feminin: eine – eine – einer – einer. Neutrum: ein – ein – einem – eines. „kein“ geht genauso und hat einen Plural (keine, keinen, keiner). Ohne Nomen werden sie zum Pronomen: einer, eine, eines/eins.",
    probe: "„ein/kein“ durch „der/die/das“ ersetzen: den Satz → einen Satz, dem Leser → einem Leser, des Gewebes → eines Gewebes.",
    beispiel: "Der Autor schreibt einen Satz, der keinem Leser auffällt.",
  },
  Sb8: {
    titel: "Satzklammer und vollständige Sätze",
    regel: "Zweiteilige Prädikate bilden eine Klammer: Das gebeugte Verb steht an zweiter Stelle, der zweite Teil (Partizip, Infinitiv, Vorsilbe) am Ende. Ein vollständiger Satz braucht ein Subjekt und ein gebeugtes Verb; ein Nebensatz allein ist kein Satz. Nach „Der Grund ist …“ folgt ein dass-Satz, kein weil-Satz.",
    probe: "Verb an Stelle zwei? Zweiter Teil am Ende? Kann der Satz allein stehen?",
    beispiel: "Wir haben gestern drei Wucherungen entfernt. Der Grund ist, dass der Puls zu hoch war.",
  },
};

/** Korrekturzeichen am Rand zu einer Regel: "R", "Gr", "Z" oder "Sb". */
export const zeichenDerRegel = (id) => String(id ?? "").match(/^[A-Za-z]+/)?.[0] ?? "";

/** Liefert die Regelkarten zu einer Kennung oder Liste von Kennungen (unbekannte werden übersprungen). */
export function regelnZu(ids) {
  return [...new Set([ids].flat().filter(Boolean))].map((id) => (REGELN[id] ? { id, ...REGELN[id] } : null)).filter(Boolean);
}
