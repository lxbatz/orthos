// Orthogon: die Welt der Rechtschreibung.
// Ein Tempel aus rechten Winkeln, fünf Terrassen hoch. Das Rauschen hat Bauteile schief gestellt;
// jede gelöste Quest richtet sie wieder auf und öffnet das Tor zur nächsten Terrasse.
// Nebenquest im Vorhof: Winkler (Getrennt- und Zusammenschreibung), jederzeit möglich
// Grundriss: welt/orthogon_layout.js, 3D: grafik3d/orthogon3d.js, Aufgaben: inhalte/orthogon.js
//
// Weg durch den Tempel:
//   Vorhof (Castell: Groß/klein) → Säulenhof (LOT-4: Doppelkonsonanten, Stele: Diktat)
//   → Brunnenhof (Paulsen: s/ss/ß) → Archivterrasse (Nakamura: Endungen, Stele: Diktat) → Sanktum (Obliquus)

import { dialog, frage } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { kampf } from "../ui/kampf.js";
import { zustand, istErledigt, erledigen } from "../zustand.js";
import { signaturVergleich } from "./weltstand.js";
import { RASTER, TREPPEN, SCHIEF } from "./orthogon_layout.js";
import { INSCHRIFT, SAEULEN, DIKTAT_BAU, WASSER, KATALOG, DIKTAT_ARCHIV, OBLIQUUS, FUGEN } from "../inhalte/orthogon.js";
import { shuttleBenutzen } from "../ui/kurswahl.js";

const CASTELL = "Dr. Mira Castell";
const LOT = "LOT-4";
const PAULSEN = "Ingenieur Paulsen";
const NAKAMURA = "Kuratorin Nakamura";
const WINKLER = "Restaurator Winkler";

/** Welche Quest öffnet welches Tor? */
const TOR_NACH = {
  tor_saeulenhof: "orthogon_inschrift",
  tor_brunnenhof: "orthogon_diktat1",
  tor_archiv: "orthogon_wasser",
  tor_sanktum: "orthogon_diktat2",
};

/** Eine Quest mit Figur: fragen, Aufgaben, Belohnung, danach ein paar Sätze. */
async function figurQuest(welt, { id, sprecher, bildId, frageText, ja, spaeter, titel, untertitel, aufgaben, xp, danach }) {
  const B = bildId ? bild(bildId) : null;
  const geschafft = await questStarten({ sprecher, bild: B, frageText, ja, spaeter, folge: { id, titel, untertitel, aufgaben } });
  if (!geschafft) return false;
  const neu = !istErledigt(id);
  if (neu) {
    erledigen(id);
    welt.aktualisieren();
    await belohnung({ xp, grund: `Quest abgeschlossen: ${titel.replace(/^(Quest|Nebenquest|Diktat): /, "")}`, fanfare: true });
  }
  if (danach) await dialog(sprecher, danach, B);
  welt.aktualisieren();
  return neu;
}

/** Nach dem Sieg über den Endgegner sagen die Figuren etwas Neues. Liefert true, wenn sie gesprochen haben. */
async function nachDemSieg(name, text, B) {
  if (!istErledigt("orthogon_boss")) return false;
  const saetze = Array.isArray(text) ? text : [text];
  if (!istErledigt("orthogon_bericht")) saetze.push("Kommandantin Vega wartet auf Ihren Bericht. Das Shuttle steht startklar am Landeplatz.");
  await dialog(name, saetze, B);
  return true;
}

