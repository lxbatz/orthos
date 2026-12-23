// Aufgabenliste (Fenster „Aufgaben“): Was ist erledigt, was kommt als Nächstes?
// Die drei Welten sind frei wählbar, darum hat jede ihre eigene Gruppe. Innerhalb einer Welt geht es der Reihe nach.

import { WELTEN, ECHO, weltStand, offeneWelten, bereitFuerEcho, weltenOffen } from "./weltstand.js";

/**
 * Liefert Gruppen: [{ titel, thema?, stand, offen, ziele: [{ text, erledigt }] }]
 * offen: aufgeklappt anzeigen (die Welt, in der man gerade ist, und alles, was sofort zu tun ist)
 */
export function ziele(z) {
  const e = (id) => Boolean(z.erledigt[id]);
  const ort = z.ort?.karte;
  const gruppen = [einfuehrung(e)];
  if (weltenOffen(z)) {
    for (const w of WELTEN) gruppen.push(weltGruppe(z, w, ort));
    gruppen.push(echoGruppe(z, e, ort));
    if (e("echo_bericht")) gruppen.push({
      titel: "Abschlussklausur", thema: "alles gemischt", fertig: e("station_klausur"), offen: !e("station_klausur"), stand: e("station_klausur") ? "✔ geschafft" : "",
      ziele: [{ text: "Überarbeite für Kommandantin Vega die Stellungnahme an den Systemrat.", erledigt: e("station_klausur") }],
    });
    gruppen.push(nebenziele(e, ort));
  }
  // Wo man gerade ist, steht oben
  return gruppen.sort((a, b) => (b.hier ? 1 : 0) - (a.hier ? 1 : 0));
}

/** Erledigte Schritte und der nächste offene (mehr wird nicht verraten). */
function bisZumNaechsten(e, schritte) {
  const liste = [];
  for (const [id, text] of schritte) {
    liste.push({ text, erledigt: e(id) });
    if (!e(id)) break;
  }
  return liste;
}

function einfuehrung(e) {
  const liste = [{ text: "Melde dich bei Kommandantin Vega und füll deinen Crewausweis aus.", erledigt: e("station_ausweis") }];
  if (e("station_ausweis")) {
    liste.push(
      { text: "Repariere den ersten Funkspruch an der Funkkonsole (Nordwesten).", erledigt: e("station_funkspruch") },
      { text: "Hilf Funkoffizier Tarek mit dem Logbuch (Nordosten).", erledigt: e("station_logbuch") },
    );
    if (e("station_funkspruch") && e("station_logbuch")) liste.push({ text: "Melde dich wieder bei Kommandantin Vega.", erledigt: e("station_ende") });
  }
  const fertig = e("station_ende");
  return { titel: "Ankunft auf der Station", stand: fertig ? "✔" : "", offen: !fertig, fertig, ziele: liste };
}

function weltGruppe(z, w, ort) {
  const e = (id) => Boolean(z.erledigt[id]);
  const s = weltStand(z, w);
  const start = e(`${w.id}_start`);
  const liste = start || s.fertig ? bisZumNaechsten(e, [
    ...w.schritte,
    [`${w.id}_bericht`, "Flieg zurück zur Station und erstatte Kommandantin Vega Bericht."],
  ]) : [{ text: "Flieg mit dem Shuttle hin, wenn du das üben möchtest (Luftschleuse an der Südwand der Station).", erledigt: false }];
  return {
    titel: w.name, thema: w.thema, hier: ort === w.id, fertig: s.geschafft && e(`${w.id}_bericht`),
    stand: s.geschafft ? "✔ geschafft" : `${s.fertig}/${s.gesamt}`,
    offen: ort === w.id || (s.geschafft && !e(`${w.id}_bericht`)),
    ziele: liste,
  };
}

function echoGruppe(z, e, ort) {
  if (!e("echo_auftrag")) {
    const n = offeneWelten(z).length;
    return {
      titel: "Der Ursprung des Rauschens", stand: `${WELTEN.length - n}/${WELTEN.length} Welten`, offen: bereitFuerEcho(z),
      ziele: [{
        text: bereitFuerEcho(z) ? "Hol dir bei Kommandantin Vega den letzten Auftrag."
          : "Bring alle drei Störquellen zum Schweigen und erstatte Vega Bericht. Dann kann die Station den Ursprung orten.",
        erledigt: false,
      }],
    };
  }
  const s = weltStand(z, ECHO);
  return {
    titel: ECHO.name, thema: ECHO.thema, hier: ort === "echo", fertig: e("echo_bericht"),
    stand: s.geschafft ? "✔ geschafft" : `${s.fertig}/${s.gesamt}`, offen: !e("echo_bericht"),
    ziele: bisZumNaechsten(e, [
      ["echo_start", "Flieg mit dem Shuttle zum Mond Echo (Luftschleuse an der Südwand)."],
      ...ECHO.schritte,
      ["echo_bericht", "Flieg zurück zur Station und erstatte Kommandantin Vega Bericht."],
    ]),
  };
}

// Nebenquests: das Sprachlabor der Station und je eine Figur in den Welten (sobald man dort war)
function nebenziele(e, ort) {
  const labor = ["station_wortarten", "station_satzglieder", "station_tempus", "station_passiv", "station_modi", "station_redewiedergabe"];
  const liste = [
    ["station_wortarten", "Trainiere Dr. Linds Wortscanner (Wortarten, Südwesten)."],
    ["station_satzglieder", "Prüfe Navigator Falks Kursanweisungen (Satzglieder, am Fenster)."],
    ["station_tempus", "Repariere die Chronik im Zeitarchiv (Tempus, Südosten)."],
    ["station_passiv", "Schreib Chefingenieurin Brandts Wartungsanleitung um (Passiv, Südosten)."],
    ["station_modi", "Sortiere Oseis Funksprüche (Modi, Westen)."],
    ["station_adverbial", "Prüfe Logistikoffizier Diallos Einsatzplan (Adverbialsätze, Mitte des Decks)."],
    ["station_zitate", "Bring Redakteurin Feldts Quellenangaben in Ordnung (Zitieren, Osten)."],
    ...(e("station_modi") ? [["station_redewiedergabe", "Schreib mit Osei den Bericht an den Systemrat (indirekte Rede)."]] : []),
    ...(labor.every(e) ? [["station_sprachlabor", "Hol dir bei Dr. Lind deine Belohnung ab."]] : []),
    ...(e("kolonios_landung") ? [["kolonios_infinitiv", "Kolonios-Gürtel: Bring Sicherheitschefin Ilves' Sicherheitsordnung in Ordnung (Infinitivgruppen, Schweif des Komma-Asteroiden)."]] : []),
    ...(e("orthogon_start") ? [["orthogon_fugen", "Orthogon: Setz mit Restaurator Winkler die Fugen richtig (Getrennt- und Zusammenschreibung, Vorhof)."]] : []),
    ...(e("organon_start") ? [["organon_artikel", "Organon: Geh mit Praktikant Olsen seine Berichte durch (ein und kein, Lager in der Atemhöhle)."]] : []),
  ].map(([id, text]) => ({ text, erledigt: e(id) }));
  const fertig = liste.filter((q) => q.erledigt).length;
  return { titel: "Nebenquests", thema: "freiwillig", stand: `${fertig}/${liste.length}`, fertig: fertig === liste.length, offen: ort === "station", ziele: liste };
}
