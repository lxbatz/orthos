// Aufgaben auf Organon (Grammatik, Gr, und Satzbau, Sb). Alle Sätze sind selbst geschrieben.
// Schwerpunkte: Deklination (Kasus nach Präpositionen Gr1, Endungen Gr10, feste Präpositionen Gr2),
// Konjugation (starke und schwache Verben Gr3, Tempus Gr7, Konjunktiv Gr4/Gr9),
// Kongruenz (Gr5), Bezug (Gr11) und Satzbau (Sb1, Sb2, Sb5, Sb8).
// Bewusst vermieden: Fälle, in denen der Duden zwei Formen zulässt (eine Reihe von … wurde/wurden, etwas, das/was).
// Im Diktat stehen keine Weltwörter.

/** Dr. Selma Haddad, Atemhöhle: Die Probenberichte – Präpositionen und Kasus */
export const PROBEN = [
  {
    typ: "umschalten",
    frage: "Haddads Probenbericht ist vom Parasiten zerfressen. Tippe die Wortgruppen an, bis jede Präposition den richtigen Fall hat.",
    text: "{Wegen dem feuchten Klima|*Wegen des feuchten Klimas|Wegen das feuchte Klima#Gr1} lagern wir alle Proben im Kühlzelt {*gegenüber dem Lager|gegenüber des Lagers|gegenüber das Lager#Gr1}. {Innerhalb einem Tag|*Innerhalb eines Tages|Innerhalb einen Tag#Gr1} haben wir zwölf Gewebeproben entnommen. {*Trotz des hohen Drucks|Trotz dem hohen Druck|Trotz den hohen Druck#Gr1} sind alle Behälter dicht geblieben. {Seit des letzten Bebens|*Seit dem letzten Beben|Seit das letzte Beben#Gr1} wachsen die Wucherungen schneller.",
    regel: "Gr1",
    erklaerung: "wegen, innerhalb und trotz verlangen den Genitiv: des feuchten Klimas, eines Tages, des hohen Drucks. gegenüber und seit verlangen den Dativ: dem Lager, dem letzten Beben. Probe: Die Präposition mit „der Druck“ testen – trotz des Drucks (Genitiv), seit dem Druck (Dativ).",
  },
  {
    typ: "auswahl",
    frage: "Haddad funkt an die Station. Welcher Satz ist richtig?",
    optionen: [
      "Aufgrund des unregelmäßigen Pulses haben wir die Messung abgebrochen.",
      "Aufgrund dem unregelmäßigen Puls haben wir die Messung abgebrochen.",
      "Aufgrund den unregelmäßigen Pulses haben wir die Messung abgebrochen.",
    ],
    richtig: 0,
    regel: "Gr1",
    erklaerung: "„aufgrund“ verlangt den Genitiv: des unregelmäßigen Pulses. Der Dativ (dem Puls) ist umgangssprachlich, „den … Pulses“ mischt zwei Fälle.",
  },
  {
    typ: "luecke",
    frage: "Im Lager hängt eine Liste mit Sicherheitsregeln. Wähle den passenden Artikel.",
    text: "Innerhalb {des} Lagers gilt Helmpflicht. Seit {dem} Start der Expedition fehlt kein Gerät. Wegen {des} starken Luftzugs bleiben die Zelte geschlossen. Gegenüber {dem} Eingang steht der Notfallkoffer. Ohne {den} Schutzanzug betritt niemand die Adern.",
    auswahl: true,
    ablenker: ["der"],
    regel: "Gr1",
    erklaerung: "innerhalb und wegen + Genitiv (des Lagers, des Luftzugs), seit und gegenüber + Dativ (dem Start, dem Eingang), ohne + Akkusativ (den Schutzanzug).",
  },
  {
    typ: "richtigfalsch",
    frage: "Notizen der Forschungsgruppe: Hat die Präposition den richtigen Fall?",
    aussagen: [
      ["Während des Bebens fiel der Strom aus.", true],
      ["Bezüglich Ihrem Antrag melden wir uns morgen.", false],
      ["Gegenüber dem Kühlzelt stehen die Probenbehälter.", true],
      ["Wegen einem Defekt fällt die Besprechung aus.", false],
      ["Mithilfe eines Scanners finden wir jede Wucherung.", true],
    ],
    regel: "Gr1",
    erklaerung: "während, wegen, bezüglich und mithilfe verlangen den Genitiv: des Bebens, eines Defekts, Ihres Antrags, eines Scanners. „gegenüber“ steht mit Dativ: dem Kühlzelt.",
  },
  {
    typ: "verbessern",
    frage: "Ein Eintrag ist noch voller Umgangssprache. Schreib ihn so auf, wie er in einen Bericht gehört.",
    falsch: "Trotz dem hohen Druck und wegen einem Fehler im Labor blieb die Probe liegen.",
    loesung: "Trotz des hohen {Drucks|Druckes} und wegen eines Fehlers im Labor blieb die Probe liegen.",
    erklaerung: "„trotz“ und „wegen“ verlangen in geschriebenen Texten den Genitiv: des hohen Drucks, eines Fehlers. Probe: Trotz wessen? Wegen wessen?",
    regel: "Gr1",
  },
];