async function castell(welt) {
  const B = bild("npc_castell");
  if (await nachDemSieg(CASTELL, "Die Normtafel ist stabil, alle Säulen stehen im Lot. LOT-4 hat vor Freude dreimal nachgemessen.", B)) return;
  if (istErledigt("orthogon_inschrift")) {
    await dialog(CASTELL, istErledigt("orthogon_diktat1")
      ? "Sie sind schneller als mein ganzes Team. Weiter oben arbeiten Paulsen am Brunnen und Nakamura im Archiv."
      : "Das Tor zum Säulenhof ist offen. Dort arbeitet LOT-4, der Wartungsroboter des Tempels. Seit ein paar Tausend Jahren im Dienst – und etwas eigen.", B);
    return;
  }
  await dialog(CASTELL, [
    "Sie müssen die Verstärkung von der Station sein. Mira Castell, ich leite die Grabung.",
    "Willkommen auf Orthogon. Sehen Sie sich um: Hier steht alles im rechten Winkel. Die Erbauer haben jede Säule, jede Fuge und jedes Wort ausgemessen.",
    "Seit ein paar Tagen kippen die Obelisken, und die Inschriften verändern sich. Groß wird klein, klein wird groß. Meine eigenen Notizen sehen nicht besser aus.",
    "Die Tore zu den oberen Terrassen öffnen sich nur, wenn die Inschriften stimmen. Und die fangen bei meinen Unterlagen an.",
  ], B);
  await figurQuest(welt, {
    id: "orthogon_inschrift", sprecher: CASTELL, bildId: "npc_castell",
    frageText: "Helfen Sie mir, mein Grabungstagebuch und die Schilder zu korrigieren? Dann versuchen wir es mit dem Tor.",
    ja: "Ja, ich helfe Ihnen",
    spaeter: "Gut, sehen Sie sich zuerst um. Ich bin hier im Lager.",
    titel: "Quest: Die Inschrift am Tor", untertitel: "Vorhof · Groß- und Kleinschreibung",
    aufgaben: INSCHRIFT, xp: 50,
    danach: "Hören Sie das? Die Obelisken richten sich auf – und das Tor zum Säulenhof öffnet sich. Oben arbeitet LOT-4, der Wartungsroboter des Tempels. Er ist … speziell.",
  });
}

async function lot(welt) {
  const B = bild("npc_lot4");
  if (await nachDemSieg(LOT, "Messung abgeschlossen: alle Säulen exakt im Lot, Abweichung null Grad. Ich habe berechnet, wie wahrscheinlich das ohne Ihre Hilfe gewesen wäre. Das Ergebnis behalte ich lieber für mich.", B)) return;
  if (istErledigt("orthogon_saeulen")) {
    await dialog(LOT, istErledigt("orthogon_diktat1")
      ? "Status: Säulenhof 90,0 Grad. Brunnenhof: unbekannt. Ich empfehle, nach oben zu gehen. Gerade nach oben."
      : "Die Bauinschrift an der Stele kann meine Optik nicht mehr lesen. Sie ist nur noch zu hören. Ihre Ohren sind hoffentlich jünger als meine Sensoren.", B);
    return;
  }
  await dialog(LOT, [
    "Guten Tag. Ich bin LOT-4, Wartungseinheit für rechte Winkel. Seit 3412 Jahren im Dienst.",
    "Meldung: Zwei Säulen weichen ab. Gesamtabweichung 4,7 Grad. Das ist … unerträglich.",
    "Mein Wartungsprotokoll ist ebenfalls beschädigt. Einige Wörter haben Konsonanten verloren, andere haben zu viele bekommen. Ich kann so nicht arbeiten.",
  ], B);
  await figurQuest(welt, {
    id: "orthogon_saeulen", sprecher: LOT, bildId: "npc_lot4",
    frageText: "Würden Sie mein Protokoll prüfen? Ich brauche korrekte Daten, bevor ich die Säulen gerade rücken kann.",
    ja: "Ja, Protokoll prüfen",
    spaeter: "Verstanden. Ich warte. Ich bin gut im Warten.",
    titel: "Quest: Das Wartungsprotokoll", untertitel: "Säulenhof · Doppelkonsonanten, ck und tz",
    aufgaben: SAEULEN, xp: 50,
    danach: [
      "Protokoll korrekt. Säulen werden ausgerichtet … 90,0 Grad. Zufriedenheit: hoch.",
      "Das Tor zum Brunnenhof reagiert nur auf die Bauinschrift an der Stele. Lesen kann man sie nicht mehr – aber hören.",
    ],
  });
}

async function steleBau(welt) {
  if (!istErledigt("orthogon_saeulen")) {
    await dialog("Bauinschrift", "Die Zeichen auf der Stele flimmern und springen hin und her. Vielleicht weiß LOT-4, wie man sie lesen kann.");
    return;
  }
  const neu = await figurQuest(welt, {
    id: "orthogon_diktat1", sprecher: "Bauinschrift", bildId: null,
    frageText: "Die Stele summt. Der Übersetzer der Forschungsgruppe kann die Bauinschrift vorsprechen. Mitschreiben?",
    ja: "Aufnahme starten",
    spaeter: "Die Stele summt weiter.",
    titel: "Diktat: Die Bauinschrift", untertitel: "Säulenhof · Doppelkonsonanten, Groß- und Kleinschreibung",
    aufgaben: DIKTAT_BAU, xp: 40,
  });
  if (neu) await dialog("Bauinschrift", "Ein tiefes Grollen. Oben an der Treppe sinkt die Steinplatte in den Boden: Der Weg zum Brunnenhof ist frei.");
}

