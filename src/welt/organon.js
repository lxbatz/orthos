// Organon: die Welt der Grammatik. Ein lebender Planet, ein Organismus aus Knochen, Muskeln, Nerven und einem Herz.
// Ein Parasit (Malformis) lässt überall Wucherungen mit falschen Formen wachsen. Jede gelöste Quest
// lässt eine Wucherung schrumpfen und öffnet die Membran zur nächsten Kammer.
// Grundriss: welt/organon_layout.js, 3D: grafik3d/organon3d.js, Aufgaben: inhalte/organon.js
//
// Weg durch den Organismus:
//   Atemhöhle (Haddad: Präpositionen und Kasus)
//   → Knochenhalle (Wilk: Deklination, Gelenk: feste Präpositionen)
//   → Muskelstränge (Carvalho: Konjugation, Reflexbogen: Tempus und Konjunktiv)
//   → Nervenbahnen (Berg: Kongruenz, Synapse: Bezug)
//   → Wirbelsäule (VITA: Satzbau, Signalknoten: Diktat) → Herzkammer (Malformis)

import { dialog, frage } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { bild } from "../ui/bilder.js";
import { kampf } from "../ui/kampf.js";
import { istErledigt, erledigen } from "../zustand.js";
import { RASTER, MEMBRANEN, WUCHER } from "./organon_layout.js";
import { PROBEN, KNOCHEN, GELENKE, MUSKEL, REFLEX, NERVEN, SYNAPSE, WIRBEL, DIKTAT_SIGNAL, MALFORMIS, ARTIKEL } from "../inhalte/organon.js";
import { bordcomputerBenutzen } from "../ui/bordcomputer.js";

const HADDAD = "Dr. Selma Haddad";
const WILK = "Dr. Tomasz Wilk";
const CARVALHO = "Ines Carvalho";
const BERG = "Dr. Linnea Berg";
const VITA = "VITA";
const OLSEN = "Praktikant Olsen";

/** Welche Quest öffnet welche Membran? */
const MEMBRAN_NACH = {
  membran_knochen: "organon_proben",
  membran_muskel: "organon_gelenke",
  membran_nerven: "organon_reflex",
  membran_wirbel: "organon_synapse",
  membran_herz: "organon_diktat",
};

/** Eine Quest mit Figur oder Objekt: fragen, Aufgaben, Belohnung, danach ein paar Sätze. */
async function figurQuest(welt, { id, sprecher, bildId, frageText, ja, spaeter, titel, untertitel, aufgaben, xp, danach }) {
  const B = bildId ? bild(bildId) : null;
  const geschafft = await questStarten({ sprecher, bild: B, frageText, ja, spaeter, folge: { id, titel, untertitel, aufgaben } });
  if (!geschafft) return false;
  const neu = !istErledigt(id);
  if (neu) {
    erledigen(id);
    welt.aktualisieren();
    await belohnung({ xp, grund: `${/^Nebenquest/.test(titel) ? "Nebenquest" : "Quest"} abgeschlossen: ${titel.replace(/^(Quest|Nebenquest|Diktat): /, "")}`, fanfare: true });
  }
  if (danach) await dialog(sprecher, danach, B);
  welt.aktualisieren();
  return neu;
}

/** Nach dem Sieg über den Endgegner sagen die Figuren etwas Neues. Liefert true, wenn sie gesprochen haben. */
async function nachDemSieg(name, text, B) {
  if (!istErledigt("organon_boss")) return false;
  const saetze = Array.isArray(text) ? text : [text];
  if (!istErledigt("organon_bericht")) saetze.push("Kommandantin Vega wartet auf Ihren Bericht. Das Shuttle steht hier in der Atemhöhle.");
  await dialog(name, saetze, B);
  return true;
}

