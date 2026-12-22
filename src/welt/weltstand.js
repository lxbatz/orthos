// Die drei Übungswelten, das Finale auf Echo und ihr Fortschritt.
// Nach der Einführung auf der Station (station_ende) sind Kolonios-Gürtel, Orthogon und Organon frei wählbar:
// Man kann überall anfangen, eine Welt jederzeit verlassen und später weitermachen. Erst wenn alle drei
// geschafft und die Berichte bei Vega abgegeben sind, kommt Echo dazu.
// Benutzt von der Kurswahl (ui/kurswahl.js), der Aufgabenliste (ziele.js) und der Station (station.js).

export const WELTEN = [
  {
    id: "kolonios", name: "Kolonios-Gürtel", thema: "Zeichensetzung",
    inhalt: "Kommas, wörtliche Rede, Satzschlusszeichen",
    wo: "im Kolonios-Gürtel", stoerer: "Rauschkern", mitStoerer: "dem Rauschkern aus dem Kolonios-Gürtel",
    schritte: [
      ["kolonios_landung", "Repariere mit Pilotin Moreno das Landeprotokoll (Landeplatz)."],
      ["kolonios_schicht", "Prüfe Vorarbeiter Okafors Schichtbericht (Komma-Asteroid)."],
      ["kolonios_diktat1", "Erfasse das Sprachprotokoll am Datenterminal (Punkt des Fragezeichens)."],
      ["kolonios_labor", "Korrigiere Dr. Sorells Messprotokoll (Haken des Fragezeichens)."],
      ["kolonios_funk", "Ordne Funkerin Kades Mitschnitte (Doppelpunkt, unten)."],
      ["kolonios_diktat2", "Erfasse die letzte Warnung im Funkarchiv (Doppelpunkt, oben)."],
      ["kolonios_boss", "Schalte den Rauschkern auf dem Ausrufezeichen ab."],
    ],
    // Wo geht es weiter? Nächster offener Schritt -> [Startpunkt der Karte, Beschriftung]
    weiter: {
      kolonios_diktat1: ["fragezeichen", "Fragezeichen"], kolonios_labor: ["fragezeichen", "Fragezeichen"],
      kolonios_funk: ["doppelpunkt", "Doppelpunkt"], kolonios_diktat2: ["doppelpunkt", "Doppelpunkt"],
      kolonios_boss: ["ausruf", "Ausrufezeichen"],
    },
  },
  {
    id: "orthogon", name: "Orthogon", thema: "Rechtschreibung",
    inhalt: "groß und klein, Doppelkonsonanten, s/ss/ß",
    wo: "auf Orthogon", stoerer: "Obliquus", mitStoerer: "Obliquus von Orthogon",
    schritte: [
      ["orthogon_inschrift", "Hilf Dr. Castell mit dem Grabungstagebuch (Vorhof, Lager)."],
      ["orthogon_saeulen", "Prüfe das Wartungsprotokoll von LOT-4 (Säulenhof)."],
      ["orthogon_diktat1", "Schreib die Bauinschrift an der Stele mit (Säulenhof)."],
      ["orthogon_wasser", "Prüfe Ingenieur Paulsens Wasserprotokoll (Brunnenhof)."],
      ["orthogon_katalog", "Korrigiere Kuratorin Nakamuras Fundkatalog (Archivterrasse)."],
      ["orthogon_diktat2", "Schreib den Text der Archivstele mit (Archivterrasse)."],
      ["orthogon_boss", "Halte Obliquus im Sanktum auf."],
    ],
    weiter: {
      orthogon_saeulen: ["saeulenhof", "Säulenhof"], orthogon_diktat1: ["saeulenhof", "Säulenhof"],
      orthogon_wasser: ["brunnenhof", "Brunnenhof"],
      orthogon_katalog: ["archiv", "Archivterrasse"], orthogon_diktat2: ["archiv", "Archivterrasse"],
      orthogon_boss: ["sanktum", "Sanktum"],
    },
  },
  {
    id: "organon", name: "Organon", thema: "Grammatik und Satzbau",
    inhalt: "Fälle, Endungen, Verbformen, Bezüge",
    wo: "auf Organon", stoerer: "Malformis", mitStoerer: "Malformis von Organon",
    schritte: [
      ["organon_proben", "Korrigiere Dr. Haddads Probenberichte (Atemhöhle, Lager)."],
      ["organon_knochen", "Prüfe Dr. Wilks Labortagebuch (Knochenhalle)."],
      ["organon_gelenke", "Repariere das Kugelgelenk (Knochenhalle, Osten)."],
      ["organon_muskel", "Korrigiere Ines Carvalhos Messberichte (Muskelstränge)."],
      ["organon_reflex", "Bring den Reflexbogen in den Takt (Muskelstränge)."],
      ["organon_nerven", "Prüfe Dr. Bergs Signalprotokolle (Nervenbahnen)."],
      ["organon_synapse", "Repariere die Synapse (Nervenbahnen, Osten)."],
      ["organon_wirbel", "Korrigiere VITAs Behandlungsprotokoll (Wirbelsäule)."],
      ["organon_diktat", "Schreib die Nachricht des Signalknotens mit (Wirbelsäule, Norden)."],
      ["organon_boss", "Löse den Parasiten Malformis vom Herz."],
    ],
    weiter: {
      organon_knochen: ["knochen", "Knochenhalle"], organon_gelenke: ["knochen", "Knochenhalle"],
      organon_muskel: ["muskel", "Muskelstränge"], organon_reflex: ["muskel", "Muskelstränge"],
      organon_nerven: ["nerven", "Nervenbahnen"], organon_synapse: ["nerven", "Nervenbahnen"],
      organon_wirbel: ["wirbel", "Wirbelsäule"], organon_diktat: ["wirbel", "Wirbelsäule"],
      organon_boss: ["herz", "Herzkammer"],
    },
  },
];