async function paulsen(welt) {
  const B = bild("npc_paulsen");
  if (await nachDemSieg(PAULSEN, "Seit Obliquus weg ist, fließt das Wasser wieder gerade durch die Rinnen, kein Tropfen geht mehr daneben. So gut haben die Brunnen seit Jahrhunderten nicht mehr funktioniert.", B)) return;
  if (istErledigt("orthogon_wasser")) {
    await dialog(PAULSEN, "Hören Sie das Plätschern? So klingt eine Leitung, die richtig beschriftet ist. Nakamura wartet oben im Archiv.", B);
    return;
  }
  await dialog(PAULSEN, [
    "Paulsen, Wasseringenieur. Eigentlich soll ich nur das Lager mit Wasser versorgen.",
    "Aber das Leitungssystem dieses Tempels ist genial: Alles fließt durch rechtwinklige Kanäle, ohne eine einzige Pumpe. Jedenfalls bis vor drei Tagen.",
    "Seitdem spinnt mein Schreibprogramm. Es setzt ß, wo ss hingehört, und umgekehrt. Mit so einem Protokoll lässt mich die Steuerung kein Ventil öffnen.",
  ], B);
  await figurQuest(welt, {
    id: "orthogon_wasser", sprecher: PAULSEN, bildId: "npc_paulsen",
    frageText: "Gehen Sie mit mir die Berichte durch? s, ss oder ß – das ist hier die Frage.",
    ja: "Ja, Berichte prüfen",
    spaeter: "Dann flicke ich eben weiter. Bis gleich.",
    titel: "Quest: Das Wasserprotokoll", untertitel: "Brunnenhof · s, ss oder ß",
    aufgaben: WASSER, xp: 50,
    danach: "Die Ventile sind offen, die Obelisken stehen gerade – und das Tor zur Archivterrasse auch. Grüßen Sie Nakamura von mir. Sie wird Ihnen ihren Katalog zeigen wollen. Ausführlich.",
  });
}

async function nakamura(welt) {
  const B = bild("npc_nakamura");
  if (await nachDemSieg(NAKAMURA, "Ich katalogisiere gerade die Inschriften im Sanktum. Ohne die Verzerrung durch Obliquus kann man sie endlich lesen, und jede Schreibung stimmt. Ihr Name kommt in meinen Fundbericht, versprochen.", B)) return;
  if (istErledigt("orthogon_katalog")) {
    await dialog(NAKAMURA, istErledigt("orthogon_diktat2")
      ? "Das Sanktum ist offen. Was auch immer dort oben die Normtafel stört: Es weiß genau, was es tut."
      : "Die Archivstele hält das Tor zum Sanktum geschlossen. Sie spricht ihren Text nur vor – schreiben müssen Sie selbst.", B);
    return;
  }
  await dialog(NAKAMURA, [
    "Aiko Nakamura, Kuratorin. Ich katalogisiere jede Tafel, die wir in diesem Archiv finden. Bisher sind es 1214.",
    "Und jetzt das: Das Rauschen vertauscht Endungen und Buchstaben am Wortende. Aus einem Fundstück wird ein Fundstük, aus einem Ergebnis ein Ergebniss.",
    "Ein Katalog voller Fehler ist schlimmer als gar keiner.",
  ], B);
  await figurQuest(welt, {
    id: "orthogon_katalog", sprecher: NAKAMURA, bildId: "npc_nakamura",
    frageText: "Helfen Sie mir, die Einträge zu prüfen? Wortende, Endungen und Wörter, die gleich klingen.",
    ja: "Ja, Katalog prüfen",
    spaeter: "In Ordnung. Die Tafeln laufen nicht weg.",
    titel: "Quest: Der Fundkatalog", untertitel: "Archivterrasse · Wortende, Endungen, gleich klingende Wörter",
    aufgaben: KATALOG, xp: 50,
    danach: "Tadellos. Die Quader auf der Terrasse stehen wieder gerade. Fehlt nur noch die Archivstele – sie bewacht das Tor zum Sanktum.",
  });
}