async function haddad(welt) {
  const B = bild("npc_haddad");
  if (await nachDemSieg(HADDAD, "Hören Sie das? Der Herzschlag ist wieder gleichmäßig. Die Wucherungen bilden sich überall zurück.", B)) return;
  if (istErledigt("organon_proben")) {
    await dialog(HADDAD, istErledigt("organon_knochen")
      ? "Sie kommen gut voran. Je tiefer Sie gehen, desto stärker spüre ich den Parasiten. Seien Sie vorsichtig."
      : "Die Membran zur Knochenhalle ist offen. Dort arbeitet Dr. Wilk, unser Knochenspezialist. Er redet gern – lassen Sie ihn ruhig.", B);
    return;
  }
  await dialog(HADDAD, [
    "Willkommen auf Organon! Selma Haddad, Xenobiologin. Ich leite die Forschungsgruppe.",
    "Organon ist kein Planet, auf dem etwas lebt. Organon lebt selbst. Wir stehen gerade in einer seiner Atemhöhlen.",
    "Dieser Organismus wächst nach festen Regeln, fast wie eine Sprache: Knochen geben die Form vor, Muskeln bewegen, Nerven verbinden, die Wirbelsäule hält alles in der richtigen Reihenfolge.",
    "Seit ein paar Wochen wächst er falsch. Überall bilden sich Wucherungen, und jede trägt eine falsche Form. Da drüben: „wegen dem Sturm“. Der Organismus hat die Regeln vergessen.",
    "Und unsere eigenen Funksprüche sehen inzwischen genauso aus. Die Membranen in den Adern lassen nur korrekte Signale durch – mit unseren Protokollen kommen wir nicht einmal in die Knochenhalle.",
  ], B);
  await figurQuest(welt, {
    id: "organon_proben", sprecher: HADDAD, bildId: "npc_haddad",
    frageText: "Helfen Sie mir, meine Probenberichte zu korrigieren? Präpositionen und Kasus – da hat der Parasit am stärksten gewütet.",
    ja: "Ja, Berichte prüfen",
    spaeter: "In Ordnung. Ich bin hier im Lager.",
    titel: "Quest: Die Probenberichte", untertitel: "Atemhöhle · Präpositionen und Kasus",
    aufgaben: PROBEN, xp: 50,
    danach: [
      "Sehen Sie? Die Wucherungen hier schrumpfen schon. Und die Membran zur Knochenhalle hat sich geöffnet.",
      "Gehen Sie durch die Ader nach Norden. Dort wartet Dr. Wilk.",
    ],
  });
}

// Nebenquest im Lager: Praktikant Olsen und seine Berichte (ein und kein, Gr12)
async function olsen(welt) {
  const B = bild("npc_olsen");
  if (istErledigt("organon_artikel")) {
    if (await nachDemSieg(OLSEN, "Dr. Wilk hat meinen neuen Bericht gelesen und nur einen einzigen Satz angestrichen. Einen! Mit „-en“! Ich glaube, er war beeindruckt.", B)) return;
    await dialog(OLSEN, "Ich lese jetzt jeden Satz zweimal: einmal für den Inhalt, einmal für die Endungen. Wen oder was? Einen. Wem? Einem. Es funktioniert wirklich.", B);
    return;
  }
  await dialog(OLSEN, [
    "Oh, hallo! Mats Olsen, ich bin der Praktikant. Der neue. Der, dem Dr. Wilk gerade seine Berichte zurückgegeben hat. Alle.",
    "Er sagt, meine Sätze seien inhaltlich gut, aber „Der Praktikant schreibt ein Bericht“ sei kein Deutsch. Ich höre den Unterschied nicht einmal!",
    "Und seit Malformis an den Nerven nagt, wird alles noch schlimmer: Die Endungen springen in meinen Notizen einfach hin und her.",
  ], B);
  await figurQuest(welt, {
    id: "organon_artikel", sprecher: OLSEN, bildId: "npc_olsen",
    frageText: "Würden Sie meine Berichte mit mir durchgehen? Es geht immer um „ein“ und „kein“: einen, einem, eines, keinen, keinem …",
    ja: "Ja, Berichte durchgehen",
    spaeter: "Klar, kein Problem. Ich schreibe solange keinen … keine … ach, egal.",
    titel: "Nebenquest: Die Berichte des Praktikanten", untertitel: "Lager · ein und kein in allen Fällen",
    aufgaben: ARTIKEL, xp: 50,
    danach: [
      "Jetzt verstehe ich es: Ich muss „ein“ nur durch „der“ ersetzen. Den Bericht – einen Bericht. Dem Leser – einem Leser.",
      "Ich schreibe Dr. Wilk gleich einen neuen Bericht. Einen! Danke!",
    ],
  });
}

