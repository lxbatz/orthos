// Aufgaben im Kolonios-Gürtel (Zeichensetzung, Z). Alle Sätze sind selbst geschrieben.
// Schwerpunkt Komma (Z1–Z10), dazu Satzschlusszeichen (Z13), Abkürzungspunkt (Z14),
// wörtliche Rede (Z11) und Doppelpunkt (Z15). Diktate stehen an den Terminals.
//
// Notation der Typen „satzzeichen“ und „diktat“: siehe ui/satzzeichen.js – {,#Z5} = Komma nach Regel Z5,
// {#Z2} = hier gehört KEIN Zeichen hin (die Regel erscheint, wenn trotzdem eins gesetzt wird).

/** Pilotin Moreno, Landeplatz: Die Landefreigabe – Satzschlusszeichen und Abkürzungen */
export const LANDUNG = [
  {
    typ: "satzzeichen",
    frage: "Der Funkverkehr beim Anflug ist im Rauschen untergegangen. Setze die Satzzeichen: Punkt, Fragezeichen, Ausrufezeichen – und ein Komma, wo eins hingehört.",
    text: "Shuttle Orthos-3{,#Z8} hier spricht der Landeplatz{.#Z13} Können Sie uns hören{?#Z13} Ihr Anflugwinkel ist zu steil{.#Z13} Sofort abbremsen{!#Z13} Die Flugleitung fragt{,#Z4} ob Sie Fracht an Bord haben{.#Z13}",
    zeichen: [",", ".", "?", "!"],
    regel: "Z13",
    erklaerung: "„Können Sie uns hören?“ ist eine direkte Frage (Verb vorn), „Sofort abbremsen!“ eine dringende Aufforderung. Der letzte Satz berichtet nur von einer Frage („fragt, ob …“): Das ist eine indirekte Frage und damit ein Aussagesatz – Punkt. Die Anrede „Shuttle Orthos-3“ wird durch Komma abgetrennt.",
  },
  {
    typ: "auswahl",
    frage: "Welcher Funkspruch ist richtig?",
    optionen: [
      "Die Flugleitung will wissen, wann Sie wieder starten.",
      "Die Flugleitung will wissen, wann Sie wieder starten?",
      "Die Flugleitung will wissen: wann Sie wieder starten?",
    ],
    richtig: 0,
    erklaerung: "„wann Sie wieder starten“ ist ein Nebensatz (Verb am Ende). Die Frage wird nur berichtet – das ist eine indirekte Frage und endet mit Punkt. Probe: Würde man die Frage direkt stellen, hieße sie „Wann starten Sie wieder?“ (Verb an zweiter Stelle).",
    regel: "Z13",
  },
  {
    typ: "satzzeichen",
    frage: "Die Frachtliste enthält Abkürzungen. Setze Kommas und Punkte – aber nur, wo sie hingehören.",
    text: "Geladen sind Ersatzteile für die Förderanlage{,#Z9} z{.#Z14} B{.#Z14} Filter{,#Z1} Dichtungen{,#Z1} Ventile{#Z1} usw{.#Z14} Die Ladung wiegt rund 340 kg{#Z14} und kommt in Laderaum Nr{.#Z14} 4{.#Z13}",
    zeichen: [",", "."],
    regel: "Z14",
    erklaerung: "„z. B.“, „usw.“ und „Nr.“ spricht man als ganze Wörter aus (zum Beispiel, und so weiter, Nummer) – also Punkt. „kg“ ist eine Maßeinheit und bekommt keinen Punkt. Steht „usw.“ am Satzende, gibt es nur einen Punkt. Vor „usw.“ steht kein Komma, so wie vor „und“.",
  },
];