/** Dr. Tomasz Wilk, Knochenhalle: Das Labortagebuch – Deklination (Endungen) */
export const KNOCHEN = [
  {
    typ: "umschalten",
    frage: "Wilks Labortagebuch hat seine Endungen verloren. Tippe die Wortgruppen an, bis alles stimmt.",
    text: "Heute habe ich mit {unserem neuen Praktikant|*unserem neuen Praktikanten|unseren neuen Praktikant#Gr10} die siebte Rippe vermessen. Dabei haben wir {einem ungewöhnlichen Riss|*einen ungewöhnlichen Riss|ein ungewöhnlichen Riss#Gr10} entdeckt. Ich habe {dem Kollege|*dem Kollegen|den Kollege#Gr10} im Labor sofort eine Probe geschickt. Der Bericht {*des Assistenten|des Assistents|des Assistent#Gr10} kommt morgen. {Mit freundliche Grüße|*Mit freundlichen Grüßen|Mit freundlichen Grüße#Gr10}, T. Wilk",
    regel: "Gr10",
    erklaerung: "Praktikant, Kollege und Assistent gehören zur n-Deklination: Außer im Nominativ Singular enden sie auf -(e)n (dem Praktikanten, dem Kollegen, des Assistenten). „entdecken“ verlangt den Akkusativ: einen Riss. Nach „mit“ steht Dativ Plural: mit freundlichen Grüßen.",
  },
  {
    typ: "luecke",
    frage: "Wilk beschriftet seine Messgeräte. Ergänze die Endungen.",
    text: "Der neu{e} Scanner liegt im Regal. Mit dem neu{en} Scanner messen wir die Rippen. Ein neu{er} Scanner kostet viel Geld. Die Proben lagern in frisch{em} Wasser. Wegen des stark{en} Drucks platzen manche Behälter.",
    regel: "Gr10",
    erklaerung: "Nach dem bestimmten Artikel zeigt schon der Artikel den Fall – das Adjektiv endet auf -e oder -en (der neue, mit dem neuen, des starken). Nach „ein“ oder ohne Artikel übernimmt das Adjektiv die Endung: ein neuer Scanner, in frischem Wasser.",
  },
  {
    typ: "auswahl",
    frage: "Wilk schreibt eine Fundmeldung. Welche Formulierung passt in einen schriftlichen Bericht?",
    optionen: [
      "Das ist das Messgerät des Kollegen.",
      "Das ist dem Kollegen sein Messgerät.",
      "Das ist das Messgerät vom Kollege.",
    ],
    richtig: 0,
    regel: "Gr10",
    erklaerung: "Zugehörigkeit drückt man schriftlich mit dem Genitiv aus: das Messgerät des Kollegen. „dem Kollegen sein …“ ist Umgangssprache. „vom Kollege“ ist doppelt falsch: Kollege braucht im Dativ die Endung -n.",
  },
  {
    typ: "richtigfalsch",
    frage: "Sätze aus Wilks Korrespondenz: Stimmen die Endungen?",
    aussagen: [
      ["Wir warten noch auf den Assistenten.", true],
      ["Ich habe dem Patient die Werte erklärt.", false],
      ["Der Name des Kunden fehlt auf dem Formular.", true],
      ["Bitte begrüßen Sie Herr Wilk am Eingang.", false],
      ["Das Labor bekommt einen neuen Automaten.", true],
    ],
    regel: "Gr10",
    erklaerung: "Assistent, Patient, Kunde, Herr und Automat gehören zur n-Deklination: den Assistenten, dem Patienten, des Kunden, Herrn Wilk, einen Automaten. Nur im Nominativ Singular fehlt das -n: der Patient.",
  },
  {
    typ: "fehlerfinden",
    frage: "Die letzte Seite des Tagebuchs. In jeder Zeile steckt ein Fehler, aber keiner ist markiert. Finde und verbessere sie.",
    text: [
      "{Dem Patient|Dem Patienten#Gr10} in Kammer drei geht es seit heute Morgen besser.",
      "Wir haben ihn noch einmal mit {dem neue Scanner|dem neuen Scanner#Gr10} untersucht.",
      "{Dem Assistent sein Bericht|Der Bericht des Assistenten#Gr10} liegt der Leitung schon vor.",
    ],
    erklaerung: "„Patient“ und „Assistent“ gehören zur n-Deklination: dem Patienten, des Assistenten. Nach „dem“ endet das Adjektiv auf -en. Besitz drückt man im Schriftlichen mit dem Genitiv aus, nicht mit „dem … sein“.",
    regel: "Gr10",
  },
];

/** Kugelgelenk, Knochenhalle: feste Präpositionen */
export const GELENKE = [
  {
    typ: "zuordnen",
    frage: "Im Gelenk haben sich Wörter von ihren Präpositionen gelöst. Ordne jedem Ausdruck seine feste Präposition zu.",
    beispiel: ["warten", "auf"],
    paare: [["sich interessieren", "für"], ["teilnehmen", "an"], ["Angst haben", "vor"], ["abhängen", "von"], ["sich beschäftigen", "mit"]],
    ablenker: ["über", "gegen"],
    regel: "Gr2",
    erklaerung: "Feste Verbindungen lernt man als Ganzes: sich interessieren für, teilnehmen an, Angst haben vor, abhängen von, sich beschäftigen mit. Eine Regel, warum es gerade diese Präposition ist, gibt es meistens nicht.",
  },
  {
    typ: "umschalten",
    frage: "Wilks Forschungsantrag hängt fest. Tippe die Präpositionen an, bis jede Verbindung sitzt.",
    text: "Ich interessiere mich {an|*für|über#Gr2} den Aufbau der Gelenke. Seit Wochen beschäftige ich mich {*mit|über|an#Gr2} der Frage, warum sie klemmen. Einige Kollegen üben {Kritik gegen|*Kritik an|Kritik über#Gr2} meiner Methode, aber ich bin {stolz über|*stolz auf|stolz an#Gr2} meine Ergebnisse. Der Erfolg hängt {*von|an|auf#Gr2} genauen Messungen ab.",
    regel: "Gr2",
    erklaerung: "Die festen Verbindungen heißen: sich interessieren für, sich beschäftigen mit, Kritik an, stolz auf, abhängen von. Die Präposition bestimmt auch den Fall: für den Aufbau (Akkusativ), mit der Frage (Dativ).",
  },
  {
    typ: "auswahl",
    frage: "Die Ergebnisse kommen erst nächste Woche. Welcher Satz passt?",
    optionen: [
      "Wir freuen uns schon auf die Ergebnisse.",
      "Wir freuen uns schon über die Ergebnisse.",
      "Wir freuen uns schon an die Ergebnisse.",
    ],
    richtig: 0,
    regel: "Gr2",
    erklaerung: "„sich freuen auf“ zeigt nach vorn: Die Ergebnisse kommen erst noch. „sich freuen über“ benutzt man, wenn etwas schon da ist. „sich freuen an“ gibt es nicht in dieser Bedeutung.",
  },
  {
    typ: "luecke",
    frage: "Wilks Merkzettel für das Team. Wähle die passende Präposition.",
    text: "Die Ärztin wartet {auf} die Laborwerte. Der Erfolg der Behandlung hängt {von} der Dosis ab. Das ganze Team nimmt {an} der Besprechung teil. Wir bedanken uns {für} Ihre Hilfe.",
    auswahl: true,
    ablenker: ["über", "zu", "gegen"],
    regel: "Gr2",
    erklaerung: "warten auf, abhängen von, teilnehmen an, sich bedanken für – feste Verbindungen, die man als Paket lernt.",
  },
  {
    typ: "richtigfalsch",
    frage: "Das Gelenk prüft die letzten Verbindungen. Richtig oder falsch?",
    aussagen: [
      ["Ein Vergleich zwischen beiden Proben zeigt kaum Unterschiede.", true],
      ["Ein Vergleich von Probe A zu Probe B zeigt kaum Unterschiede.", false],
      ["Das Team hat großen Respekt vor dieser Aufgabe.", true],
      ["Wir bedanken uns über die schnelle Hilfe.", false],
      ["Er beschwert sich auf den Lärm im Labor.", false],
    ],
    regel: "Gr2",
    erklaerung: "Richtig sind: der Vergleich zwischen … oder der Vergleich von A mit B, Respekt vor, sich bedanken für, sich beschweren über.",
  },
];