async function wilk(welt) {
  const B = bild("npc_wilk");
  if (await nachDemSieg(WILK, "Die Rippen wachsen wieder gerade, die Gelenke laufen rund. Ich habe heute einen ganzen Tag lang gemessen und keinen einzigen Fehler gefunden. Das ist mir in dreißig Jahren Forschung noch nie passiert.", B)) return;
  if (istErledigt("organon_knochen")) {
    await dialog(WILK, istErledigt("organon_gelenke")
      ? "Die Knochenhalle steht wieder gerade. Weiter nördlich liegen die Muskelstränge – dort arbeitet Ines Carvalho."
      : "Das große Gelenk an der Ostseite klemmt noch. Ein Gelenk verbindet zwei Knochen fest miteinander – wie manche Wörter ihre Präposition. Sehen Sie es sich an.", B);
    return;
  }
  await dialog(WILK, [
    "Tomasz Wilk, Osteologe. Ich untersuche das Skelett dieses Riesen. Sehen Sie sich diese Rippen an – jede so lang wie eine Raumfähre!",
    "Knochen sind das Gerüst. In der Sprache sind das die Endungen: der, des, dem, den. Ohne sie bricht jeder Satz zusammen.",
    "Der Parasit frisst genau diese Endungen. Aus „mit dem Patienten“ wird „mit dem Patient“, aus „eines neuen Geräts“ wird „einem neuen Gerät“. Mein ganzes Labortagebuch ist voll davon.",
  ], B);
  await figurQuest(welt, {
    id: "organon_knochen", sprecher: WILK, bildId: "npc_wilk",
    frageText: "Würden Sie mit mir das Labortagebuch durchgehen? Artikel, Adjektive und Nomen brauchen ihre richtigen Endungen.",
    ja: "Ja, Endungen prüfen",
    spaeter: "Gut, ich vermesse weiter. Diese Rippe hier läuft mir nicht weg.",
    titel: "Quest: Das Labortagebuch", untertitel: "Knochenhalle · Deklination",
    aufgaben: KNOCHEN, xp: 50,
    danach: "Hervorragend! Die Wucherung an der Westseite fällt in sich zusammen. Jetzt fehlt noch das große Gelenk an der Ostseite.",
  });
}

async function gelenk(welt) {
  if (!istErledigt("organon_knochen")) {
    await dialog("Kugelgelenk", "Ein riesiges Kugelgelenk. Es knirscht und klemmt bei jeder Bewegung. Dr. Wilk weiß sicher mehr darüber.");
    return;
  }
  const neu = await figurQuest(welt, {
    id: "organon_gelenke", sprecher: "Kugelgelenk", bildId: null,
    frageText: "Das Gelenk knirscht. Dr. Wilks Messgerät zeigt eine Liste von Wortverbindungen, die sich verhakt haben. Reparieren?",
    ja: "Gelenk reparieren",
    spaeter: "Das Gelenk knirscht weiter.",
    titel: "Quest: Das Kugelgelenk", untertitel: "Knochenhalle · feste Präpositionen",
    aufgaben: GELENKE, xp: 50,
  });
  if (neu) await dialog(WILK, "Wilk ruft aus der Mitte der Halle: „Es bewegt sich wieder! Und hören Sie das? Die Membran zu den Muskelsträngen öffnet sich.“", bild("npc_wilk"));
}

