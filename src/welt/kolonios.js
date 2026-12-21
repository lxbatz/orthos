// Der Kolonios-Gürtel: die Welt der Zeichensetzung.
// Begehbare Asteroiden in Form von Satzzeichen im Ring des Gasriesen Kolonios, verbunden durch Laserbrücken.
// Form und Raster: welt/kolonios_layout.js, 3D: grafik3d/kolonios3d.js, Aufgaben: inhalte/kolonios.js.
//
// Weg durch den Gürtel (jede gelöste Aufgabe schaltet die nächste Brücke frei):
//   Landeplatz (Moreno) → Komma (Okafor) → Punkt des Fragezeichens (Diktat) → Haken (Sorell)
//   → Doppelpunkt unten (Kade) → Doppelpunkt oben (Diktat) → Ausrufezeichen (Rauschkern)

import { dialog, frage } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { kampf } from "../ui/kampf.js";
import { istErledigt, erledigen } from "../zustand.js";
import { LAYOUT } from "./kolonios_layout.js";
import { LANDUNG, SCHICHT, DIKTAT_SONDE, LABOR, FUNK, DIKTAT_WARNUNG, RAUSCHKERN, INFINITIV } from "../inhalte/kolonios.js";
import { bordcomputerBenutzen } from "../ui/bordcomputer.js";

const MORENO = "Pilotin Moreno";
const OKAFOR = "Vorarbeiter Okafor";
const SORELL = "Dr. Sorell";
const KADE = "Funkerin Kade";
const ILVES = "Sicherheitschefin Ilves";

/** Welche Quest schaltet welche Brücke frei? */
const BRUECKE_NACH = {
  b_komma: "kolonios_landung",
  b_frage: "kolonios_schicht",
  b_haken: "kolonios_diktat1",
  b_doppel: "kolonios_labor",
  b_doppel2: "kolonios_funk",
  b_ausruf: "kolonios_diktat2",
};

/** Eine Quest mit Figur: fragen, Aufgaben, Belohnung, danach ein Satz zur Brücke. */
async function figurQuest(welt, { id, sprecher, bildId, frageText, ja, spaeter, titel, untertitel, aufgaben, xp, danach }) {
  const B = bild(bildId);
  const geschafft = await questStarten({ sprecher, bild: B, frageText, ja, spaeter, folge: { id, titel, untertitel, aufgaben } });
  if (!geschafft) return;
  if (!istErledigt(id)) {
    erledigen(id);
    welt.aktualisieren();
    await belohnung({ xp, grund: `${/^Nebenquest/.test(titel) ? "Nebenquest" : "Quest"} abgeschlossen: ${titel.replace(/^(Neben)?[Qq]uest: /, "")}`, fanfare: true });
  }
  if (danach) await dialog(sprecher, danach, B);
  welt.aktualisieren();
}

/** Nach dem Sieg über den Endgegner sagen die Figuren etwas Neues. Liefert true, wenn sie gesprochen haben. */
async function nachDemSieg(name, text, B) {
  if (!istErledigt("kolonios_boss")) return false;
  const saetze = Array.isArray(text) ? text : [text];
  if (!istErledigt("kolonios_bericht")) saetze.push("Kommandantin Vega wartet auf Ihren Bericht. Das Shuttle steht auf dem Landeplatz.");
  await dialog(name, saetze, B);
  return true;
}

async function moreno(welt) {
  const B = bild("npc_moreno");
  if (await nachDemSieg(MORENO, "Seit der Rauschkern aus ist, landet hier alles sauber – sogar die Erzfrachter, die sonst dreimal anfliegen mussten. Sie haben dem Gürtel seine Stimme zurückgegeben.", B)) return;
  if (istErledigt("kolonios_landung")) {
    await dialog(MORENO, "Die Brücke zum Komma-Asteroiden steht. Okafor wartet drüben auf Sie – er ist ruppig, aber er meint es nicht so.", B);
    return;
  }
  await dialog(MORENO, [
    "Willkommen auf dem Punkt. Ilka Moreno, ich halte hier den Landeplatz zusammen – mehr oder weniger.",
    "Sie haben es selbst gehört: Der Funkverkehr beim Anflug war ein einziges Durcheinander. Bei uns weiß niemand mehr, ob ein Satz eine Frage, eine Meldung oder ein Befehl ist.",
    "Die Laserbrücken zu den anderen Asteroiden laufen über dasselbe Funknetz. Solange die Protokolle fehlerhaft sind, bleiben sie aus.",
  ], B);
  await figurQuest(welt, {
    id: "kolonios_landung", sprecher: MORENO, bildId: "npc_moreno",
    frageText: "Helfen Sie mir, das Landeprotokoll und die Frachtliste zu reparieren? Dann bekomme ich die erste Brücke wieder hoch.",
    ja: "Ja, Protokoll reparieren",
    spaeter: "Gut. Aber lassen Sie sich nicht zu viel Zeit – hier draußen wird es schnell kalt.",
    titel: "Quest: Die Landefreigabe", untertitel: "Landeplatz · Satzschlusszeichen und Abkürzungen",
    aufgaben: LANDUNG, xp: 50,
    danach: "Hören Sie das Summen? Die Brücke nach Norden ist wieder aktiv. Auf dem Komma-Asteroiden finden Sie Vorarbeiter Okafor.",
  });
}