/** Ines Carvalho, Muskelstränge: Die Messberichte – Konjugation */
export const MUSKEL = [
  {
    typ: "umschalten",
    frage: "Carvalhos Messbericht ist voller verkrampfter Verbformen. Tippe sie an, bis alles stimmt.",
    text: "Gestern {rufte|*rief|riefte#Gr3} mich Dr. Wilk an und {frägte|*fragte|frägt#Gr3} nach den Werten. Ich hatte die Elektroden schon an die Faser {gehangen|*gehängt|gehangt#Gr3}. Als der Muskel plötzlich zuckte, {erschreckte|*erschrak|erschrock#Gr3} ich. Das Messgerät {legte|*lag|lagte#Gr3} danach die ganze Nacht auf dem Boden. Heute {lest|*liest|liesst#Gr3} Wilk meinen Bericht.",
    regel: "Gr3",
    erklaerung: "rufen ist stark (rief), fragen ist schwach (fragte). Etwas aufhängen: hängte, gehängt – selbst hängen: hing, gehangen. Ohne Objekt: ich erschrak; mit Objekt: ich erschreckte ihn. Etwas hinlegen: legte – irgendwo liegen: lag. lesen wechselt den Vokal: du liest, er liest.",
  },
  {
    typ: "zuordnen",
    frage: "In Carvalhos Tabelle fehlen die Partizipien. Ordne jedem Verb sein Partizip II zu.",
    paare: [["bringen", "gebracht"], ["schwören", "geschworen"], ["denken", "gedacht"], ["messen", "gemessen"], ["rufen", "gerufen"]],
    ablenker: ["gebringt", "geschwört", "gemesst"],
    regel: "Gr3",
    erklaerung: "Starke Verben bilden das Partizip mit -en und oft mit neuem Vokal (geschworen, gemessen, gerufen). Einige Verben mischen beides (gebracht, gedacht). Formen wie „gebringt“ oder „geschwört“ entstehen, wenn man ein starkes Verb wie ein schwaches behandelt.",
  },
  {
    typ: "auswahl",
    frage: "Carvalho ruft ihrem Assistenten etwas zu. Welcher Satz ist richtig?",
    optionen: [
      "Gib mir bitte die Sonde und lies die Werte vor!",
      "Geb mir bitte die Sonde und les die Werte vor!",
      "Gebe mir bitte die Sonde und lese die Werte vor!",
    ],
    richtig: 0,
    regel: "Gr3",
    erklaerung: "Verben, die im Präsens von e zu i oder ie wechseln (du gibst, du liest), behalten diesen Vokal im Imperativ: Gib! Lies! Nimm! Hilf! Formen wie „Geb!“ oder „Les!“ sind falsch.",
  },
  {
    typ: "luecke",
    frage: "Carvalhos Einsatzplan. Setze die Verben in die richtige Form (Präsens).",
    text: "Du {nimmst} (nehmen) die Probe, und Wilk {misst} (messen) den Puls. Carvalho {empfiehlt} (empfehlen) eine Pause, weil der Muskel die Spannung nicht mehr {hält} (halten). Der Assistent {liest} (lesen) die Werte vor.",
    regel: "Gr3",
    erklaerung: "Viele starke Verben ändern im Präsens bei du und er/sie/es den Vokal: nehmen – du nimmst, messen – er misst, empfehlen – sie empfiehlt, halten – er hält, lesen – er liest.",
  },
  {
    typ: "richtigfalsch",
    frage: "Sätze aus dem Kurs von Carvalho: Stimmt die Verbform?",
    aussagen: [
      ["Die Natur schuf diesen Organismus vor Millionen von Jahren.", true],
      ["Das Team schuf die Prüfung mit der Bestnote.", false],
      ["Sie hat die Lampe an die Decke gehängt.", true],
      ["Der Kittel hat die ganze Nacht an der Tür gehängt.", false],
      ["Er hat den Vertrag gestern unterschrieben.", true],
    ],
    regel: "Gr3",
    erklaerung: "schaffen im Sinn von erschaffen ist stark (schuf), im Sinn von bewältigen schwach (schaffte die Prüfung). Etwas aufhängen: hat gehängt – selbst hängen: hat gehangen.",
  },
];