async function carvalho(welt) {
  const B = bild("npc_carvalho");
  if (await nachDemSieg(CARVALHO, "Die Muskelstränge ziehen sich wieder im Takt zusammen, ganz ohne Krampf. Meine Messkurven sehen aus wie im Lehrbuch. Danke – ohne Sie säße ich immer noch vor den Rohdaten.", B)) return;
  if (istErledigt("organon_muskel")) {
    await dialog(CARVALHO, istErledigt("organon_reflex")
      ? "Spüren Sie, wie die Fasern wieder im Takt ziehen? Die Nervenbahnen liegen hinter der nächsten Membran. Dr. Berg wartet dort."
      : "Der Reflexbogen am Ostrand reagiert noch falsch. Reiz und Reaktion, wenn und dann – da steckt die Zeitform drin. Sehen Sie es sich an.", B);
    return;
  }
  await dialog(CARVALHO, [
    "Ines Carvalho, Biomechanik. Hier läuft alles über Kraft und Bewegung.",
    "Muskeln sind wie Verben: Sie bringen den Satz in Bewegung. Und so wie ein Muskel weiß, wann er sich zusammenzieht, weiß ein Verb, wer handelt und wann. Das nennt man Konjugation.",
    "Der Parasit bringt die Formen durcheinander. In meinen Messberichten steht „er frägt“, „sie hat geschwört“, „helf mir“. Die Fasern verkrampfen bei jedem dieser Fehler.",
  ], B);
  await figurQuest(welt, {
    id: "organon_muskel", sprecher: CARVALHO, bildId: "npc_carvalho",
    frageText: "Helfen Sie mir, die Messberichte zu korrigieren? Starke und schwache Verben, Präteritum, Partizip und Imperativ.",
    ja: "Ja, Verben prüfen",
    spaeter: "Kein Problem. Ich messe weiter.",
    titel: "Quest: Die Messberichte", untertitel: "Muskelstränge · Konjugation",
    aufgaben: MUSKEL, xp: 50,
    danach: "Die Wucherung im Westen schrumpft! Jetzt noch der Reflexbogen am Ostrand der Kammer.",
  });
}

async function reflex(welt) {
  if (!istErledigt("organon_muskel")) {
    await dialog("Reflexbogen", "Ein Muskel zuckt, aber immer zur falschen Zeit. Ines Carvalho kennt sich mit diesen Strängen aus.");
    return;
  }
  const neu = await figurQuest(welt, {
    id: "organon_reflex", sprecher: "Reflexbogen", bildId: null,
    frageText: "Ein Signal läuft über den Nerv, der Muskel zuckt – aber zu spät oder zu früh. Die Steuerdaten sind voller falscher Zeitformen. Korrigieren?",
    ja: "Steuerdaten korrigieren",
    spaeter: "Der Muskel zuckt weiter aus dem Takt.",
    titel: "Quest: Der Reflexbogen", untertitel: "Muskelstränge · Tempus und Konjunktiv",
    aufgaben: REFLEX, xp: 50,
  });
  if (neu) await dialog(CARVALHO, "Carvalho jubelt: „Perfektes Timing! Die Membran zu den Nervenbahnen geht auf.“", bild("npc_carvalho"));
}

async function berg(welt) {
  const B = bild("npc_berg");
  if (await nachDemSieg(BERG, "Alle Signale kommen an, und jedes findet sein Ziel. Die Nervenbahnen leuchten heller als je zuvor. Wenn Sie mich fragen: Der Planet ist Ihnen dankbar – auf seine Weise.", B)) return;
  if (istErledigt("organon_nerven")) {
    await dialog(BERG, istErledigt("organon_synapse")
      ? "Die Signale fließen wieder. Hinter der nächsten Membran beginnt die Wirbelsäule. VITA, unsere Sanitätsdrohne, ist schon dort."
      : "Die große Synapse im Osten sendet ins Leere. Dort kommen Signale an, ohne dass klar ist, wofür sie stehen. Das ist ein Bezugsproblem.", B);
    return;
  }
  await dialog(BERG, [
    "Linnea Berg, Neurobiologie. Willkommen im Nervensystem.",
    "Ein Nerv funktioniert nur, wenn Sender und Empfänger zusammenpassen. Im Satz ist das genauso: Subjekt und Verb müssen übereinstimmen. Einzahl zu Einzahl, Mehrzahl zu Mehrzahl.",
    "Der Parasit stört genau diese Verbindungen. „Die Daten zeigt“, „eine Reihe von Proben wurden“ – die Signale kommen beim falschen Empfänger an.",
  ], B);
  await figurQuest(welt, {
    id: "organon_nerven", sprecher: BERG, bildId: "npc_berg",
    frageText: "Helfen Sie mir, die Signalprotokolle zu prüfen? Passen Subjekt und Verb zusammen?",
    ja: "Ja, Signale prüfen",
    spaeter: "Gut. Die Signale laufen ja nicht weg – nur falsch.",
    titel: "Quest: Die Signalprotokolle", untertitel: "Nervenbahnen · Kongruenz",
    aufgaben: NERVEN, xp: 50,
    danach: "Die Knoten leuchten wieder gleichmäßig. Bleibt die große Synapse im Osten.",
  });
}