async function okafor(welt) {
  const B = bild("npc_okafor");
  if (await nachDemSieg(OKAFOR, "Ich sage das nur einmal, also hören Sie gut zu: gute Arbeit. Meine Schicht schreibt ihre Berichte wieder so, dass man sie versteht. Sogar die Kommas sitzen.", B)) return;
  if (istErledigt("kolonios_schicht")) {
    await dialog(OKAFOR, "Die Brücke nach Westen ist frei. Auf dem Punkt des Fragezeichens steht ein Terminal mit Sorells Sprachprotokoll – das System lässt Sie erst weiter, wenn es sauber abgeschrieben ist.", B);
    return;
  }
  await dialog(OKAFOR, [
    "Sie sind also die Verstärkung von der Station. Bram Okafor, ich leite die Förderschicht.",
    "Seit das Rauschen da ist, sind meine Schichtberichte unlesbar. Die Zentrale schickt sie zurück, weil die Kommas fehlen – und ohne Bericht keine Ersatzteile.",
  ], B);
  await figurQuest(welt, {
    id: "kolonios_schicht", sprecher: OKAFOR, bildId: "npc_okafor",
    frageText: "Gehen Sie den Bericht mit mir durch? Aufzählungen, Hauptsätze, Nebensätze – Sie kennen das.",
    ja: "Ja, Bericht prüfen",
    spaeter: "Dann schreibe ich eben noch eine Weile ohne Kommas. Die Zentrale wird begeistert sein.",
    titel: "Quest: Der Schichtbericht", untertitel: "Komma-Asteroid · Aufzählung, Satzreihe, Gegensatz, Nebensatz",
    aufgaben: SCHICHT, xp: 50,
    danach: "Der Bericht ist raus, die Brücke nach Westen ist frei. Dr. Sorell forscht auf dem Fragezeichen. Fragen Sie sie, was die Kristalle mit dem Rauschen zu tun haben.",
  });
}

// Nebenquest: Sicherheitschefin Ilves auf dem Schweif des Komma-Asteroiden (Infinitivgruppen, Z7)
async function ilves(welt) {
  const B = bild("npc_ilves");
  if (istErledigt("kolonios_infinitiv")) {
    if (await nachDemSieg(ILVES, "Seit der Rauschkern aus ist, liest jeder im Schacht die Sicherheitsordnung so, wie sie gemeint ist. Kein einziger Unfall diese Woche – das hatten wir lange nicht.", B)) return;
    await dialog(ILVES, "Die Sicherheitsordnung hängt wieder an jedem Schachteingang. Und jedes Komma steht da, wo es hingehört – vor dem „um“, nicht dahinter.", B);
    return;
  }
  await dialog(ILVES, [
    "Halt, nicht weiter ohne Helm! … Ach, Sie sind die Verstärkung von der Station. Runa Ilves, ich bin hier für die Sicherheit zuständig.",
    "Das Rauschen hat meine Sicherheitsordnung zerlegt. Ausgerechnet die Kommas vor „um“, „ohne“ und „statt“ fehlen – und die Leute lesen die Regeln jetzt, wie es ihnen passt.",
    "Gestern stand am Schacht: „Es ist verboten ohne Helm einzufahren um Zeit zu sparen.“ Was davon ist jetzt verboten – das Einfahren oder das Zeitsparen?",
  ], B);
  await figurQuest(welt, {
    id: "kolonios_infinitiv", sprecher: ILVES, bildId: "npc_ilves",
    frageText: "Bringen Sie die Kommas in meiner Sicherheitsordnung wieder in Ordnung? Es geht um Infinitivgruppen mit „zu“ – die werden ständig vergessen.",
    ja: "Ja, Sicherheitsordnung prüfen",
    spaeter: "Gut. Aber fahren Sie bis dahin nicht ohne Helm ein.",
    titel: "Nebenquest: Die Sicherheitsordnung", untertitel: "Schweif des Komma-Asteroiden · Infinitivgruppen mit zu",
    aufgaben: INFINITIV, xp: 50,
    danach: "Ausgezeichnet. Merken Sie sich: Eine Infinitivgruppe trennt man immer ab – ob mit „um“, „ohne“ oder „statt“, nach einem Nomen, einem Hinweiswort oder einem Verb. Nur wo „zu“ fest zum Prädikat gehört, bleibt es ohne Komma: Sie brauchen nicht zu warten.",
  });
}