/** Reflexbogen, Muskelstränge: Tempus und Konjunktiv */
export const REFLEX = [
  {
    typ: "auswahl",
    frage: "Im Steuerprotokoll des Reflexbogens: Welcher Satz zeigt die Reihenfolge richtig?",
    optionen: [
      "Nachdem das Signal angekommen war, zog sich der Muskel zusammen.",
      "Nachdem das Signal ankam, zog sich der Muskel zusammen.",
      "Nachdem das Signal angekommen ist, zog sich der Muskel zusammen.",
    ],
    richtig: 0,
    regel: "Gr7",
    erklaerung: "Was vorher geschieht, steht eine Zeitstufe früher: Hauptsatz im Präteritum (zog), nachdem-Satz im Plusquamperfekt (angekommen war).",
  },
  {
    typ: "umschalten",
    frage: "Das Messprotokoll springt zwischen den Zeitformen. Tippe die Verben an, bis der Bericht einheitlich im Präteritum steht.",
    text: "Um acht Uhr {*startete|startet|wird starten#Gr7} die Messung. Der Reiz {erreicht|*erreichte|erreichen#Gr7} den Muskel nach zwei Sekunden. Nachdem sich der Muskel {entspannt hat|*entspannt hatte|entspannt#Gr7}, {messten|*maßen|maßten#Gr3} wir noch einmal. Die Werte {*waren|sind|war#Gr7} stabil.",
    regel: ["Gr7", "Gr3"],
    erklaerung: "Ein Bericht steht im Präteritum: startete, erreichte, waren. Die frühere Handlung im nachdem-Satz steht im Plusquamperfekt: entspannt hatte. „messen“ ist stark: wir maßen, nicht „messten“.",
  },
  {
    typ: "luecke",
    frage: "Carvalho überlegt, was helfen würde. Setze die Verben in den Konjunktiv II.",
    text: "Wenn das Signal schneller {käme|kommen würde} (kommen), {könnte} (können) der Muskel früher reagieren. Wenn wir mehr Zeit {hätten} (haben), {wäre} (sein) die Messung genauer.",
    regel: "Gr9",
    erklaerung: "Für Unwirkliches steht der Konjunktiv II. haben, sein und die Modalverben haben eigene Formen: hätten, wäre, könnte. Bei vielen starken Verben gibt es sie auch (käme), sonst nimmt man die würde-Form – aber nur einmal im Satz.",
  },
  {
    typ: "zuordnen",
    frage: "Carvalho gibt eine Aussage von Dr. Wilk wieder. Ordne jeder Form die Form für die indirekte Rede zu.",
    paare: [["er ist", "er sei"], ["sie hat", "sie habe"], ["es kann", "es könne"], ["sie haben", "sie hätten"], ["er kommt", "er komme"]],
    ablenker: ["er würde sein"],
    regel: "Gr4",
    erklaerung: "Indirekte Rede steht im Konjunktiv I: er sei, sie habe, es könne, er komme. „sie haben“ sieht im Konjunktiv I genauso aus wie im Indikativ – deshalb nimmt man hier den Konjunktiv II: sie hätten.",
  },
  {
    typ: "richtigfalsch",
    frage: "Was gilt in einer Klausur als richtig?",
    aussagen: [
      ["Wenn ich Zeit hätte, würde ich helfen.", true],
      ["Wenn ich Zeit haben würde, würde ich helfen.", false],
      ["Carvalho sagt, die Werte seien stabil.", true],
      ["Nachdem wir gemessen hatten, werteten wir die Daten aus.", true],
    ],
    regel: ["Gr9", "Gr4", "Gr7"],
    erklaerung: "Im wenn-Satz steht keine zweite würde-Form: Wenn ich Zeit hätte, … Indirekte Rede im Konjunktiv I: die Werte seien. Vorzeitigkeit: Plusquamperfekt (gemessen hatten) vor Präteritum (werteten aus).",
  },
];

/** Dr. Linnea Berg, Nervenbahnen: Die Signalprotokolle – Kongruenz */
export const NERVEN = [
  {
    typ: "umschalten",
    frage: "Bergs Signalprotokoll: Sender und Empfänger passen nicht zusammen. Tippe die Verben an, bis Subjekt und Verb übereinstimmen.",
    text: "Die Daten der letzten Messung {zeigt|*zeigen|zeigte#Gr5} ein klares Muster. Im Labor {arbeitet|*arbeiten|arbeite#Gr5} heute drei Assistenten. Jeder der sechs Knoten {*sendet|senden|sendest#Gr5} eigene Signale. {*Seit|Seid|Seidt#Gr5} gestern ist das Team vollständig. Das Team {*hat|haben|habt#Gr5} alle Knoten überprüft. „{Seit|*Seid|Seidt#Gr5} ihr bereit?“, fragt Dr. Berg.",
    regel: "Gr5",
    erklaerung: "Das Verb richtet sich nach dem Subjekt, nicht nach dem Wort davor: Die Daten (Plural) zeigen. Steht das Subjekt hinter dem Verb, erst suchen: Wer arbeitet? – drei Assistenten → arbeiten. „Jeder“ und „das Team“ sind Singular. „seit“ gibt eine Zeit an, „seid“ ist eine Form von sein (ihr seid).",
  },
  {
    typ: "auswahl",
    frage: "Ein Knoten meldet einen Ausfall. Welcher Satz ist richtig?",
    optionen: [
      "Einer der Sensoren hat versagt.",
      "Einer der Sensoren haben versagt.",
      "Eine der Sensoren hat versagt.",
    ],
    richtig: 0,
    regel: "Gr5",
    erklaerung: "Das Subjekt ist „einer“ – also Singular: hat versagt. „der Sensoren“ ist nur ein Genitivattribut. „einer“ passt zu „der Sensor“ (maskulin), nicht „eine“.",
  },
  {
    typ: "luecke",
    frage: "Berg diktiert eine Notiz. Setze die Verben in die passende Form (Präsens).",
    text: "Die Proben {liegen} (liegen) im Kühlschrank. Der Bericht der beiden Ärztinnen {liegt} (liegen) auf dem Tisch. Ihr {seid} (sein) heute spät dran. Jeder von uns {trägt} (tragen) Verantwortung. Frau Berg, Sie {haben} (haben) eine Nachricht.",
    regel: "Gr5",
    erklaerung: "Subjekt suchen, dann das Verb anpassen: die Proben → liegen, der Bericht → liegt (die Ärztinnen sind nur Attribut), ihr → seid, jeder → trägt, Sie (Höflichkeitsform) → haben.",
  },
  {
    typ: "richtigfalsch",
    frage: "Signale aus den Nervenbahnen: Passen Subjekt und Verb zusammen?",
    aussagen: [
      ["Die Ärztin und ihr Assistent prüfen die Werte.", true],
      ["Der Leiter der Forschungsgruppen entscheiden morgen.", false],
      ["In der Kammer leuchten unzählige Knoten.", true],
      ["Die Ergebnisse der Studie ist eindeutig.", false],
      ["Ein Paar Handschuhe liegt auf dem Tisch.", true],
    ],
    regel: "Gr5",
    erklaerung: "Zwei Subjekte mit „und“ → Plural (prüfen). „Der Leiter“ ist Singular → entscheidet. „Die Ergebnisse“ ist Plural → sind. „Ein Paar“ ist Singular → liegt.",
  },
];