/** Vorarbeiter Okafor, Komma-Asteroid: Der Schichtbericht – Aufzählung, Satzreihe, Gegensatz, Nebensatz */
export const SCHICHT = [
  {
    typ: "zuordnen",
    frage: "Warum steht hier ein Komma? Ordne jedem Satz aus dem Schichtbericht die passende Regel zu. Eine Regel bleibt übrig.",
    paare: [
      ["Bohrköpfe, Förderbänder und Filter wurden gewartet.", "Aufzählung (Z1)"],
      ["Die Pumpe läuft wieder, die Druckanzeige ist stabil.", "zwei Hauptsätze (Z2)"],
      ["Das Erz ist hochwertig, aber schwer zu fördern.", "Gegensatz (Z3)"],
      ["Wir stoppen die Bohrung, sobald der Druck steigt.", "Haupt- und Nebensatz (Z4)"],
    ],
    ablenker: ["Anrede (Z8)"],
    erklaerung: "Aufzählung: Man könnte „und“ einsetzen. Zwei Hauptsätze: zwei Subjekte mit zwei gebeugten Verben (Pumpe läuft, Anzeige ist). Gegensatz: Vor „aber“ steht immer ein Komma. Nebensatz: „sobald“ leitet ihn ein, „steigt“ steht am Ende.",
    regel: ["Z1", "Z2"],
  },
  {
    typ: "richtigfalsch",
    frage: "Okafor hat ein paar Sätze selbst korrigiert. Stimmen die Kommas?",
    aussagen: [
      ["Die Schicht begann um sechs Uhr, und endete erst gegen Mitternacht.", false],
      ["Wir haben nicht nur die Leitung repariert, sondern auch den Tank geprüft.", true],
      ["Staub, Hitze und ständige Vibrationen belasten die Maschinen.", true],
      ["Die Anlage ist alt aber zuverlässig.", false],
    ],
    erklaerung: "Satz 1: Es gibt nur ein Subjekt („die Schicht“) für beide Verben – also kein neuer Satz und kein Komma vor „und“. Satz 2: Vor „sondern“ steht immer ein Komma, auch in „nicht nur …, sondern auch“. Satz 4: Vor „aber“ fehlt das Komma (alt, aber zuverlässig).",
    regel: ["Z2", "Z3"],
  },
  {
    typ: "satzzeichen",
    frage: "Im Schichtbericht fehlen alle Kommas. Setze sie wieder ein.",
    text: "Während der Frühschicht fiel Förderband 2 aus{,#Z4} weil ein Lager überhitzt war. Die Techniker tauschten das Lager{,#Z1} die Dichtung{#Z1} und den Antriebsriemen. Das Band läuft wieder{,#Z2} die Leistung liegt jedoch noch unter dem Soll. Wir müssen nicht nur die Wartungsintervalle verkürzen{,#Z3} sondern auch mehr Ersatzteile bestellen{,#Z4} damit sich ein solcher Ausfall nicht wiederholt.",
    regel: "Z4",
    erklaerung: "„weil … überhitzt war“ und „damit … wiederholt“ sind Nebensätze (Einleitewort vorn, Verb hinten). Lager, Dichtung und Riemen sind eine Aufzählung – vor „und“ kein Komma. „Das Band läuft wieder“ und „die Leistung liegt …“ sind zwei Hauptsätze. Vor „sondern“ steht immer ein Komma.",
  },
];

/** Terminal auf dem Punkt des Fragezeichens: Sprachprotokoll von Dr. Sorell (Diktat, mehrere Nebensätze) */
export const DIKTAT_SONDE = [
  {
    typ: "diktat",
    frage: "Das Terminal öffnet die Brücke erst, wenn das Sprachprotokoll fehlerfrei vorliegt. Hör zu und schreib mit – mit allen Satzzeichen.",
    sprecher: "Sprachprotokoll Dr. Sorell",
    text: "Die Sonde{,#Z5} die wir am Morgen ausgesetzt hatten{,#Z5} meldete ungewöhnliche Werte. Weil die Messung{,#Z5} die sie lieferte{,#Z5} kaum zu glauben war{,#Z6} wiederholten wir sie zweimal. Erst als beide Ergebnisse übereinstimmten{,#Z4} informierten wir die Kolonie.",
    regel: ["Z5", "Z6"],
    erklaerung: "Zwei eingeschobene Relativsätze brauchen je zwei Kommas: „die wir … ausgesetzt hatten“, „die sie lieferte“. Im zweiten Satz stehen drei Teilsätze hintereinander (lieferte, war, wiederholten) – zwischen ihnen steht jeweils ein Komma. „Erst als … übereinstimmten“ ist ein vorangestellter Nebensatz.",
  },
];