async function synapse(welt) {
  if (!istErledigt("organon_nerven")) {
    await dialog("Synapse", "Funken springen über einen schmalen Spalt – aber sie landen nicht dort, wo sie hinsollen. Dr. Berg kann Ihnen das erklären.");
    return;
  }
  const neu = await figurQuest(welt, {
    id: "organon_synapse", sprecher: "Synapse", bildId: null,
    frageText: "Die Synapse sendet Pronomen, die auf nichts zeigen, und Relativsätze mit dem falschen Bezugswort. Verbindungen reparieren?",
    ja: "Verbindungen reparieren",
    spaeter: "Die Funken springen weiter ins Leere.",
    titel: "Quest: Die Synapse", untertitel: "Nervenbahnen · Bezug von Pronomen",
    aufgaben: SYNAPSE, xp: 50,
  });
  if (neu) await dialog(BERG, "Dr. Berg über Funk: „Jeder Funke trifft! Die Membran zur Wirbelsäule öffnet sich – VITA erwartet Sie.“", bild("npc_berg"));
}

async function vita(welt) {
  const B = bild("npc_vita");
  if (await nachDemSieg(VITA, "Statusbericht: Herzfrequenz stabil, Wirbelsäule ohne Befund, keine neuen Wucherungen. Prognose für den Patienten Organon: ausgezeichnet. Behandlung erfolgreich abgeschlossen.", B)) return;
  if (istErledigt("organon_wirbel")) {
    await dialog(VITA, istErledigt("organon_diktat")
      ? "Herzkammer zugänglich. Warnung: Dort befindet sich der Parasit. Puls des Patienten: unregelmäßig. Ich empfehle schnelles Handeln."
      : "Der Signalknoten am Nordende sendet eine Nachricht des Organismus. Sie muss fehlerfrei mitgeschrieben werden, dann öffnet sich die Membran zur Herzkammer.", B);
    return;
  }
  await dialog(VITA, [
    "Guten Tag. Ich bin VITA, Sanitätsdrohne der Forschungsgruppe. Patient: Organon. Größe: ein Planet. Diagnose: Parasitenbefall.",
    "Sie befinden sich in der Wirbelsäule. Sie hält den Körper aufrecht und jeden Wirbel an seinem Platz. Im Satz sorgt der Satzbau dafür: Jedes Glied hat seine Stelle, besonders das Verb.",
    "Mein Behandlungsprotokoll ist beschädigt. Verben stehen an der falschen Stelle, Sätze brechen mitten im Gedanken ab. Ich kann so nicht arbeiten.",
  ], B);
  await figurQuest(welt, {
    id: "organon_wirbel", sprecher: VITA, bildId: "npc_vita",
    frageText: "Würden Sie mein Behandlungsprotokoll korrigieren? Verbstellung, Satzklammer und vollständige Sätze.",
    ja: "Ja, Protokoll korrigieren",
    spaeter: "Verstanden. Ich überwache weiter die Vitalwerte.",
    titel: "Quest: Das Behandlungsprotokoll", untertitel: "Wirbelsäule · Satzbau",
    aufgaben: WIRBEL, xp: 50,
    danach: [
      "Protokoll korrekt. Wirbel ausgerichtet. Wucherung schrumpft.",
      "Der Signalknoten am Nordende sendet eine Nachricht des Organismus. Schreiben Sie sie mit – fehlerfrei. Dann öffnet sich die Herzkammer.",
    ],
  });
}