/** Synapse, Nervenbahnen: Bezug von Pronomen und Relativpronomen */
export const SYNAPSE = [
  {
    typ: "luecke",
    frage: "Die Synapse sendet Relativsätze ohne Verbindung. Wähle das passende Relativpronomen.",
    text: "Das ist der Patient, {dessen} Werte wir prüfen. Die Ärztin, {deren} Bericht noch fehlt, ruft gleich an. Die Kunden, {denen} wir geholfen haben, waren zufrieden. Das Team, {das} die Messung leitet, sitzt im Labor. Der Knoten, {den} wir reparieren, liegt im Osten.",
    auswahl: true,
    ablenker: ["dem", "die", "wo"],
    regel: "Gr11",
    erklaerung: "Das Relativpronomen richtet sich in Genus und Numerus nach dem Bezugswort, im Fall nach seiner Rolle im Relativsatz: dessen (der Patient, Genitiv), deren (die Ärztin, Genitiv), denen (die Kunden, Dativ Plural), das (das Team, Nominativ), den (der Knoten, Akkusativ).",
  },
  {
    typ: "umschalten",
    frage: "Die Funken landen beim falschen Bezugswort. Tippe die Pronomen an, bis jede Verbindung stimmt.",
    text: "Das Forschungsteam, {die|*das|dass#Gr11} hier arbeitet, misst jede Nacht. Die Proben, {den|*denen|die#Gr11} wir Farbstoff zugesetzt haben, leuchten jetzt. Alles, {das|*was|dass#Gr11} wir messen, landet im Archiv. Das Protokoll, {wo|*in dem|in das#Gr11} alle Werte stehen, ist beschädigt.",
    regel: "Gr11",
    erklaerung: "das Forschungsteam → das (Neutrum Singular). die Proben, denen wir … zugesetzt haben (Dativ Plural). Nach „alles“, „nichts“ und nach Superlativen steht „was“. „wo“ verwendet man für Orte, nicht für ein Protokoll: in dem.",
  },
  {
    typ: "auswahl",
    frage: "Ein Satz im Protokoll ist unklar. Welcher Satz sagt eindeutig, wer ins Labor ging?",
    optionen: [
      "Dr. Berg sprach mit der Assistentin, bevor sie ins Labor ging.",
      "Bevor die Assistentin ins Labor ging, sprach Dr. Berg mit ihr.",
      "Dr. Berg und die Assistentin sprachen, bevor sie ins Labor ging.",
    ],
    richtig: 1,
    regel: "Gr11",
    erklaerung: "Ein Pronomen muss eindeutig auf ein Wort zeigen. In Satz 1 und 3 kann „sie“ Dr. Berg oder die Assistentin sein. In Satz 2 wird die Assistentin zuerst genannt, „ihr“ zeigt klar auf sie.",
  },
  {
    typ: "richtigfalsch",
    frage: "Die Synapse prüft die letzten Verbindungen. Stimmt der Bezug?",
    aussagen: [
      ["Das Einzige, was jetzt hilft, ist Geduld.", true],
      ["Alles, das wir gemessen haben, ist gespeichert.", false],
      ["Die Patientin, deren Werte stabil sind, darf gehen.", true],
      ["Die Kollegen, den wir die Daten geschickt haben, antworten nicht.", false],
      ["Der Knoten, dessen Signal fehlt, liegt im Osten.", true],
    ],
    regel: "Gr11",
    erklaerung: "Nach „das Einzige“ und „alles“ steht „was“. die Kollegen, denen wir … geschickt haben (Dativ Plural, nicht „den“). dessen/deren stehen für Besitz: die Patientin → deren Werte, der Knoten → dessen Signal.",
  },
];