async function terminalSonde(welt) {
  if (istErledigt("kolonios_diktat1")) {
    await dialog("Datenterminal", "Protokoll gespeichert. Die Brücke zum Haken des Fragezeichens ist aktiv.");
    return;
  }
  const geschafft = await questStarten({
    sprecher: "Datenterminal", bild: null,
    frageText: "🔒 Zugang zum Forschungsposten gesperrt. Das letzte Sprachprotokoll ist beschädigt. Bitte neu erfassen.",
    ja: "Protokoll erfassen (Diktat)",
    spaeter: "Terminal im Wartezustand.",
    folge: { id: "kolonios_diktat1", titel: "Diktat: Das Sprachprotokoll", untertitel: "Fragezeichen · mehrere Nebensätze", aufgaben: DIKTAT_SONDE },
  });
  if (!geschafft) return;
  if (!istErledigt("kolonios_diktat1")) {
    erledigen("kolonios_diktat1");
    welt.aktualisieren();
    await belohnung({ xp: 40, grund: "Diktat abgeschlossen: Das Sprachprotokoll", fanfare: true });
  }
  welt.aktualisieren();
}

async function sorell(welt) {
  const B = bild("npc_sorell");
  if (await nachDemSieg(SORELL, "Ich untersuche noch die Reste des Rauschkerns. Kein Hersteller aus dem Sprachsystem, keine Seriennummer. Wer ihn gebaut hat, wollte nicht gefunden werden. Aber dank Ihnen sind meine Messprotokolle wieder lesbar.", B)) return;
  if (istErledigt("kolonios_labor")) {
    await dialog(SORELL, "Die Brücke zum Doppelpunkt ist offen. Funkerin Kade sitzt dort an der Relaisstation. Wenn jemand weiß, woher das Signal kommt, dann sie.", B);
    return;
  }
  await dialog(SORELL, [
    "Sie haben mein Protokoll abgeschrieben? Dann kennen Sie die Werte schon. Erschreckend, nicht wahr?",
    "Die Kristalle im Gürtel schwingen im Takt des Rauschens. Irgendetwas regt sie an – und zwar von außen, nicht aus dem Gestein selbst.",
    "Mein Messprotokoll muss heute noch an die Station. Leider sieht es aus, als hätte jemand die Kommas mit einem Staubsauger entfernt.",
  ], B);
  await figurQuest(welt, {
    id: "kolonios_labor", sprecher: SORELL, bildId: "npc_sorell",
    frageText: "Würden Sie das Protokoll mit mir korrigieren? Es geht um Infinitivgruppen, Einschübe und Vergleiche.",
    ja: "Ja, Protokoll korrigieren",
    spaeter: "Natürlich. Die Kristalle laufen nicht weg – im Gegensatz zu meiner Geduld.",
    titel: "Quest: Das Messprotokoll", untertitel: "Fragezeichen · Infinitivgruppen, Einschübe, Vergleiche",
    aufgaben: LABOR, xp: 50,
    danach: "Ausgezeichnet. Ich habe die Brücke zum Doppelpunkt freigegeben. Kade hat Funkmitschnitte, die Sie sich ansehen sollten.",
  });
}