async function signalknoten(welt) {
  if (!istErledigt("organon_wirbel")) {
    await dialog("Signalknoten", "Ein leuchtender Knoten auf dem Rückenmark. Er sendet etwas, aber es klingt verzerrt. Vielleicht weiß VITA mehr.");
    return;
  }
  const neu = await figurQuest(welt, {
    id: "organon_diktat", sprecher: "Signalknoten", bildId: null,
    frageText: "Der Signalknoten pulsiert. Der Übersetzer der Forschungsgruppe kann seine Nachricht vorsprechen. Mitschreiben?",
    ja: "Aufnahme starten",
    spaeter: "Der Knoten pulsiert weiter.",
    titel: "Diktat: Das Nervensignal", untertitel: "Wirbelsäule · Endungen, Verbformen, Satzbau",
    aufgaben: DIKTAT_SIGNAL, xp: 40,
  });
  if (neu) await dialog("Signalknoten", "Ein tiefes Pochen geht durch die Wirbelsäule. Die Membran zur Herzkammer zieht sich zurück. Dahinter: ein unregelmäßiger, gequälter Herzschlag.");
}

async function malformis(welt) {
  const B = bild("boss_malformis");
  await welt.film?.("boss", { id: "malformis" }); // erster Auftritt mit Kinobalken (grafik3d/szenen.js)
  const bereit = await frage(MALFORMIS.name, "Vor dem Herz hängt eine Masse aus kranken Knollen. Ihre Fangarme stecken tief im Herzmuskel. Um sie herum kreisen falsche Formen. Wollen Sie den Parasiten lösen?", ["Ja, angreifen", "Noch nicht"], B);
  if (bereit !== 0) return;
  const sieg = await kampf({ ...MALFORMIS, bild: B, quest: "organon_boss" }, MALFORMIS.fragen);
  if (!sieg) return;
  erledigen("organon_boss");
  welt.aktualisieren();
  await welt.film?.("sieg", { id: "organon" }); // das Rauschen verfliegt, die Station meldet sich
  await belohnung({ xp: 180, grund: "Endgegner besiegt: Malformis", fanfare: true });
  await dialog(VITA, [
    "VITA schwebt heran und scannt die Reste. „Puls: 62, regelmäßig. Patient stabil.“",
    "„Der Parasit trägt eine fremde Signatur. Sie stimmt mit dem Rauschkern aus dem Kolonios-Gürtel und mit Obliquus von Orthogon überein.“",
    "„Jemand hat ihn hier eingepflanzt. Ich empfehle, Kommandantin Vega zu informieren.“",
  ], bild("npc_vita"));
  const wahl = await frage(HADDAD, "Haddad im Helmfunk: „Sie haben Organon gerettet! Soll VITA Sie zur Atemhöhle bringen? Dort steht das Shuttle.“", ["Ja, zur Atemhöhle", "Ich bleibe noch"], bild("npc_haddad"));
  if (wahl === 0) welt.reisen("organon", "landung");
}

async function shuttle(welt) {
  const wahl = await frage("Shuttle", "Das Shuttle ist startbereit. Zurück zur Station Orthos? Über den Bordcomputer des Shuttles erreichst du auch deine Crewakte und das Regelarchiv.", ["Zur Station fliegen", "🖥️ Bordcomputer", "Hierbleiben"]);
  if (wahl === 1) return bordcomputerBenutzen();
  if (wahl !== 0) return;
  welt.reisen("station", "schleuse");
}