/** VITA, Wirbelsäule: Das Behandlungsprotokoll – Satzbau */
export const WIRBEL = [
  {
    typ: "umschalten",
    frage: "VITAs Behandlungsprotokoll: Die Wirbel sitzen schief. Tippe die Satzteile an, bis jedes Verb an seinem Platz steht.",
    text: "Der Organismus braucht Ruhe, weil sein Puls {ist zu hoch|*zu hoch ist|zu ist hoch#Sb1}. Deshalb {wir behandeln|*behandeln wir#Sb2} ihn vorsichtig. Gestern haben wir {entfernt drei Wucherungen|*drei Wucherungen entfernt|drei entfernt Wucherungen#Sb8}. Morgen {rufe an ich Dr. Haddad|*rufe ich Dr. Haddad an|ich rufe Dr. Haddad an#Sb8}, denn sie {*kennt den Patienten|den Patienten kennt#Sb1} am besten.",
    regel: ["Sb1", "Sb2", "Sb8"],
    erklaerung: "Nach „weil“ steht das Verb am Ende (zu hoch ist), nach „denn“ nicht (kennt den Patienten). Nach „deshalb“ folgt sofort das Verb (behandeln wir). Zweiteilige Prädikate bilden eine Klammer: haben … entfernt, rufe … an.",
  },
  {
    typ: "ordnen",
    frage: "Ein Eintrag ist in Stücke zerfallen. Bau den Aussagesatz – er soll mit „VITA“ beginnen.",
    teile: ["VITA", "hat", "den Puls", "um acht Uhr", "gemessen."],
    loesungen: ["VITA hat um acht Uhr den Puls gemessen."],
    regel: "Sb8",
    erklaerung: "Das gebeugte Verb (hat) steht an zweiter Stelle, das Partizip (gemessen) am Ende. Dazwischen stehen die anderen Satzglieder.",
  },
  {
    typ: "auswahl",
    frage: "VITA begründet eine Verzögerung. Welcher Satz ist richtig gebaut?",
    optionen: [
      "Der Grund für die Verzögerung ist, dass die Membran geschlossen war.",
      "Der Grund für die Verzögerung ist, weil die Membran geschlossen war.",
      "Der Grund für die Verzögerung ist, weil die Membran war geschlossen.",
    ],
    richtig: 0,
    regel: "Sb8",
    erklaerung: "„Der Grund ist …“ nennt schon den Grund – danach folgt ein dass-Satz. „Der Grund ist, weil …“ sagt den Grund doppelt. Alternative: „Wir haben uns verspätet, weil die Membran geschlossen war.“",
  },
  {
    typ: "richtigfalsch",
    frage: "VITA prüft das Protokoll. Ist das ein vollständiger Satz?",
    aussagen: [
      ["Weil der Puls zu hoch war.", false],
      ["Der Puls war zu hoch.", true],
      ["Zum Beispiel die Wucherungen in der Knochenhalle.", false],
      ["Wir haben die Wucherungen in der Knochenhalle entfernt.", true],
      ["Obwohl VITA gewarnt hatte, betrat das Team die Kammer.", true],
    ],
    regel: "Sb8",
    erklaerung: "Ein vollständiger Satz braucht ein Subjekt und ein gebeugtes Verb in einem Hauptsatz. Ein weil-Satz allein ist nur ein Nebensatz. „Zum Beispiel die Wucherungen …“ hat gar kein Verb – das muss man an den vorigen Satz anhängen oder ausbauen.",
  },
  {
    typ: "auswahl",
    frage: "VITA verbindet zwei Meldungen: „Die Membran ist offen. Der Parasit ist geschwächt.“ Welcher Satz ist richtig?",
    optionen: [
      "Die Membran ist offen, weil der Parasit geschwächt ist.",
      "Die Membran ist offen, weil der Parasit ist geschwächt.",
      "Die Membran ist offen, denn der Parasit geschwächt ist.",
    ],
    richtig: 0,
    regel: ["Sb5", "Sb1"],
    erklaerung: "Mit „weil“ wird der zweite Satz zum Nebensatz: Das gebeugte Verb wandert ans Ende (geschwächt ist). Nach „denn“ bliebe die Hauptsatzstellung: denn der Parasit ist geschwächt.",
  },
  {
    typ: "verbessern",
    frage: "Ein Satz ist noch verrenkt. Schreib ihn richtig auf.",
    falsch: "Der Puls steigt, weil das Herz muss stärker arbeiten.",
    loesung: "Der Puls steigt, weil das Herz stärker arbeiten muss.",
    loesungen: ["Der Puls steigt, denn das Herz muss stärker arbeiten."],
    erklaerung: "Nach „weil“ steht das gebeugte Verb (muss) ganz am Ende. Mit „denn“ bliebe die Reihenfolge wie im Hauptsatz. Probe: Welches Verb ist gebeugt? Es wandert ans Ende.",
    regel: "Sb1",
  },
];

/** Signalknoten, Wirbelsäule: Diktat */
export const DIKTAT_SIGNAL = [
  {
    typ: "diktat",
    pruefe: "alles",
    frage: "Der Signalknoten sendet eine Nachricht. Der Übersetzer spricht sie vor. Schreib mit – jedes Wort und jede Endung muss stimmen.",
    sprecher: "Signalknoten (Übersetzung)",
    text: "Seit dem letzten Beben wachsen in allen Kammern falsche Formen. Wegen des starken Drucks kann sich der Muskel kaum bewegen. Die Nerven, deren Signale nicht ankommen, verlieren ihre Kraft. Wer den Organismus heilen will, muss jede Endung prüfen, bevor er ein Signal sendet.",
    regel: ["Gr1", "Gr11", "Sb1"],
    erklaerung: "seit + Dativ (dem letzten Beben), wegen + Genitiv (des starken Drucks). „deren“ bezieht sich auf „die Nerven“ (Plural, Besitz). Im Nebensatz steht das Verb am Ende (ankommen, sendet). Komma vor dem Relativsatz und vor „bevor“.",
  },
];

