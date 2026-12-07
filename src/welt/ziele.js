// Aufgabenliste (Fenster „Aufgaben“): Was ist erledigt, was kommt als Nächstes?

export function ziele(z) {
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
    if (!e(id)) break;
  }
  return liste;
}
