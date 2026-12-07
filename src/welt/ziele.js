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
  return liste;
}