export const ECHO = {
  id: "echo", name: "Echo", thema: "Finale: alles gemischt",
  inhalt: "Zeichen, Wörter, Formen, Sätze",
  schritte: [
    ["echo_briefing", "Sprich am Kraterrand mit Kommandantin Vega."],
    ["echo_archiv_z", "Repariere das Archiv auf der Ebene der Zeichen (Terminal)."],
    ["echo_instanz_z", "Schalte MEDIANs Instanz der Zeichen ab."],
    ["echo_archiv_r", "Repariere das Archiv auf der Ebene der Wörter (Terminal)."],
    ["echo_instanz_r", "Schalte MEDIANs Instanz der Wörter ab."],
    ["echo_archiv_gr", "Repariere das Archiv auf der Ebene der Formen (Terminal)."],
    ["echo_instanz_gr", "Schalte MEDIANs Instanz der Formen ab."],
    ["echo_archiv_sb", "Repariere das Archiv auf der Ebene der Sätze (Terminal)."],
    ["echo_instanz_sb", "Schalte MEDIANs Instanz der Sätze ab."],
    ["echo_boss", "Halte MEDIAN im Kern auf."],
  ],
  weiter: {
    echo_archiv_z: ["zeichen", "Ebene der Zeichen"], echo_instanz_z: ["zeichen", "Ebene der Zeichen"],
    echo_archiv_r: ["woerter", "Ebene der Wörter"], echo_instanz_r: ["woerter", "Ebene der Wörter"],
    echo_archiv_gr: ["formen", "Ebene der Formen"], echo_instanz_gr: ["formen", "Ebene der Formen"],
    echo_archiv_sb: ["saetze", "Ebene der Sätze"], echo_instanz_sb: ["saetze", "Ebene der Sätze"],
    echo_boss: ["kern", "Kern"],
  },
};

const e = (z, id) => Boolean(z.erledigt[id]);

/** Fortschritt einer Welt: { fertig, gesamt, geschafft, begonnen, naechster, weiter } */
export function weltStand(z, w) {
  const fertig = w.schritte.filter(([id]) => e(z, id)).length;
  const geschafft = e(z, `${w.id}_boss`);
  const naechster = geschafft ? null : w.schritte.find(([id]) => !e(z, id)) ?? null;
  return {
    fertig, gesamt: w.schritte.length, geschafft, naechster,
    begonnen: fertig > 0 || e(z, `${w.id}_start`),
    weiter: naechster ? w.weiter[naechster[0]] ?? null : null,
  };
}

/** Welten, deren Störer noch sendet. */
export const offeneWelten = (z) => WELTEN.filter((w) => !e(z, `${w.id}_boss`));
/** Welten, die geschafft sind, deren Bericht bei Vega aber noch fehlt. */
export const offeneBerichte = (z) => WELTEN.filter((w) => e(z, `${w.id}_boss`) && !e(z, `${w.id}_bericht`));
/** Darf man die drei Welten anfliegen? */
export const weltenOffen = (z) => e(z, "station_ende");
/** Alle drei Welten geschafft und berichtet: Vega hat den Auftrag für Echo. */
export const bereitFuerEcho = (z) => WELTEN.every((w) => e(z, `${w.id}_boss`) && e(z, `${w.id}_bericht`));

/** „a“, „a und b“, „a, b und c“ */
export const aufzaehlen = (liste) => (liste.length < 2 ? liste.join("") : `${liste.slice(0, -1).join(", ")} und ${liste.at(-1)}`);

/** Vergleich der Signatur mit den Störern, die schon besiegt sind (leer, wenn es noch keinen gibt). */
export function signaturVergleich(z, id) {
  const andere = WELTEN.filter((w) => w.id !== id && e(z, `${w.id}_boss`)).map((w) => w.mitStoerer);
  return andere.length ? `Sie stimmt mit ${aufzaehlen(andere)} überein.` : "";
}