/** Endgegner in der Herzkammer: Malformis */
export const MALFORMIS = {
  name: "Malformis",
  lp: 160,
  schaden: 20,
  einleitung: "Eine Masse aus kranken Knollen, überall Augen. Ihre Fangarme stecken tief im Herzmuskel, um sie herum kreisen falsche Formen. Eine Stimme blubbert: „Regeln? Ich wachse, wie ich will. Ein bisschen falsch merkt doch keiner.“ Jede richtige Antwort löst einen Fangarm aus dem Herz.",
  spott: [
    "Wegen dem ist doch egal!",
    "Er frägt, ich antwortete, wir haben geschwört – Hauptsache, man versteht es.",
    "Endungen? Überflüssiges Gewebe!",
    "Der Grund ist, weil ich stärker bin!",
    "Einer meiner Arme haben dich gleich!",
  ],
  sieg: [
    "Ein Fangarm nach dem anderen löst sich aus dem Herzmuskel. Malformis schrumpft zu einem grauen Klumpen und zerfällt.",
    "Das Herz schlägt zweimal kräftig, dann findet es seinen Takt. Überall im Organismus bilden sich die Wucherungen zurück.",
  ],
  niederlage: [
    "Die Fangarme drängen dich aus der Herzkammer. Du ziehst dich zurück.",
    "Schau dir die Regelkarten im Regelarchiv des Bordcomputers (Taste B) an und versuch es dann noch einmal.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "Malformis wirft dir eine Diagnose entgegen. Welcher Satz ist richtig?",
      optionen: [
        "Wegen des Parasiten schlägt das Herz unregelmäßig.",
        "Wegen dem Parasiten schlägt das Herz unregelmäßig.",
        "Wegen dem Parasit schlägt das Herz unregelmäßig.",
      ],
      richtig: 0,
      regel: ["Gr1", "Gr10"],
      erklaerung: "„wegen“ verlangt den Genitiv: des Parasiten. „Parasit“ gehört zur n-Deklination und bekommt außer im Nominativ Singular die Endung -en.",
    },
    {
      typ: "umschalten",
      frage: "Malformis frisst die Endungen einer Dankesnachricht. Stell sie wieder her!",
      text: "Wir danken {dem Kollege|*dem Kollegen|den Kollege#Gr10} und {*dem Praktikanten|dem Praktikant|den Praktikant#Gr10} für {*die schnelle|der schnellen|die schnellen#Gr10} Hilfe.",
      regel: "Gr10",
      erklaerung: "Kollege und Praktikant gehören zur n-Deklination: dem Kollegen, dem Praktikanten. „danken für“ verlangt den Akkusativ: für die schnelle Hilfe.",
    },
    {
      typ: "auswahl",
      frage: "Welche Verbindung ist richtig?",
      optionen: [
        "Das Team übt Kritik an der neuen Methode.",
        "Das Team übt Kritik gegen die neue Methode.",
        "Das Team übt Kritik über die neue Methode.",
      ],
      richtig: 0,
      regel: "Gr2",
      erklaerung: "Die feste Verbindung heißt „Kritik an“ (mit Dativ): Kritik an der neuen Methode.",
    },
    {
      typ: "auswahl",
      frage: "Malformis brüllt: „Wir haben geschwört, dich zu besiegen!“ Welche Form ist richtig?",
      optionen: ["geschworen", "geschwört", "geschwören"],
      richtig: 0,
      regel: "Gr3",
      erklaerung: "„schwören“ ist ein starkes Verb: schwor, geschworen.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist in einer Klausur richtig?",
      optionen: [
        "Wenn der Parasit nicht da wäre, würde das Herz ruhig schlagen.",
        "Wenn der Parasit nicht da sein würde, würde das Herz ruhig schlagen.",
        "Wenn der Parasit nicht da ist, würde das Herz ruhig schlagen.",
      ],
      richtig: 0,
      regel: "Gr9",
      erklaerung: "Unwirkliches steht im Konjunktiv II: wäre, würde … schlagen. Im wenn-Satz nimmt man die eigene Form (wäre) statt einer zweiten würde-Form. Indikativ (ist) und Konjunktiv (würde) passen nicht zusammen.",
    },
    {
      typ: "umschalten",
      frage: "Malformis verdreht die Kongruenz. Tippe die Verben an!",
      text: "Die Wucherungen {wächst|*wachsen#Gr5} schnell, aber jede einzelne {*verliert|verlieren#Gr5} an Kraft. Die Fangarme des Parasiten {zittert|*zittern#Gr5}.",
      regel: "Gr5",
      erklaerung: "Die Wucherungen (Plural) wachsen, jede (Singular) verliert, die Fangarme (Plural) zittern – „des Parasiten“ ist nur ein Attribut.",
    },
    {
      typ: "auswahl",
      frage: "Das Organ, ___ Puls stockt, braucht Hilfe. Welches Wort fehlt?",
      optionen: ["dessen", "deren", "dem sein"],
      richtig: 0,
      regel: "Gr11",
      erklaerung: "Bezugswort ist „das Organ“ (Neutrum Singular), es geht um Besitz: dessen Puls. „deren“ steht für feminine oder Plural-Bezugswörter.",
    },
    {
      typ: "richtigfalsch",
      frage: "Malformis wirft mit Satzfetzen. Richtig oder falsch?",
      aussagen: [
        ["Der Parasit ist schwach, weil er hat keine Kraft mehr.", false],
        ["Deshalb greifen wir jetzt an.", true],
        ["Der Grund ist, dass er keine Nahrung mehr bekommt.", true],
        ["Weil das Herz kräftiger schlägt.", false],
      ],
      regel: ["Sb1", "Sb2", "Sb8"],
      erklaerung: "Nach „weil“ steht das Verb am Ende: weil er keine Kraft mehr hat. Nach „deshalb“ folgt sofort das Verb. „Der Grund ist, dass …“ ist richtig. Ein weil-Satz allein ist kein vollständiger Satz.",
    },
    {
      typ: "ordnen",
      frage: "Bau den Satz! Er soll mit „Das Herz“ beginnen.",
      teile: ["Das Herz", "hat", "den Parasiten", "endlich", "abgestoßen."],
      loesungen: ["Das Herz hat endlich den Parasiten abgestoßen."],
      regel: "Sb8",
      erklaerung: "Satzklammer: Das gebeugte Verb (hat) steht an zweiter Stelle, das Partizip (abgestoßen) am Ende.",
    },
    {
      typ: "luecke",
      frage: "Wähle den passenden Artikel.",
      text: "Trotz {des} starken Widerstands lösen wir den Parasiten. Mit {dem} letzten Signal öffnet sich die Membran. Ohne {den} Schutzanzug wäre es zu gefährlich.",
      auswahl: true,
      ablenker: ["der"],
      regel: "Gr1",
      erklaerung: "trotz + Genitiv (des Widerstands), mit + Dativ (dem Signal), ohne + Akkusativ (den Schutzanzug).",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz zeigt die Reihenfolge richtig?",
      optionen: [
        "Nachdem sich die Membran geöffnet hatte, betraten wir die Herzkammer.",
        "Nachdem sich die Membran öffnete, betraten wir die Herzkammer.",
        "Nachdem sich die Membran geöffnet hat, betraten wir die Herzkammer.",
      ],
      richtig: 0,
      regel: "Gr7",
      erklaerung: "Die frühere Handlung steht im Plusquamperfekt (geöffnet hatte), die spätere im Präteritum (betraten).",
    },
  ],
};