async function steleArchiv(welt) {
  if (!istErledigt("orthogon_katalog")) {
    await dialog("Archivstele", "Die Stele bleibt stumm. Kuratorin Nakamura kennt sich mit dem Archiv aus.");
    return;
  }
  const neu = await figurQuest(welt, {
    id: "orthogon_diktat2", sprecher: "Archivstele", bildId: null,
    frageText: "Die Archivstele beginnt zu sprechen. Mitschreiben?",
    ja: "Aufnahme starten",
    spaeter: "Die Stele verstummt wieder.",
    titel: "Diktat: Die Archivstele", untertitel: "Archivterrasse · alles gemischt",
    aufgaben: DIKTAT_ARCHIV, xp: 40,
  });
  if (neu) await dialog("Archivstele", "Die letzte Steinplatte versinkt im Boden. Von oben dringt ein Flackern herunter – das Sanktum ist offen.");
}

// Nebenquest: Restaurator Winkler und die Fugen (Getrennt- und Zusammenschreibung)
async function winkler(welt) {
  const B = bild("npc_winkler");
  if (istErledigt("orthogon_fugen")) {
    await dialog(WINKLER, "Jede Fuge sitzt. Wo etwas zusammengehört, steht es zusammen, und dazwischen ist Luft. Mehr verlange ich vom Leben gar nicht.", B);
    return;
  }
  await dialog(WINKLER, [
    "Jonas Winkler, Restaurierung. Ich setze zerbrochene Tafeln wieder zusammen.",
    "Bei Steinen ist die Fuge das Wichtigste. Bei Wörtern auch: „frei sprechen“ und „freisprechen“ trennt nur eine Lücke, aber dazwischen liegt ein ganzes Gerichtsverfahren.",
    "Die Erbauer haben ihre ältesten Tafeln ohne Lücken geschrieben. Und das Rauschen setzt seitdem Lücken, wo keine hingehören.",
  ], B);
  await figurQuest(welt, {
    id: "orthogon_fugen", sprecher: WINKLER, bildId: "npc_winkler",
    frageText: "Haben Sie einen Blick für Fugen? Dann bringen wir die Tafeln und meine Notizen in Ordnung.",
    ja: "Ja, ich helfe Ihnen",
    spaeter: "Der Mörtel muss sowieso noch trocknen. Kommen Sie wieder, wenn Sie Zeit haben.",
    titel: "Nebenquest: Die Fugen", untertitel: "Vorhof · Getrennt- und Zusammenschreibung",
    aufgaben: FUGEN, xp: 50,
    danach: "Saubere Fugen, alle miteinander. Wenn Sie einmal unsicher sind: Betonen Sie das Wort laut. Liegt der Ton nur vorn, gehört es meist zusammen.",
  });
}

async function obliquus(welt) {
  const B = bild("boss_obliquus");
  await welt.film?.("boss", { id: "obliquus" }); // erster Auftritt mit Kinobalken (grafik3d/szenen.js)
  const bereit = await frage(OBLIQUUS.name, "Vor der Normtafel dreht sich ein Wesen aus bunten Würfeln. Keiner davon steht gerade. Mit jeder Drehung flackert die Tafel. Wollen Sie es aufhalten?", ["Ja, aufhalten", "Noch nicht"], B);
  if (bereit !== 0) return;
  const sieg = await kampf({ ...OBLIQUUS, bild: B, quest: "orthogon_boss" }, OBLIQUUS.fragen);
  if (!sieg) return;
  erledigen("orthogon_boss");
  welt.aktualisieren();
  await welt.film?.("sieg", { id: "orthogon" }); // das Rauschen verfliegt, die Station meldet sich
  await belohnung({ xp: 160, grund: "Endgegner besiegt: Obliquus", fanfare: true });
  await dialog(LOT, [
    `LOT-4 rollt die Treppe herauf und vermisst die Trümmer. „Diese Würfel stammen nicht von hier. Sie tragen eine fremde Signatur. ${signaturVergleich(zustand, "orthogon") || "Ich habe sie gespeichert."}“`,
    "„Jemand will, dass Sprache ungenau wird. Nicht falsch genug, dass es auffällt. Nur ein bisschen schief. Überall.“",
    "„Ich empfehle, Kommandantin Vega zu informieren. Gerade, ohne Umwege.“",
  ], bild("npc_lot4"));
  const wahl = await frage(CASTELL, "Castell im Helmfunk: „Gut gemacht! Soll ich den Gleiter schicken? Er bringt Sie direkt zum Landeplatz.“", ["Ja, zum Landeplatz", "Ich bleibe noch"], bild("npc_castell"));
  if (wahl === 0) welt.reisen("orthogon", "landung");
}