export default {
  id: "organon",
  name: "Organon – der lebende Planet",
  musik: "organon",
  raster: RASTER,
  spawns: { landung: [21, 121], knochen: [30, 104], muskel: [30, 80], nerven: [32, 56], wirbel: [32, 39], herz: [32, 21] },
  // Alle Herzen verloren: VITA bringt einen zurück ins Lager
  aufwachen: {
    spawn: "landung", knopf: "Im Lager aufwachen ▸",
    text: "VITA hat dich ins Lager der Forschungsgruppe gebracht und versorgt. Deine Herzen sind wieder voll.",
  },
  objekte: [
    {
      id: "shuttle", art: "objekt", name: "Shuttle", bild: "shuttle", x: 16, y: 120, breite: 2, hoehe: 2, aktion: shuttle,
      hinweis: "Mit dem Shuttle zurückfliegen",
      marker: (z) => z.erledigt.organon_boss && !z.erledigt.organon_bericht,
    },
    {
      id: "haddad", art: "npc", name: HADDAD, bild: "npc_haddad", x: 31, y: 120, aktion: haddad, wiederholen: { organon_proben: PROBEN },
      hinweis: "Mit Dr. Haddad sprechen",
      marker: (z) => !z.erledigt.organon_proben,
    },
    {
      id: "olsen", art: "npc", name: OLSEN, bild: "npc_olsen", x: 26, y: 122, aktion: olsen, wiederholen: { organon_artikel: ARTIKEL },
      hinweis: "Mit Praktikant Olsen sprechen",
      marker: (z) => !z.erledigt.organon_artikel && "neben",
    },
    {
      id: "wilk", art: "npc", name: WILK, bild: "npc_wilk", x: 34, y: 99, aktion: wilk, wiederholen: { organon_knochen: KNOCHEN },
      hinweis: "Mit Dr. Wilk sprechen",
      marker: (z) => z.erledigt.organon_proben && !z.erledigt.organon_knochen,
    },
    {
      id: "gelenk", art: "objekt", name: "Kugelgelenk", bild: "gelenk", x: 40, y: 96, breite: 2, hoehe: 2, aktion: gelenk, wiederholen: { organon_gelenke: GELENKE },
      hinweis: "Das Kugelgelenk untersuchen",
      marker: (z) => z.erledigt.organon_knochen && !z.erledigt.organon_gelenke,
    },
    {
      id: "carvalho", art: "npc", name: CARVALHO, bild: "npc_carvalho", x: 23, y: 72, aktion: carvalho, wiederholen: { organon_muskel: MUSKEL },
      hinweis: "Mit Ines Carvalho sprechen",
      marker: (z) => z.erledigt.organon_gelenke && !z.erledigt.organon_muskel,
    },
    {
      id: "reflex", art: "objekt", name: "Reflexbogen", bild: "reflex", x: 29, y: 76, breite: 2, hoehe: 2, aktion: reflex, wiederholen: { organon_reflex: REFLEX },
      hinweis: "Den Reflexbogen untersuchen",
      marker: (z) => z.erledigt.organon_muskel && !z.erledigt.organon_reflex,
    },
    {
      id: "berg", art: "npc", name: BERG, bild: "npc_berg", x: 36, y: 47, aktion: berg, wiederholen: { organon_nerven: NERVEN },
      hinweis: "Mit Dr. Berg sprechen",
      marker: (z) => z.erledigt.organon_reflex && !z.erledigt.organon_nerven,
    },
    {
      id: "synapse", art: "objekt", name: "Synapse", bild: "synapse", x: 40, y: 51, breite: 2, hoehe: 2, aktion: synapse, wiederholen: { organon_synapse: SYNAPSE },
      hinweis: "Die Synapse untersuchen",
      marker: (z) => z.erledigt.organon_nerven && !z.erledigt.organon_synapse,
    },
    {
      id: "vita", art: "npc", name: VITA, bild: "npc_vita", x: 33, y: 38, aktion: vita, wiederholen: { organon_wirbel: WIRBEL },
      hinweis: "Mit VITA sprechen",
      marker: (z) => z.erledigt.organon_synapse && !z.erledigt.organon_wirbel,
    },
    {
      id: "signalknoten", art: "objekt", name: "Signalknoten", bild: "signalknoten", x: 32, y: 27, aktion: signalknoten, wiederholen: { organon_diktat: DIKTAT_SIGNAL },
      hinweis: "Den Signalknoten abhören",
      marker: (z) => z.erledigt.organon_wirbel && !z.erledigt.organon_diktat,
    },
    {
      id: "malformis", art: "npc", name: MALFORMIS.name, bild: "boss_malformis", x: 31, y: 15, breite: 2, hoehe: 2, aktion: malformis,
      hinweis: "Malformis angreifen",
      sichtbar: (z) => !z.erledigt.organon_boss,
      marker: (z) => z.erledigt.organon_diktat && !z.erledigt.organon_boss,
    },
    ...WUCHER.map((w) => ({
      id: w.id, art: "objekt", name: "Wucherung", bild: "wucher", x: w.x, y: w.y,
      leuchtet: (z) => Boolean(z.erledigt[w.quest]),
    })),
    ...MEMBRANEN.map((m) => ({
      id: m.id, art: "tor", name: "Membran", x: m.x, y: m.y, breite: m.breite,
      offen: (z) => Boolean(z.erledigt[MEMBRAN_NACH[m.id]]),
    })),
  ],
};