/** Praktikant Olsen, Lager (Nebenquest): Die Berichte des Praktikanten – ein und kein in allen Fällen */
export const ARTIKEL = [
  {
    typ: "auswahl",
    frage: "Olsen hat in seiner Zusammenfassung einen Satz dreimal geschrieben. Welche Fassung ist richtig?",
    optionen: [
      "Dr. Wilk schreibt in seinem Bericht einen Satz, der keinem Leser auffällt.",
      "Dr. Wilk schreibt in seinem Bericht ein Satz, der keinem Leser auffällt.",
      "Dr. Wilk schreibt in seinem Bericht einen Satz, der keinen Leser auffällt.",
    ],
    richtig: 0,
    erklaerung: "Was schreibt Wilk? → Akkusativ. „der Satz“ ist maskulin, im Akkusativ heißt es „den Satz“ – also auch „einen Satz“. Wem fällt der Satz auf? → Dativ: „dem Leser“, also „keinem Leser“. Probe: „ein/kein“ durch „der“ ersetzen. Die Endung von „den/dem“ kehrt bei „einen/einem“ zurück.",
    regel: "Gr12",
  },
  {
    typ: "zuordnen",
    frage: "Welche Form gehört in welchen Satz? Ordne zu. Zwei Formen bleiben übrig.",
    paare: [
      ["Der alte Scanner ist kaputt, deshalb bestellen wir ___ neuen Scanner.", "einen"],
      ["Wir arbeiten noch mit ___ alten Scanner.", "einem"],
      ["Die Anzeige ___ alten Scanners flackert.", "eines"],
      ["Auf dem Tisch liegt ___ Scanner.", "ein"],
      ["Das Lager ist leer: Wir haben ___ Ersatzscanner mehr.", "keinen"],
    ],
    ablenker: ["einer", "eine"],
    erklaerung: "„der Scanner“ ist maskulin. Wen oder was bestellen wir? → Akkusativ: einen (den). Mit wem? → Dativ: einem (dem). Wessen Anzeige? → Genitiv: eines (des). Wer oder was liegt da? → Nominativ: ein (der). Wen oder was haben wir nicht mehr, wenn das Lager leer ist? → Akkusativ, verneint: keinen (den).",
    regel: "Gr12",
  },
  {
    typ: "luecke",
    frage: "Olsens Tagesbericht hat Lücken. Wähle für jede Lücke die passende Form. Verneint wird nur in den beiden letzten Sätzen.",
    text: "Gestern habe ich {einen} neuen Gewebeschnitt untersucht. Mit {einem} feinen Skalpell habe ich {eine} Probe entnommen. Die Farbe {eines} Gewebes verrät viel über seinen Zustand. Dr. Wilk hat mir {keinen} Hinweis gegeben, sondern mit {einer} Kollegin über meine Ergebnisse gesprochen. Bisher habe ich {keinem} Besucher meine Proben gezeigt.",
    auswahl: true,
    ablenker: ["ein", "keines", "keine"],
    erklaerung: "untersuchen + Akkusativ: den Schnitt → einen Schnitt. mit + Dativ: dem Skalpell → einem Skalpell. entnehmen + Akkusativ: die Probe → eine Probe. Wessen Farbe? Genitiv: des Gewebes → eines Gewebes. geben + Akkusativ: den Hinweis → keinen Hinweis. mit + Dativ: der Kollegin → einer Kollegin. zeigen + Dativ (wem?): dem Besucher → keinem Besucher.",
    regel: "Gr12",
  },
  {
    typ: "umschalten",
    frage: "Malformis hat die Endungen in Olsens Bericht vertauscht. Tippe die Wörter an, bis jede Form stimmt.",
    text: "Heute habe ich {ein|*einen|einem|eines#Gr12} Bericht für Dr. Wilk geschrieben. Darin beschreibe ich {*einen|ein|einem#Gr12} Riss in {eine|*einer|einen|einem#Gr12} Rippe. Leider hatte ich {keinen|*kein|keinem|keine#Gr12} Messband dabei. Deshalb habe ich mit {ein|*einem|einen|einer#Gr12} Lineal gemessen. Dr. Wilk sagt, das sei {kein|*keine|keinen|keiner#Gr12} gute Methode. Dann hat er mir {einen|ein|*eines|einem#Gr12} seiner Messbänder geliehen.",
    regel: "Gr12",
    erklaerung: "„der Bericht“: schreiben + Akkusativ → einen. „der Riss“: beschreiben + Akkusativ → einen. „in“ + Dativ (wo?) bei „die Rippe“ → einer. „das Messband“: Akkusativ Neutrum hat keine Endung → kein. „mit“ + Dativ, „das Lineal“ → einem. „die Methode“ im Nominativ → keine. „eines seiner Messbänder“: Hier steht „ein“ ohne eigenes Nomen und wird zum Pronomen – Neutrum im Akkusativ: eines (oder kurz: eins).",
  },
  {
    typ: "richtigfalsch",
    frage: "Olsen prüft seine Sätze ein letztes Mal. Stimmen die Formen?",
    aussagen: [
      ["Ich brauche ein neuen Objektträger.", false],
      ["In einem der Labore brennt noch Licht.", true],
      ["Mit ein bisschen Glück finden wir den Riss heute.", true],
      ["Wir haben keine Probe mehr übrig, nur noch ein.", false],
      ["Das ist das Ergebnis eines langen Versuchs.", true],
      ["Von den drei Mikroskopen funktioniert keins mehr.", true],
    ],
    erklaerung: "„der Objektträger“ ist maskulin, im Akkusativ: einen neuen Objektträger. „ein bisschen“ ist eine feste Wendung und wird nicht gebeugt. Steht „ein“ ohne Nomen, braucht es die Endung des Pronomens: „nur noch eine“ (die Probe). „keins“ ist die Kurzform von „keines“ (das Mikroskop) und richtig. „eines langen Versuchs“ ist Genitiv.",
    regel: "Gr12",
  },
];