export default {
  id: "orthogon",
  name: "Orthogon – Tempel der rechten Winkel",
  musik: "orthogon",
  raster: RASTER,
  spawns: { landung: [15, 86], saeulenhof: [25, 73], brunnenhof: [25, 53], archiv: [25, 35], sanktum: [25, 19] },
  // Alle Herzen verloren (Kippquader, Störsonden): Castells Leute bringen einen ins Lager
  aufwachen: {
    spawn: "landung", knopf: "Im Lager aufwachen ▸",
    text: "Dr. Castells Team hat dich ins Lager der Forschungsgruppe gebracht. Deine Herzen sind wieder voll.",
  },
  objekte: [
    {
      id: "shuttle", art: "objekt", name: "Shuttle", bild: "shuttle", x: 10, y: 87, breite: 2, hoehe: 2, aktion: shuttleBenutzen,
      hinweis: "Shuttle: Kurs wählen",
      marker: (z) => z.erledigt.orthogon_boss && !z.erledigt.orthogon_bericht,
    },
    {
      id: "castell", art: "npc", name: CASTELL, bild: "npc_castell", x: 30, y: 85, aktion: castell, wiederholen: { orthogon_inschrift: INSCHRIFT },
      hinweis: "Mit Dr. Castell sprechen",
      marker: (z) => !z.erledigt.orthogon_inschrift,
    },
    {
      id: "winkler", art: "npc", name: WINKLER, bild: "npc_winkler", x: 16, y: 81, aktion: winkler, wiederholen: { orthogon_fugen: FUGEN },
      hinweis: "Mit Restaurator Winkler sprechen",
      marker: (z) => !z.erledigt.orthogon_fugen && "neben",
    },
    {
      id: "lot4", art: "npc", name: LOT, bild: "npc_lot4", x: 20, y: 64, aktion: lot, wiederholen: { orthogon_saeulen: SAEULEN },
      hinweis: "Mit LOT-4 sprechen",
      marker: (z) => z.erledigt.orthogon_inschrift && !z.erledigt.orthogon_saeulen,
    },
    {
      id: "stele_bau", art: "objekt", name: "Bauinschrift", bild: "stele", farbe: "#c8402e", leucht: "#ffd890", x: 31, y: 63, aktion: steleBau, wiederholen: { orthogon_diktat1: DIKTAT_BAU },
      hinweis: "Bauinschrift anhören",
      marker: (z) => z.erledigt.orthogon_saeulen && !z.erledigt.orthogon_diktat1,
    },
    {
      id: "paulsen", art: "npc", name: PAULSEN, bild: "npc_paulsen", x: 22, y: 52, aktion: paulsen, wiederholen: { orthogon_wasser: WASSER },
      hinweis: "Mit Ingenieur Paulsen sprechen",
      marker: (z) => z.erledigt.orthogon_diktat1 && !z.erledigt.orthogon_wasser,
    },
    {
      id: "nakamura", art: "npc", name: NAKAMURA, bild: "npc_nakamura", x: 25, y: 29, aktion: nakamura, wiederholen: { orthogon_katalog: KATALOG },
      hinweis: "Mit Kuratorin Nakamura sprechen",
      marker: (z) => z.erledigt.orthogon_wasser && !z.erledigt.orthogon_katalog,
    },
    {
      id: "stele_archiv", art: "objekt", name: "Archivstele", bild: "stele", farbe: "#2b4aa6", leucht: "#9af0ff", x: 31, y: 29, aktion: steleArchiv, wiederholen: { orthogon_diktat2: DIKTAT_ARCHIV },
      hinweis: "Archivstele anhören",
      marker: (z) => z.erledigt.orthogon_katalog && !z.erledigt.orthogon_diktat2,
    },
    {
      id: "obliquus", art: "npc", name: OBLIQUUS.name, bild: "boss_obliquus", x: 25, y: 12, breite: 2, hoehe: 2, aktion: obliquus,
      hinweis: "Obliquus aufhalten",
      sichtbar: (z) => !z.erledigt.orthogon_boss,
      marker: (z) => z.erledigt.orthogon_diktat2 && !z.erledigt.orthogon_boss,
    },
    ...SCHIEF.map((s) => ({
      id: s.id, art: "objekt", name: "Bauteil", bild: s.bild, x: s.x, y: s.y, kipp: s.kipp,
      leuchtet: (z) => Boolean(z.erledigt[s.quest]),
    })),
    ...TREPPEN.map((t) => ({
      id: t.tor.id, art: "tor", name: "Tempeltor", x: t.tor.x, y: t.tor.y, breite: t.tor.breite,
      offen: (z) => Boolean(z.erledigt[TOR_NACH[t.tor.id]]),
    })),
  ],
};