async function kade(welt) {
  const B = bild("npc_kade");
  if (await nachDemSieg(KADE, "Hören Sie das? Nichts. Kein Rauschen, kein Knistern – nur klare Funksprüche. Zum ersten Mal seit Wochen kann ich die Kopfhörer absetzen, ohne dass mir der Kopf brummt.", B)) return;
  if (istErledigt("kolonios_funk")) {
    await dialog(KADE, "Die Brücke zum oberen Punkt steht. Im Funkarchiv dort liegt die letzte Nachricht vom Ausrufezeichen. Hören Sie genau hin.", B);
    return;
  }
  await dialog(KADE, [
    "Kade, Funk und Relais. Sie sind die Person, die Okafors Berichte gerettet hat? Respekt.",
    "Ich habe alles mitgeschnitten, was in den letzten Tagen über den Äther ging. Das Problem: Das Rauschen hat die wörtliche Rede zerlegt. Ich weiß nicht mehr, wer was gesagt hat.",
  ], B);
  await figurQuest(welt, {
    id: "kolonios_funk", sprecher: KADE, bildId: "npc_kade",
    frageText: "Helfen Sie mir, die Mitschnitte zu ordnen? Doppelpunkte, Anführungszeichen, Kommas.",
    ja: "Ja, Mitschnitte ordnen",
    spaeter: "In Ordnung. Ich lasse die Aufnahmen so lange in der Schleife laufen.",
    titel: "Quest: Der Funkmitschnitt", untertitel: "Doppelpunkt · wörtliche Rede, Doppelpunkt, Anrede",
    aufgaben: FUNK, xp: 50,
    danach: "Jetzt passt alles zusammen. Die Brücke zum oberen Punkt ist frei – dort steht das Funkarchiv.",
  });
}

async function terminalWarnung(welt) {
  if (istErledigt("kolonios_diktat2")) {
    await dialog("Funkarchiv", "Aufnahme gesichert. Brücke zum Ausrufezeichen aktiv. Warnung: starke Störquelle voraus.");
    return;
  }
  const geschafft = await questStarten({
    sprecher: "Funkarchiv", bild: null,
    frageText: "📼 Letzte Aufnahme vom Ausrufezeichen. Textfassung fehlt. Aufnahme abspielen und erfassen?",
    ja: "Aufnahme erfassen (Diktat)",
    spaeter: "Archiv im Wartezustand.",
    folge: { id: "kolonios_diktat2", titel: "Diktat: Die Warnung", untertitel: "Doppelpunkt · wörtliche Rede", aufgaben: DIKTAT_WARNUNG },
  });
  if (!geschafft) return;
  if (!istErledigt("kolonios_diktat2")) {
    erledigen("kolonios_diktat2");
    welt.aktualisieren();
    await belohnung({ xp: 40, grund: "Diktat abgeschlossen: Die Warnung", fanfare: true });
  }
  await dialog(KADE, "Kades Stimme im Helmfunk: „Ich sehe die Störquelle auf meinem Schirm. Sie sitzt ganz oben auf dem Ausrufezeichen. Seien Sie vorsichtig.“", bild("npc_kade"));
  welt.aktualisieren();
}

async function rauschkern(welt) {
  const B = bild("boss_rauschkern");
  await welt.film?.("boss", { id: "rauschkern" }); // erster Auftritt mit Kinobalken (grafik3d/szenen.js)
  const bereit = await frage(RAUSCHKERN.name, "Eine Maschine, halb so groß wie ein Shuttle. Ihre Ringe drehen sich, aus dem Kern dringt ein Rauschen, das alle Satzzeichen frisst. Wollen Sie sie abschalten?", ["Ja, abschalten", "Noch nicht"], B);
  if (bereit !== 0) return;
  const sieg = await kampf({ ...RAUSCHKERN, bild: B, quest: "kolonios_boss" }, RAUSCHKERN.fragen);
  if (!sieg) return;
  erledigen("kolonios_boss");
  welt.aktualisieren();
  await welt.film?.("sieg", { id: "kolonios" }); // das Rauschen verfliegt, die Station meldet sich
  await belohnung({ xp: 150, grund: "Endgegner besiegt: Der Rauschkern", fanfare: true });
  await dialog(KADE, [
    "Kade im Helmfunk: „Alle Kanäle klar! Okafor flucht schon wieder in ganzen Sätzen.“",
    "„Aber eins gefällt mir nicht: Der Rauschkern war nicht von hier. Sorell sagt, die Bauweise passt zu keiner Kolonie im System. Jemand hat ihn hergebracht.“",
    "„Fliegen Sie zurück zur Station und erstatten Sie Kommandantin Vega Bericht.“",
  ], bild("npc_kade"));
}

async function shuttle(welt) {
  const wahl = await frage("Shuttle", "Das Shuttle ist startbereit. Zurück zur Station Orthos? Über den Bordcomputer des Shuttles erreichst du auch deine Crewakte und das Regelarchiv.", ["Zur Station fliegen", "🖥️ Bordcomputer", "Hierbleiben"]);
  if (wahl === 1) return bordcomputerBenutzen();
  if (wahl !== 0) return;
  welt.reisen("station", "schleuse");
}