/** Dr. Sorell, Fragezeichen-Asteroid: Das Messprotokoll – Infinitivgruppen, Einschübe, Vergleiche */
export const LABOR = [
  {
    typ: "auswahl",
    frage: "Welcher Satz aus dem Messprotokoll ist richtig?",
    optionen: [
      "Wir kalibrieren die Sensoren täglich, um verlässliche Werte zu erhalten.",
      "Wir kalibrieren die Sensoren täglich um, verlässliche Werte zu erhalten.",
      "Wir kalibrieren die Sensoren täglich um verlässliche Werte, zu erhalten.",
    ],
    richtig: 0,
    erklaerung: "„um … zu erhalten“ ist eine Infinitivgruppe mit „um“ – sie wird durch Komma abgetrennt. Das Komma steht vor der ganzen Gruppe, also vor „um“, nicht dahinter.",
    regel: "Z7",
  },
  {
    typ: "richtigfalsch",
    frage: "Vergleiche mit „als“ und „wie“: Stimmen die Kommas?",
    aussagen: [
      ["Das Gestein ist härter als wir erwartet hatten.", false],
      ["Die Probe leuchtet heller als die Referenz.", true],
      ["Der Kristall reagiert so, wie es die Theorie vorhersagt.", true],
      ["Die Werte sind genauso hoch, wie gestern.", false],
    ],
    erklaerung: "Ein Komma vor „als“ oder „wie“ steht nur, wenn ein ganzer Satz mit gebeugtem Verb folgt: „…, als wir erwartet hatten“ und „…, wie es die Theorie vorhersagt“. Bei „als die Referenz“ und „wie gestern“ folgt kein Verb – also kein Komma.",
    regel: "Z10",
  },
  {
    typ: "satzzeichen",
    frage: "Sorells Zusammenfassung ist durcheinandergeraten. Setze alle fehlenden Kommas.",
    text: "Wir untersuchen die Kristalle{,#Z9} vor allem die violetten{(,)#Z9} seit drei Wochen. Es ist uns gelungen{,#Z7} ihre Strahlung zu messen{,#Z4} ohne dass die Proben beschädigt wurden. Statt die Ergebnisse sofort zu veröffentlichen{,#Z7} prüfen wir sie noch einmal{,#Z9} und zwar mit einem zweiten Messgerät.",
    regel: "Z7",
    erklaerung: "Vor „vor allem die violetten“ steht ein Komma, weil eine Erläuterung folgt; das zweite Komma dahinter ist üblich, darf hier aber auch fehlen. „ihre Strahlung zu messen“ und „Statt … zu veröffentlichen“ sind Infinitivgruppen: Sie werden immer abgetrennt. „ohne dass“ leitet einen Nebensatz ein. Vor „und zwar“ steht ein Komma, weil ein Nachtrag folgt.",
  },
  {
    typ: "verbessern",
    frage: "Eine Randnotiz mit zwei Kommafehlern. Schreib sie richtig auf.",
    falsch: "Der neue Sensor misst genauer, als der alte und zwar auch bei Kälte.",
    loesung: "Der neue Sensor misst genauer als der alte, und zwar auch bei Kälte.",
    erklaerung: "Vor „als der alte“ steht kein Komma, weil kein ganzer Satz folgt. Der Nachtrag mit „und zwar“ wird abgetrennt. Probe: Steht nach „als“ ein gebeugtes Verb? Hier nicht.",
    regel: ["Z10", "Z9"],
  },
];

