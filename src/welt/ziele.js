// Aufgabenliste (Fenster „Aufgaben“): Was ist erledigt, was kommt als Nächstes?

export function ziele(z) {
  return [...hauptziele(z), ...nebenziele(z)];
}

function hauptziele(z) {
  const e = (id) => Boolean(z.erledigt[id]);
  const liste = [
    { text: "Melde dich bei Kommandantin Vega und füll deinen Crewausweis aus.", erledigt: e("station_ausweis") },
  ];
  if (!e("station_ausweis")) return liste;
  liste.push(
    { text: "Repariere den ersten Funkspruch an der Funkkonsole (Nordwesten).", erledigt: e("station_funkspruch") },
    { text: "Hilf Funkoffizier Tarek mit dem Logbuch (Nordosten).", erledigt: e("station_logbuch") },
  );
  if (e("station_funkspruch") && e("station_logbuch")) liste.push({ text: "Melde dich wieder bei Kommandantin Vega.", erledigt: e("station_ende") });
  if (!e("station_ende")) return liste;
  liste.push({ text: "Flieg mit dem Shuttle in den Kolonios-Gürtel (Luftschleuse an der Südwand).", erledigt: e("kolonios_start") });
  if (!e("kolonios_start")) return liste;
  // Im Gürtel: jede Station schaltet die nächste Laserbrücke frei
  const schritte = [
    ["kolonios_landung", "Repariere mit Pilotin Moreno das Landeprotokoll (Landeplatz)."],
    ["kolonios_schicht", "Prüfe Vorarbeiter Okafors Schichtbericht (Komma-Asteroid)."],
    ["kolonios_diktat1", "Erfasse das Sprachprotokoll am Datenterminal (Punkt des Fragezeichens)."],
    ["kolonios_labor", "Korrigiere Dr. Sorells Messprotokoll (Haken des Fragezeichens)."],
    ["kolonios_funk", "Ordne Funkerin Kades Mitschnitte (Doppelpunkt, unten)."],
    ["kolonios_diktat2", "Erfasse die letzte Warnung im Funkarchiv (Doppelpunkt, oben)."],
    ["kolonios_boss", "Schalte den Rauschkern auf dem Ausrufezeichen ab."],
    ["kolonios_bericht", "Flieg zurück zur Station und erstatte Kommandantin Vega Bericht."],
  ];
  for (const [id, text] of schritte) {
    liste.push({ text, erledigt: e(id) });
    if (!e(id)) return liste;
  }
  // Orthogon: der Tempel der rechten Winkel
  liste.push({ text: "Hol dir bei Kommandantin Vega den nächsten Auftrag.", erledigt: e("orthogon_auftrag") });
  if (!e("orthogon_auftrag")) return liste;
  const orthogon = [
    ["orthogon_start", "Flieg mit dem Shuttle nach Orthogon (Luftschleuse an der Südwand)."],
    ["orthogon_inschrift", "Hilf Dr. Castell mit dem Grabungstagebuch (Vorhof, Lager)."],
    ["orthogon_saeulen", "Prüfe das Wartungsprotokoll von LOT-4 (Säulenhof)."],
    ["orthogon_diktat1", "Schreib die Bauinschrift an der Stele mit (Säulenhof)."],
    ["orthogon_wasser", "Prüfe Ingenieur Paulsens Wasserprotokoll (Brunnenhof)."],
    ["orthogon_katalog", "Korrigiere Kuratorin Nakamuras Fundkatalog (Archivterrasse)."],
    ["orthogon_diktat2", "Schreib den Text der Archivstele mit (Archivterrasse)."],
    ["orthogon_boss", "Halte Obliquus im Sanktum auf."],
    ["orthogon_bericht", "Flieg zurück zur Station und erstatte Kommandantin Vega Bericht."],
  ];
  for (const [id, text] of orthogon) {
    liste.push({ text, erledigt: e(id) });
    if (!e(id)) return liste;
  }
  // Organon: der lebende Planet
  const organon = [
    ["organon_auftrag", "Hol dir bei Kommandantin Vega den nächsten Auftrag."],
    ["organon_start", "Flieg mit dem Shuttle nach Organon (Luftschleuse an der Südwand)."],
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
    ["organon_bericht", "Flieg zurück zur Station und erstatte Kommandantin Vega Bericht."],
  ];
  for (const [id, text] of organon) {
    liste.push({ text, erledigt: e(id) });
    if (!e(id)) return liste;
  }
  // Das Finale: Echo
  const echo = [
    ["echo_auftrag", "Hol dir bei Kommandantin Vega den letzten Auftrag."],
    ["echo_start", "Flieg mit dem Shuttle zum Mond Echo (Luftschleuse an der Südwand)."],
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
    ["echo_bericht", "Flieg zurück zur Station und erstatte Kommandantin Vega Bericht."],
  ];
  for (const [id, text] of echo) {
    liste.push({ text, erledigt: e(id) });
    if (!e(id)) break;
  }
  return liste;
}

// Nebenquests im Sprachlabor der Station (nach dem ersten Einsatz)
function nebenziele(z) {
  const e = (id) => Boolean(z.erledigt[id]);
  if (!e("station_ende")) return [];
  // Nebenquests in den Welten, sobald man dort ist
  const welten = [];
  if (e("kolonios_landung")) welten.push({ text: "Nebenquest: Bring Sicherheitschefin Ilves' Sicherheitsordnung in Ordnung (Infinitivgruppen, Schweif des Komma-Asteroiden).", erledigt: e("kolonios_infinitiv") });
  if (e("organon_start")) welten.push({ text: "Nebenquest: Geh mit Praktikant Olsen seine Berichte durch (ein und kein, Lager in der Atemhöhle).", erledigt: e("organon_artikel") });
  const liste = [
    ["station_wortarten", "Nebenquest: Trainiere Dr. Linds Wortscanner (Wortarten, Südwesten)."],
    ["station_satzglieder", "Nebenquest: Prüfe Navigator Falks Kursanweisungen (Satzglieder, am Fenster)."],
    ["station_tempus", "Nebenquest: Repariere die Chronik im Zeitarchiv (Tempus, Südosten)."],
    ["station_passiv", "Nebenquest: Schreib Chefingenieurin Brandts Wartungsanleitung um (Passiv, Südosten)."],
    ["station_modi", "Nebenquest: Sortiere Oseis Funksprüche (Modi, Westen)."],
  ].map(([id, text]) => ({ text, erledigt: e(id) }));
  liste.push({ text: "Nebenquest: Prüfe Logistikoffizier Diallos Einsatzplan (Adverbialsätze, Mitte des Decks).", erledigt: e("station_adverbial") });
  if (e("station_modi")) liste.push({ text: "Nebenquest: Schreib mit Osei den Bericht an den Systemrat (indirekte Rede).", erledigt: e("station_redewiedergabe") });
  if (["station_wortarten", "station_satzglieder", "station_tempus", "station_passiv", "station_modi", "station_redewiedergabe"].every(e)) {
    liste.push({ text: "Nebenquest: Hol dir bei Dr. Lind deine Belohnung ab.", erledigt: e("station_sprachlabor") });
  }
  return [...liste, ...welten];
}