export default {
  id: "kolonios",
  name: "Kolonios-Gürtel",
  musik: "kolonios",
  raster: LAYOUT.raster,
  spawns: { landung: [31, 74], fragezeichen: [12, 49], doppelpunkt: [51, 49], ausruf: [32, 28] },
  // Alle Herzen verloren (Störsonden, Kommafresser): Moreno holt einen zum Landeplatz zurück
  aufwachen: {
    spawn: "landung", knopf: "Am Landeplatz aufwachen ▸",
    text: "Pilotin Moreno hat dich mit dem Schlepper zum Landeplatz zurückgebracht. Deine Herzen sind wieder voll.",
  },
  objekte: [
    {
      id: "shuttle", art: "objekt", name: "Shuttle", bild: "shuttle", x: 33, y: 71, breite: 2, hoehe: 2, aktion: shuttle,
      hinweis: "Mit dem Shuttle zurückfliegen",
      marker: (z) => z.erledigt.kolonios_boss && !z.erledigt.kolonios_bericht,
    },
    {
      id: "moreno", art: "npc", name: MORENO, bild: "npc_moreno", x: 28, y: 71, aktion: moreno, wiederholen: { kolonios_landung: LANDUNG },
      hinweis: "Mit Pilotin Moreno sprechen",
      marker: (z) => !z.erledigt.kolonios_landung,
    },
    {
      id: "okafor", art: "npc", name: OKAFOR, bild: "npc_okafor", x: 34, y: 50, aktion: okafor, wiederholen: { kolonios_schicht: SCHICHT },
      hinweis: "Mit Vorarbeiter Okafor sprechen",
      marker: (z) => z.erledigt.kolonios_landung && !z.erledigt.kolonios_schicht,
    },
    {
      id: "ilves", art: "npc", name: ILVES, bild: "npc_ilves", x: 36, y: 54, aktion: ilves, wiederholen: { kolonios_infinitiv: INFINITIV },
      hinweis: "Mit Sicherheitschefin Ilves sprechen",
      marker: (z) => z.erledigt.kolonios_landung && !z.erledigt.kolonios_infinitiv && "neben",
    },
    {
      id: "terminal_sonde", art: "objekt", name: "Datenterminal", bild: "terminal", zeichen: "?", farbe: "#b48aff", x: 9, y: 51, aktion: terminalSonde, wiederholen: { kolonios_diktat1: DIKTAT_SONDE },
      hinweis: "Datenterminal benutzen",
      marker: (z) => z.erledigt.kolonios_schicht && !z.erledigt.kolonios_diktat1,
    },
    {
      id: "sorell", art: "npc", name: SORELL, bild: "npc_sorell", x: 12, y: 24, aktion: sorell, wiederholen: { kolonios_labor: LABOR },
      hinweis: "Mit Dr. Sorell sprechen",
      marker: (z) => z.erledigt.kolonios_diktat1 && !z.erledigt.kolonios_labor,
    },
    {
      id: "kade", art: "npc", name: KADE, bild: "npc_kade", x: 54, y: 49, aktion: kade, wiederholen: { kolonios_funk: FUNK },
      hinweis: "Mit Funkerin Kade sprechen",
      marker: (z) => z.erledigt.kolonios_labor && !z.erledigt.kolonios_funk,
    },
    {
      id: "terminal_warnung", art: "objekt", name: "Funkarchiv", bild: "terminal", zeichen: ":", farbe: "#7aff9a", x: 54, y: 32, aktion: terminalWarnung, wiederholen: { kolonios_diktat2: DIKTAT_WARNUNG },
      hinweis: "Funkarchiv benutzen",
      marker: (z) => z.erledigt.kolonios_funk && !z.erledigt.kolonios_diktat2,
    },
    {
      id: "rauschkern", art: "npc", name: RAUSCHKERN.name, bild: "boss_rauschkern", x: 31, y: 8, breite: 2, hoehe: 2, aktion: rauschkern,
      hinweis: "Den Rauschkern abschalten",
      sichtbar: (z) => !z.erledigt.kolonios_boss,
      marker: (z) => z.erledigt.kolonios_diktat2 && !z.erledigt.kolonios_boss,
    },
    ...LAYOUT.bruecken.map((b) => ({
      id: b.id, art: "bruecke", name: "Laserbrücke", x: b.x, y: b.y, breite: b.breite, hoehe: b.hoehe,
      offen: (z) => Boolean(z.erledigt[BRUECKE_NACH[b.id]]),
    })),
  ],
};