/** Funkerin Kade, Doppelpunkt-Asteroid: Der Funkmitschnitt – wörtliche Rede, Doppelpunkt, Anrede */
export const FUNK = [
  {
    typ: "satzzeichen",
    frage: "Kade hat ein Gespräch mitgeschnitten. Setze Doppelpunkte, Anführungszeichen und Kommas.",
    text: "Okafor fragte{:#Z11} {„}Wer hat die Pumpe abgeschaltet{?“#Z11} {„}Das war ich{“,#Z11} antwortete Kade{,#Z11} {„}denn der Druck war viel zu hoch{.“#Z11}",
    zeichen: [",", ":", "„", "“", "."],
    regel: "Z11",
    erklaerung: "Begleitsatz vorn („Okafor fragte“) → Doppelpunkt. Das Fragezeichen gehört zur Frage und steht vor dem schließenden Anführungszeichen. Steht der Begleitsatz hinten oder in der Mitte („antwortete Kade“), wird er mit Kommas abgetrennt – das Komma steht hinter dem schließenden Anführungszeichen.",
  },
  {
    typ: "auswahl",
    frage: "Welche Durchsage ist richtig?",
    optionen: [
      "Für den Außeneinsatz gilt: Helm schließen, Sauerstoff prüfen, Funk einschalten.",
      "Für den Außeneinsatz gilt, Helm schließen: Sauerstoff prüfen, Funk einschalten.",
      "Für den Außeneinsatz gilt: Helm schließen, Sauerstoff prüfen und, Funk einschalten.",
    ],
    richtig: 0,
    erklaerung: "„gilt“ kündigt etwas an, nämlich eine Aufzählung: Davor steht der Doppelpunkt. Die Glieder der Aufzählung werden durch Kommas getrennt; nach „und“ steht nie ein Komma.",
    regel: ["Z15", "Z1"],
  },
  {
    typ: "richtigfalsch",
    frage: "Anrede, Ausruf, wörtliche Rede: Stimmen die Satzzeichen?",
    aussagen: [
      ["Kade, bitte melden Sie sich bei der Flugleitung.", true],
      ["Nein das Signal ist noch nicht stabil.", false],
      ["„Wir verlieren Druck“, meldete die Technikerin.", true],
      ["„Der Tank ist gleich leer.“, rief der Pilot.", false],
    ],
    erklaerung: "Nach „Nein“ fehlt das Komma (Stellungnahme). Steht der Begleitsatz hinten, fällt der Punkt der wörtlichen Rede weg – es bleibt nur das Komma nach dem schließenden Anführungszeichen: „Der Tank ist gleich leer“, rief der Pilot.",
    regel: ["Z8", "Z11"],
  },
];

/** Terminal auf dem oberen Punkt des Doppelpunkts: der letzte Funkspruch (Diktat, wörtliche Rede) */
export const DIKTAT_WARNUNG = [
  {
    typ: "diktat",
    frage: "Der letzte Funkspruch vom Ausrufezeichen ist nur noch als Tonaufnahme vorhanden. Schreib ihn mit – auch die Anführungszeichen.",
    sprecher: "Funkarchiv",
    text: "Der Funkspruch endete mit einer Warnung{:#Z15} {„}Haltet euch vom Ausrufezeichen fern{!“#Z11} Kade fragte sofort zurück{:#Z11} {„}Was genau ist dort passiert{?“#Z11} Doch die Verbindung war bereits abgebrochen.",
    regel: ["Z11", "Z15"],
    erklaerung: "Der Doppelpunkt kündigt die Warnung und die Frage an. Ausrufe- und Fragezeichen gehören zur wörtlichen Rede und stehen darum vor dem schließenden Anführungszeichen.",
  },
];

