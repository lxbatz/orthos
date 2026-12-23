// Abschlussklausur nach dem Finale (ui/klausur.js): zwei Fassungen, beide selbst geschrieben.
// Es sind Erörterungen, wie sie in der Fachhochschulreife- oder Abiturprüfung vorkommen, geschrieben „in Eile“:
// Jede Fassung enthält 24 Fehler, je sechs aus Rechtschreibung (R), Grammatik (Gr), Zeichensetzung (Z) und Satzbau (Sb).
// Schreibweise wie beim Aufgabentyp „fehlerfinden“ (ui/korrektur.js): {falsch|richtig|auch richtig#Regel}, je Eintrag eine Zeile.

export const KLAUSUREN = [
  {
    id: "a",
    titel: "Sollen Maschinen unsere Texte prüfen?",
    text: [
      "{Seid|Seit#R14} einigen Monaten wird auf allen Stationen über eine Frage {diskutiert die|diskutiert, die#Z4} jeden von uns betrifft: Sollen Maschinen unsere Texte prüfen?",
      "Die Befürworter behaupten, {das|dass#R1} sich mit einem Prüfprogramm viel Zeit sparen {~lässt.|lasse.} {Außerdem es findet|Außerdem findet es|Es findet außerdem#Sb2} jeden {Tipfehler,|Tippfehler,#R11} auch mitten in der Nacht.",
      "{Wegen dem hohen Arbeitstempo|Wegen des hohen Arbeitstempos|Aufgrund des hohen Arbeitstempos#Gr1} in der Funkzentrale klingt das verlockend. Wer diese Argumente {prüft stößt|prüft, stößt#Z4} jedoch schnell auf Probleme.",
      "Ein Programm kennt zwar viele Regeln, erkennt aber nicht, ob in einem Satz etwas {wichtiges|Wichtiges#R2} fehlt.",
      "Der Systemrat hat im vergangenen Jahr {ein Versuch|einen Versuch#Gr12} {durchgeführt um|durchgeführt, um#Z7} die Leistung eines solchen Programms zu testen. Die Ergebnisse dieses Versuchs {zeigt|zeigen#Gr5} ein gemischtes Bild.",
      "Zwar sank die Zahl der Fehler, aber viele Texte klangen danach gleich, {weil das Programm hatte jede ungewöhnliche Formulierung ersetzt.|weil das Programm jede ungewöhnliche Formulierung ersetzt hatte.|denn das Programm hatte jede ungewöhnliche Formulierung ersetzt.#Sb1}",
      "Eine Funkerin sagte {dazu „Das|dazu: „Das#Z11} bin nicht mehr ich.“ Der Grund dafür ist, {weil|dass#Sb8} solche Programme immer die häufigste Form wählen.",
      "{Trotzdem|Obwohl|Auch wenn|Selbst wenn|Obgleich|Wenngleich#Sb1} ein Programm schnell ist, trägt am Ende ein Mensch die Verantwortung.",
      "Für Kollegen, {den|denen#Gr11} das Schreiben Mühe macht, kann ein Programm eine Hilfe sein. Sie {müßen|müssen#R10} die Vorschläge aber verstehen, statt sie blind zu übernehmen.",
      "Meine {Kritik gegen die neue Technik|Kritik an der neuen Technik#Gr2} bedeutet nicht, dass ich sie verbieten will. Ein {Programm das|Programm, das#Z5} nur {markiert wäre|markiert, wäre#Z5} ein guter Kompromiss.",
      "{Beim Korrektur lesen|Beim Korrekturlesen#R7} lernt man schließlich am meisten. Wenn wir mehr Zeit zum Üben {haben würden,|hätten,#Gr9} bräuchten wir das Programm vielleicht gar nicht.",
      "Sprache verändert sich {ständig. Weil Menschen sie benutzen.|ständig, weil Menschen sie benutzen.|ständig, denn Menschen benutzen sie.#Sb8} {Deshalb wir sollten|Deshalb sollten wir|Wir sollten deshalb#Sb2} das letzte Wort behalten.",
    ],
  },
  {
    id: "b",
    titel: "Brauchen wir Ruhezeiten im Funkverkehr?",
    text: [
      "Auf unserer Station blinkt das Funkgerät Tag und Nacht. {Viele Auszubildenden|Viele Auszubildende#Gr10} antworten sogar {Nachts|nachts#R4} auf dienstliche Nachrichten.",
      "Darum fordern manche feste Ruhezeiten. Offen {ist ob|ist, ob#Z4} sie sich im Alltag durchsetzen lassen.",
      "Für eine solche Regel spricht zunächst die Gesundheit. Wer ständig erreichbar {ist kann|ist, kann#Z4} sich nicht erholen. {Deswegen er macht|Deswegen macht er|Er macht deswegen#Sb2} am nächsten Tag mehr Fehler.",
      "Unsere Ärztin berichtet, {das|dass#R1} immer mehr Kolleginnen und Kollegen über {Kopfschmertzen|Kopfschmerzen#R11} klagen.",
      "{Beim arbeiten|Beim Arbeiten#R2} unter Zeitdruck {steigen|steigt#Gr5} die Zahl der Unfälle, {weil niemand kann sich richtig konzentrieren.|weil sich niemand richtig konzentrieren kann.|weil niemand sich richtig konzentrieren kann.|denn niemand kann sich richtig konzentrieren.#Sb1}",
      "Gegen feste Ruhezeiten wird eingewandt, ein Notfall {hält|halte#Gr4} sich nicht an die Uhr. Das ist {richtig aber|richtig, aber#Z3} für Notfälle gibt es schließlich den Bereitschaftsdienst.",
      "Ein {Kollege der|Kollege, der#Z5} seit drei Jahren im Schichtdienst arbeitet, {frägt|fragt#Gr3} sich inzwischen bei jeder Nachricht, ob sie nicht bis morgen warten kann.",
      "Andere Stationen haben gute Erfahrungen gemacht: Nachdem die Nachbarstation eine Ruhezeit {einführte,|eingeführt hatte,#Gr7} sank dort die Zahl der Krankmeldungen. Das {Ergebniss|Ergebnis#R13} überrascht nicht. {Ausserdem|Außerdem#R10} waren die Beschäftigten zufriedener.",
      "Es geht nicht {darum die|darum, die#Z7} Arbeit zu {verbieten. Sondern sie|verbieten, sondern sie#Sb8} besser zu verteilen. {Obwohl|Weil|Da#Sb3} Erholung die Leistung verbessert, profitiert am Ende auch der Betrieb.",
      "Nötig sind nur drei {Dinge ein|Dinge: ein#Z15} klarer Zeitraum, eine Liste mit Ausnahmen und eine Vertretung.",
      "{Trotz dem Aufwand|Trotz des Aufwands|Trotz des Aufwandes#Gr1} halte ich feste Ruhezeiten für sinnvoll. Die Leitung {sollte vorstellen den Plan noch in dieser Woche.|sollte den Plan noch in dieser Woche vorstellen.|sollte noch in dieser Woche den Plan vorstellen.#Sb8}",
      "{Danach wir könnten|Danach könnten wir|Wir könnten danach#Sb2} die Regel drei Monate lang testen und gemeinsam auswerten.",
    ],
  },
];