/** Der Rauschkern auf dem Ausrufezeichen (Bosskampf: gemischte Fragen) */
export const RAUSCHKERN = {
  name: "Der Rauschkern",
  lp: 100,
  schaden: 20,
  einleitung: "Ein Brummen, das man im Bauch spürt. Die Maschine dreht ihre Ringe und spuckt Satzfetzen aus: „Komma weg. Punkt weg. Sinn weg.“ Jede richtige Antwort schwächt ihr Signal.",
  spott: [
    "Wozu Kommas? Man versteht doch alles!",
    "Punkt, Punkt, Komma, Strich – fertig ist das Chaos.",
    "Dein Satz ist zu Ende? Wer sagt das?",
    "Ich nehme dir die Anführungszeichen weg!",
    "Rrrrauschen …",
  ],
  sieg: [
    "Die Ringe des Rauschkerns werden langsamer und bleiben stehen. Der rote Kern erlischt.",
    "Auf allen Kanälen wird es still – und dann kommen die ersten klaren Funksprüche der Kolonie herein.",
  ],
  niederlage: [
    "Das Rauschen wird so laut, dass du dich zurückziehen musst.",
    "Sieh dir die Regelkarten noch einmal an und versuch es dann erneut.",
  ],
  fragen: [
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Die Kolonie, die seit Tagen schweigt, sendet wieder.",
        "Die Kolonie, die seit Tagen schweigt sendet wieder.",
        "Die Kolonie die seit Tagen schweigt, sendet wieder.",
      ],
      richtig: 0,
      erklaerung: "Der eingeschobene Relativsatz braucht zwei Kommas. Das zweite steht direkt hinter dem gebeugten Verb „schweigt“.",
      regel: "Z5",
    },
    {
      typ: "satzzeichen",
      frage: "Setze die fehlenden Kommas.",
      text: "Nachdem die Bohrung gestoppt war{,#Z4} hörte das Rauschen kurz auf{,#Z2} doch dann setzte es wieder ein.",
      regel: "Z4",
      erklaerung: "„Nachdem … gestoppt war“ ist ein vorangestellter Nebensatz. Vor „doch“ steht ein Komma: Es verbindet zwei Hauptsätze und drückt einen Gegensatz aus.",
    },
    {
      typ: "richtigfalsch",
      frage: "Stimmen die Satzzeichen?",
      aussagen: [
        ["Kade fragt, ob die Leitung frei ist?", false],
        ["Die Messung dauert länger, als wir gedacht hatten.", true],
        ["Wir brauchen Werkzeug, z.B Zangen und Kabel.", false],
      ],
      erklaerung: "Satz 1 ist eine indirekte Frage und endet mit Punkt. Satz 2: Nach „als“ folgt ein ganzer Satz – Komma. Satz 3: „z. B.“ hat zwei Punkte.",
      regel: ["Z13", "Z14"],
    },
    {
      typ: "satzzeichen",
      frage: "Setze die Satzzeichen der wörtlichen Rede.",
      text: "{„}Abschalten{!“,#Z11} rief Okafor{.#Z13}",
      zeichen: [",", "!", "„", "“", "."],
      regel: "Z11",
      erklaerung: "Das Ausrufezeichen gehört zur wörtlichen Rede und steht vor dem schließenden Anführungszeichen. Danach folgt trotzdem das Komma vor dem Begleitsatz: „Abschalten!“, rief Okafor. Nur der Punkt der Rede fällt weg. Der ganze Satz endet mit Punkt.",
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Es fällt schwer, bei diesem Lärm einen klaren Gedanken zu fassen.",
        "Es fällt schwer bei diesem Lärm einen klaren Gedanken zu fassen.",
        "Es fällt schwer bei diesem Lärm einen klaren Gedanken, zu fassen.",
      ],
      richtig: 0,
      erklaerung: "Das Hinweiswort „es“ kündigt die Infinitivgruppe an. Infinitivgruppen trennt man immer ab, und zwar vor der ganzen Gruppe „bei diesem Lärm einen klaren Gedanken zu fassen“.",
      regel: "Z7",
    },
    {
      typ: "satzzeichen",
      frage: "Setze die fehlenden Kommas.",
      text: "Wer die Anlage betritt{,#Z4} muss einen Helm{,#Z1} Handschuhe{#Z1} und Schutzbrille tragen.",
      regel: "Z4",
      erklaerung: "„Wer die Anlage betritt“ ist ein Nebensatz, der vorn steht. Helm, Handschuhe und Schutzbrille sind eine Aufzählung – vor „und“ kein Komma.",
    },
    {
      typ: "richtigfalsch",
      frage: "Stimmen die Kommas?",
      aussagen: [
        ["Ich hoffe, dass die Leitung hält, und dass niemand verletzt wird.", false],
        ["Tarek, haben Sie den Kontakt bestätigt?", true],
        ["Die Station meldet, sie habe das Signal empfangen.", true],
      ],
      erklaerung: "Satz 1: Zwei gleichrangige Nebensätze mit „und“ werden nicht durch Komma getrennt. Satz 2: Die Anrede wird abgetrennt. Satz 3: „sie habe … empfangen“ ist ein eigener Satz (indirekte Rede) – Komma.",
      regel: ["Z6", "Z8"],
    },
    {
      typ: "auswahl",
      frage: "Welcher Satz ist richtig?",
      optionen: [
        "Das Signal ist stärker als gestern, aber noch nicht stabil.",
        "Das Signal ist stärker, als gestern aber noch nicht stabil.",
        "Das Signal ist stärker als gestern aber, noch nicht stabil.",
      ],
      richtig: 0,
      erklaerung: "Nach „als gestern“ folgt kein Verb – kein Komma vor „als“. Vor „aber“ steht ein Komma, weil ein Gegensatz folgt.",
      regel: ["Z10", "Z3"],
    },
  ],
};

/** Sicherheitschefin Ilves, Schweif des Komma-Asteroiden (Nebenquest): Die Sicherheitsordnung – Infinitivgruppen mit zu */
export const INFINITIV = [
  {
    typ: "auswahl",
    frage: "In der Sicherheitsordnung ist ein Komma verrutscht. Welche Regel ist richtig geschrieben?",
    optionen: [
      "Niemand fährt in den Schacht ein, ohne einen Helm zu tragen.",
      "Niemand fährt in den Schacht ein ohne, einen Helm zu tragen.",
      "Niemand fährt in den Schacht ein ohne einen Helm, zu tragen.",
    ],
    richtig: 0,
    erklaerung: "„ohne einen Helm zu tragen“ ist eine Infinitivgruppe, die mit „ohne“ beginnt. Infinitivgruppen trennt man immer durch Komma ab. Es steht vor der ganzen Gruppe, also vor „ohne“. „ohne“ gehört zur Gruppe und wird nie vom Rest abgetrennt.",
    regel: "Z7",
  },
  {
    typ: "zuordnen",
    frage: "Warum steht hier ein Komma? Ordne jedem Satz den passenden Grund zu. Ein Grund bleibt übrig.",
    paare: [
      ["Die Crew trägt Atemmasken, um sich vor dem Staub zu schützen.", "Die Gruppe beginnt mit um, ohne, statt, anstatt, außer oder als."],
      ["Die Anweisung, den Notausgang frei zu halten, gilt für alle.", "Die Gruppe hängt von einem Nomen ab."],
      ["Wir denken daran, die Filter täglich zu wechseln.", "Ein Hinweiswort (daran, darauf, es …) kündigt die Gruppe an."],
      ["Okafor hat vergessen, den Bohrer zu warten.", "Die Gruppe hängt direkt von einem Verb ab, ohne Hinweiswort."],
    ],
    ablenker: ["Ein Nebensatz mit dem gebeugten Verb am Ende folgt."],
    erklaerung: "Infinitivgruppen trennt man durch Komma ab. Die Gruppe kann mit um/ohne/statt/anstatt/außer/als beginnen, von einem Nomen abhängen („die Anweisung, … zu halten“), durch ein Hinweiswort angekündigt werden („daran, … zu wechseln“) oder direkt von einem Verb abhängen („vergessen, … zu warten“). Ältere Bücher nennen das Komma im letzten Fall noch freiwillig – seit 2024 gehört es auch dort hin. Nur nach wenigen Verben wie „versuchen“ oder „wagen“ geht es auch ohne; mit Komma bist du immer auf der sicheren Seite. Ein Nebensatz mit Einleitewort und gebeugtem Verb kommt in keinem der Sätze vor: In Infinitivgruppen gibt es kein gebeugtes Verb.",
    regel: "Z7",
  },
  {
    typ: "richtigfalsch",
    frage: "Die Bergleute haben Aushänge geschrieben. Sind die Kommas richtig gesetzt?",
    aussagen: [
      ["Es ist verboten den Förderkorb ohne Erlaubnis zu benutzen.", false],
      ["Statt die Pumpe abzuschalten, öffnete er das Notventil.", true],
      ["Die Techniker arbeiten um, die Frist einzuhalten auch nachts.", false],
      ["Der Plan, neue Stützen einzubauen, wurde gestern angenommen.", true],
      ["Uns blieb nichts anderes übrig, als auf den Schlepper zu warten.", true],
      ["Sie hat sich darauf verlassen das Ventil rechtzeitig zu schließen.", false],
      ["Den Notausgang brauchen Sie heute nicht zu kontrollieren.", true],
    ],
    erklaerung: "Satz 1: Das Hinweiswort „es“ kündigt die Gruppe an – „Es ist verboten, den Förderkorb … zu benutzen.“ Satz 3: Das Komma steht vor „um“, und die eingeschobene Gruppe wird auch hinten abgetrennt: „Die Techniker arbeiten, um die Frist einzuhalten, auch nachts.“ Satz 6: „darauf“ ist ein Hinweiswort – „…, darauf verlassen, das Ventil … zu schließen.“ Bei Satz 4 hängt die Gruppe vom Nomen „Plan“ ab und steht mitten im Satz: zwei Kommas. Satz 7 hat zu Recht kein Komma: „brauchen … zu kontrollieren“ ist ein zweiteiliges Prädikat, keine eigene Gruppe.",
    regel: "Z7",
  },
  {
    typ: "satzzeichen",
    frage: "Das Rauschen hat alle Kommas aus der Sicherheitsordnung gelöscht. Setze sie wieder ein – aber nur dort, wo sie hingehören.",
    text: "Es ist allen Personen untersagt{,#Z7} den Schacht ohne Helm zu betreten. Wer einfährt{,#Z4} hat die Pflicht{,#Z7} sich vorher im Schichtbuch einzutragen. Um Unfälle zu vermeiden{,#Z7} prüfen wir jeden Morgen die Stützen. Statt{#Z7} defekte Lampen zu reparieren{,#Z7} tauschen wir sie sofort aus. Niemand verlässt die Grube{,#Z7} ohne{#Z7} seine Ausrüstung abzugeben.",
    regel: "Z7",
    erklaerung: "Alle Infinitivgruppen werden abgetrennt. „untersagt, … zu betreten“ wird durch das Hinweiswort „es“ angekündigt, „die Pflicht, sich … einzutragen“ hängt von einem Nomen ab. „Um …“, „Statt …“ und „ohne …“ leiten Infinitivgruppen ein: Komma vor der ganzen Gruppe bzw. nach ihr, wenn sie vorne steht – aber nie direkt hinter um, statt oder ohne. „Wer einfährt“ ist ein Nebensatz (Verb am Ende).",
  },
  {
    typ: "auswahl",
    frage: "Ein Komma kann die Bedeutung ändern. Welcher Satz bedeutet: Kade soll die Messdaten verschicken?",
    optionen: [
      "Ilves empfiehlt Kade, die Messdaten zu verschicken.",
      "Ilves empfiehlt, Kade die Messdaten zu verschicken.",
      "Ilves empfiehlt Kade die Messdaten, zu verschicken.",
    ],
    richtig: 0,
    erklaerung: "Steht „Kade“ vor dem Komma, gehört der Name zu „empfiehlt“: Ilves empfiehlt Kade etwas – nämlich, die Daten zu verschicken. Steht „Kade“ hinter dem Komma, gehört der Name zur Infinitivgruppe: Jemand soll Kade die Daten schicken. Das Komma trennt die Gruppe vom Rest ab, deshalb zeigt es, wer handelt. Der dritte Satz trennt „zu verschicken“ mitten aus der Gruppe heraus – das ist falsch.",
    regel: "Z7",
  },
];
