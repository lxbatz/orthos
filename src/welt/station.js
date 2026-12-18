// Raumstation Orthos – Kommandodeck (Platzhalter für das Grundgerüst).
// Kommandantin Vega begrüßt die neue Crew und stellt den Crewausweis aus (Heldenpass).
// An der Funkkonsole und bei Funkoffizier Tarek gibt es je eine Beispiel-Quest.
// Nach dem ersten Einsatz öffnet das Sprachlabor: Nebenquests zu Wortarten, Satzgliedern, Tempus,
// Aktiv und Passiv, Modi und Redewiedergabe (blaue Marker).

import { dialog, frage } from "../ui/fenster.js";
import { questStarten } from "./quest.js";
import { belohnung } from "../ui/belohnung.js";
import { musik } from "../musik.js";
import { bild } from "../ui/bilder.js";
import { heldenpassFormular } from "../ui/heldenpass.js";
import { bordcomputerBenutzen } from "../ui/bordcomputer.js";
import { zustand, istErledigt, erledigen, heldSetzen, geben } from "../zustand.js";
import { FUNKSPRUCH, LOGBUCH } from "../inhalte/station.js";
import { WORTARTEN, SATZGLIEDER, TEMPUS, PASSIV, MODI, REDEWIEDERGABE, ADVERBIAL } from "../inhalte/sprachlabor.js";

const VEGA = "Kommandantin Vega";
const TAREK = "Funkoffizier Tarek";
const LIND = "Dr. Yara Lind";
const FALK = "Navigator Falk";
const BRANDT = "Chefingenieurin Brandt";
const OSEI = "Kommunikationsoffizierin Osei";
const DIALLO = "Logistikoffizier Diallo";

/** Die Nebenquests des Sprachlabors (Reihenfolge wie in der Aufgabenliste). */
export const LABOR_QUESTS = ["station_wortarten", "station_satzglieder", "station_tempus", "station_passiv", "station_modi", "station_redewiedergabe"];
const laborOffen = (z) => Boolean(z.erledigt.station_ende);
const laborFertig = (z) => LABOR_QUESTS.every((id) => z.erledigt[id]);

export const RASTER = [
  "##########FFFFFFFFFF##########",
  "#K..........................K#",
  "#K...L......................K#",
  "#............................#",
  "#.......................L....#",
  "#............................#",
  "#............................#",
  "#..KK....................KK..#",
  "#............................#",
  "#............................#",
  "#....L..................L....#",
  "#............................#",
  "#CC........................CC#",
  "#C..........................C#",
  "#............................#",
  "#............................#",
  "#C..........................C#",
  "#CC.........................C#",
  "#............................#",
  "##############################",
];

async function vega(welt) {
  const B = bild("npc_vega");
  if (!istErledigt("station_ausweis")) {
    await dialog(VEGA, [
      "Willkommen an Bord der Station Orthos. Ich bin Kommandantin Vega – und ich hätte Sie unter ruhigeren Umständen begrüßen wollen.",
      "Seit sechs Tagen liegt ein Rauschen über dem gesamten System. Was bei uns ankommt, ist verstümmelt: vertauschte Wörter, verschluckte Kommas, Sätze, die mitten im Gedanken abbrechen.",
      "Das klingt harmlos, ist es aber nicht. Ein falsch gesetztes Komma in einer Kursanweisung, und ein Frachter landet im Asteroidenfeld statt im Dock.",
      "Ich brauche also Leute, die Fehler nicht nur finden, sondern erklären können, warum es ein Fehler ist. Zuerst aber die Formalitäten: Ihr Crewausweis.",
    ], B);
    if (!zustand.held) {
      const neuerHeld = await heldenpassFormular();
      if (!neuerHeld) {
        await dialog(VEGA, "In Ordnung. Sehen Sie sich in Ruhe auf dem Deck um und melden Sie sich, wenn Sie so weit sind.", B);
        return;
      }
      heldSetzen(neuerHeld);
      geben("heldenpass");
    }
    erledigen("station_ausweis");
    welt.aktualisieren();
    await belohnung({ xp: 20, grund: "Willkommen in der Crew!" });
    await dialog(VEGA, [
      `Offiziell eingetragen. Willkommen in der Crew, ${zustand.held.name}.`,
      "Ihr erster Einsatz: An der Funkkonsole im Nordwesten hängt ein verrauschter Funkspruch in der Warteschleife. Außerdem kämpft Funkoffizier Tarek mit einem Logbuch, das das Rauschen ziemlich zerlegt hat.",
      "Ihre offenen Aufträge sehen Sie jederzeit mit Q.",
    ], B);
    return;
  }
  if (istErledigt("kolonios_boss")) {
    if (!istErledigt("kolonios_bericht")) {
      await dialog(VEGA, [
        "Ich habe Kades Meldung gelesen. Ein Rauschkern – mitten im Gürtel, und gebaut von niemandem, den wir kennen.",
        "Sie haben die Kolonie wieder auf Sendung gebracht. Okafors Schichtberichte kommen fehlerfrei an, Sorells Daten auch. Gute Arbeit.",
        "Aber wenn jemand diese Maschine absichtlich dort abgestellt hat, dann war sie nicht die einzige.",
      ], B);
      erledigen("kolonios_bericht");
      welt.aktualisieren();
      await belohnung({ xp: 30, grund: "Bericht erstattet: Der Kolonios-Gürtel" });
    }
    if (istErledigt("orthogon_boss")) {
      if (!istErledigt("orthogon_bericht")) {
        await dialog(VEGA, [
          "Castell hat mir alles geschickt. Die Normtafel ist stabil, und unsere Bordcomputer schreiben wieder fehlerfrei.",
          "Aber LOT-4 hat recht: Obliquus und der Rauschkern tragen dieselbe Signatur. Wer auch immer sie gebaut hat, will nicht, dass Sprache kaputtgeht. Nur, dass sie ungenau wird. Ein bisschen schief, überall.",
          "Ich lasse die Signale peilen. Bis dahin: Sehr gute Arbeit.",
          "Kommen Sie gleich noch einmal zu mir – die Peilung läuft schon.",
        ], B);
        erledigen("orthogon_bericht");
        welt.aktualisieren();
        await belohnung({ xp: 30, grund: "Bericht erstattet: Orthogon" });
        return;
      }
      await organonGespraech(welt, B);
      return;
    }
    if (!istErledigt("orthogon_auftrag")) {
      await dialog(VEGA, [
        "Sorell hat den Speicher des Rauschkerns ausgelesen. Darin war eine Liste mit Zielen. Das nächste heißt Orthogon.",
        "Orthogon ist ein Wüstenplanet am Rand unseres Systems. Dort steht ein Tempel, älter als jede Kolonie. Seine Erbauer haben auf einer Normtafel festgehalten, wie man richtig schreibt. Unsere Bordcomputer gleichen bis heute jedes Wort damit ab – daher hat die Station ihren Namen.",
        "Seit ein paar Tagen meldet die Forschungsgruppe von Dr. Castell, dass sich im Tempel Steine verschieben. Und in unseren Funksprüchen tauchen Rechtschreibfehler auf, die vorher keiner gemacht hat.",
        "Fliegen Sie hin. Das Shuttle ist bereit, die Schleuse kennen Sie.",
      ], B);
      erledigen("orthogon_auftrag");
      welt.aktualisieren();
      return;
    }
    await dialog(VEGA, "Orthogon wartet. Dr. Castell erwartet Sie im Lager vor dem Tempel.", B);
    return;
  }
  if (istErledigt("station_ende")) {
    await dialog(VEGA, "Das Shuttle wartet im Hangar – die Luftschleuse ist an der Südwand. Der Kolonios-Gürtel braucht Sie.", B);
    return;
  }
  if (istErledigt("station_funkspruch") && istErledigt("station_logbuch")) {
    await dialog(VEGA, [
      "Saubere Arbeit. Die ersten Nachrichten kommen wieder klar herein – zum ersten Mal seit Tagen.",
      "Aber das Rauschen kommt von draußen, nicht von uns. Die Peilung zeigt in den Kolonios-Gürtel – den Asteroidenring um den Gasriesen Kolonios.",
      "Dort arbeitet eine kleine Bergbaukolonie. Seit Tagen schickt sie nur noch Satzfetzen: Kommas fehlen, Anführungszeichen hängen in der Luft, aus Fragen werden Befehle.",
      "Das Shuttle steht im Hangar bereit, die Schleuse ist an der Südwand. Finden Sie heraus, was dort draußen sendet.",
    ], B);
    if (!istErledigt("station_ende")) { erledigen("station_ende"); welt.aktualisieren(); }
    return;
  }
  await dialog(VEGA, "Die Funkkonsole im Nordwesten und Tareks Logbuch warten noch. Je schneller die Verbindung steht, desto besser.", B);
}

/** Vega nach Orthogon: der Auftrag für Organon, danach weiter mit Echo. */
async function organonGespraech(welt, B) {
  if (!istErledigt("organon_auftrag")) {
    await dialog(VEGA, [
      "Die Peilung hat noch ein Ziel gefunden, bevor sie den Ursprung erreicht: Organon.",
      "Organon ist kein gewöhnlicher Planet. Er lebt. Ein einziger Organismus, so groß wie eine Welt – mit Knochen, Muskeln, Nerven und einem Herz. Die Xenobiologin Dr. Selma Haddad erforscht ihn mit einer kleinen Gruppe.",
      "Seit Wochen kommen Haddads Funksprüche seltsam an. Die Wörter stimmen, aber die Formen nicht: „wegen dem“, „er frägt“, „die Daten zeigt“. Diesmal trifft es die Grammatik – das Gerüst der Sprache.",
      "Ein Rat: Falls Sie das Sprachlabor bei Dr. Lind noch nicht kennen – dort erfahren Sie, wie Wortarten, Satzglieder und Zeitformen funktionieren. Auf Organon brauchen Sie das alles.",
      "Das Shuttle ist bereit. Die Schleuse ist an der Südwand.",
    ], B);
    erledigen("organon_auftrag");
    welt.aktualisieren();
    if (!istErledigt("echo_auftrag")) return;
  }
  // Ältere Spielstände, die Echo schon kennen, gehen direkt weiter
  if (istErledigt("echo_auftrag")) {
    await echoGespraech(welt, B);
    return;
  }
  if (istErledigt("organon_boss")) {
    if (!istErledigt("organon_bericht")) {
      await dialog(VEGA, [
        "Haddad hat sich gemeldet. Organons Herz schlägt wieder gleichmäßig, und die Wucherungen bilden sich zurück. Ihre Funksprüche kommen fehlerfrei an – zum ersten Mal seit Wochen.",
        "VITA hat mir die Daten des Parasiten geschickt. Rauschkern, Obliquus, Malformis: drei Welten, drei Störer, eine Signatur.",
        "Die Peilung ist fast fertig. Kommen Sie gleich noch einmal zu mir.",
      ], B);
      erledigen("organon_bericht");
      welt.aktualisieren();
      await belohnung({ xp: 30, grund: "Bericht erstattet: Organon" });
      return;
    }
    await echoGespraech(welt, B);
    return;
  }
  await dialog(VEGA, "Organon wartet. Dr. Haddad erwartet Sie in der Atemhöhle.", B);
}

/** Vega nach Organon: der Auftrag für Echo, danach der Abschluss. */
async function echoGespraech(welt, B) {
  if (istErledigt("echo_boss")) {
    if (istErledigt("echo_bericht")) {
      const wahl = await frage(VEGA, "Das System sendet wieder klar. Wenn Sie wollen, üben Sie im Sprachlabor weiter oder besuchen Sie die anderen Welten – die Crew dort freut sich.", [
        ...(welt.film ? ["🎬 Abspann noch einmal ansehen"] : []), "Bis später"], B);
      if (welt.film && wahl === 0) await welt.film("finale");
      return;
    }
    const name = zustand.held?.name ?? "Crewmitglied";
    await dialog(VEGA, [
      `Ich habe Ihren Bericht gelesen, ${name}. Selbst geschrieben, das merkt man. Jeder Satz sagt etwas.`,
      "Seit MEDIAN im Prüfmodus läuft, kommen alle Funksprüche fehlerfrei an. Die Kolonie im Gürtel sendet, Castell funkt aus dem Tempel, Haddad aus Organon, und Tarek hat zum ersten Mal seit Wochen ausgeschlafen.",
      "Und das Beste: Die Nachrichten klingen wieder nach den Menschen, die sie schreiben. Nicht alle gleich. Nicht durchschnittlich.",
      "Im Namen der ganzen Station: Danke. Sie haben sich diesen Orden verdient.",
    ], B);
    erledigen("echo_bericht");
    geben("orden");
    welt.aktualisieren();
    await belohnung({ xp: 50, grund: "Mission erfüllt: Funkstille beendet", fanfare: true });
    // 3D: das Finale mit Kinobalken – das Rauschen verstummt im ganzen System, dann der Abspann (grafik3d/finale.js)
    if (welt.film) await welt.film("finale");
    musik("intro"); // Die Station hellt sich auf: wieder die Musik vom Anfang („Enchanted Tiki 86“) – so schließt sich der Kreis
    await dialog("Orthos", [
      "Das Rauschen ist verstummt. Im Sprachsystem laufen die Funksprüche wieder klar und fehlerfrei zusammen.",
      "Auf der Station, im Kolonios-Gürtel, auf Orthogon, auf Organon und auf Echo warten noch Aufgaben, die du wiederholen kannst. Der Bordcomputer (Taste B) zeigt dir, wo deine Baustellen sind, und im Regelarchiv kannst du sie als Karteikarten üben.",
      "Danke fürs Spielen – und denk daran: Prüfen musst du selbst.",
    ]);
    return; // Die Musik vom Anfang bleibt: Nach dem Bericht ist sie die Musik der Station
  }
  if (!istErledigt("echo_auftrag")) {
    await dialog(VEGA, [
      "Die Peilung steht. Der Rauschkern, Obliquus und Malformis haben alle an denselben Ort gesendet: an Echo, den äußersten Mond des Ringplaneten.",
      "Auf Echo liegt das alte Funkarchiv des Systems. Es speichert seit dreihundert Jahren jede Nachricht. Eigentlich ist es seit Jahrzehnten unbemannt – aber dort unten rechnet etwas. Und zwar viel.",
      "Diesmal komme ich mit. LOT-4 auch, Castell hat ihn uns ausgeliehen.",
      "Ein Rat noch: Wenn Sie das Sprachlabor bei Dr. Lind noch nicht kennen – dort lernen Sie, wie Sprache gebaut ist. Das könnte auf Echo nützlich sein.",
      "Wenn Sie bereit sind: Die Schleuse ist an der Südwand.",
    ], B);
    erledigen("echo_auftrag");
    welt.aktualisieren();
    return;
  }
  await dialog(VEGA, "Echo wartet. Ich bin bereit, sobald Sie es sind – die Schleuse ist an der Südwand.", B);
}

async function schleuse(welt) {
  if (!istErledigt("station_ende")) {
    await dialog("Luftschleuse", "Zugang gesperrt. Für einen Shuttleflug ist eine Freigabe der Kommandantin nötig.");
    return;
  }
  if (istErledigt("orthogon_auftrag")) {
    const ziele = [
      ...(istErledigt("echo_auftrag") ? [["Zum Mond Echo", () => { if (!istErledigt("echo_start")) erledigen("echo_start"); welt.reisen("echo", "landung"); }]] : []),
      ...(istErledigt("organon_auftrag") ? [["Nach Organon", () => { if (!istErledigt("organon_start")) erledigen("organon_start"); welt.reisen("organon", "landung"); }]] : []),
      ["Nach Orthogon", () => { if (!istErledigt("orthogon_start")) erledigen("orthogon_start"); welt.reisen("orthogon", "landung"); }],
      ["In den Kolonios-Gürtel", () => welt.reisen("kolonios", "landung")],
    ];
    const ziel = await frage("Luftschleuse", "Shuttle startbereit. Wohin soll es gehen?", [...ziele.map(([t]) => t), "Noch nicht"]);
    ziele[ziel]?.[1]();
    return;
  }
  const wahl = await frage("Luftschleuse", "Shuttle startbereit. Kurs: Kolonios-Gürtel, Landeplatz auf dem Punkt-Asteroiden. Starten?", ["Starten", "Noch nicht"]);
  if (wahl !== 0) return;
  if (!istErledigt("kolonios_start")) erledigen("kolonios_start");
  welt.reisen("kolonios", "landung");
}

async function funkkonsole(welt) {
  const geschafft = await questStarten({
    sprecher: "Funkkonsole", bild: null,
    frageText: "📡 Eingehender Funkspruch – stark verrauscht. Willst du ihn reparieren?",
    ja: "Ja, Funkspruch reparieren",
    spaeter: "Der Funkspruch bleibt im Puffer. Sie können ihn später bearbeiten.",
    folge: { id: "station_funkspruch", titel: "Quest: Der erste Funkspruch", untertitel: "Kommandodeck · das oder dass", aufgaben: FUNKSPRUCH },
  });
  if (!geschafft) return;
  if (!istErledigt("station_funkspruch")) {
    erledigen("station_funkspruch");
    await belohnung({ xp: 40, grund: "Quest abgeschlossen: Der erste Funkspruch", fanfare: true });
  }
  welt.aktualisieren();
}

async function tarek(welt) {
  const B = bild("npc_tarek");
  if (!istErledigt("station_ausweis")) {
    await dialog(TAREK, "Neu hier? Dann melden Sie sich zuerst bei Kommandantin Vega. Ohne Ausweis lässt mich das System Ihnen nicht einmal einen Kaffee ausgeben.", B);
    return;
  }
  const geschafft = await questStarten({
    sprecher: TAREK, bild: B,
    frageText: "Das Rauschen hat mein Logbuch erwischt. Die Kommas stehen überall, nur nicht da, wo sie hingehören. Würden Sie die Einträge prüfen? Ich sehe inzwischen nur noch Punkte.",
    ja: "Ja, ich prüfe das Logbuch",
    spaeter: "Kein Stress. Das Logbuch läuft nicht weg – leider.",
    folge: { id: "station_logbuch", titel: "Quest: Das Logbuch", untertitel: "Kommandodeck · Komma beim Nebensatz", aufgaben: LOGBUCH },
  });
  if (!geschafft) return;
  if (!istErledigt("station_logbuch")) {
    erledigen("station_logbuch");
    await belohnung({ xp: 40, grund: "Quest abgeschlossen: Das Logbuch", fanfare: true });
  }
  await dialog(TAREK, "Danke. Jetzt ergeben die Einträge wieder Sinn – und ich muss mich nicht vor der Kommandantin rechtfertigen.", B);
  welt.aktualisieren();
}

// ---------- Sprachlabor (Nebenquests) ----------

async function laborGesperrt(sprecher, B) {
  await dialog(sprecher, "Melden Sie sich zuerst bei Kommandantin Vega. Wenn die ersten Funksprüche wieder ankommen, habe ich Zeit für Sie.", B);
}

/** Startet eine Nebenquest des Sprachlabors und vergibt beim ersten Mal die Belohnung. */
async function nebenquest(welt, { id, sprecher, bild: B, frageText, ja, spaeter, titel, untertitel, aufgaben, xp, danach }) {
  const geschafft = await questStarten({
    sprecher, bild: B, frageText, ja, spaeter,
    folge: { id, titel: `Nebenquest: ${titel}`, untertitel, aufgaben },
  });
  if (!geschafft) return false;
  if (!istErledigt(id)) {
    erledigen(id);
    await belohnung({ xp, grund: `Nebenquest abgeschlossen: ${titel}`, fanfare: true });
  }
  if (danach) await dialog(sprecher, danach, B);
  welt.aktualisieren();
  if (laborFertig(zustand) && !istErledigt("station_sprachlabor")) {
    await dialog(LIND, "Ich habe gesehen, dass Sie alle Aufträge im Sprachlabor erledigt haben. Kommen Sie bei mir vorbei – ich habe etwas für Sie.", bild("npc_lind"));
  }
  return true;
}

async function lind(welt) {
  const B = bild("npc_lind");
  if (!laborOffen(zustand)) return laborGesperrt(LIND, B);
  if (laborFertig(zustand) && !istErledigt("station_sprachlabor")) {
    await dialog(LIND, [
      "Wortarten, Satzglieder, Tempus, Passiv, Modi und die indirekte Rede – Sie haben das ganze Labor durchgearbeitet.",
      "Das Rauschen verdreht Sprache nicht zufällig. Es greift dort an, wo Regeln unsicher sind. Wer die Regeln kennt, ist schwerer zu stören.",
      "Nehmen Sie dieses Grammatikmodul. Es läuft im Hintergrund mit und fängt in Kämpfen einen Treffer ab.",
    ], B);
    erledigen("station_sprachlabor");
    geben("grammatikmodul");
    welt.aktualisieren();
    await belohnung({ xp: 50, grund: "Alle Aufträge im Sprachlabor erledigt" });
    return;
  }
  if (!istErledigt("station_wortarten")) {
    await dialog(LIND, [
      "Yara Lind, Sprachwissenschaft. Ich untersuche, wie das Rauschen arbeitet.",
      "Meine Vermutung: Es zerstört nicht wahllos. Es tauscht Wörter derselben Art aus, verschiebt Satzglieder, verbiegt Zeitformen. Um Fehler zu erkennen, muss man also wissen, wie Sprache gebaut ist.",
      "Die anderen hier helfen mit: Navigator Falk, Chefingenieurin Brandt und Kommunikationsoffizierin Osei. Und das Zeitarchiv an der Ostwand braucht auch jemanden.",
    ], B);
  }
  await nebenquest(welt, {
    id: "station_wortarten", sprecher: LIND, bild: B,
    frageText: "Mein Wortscanner sortiert jedes Wort nach seiner Wortart. Er braucht noch Trainingsdaten. Helfen Sie mir?",
    ja: "Ja, ich helfe beim Scanner", spaeter: "Der Scanner wartet. Er ist geduldiger als ich.",
    titel: "Der Wortscanner", untertitel: "Sprachlabor · Wortarten", aufgaben: WORTARTEN, xp: 40,
    danach: "Sehr gut. Der Scanner erkennt jetzt, ob „das“ ein Artikel oder ein Pronomen ist. Das kann längst nicht jedes Programm.",
  });
}

async function falk(welt) {
  const B = bild("npc_falk");
  if (!laborOffen(zustand)) return laborGesperrt(FALK, B);
  await nebenquest(welt, {
    id: "station_satzglieder", sprecher: FALK, bild: B,
    frageText: "Das Rauschen wirft in meinen Kursanweisungen die Satzglieder durcheinander. Der Navigationscomputer versteht nur noch die Hälfte. Prüfen Sie mit mir die Anweisungen?",
    ja: "Ja, Kursanweisungen prüfen", spaeter: "Gut, dann fliegen wir eben noch eine Runde im Kreis.",
    titel: "Die Kursanweisung", untertitel: "Sprachlabor · Satzglieder", aufgaben: SATZGLIEDER, xp: 40,
    danach: "Subjekt, Prädikat, Objekt, Adverbiale – jetzt weiß der Computer wieder, wer wohin fliegt.",
  });
}

async function zeitarchiv(welt) {
  if (!laborOffen(zustand)) {
    await dialog("Zeitarchiv", "Zugriff gesperrt. Freigabe durch das Sprachlabor erforderlich.");
    return;
  }
  await nebenquest(welt, {
    id: "station_tempus", sprecher: "Zeitarchiv", bild: null,
    frageText: "🗄️ Stationschronik: Zeitformen beschädigt. Datensätze reparieren?",
    ja: "Ja, Chronik reparieren", spaeter: "Die Chronik bleibt beschädigt. Die Vergangenheit läuft nicht weg.",
    titel: "Das Zeitarchiv", untertitel: "Sprachlabor · Tempus", aufgaben: TEMPUS, xp: 40,
  });
}

async function brandt(welt) {
  const B = bild("npc_brandt");
  if (!laborOffen(zustand)) return laborGesperrt(BRANDT, B);
  await nebenquest(welt, {
    id: "station_passiv", sprecher: BRANDT, bild: B,
    frageText: "In einer Wartungsanleitung ist egal, wer die Schraube anzieht – wichtig ist, dass sie angezogen wird. Darum schreiben wir im Passiv. Leider kann das Rauschen kein Passiv. Helfen Sie mir beim Umschreiben?",
    ja: "Ja, Anleitung umschreiben", spaeter: "Dann wird die Anleitung eben später umgeschrieben. Passiv, Sie verstehen.",
    titel: "Die Wartungsanleitung", untertitel: "Sprachlabor · Aktiv und Passiv", aufgaben: PASSIV, xp: 40,
    danach: "Saubere Arbeit. Die Ventile werden geprüft, die Filter werden gereinigt – und niemand muss raten, was zu tun ist.",
  });
}

async function osei(welt) {
  const B = bild("npc_osei");
  if (!laborOffen(zustand)) return laborGesperrt(OSEI, B);
  if (!istErledigt("station_modi")) {
    await nebenquest(welt, {
      id: "station_modi", sprecher: OSEI, bild: B,
      frageText: "Ich entscheide, welche Funksprüche als Tatsache, als Befehl oder als Möglichkeit rausgehen. Das Rauschen bringt die Modi durcheinander, und plötzlich klingt eine Bitte wie ein Befehl. Sortieren Sie mit mir?",
      ja: "Ja, Funksprüche sortieren", spaeter: "Gut. Wenn ich mehr Zeit hätte, würde ich es selbst machen.",
      titel: "Wirklichkeit oder Möglichkeit?", untertitel: "Sprachlabor · Indikativ, Imperativ, Konjunktiv II", aufgaben: MODI, xp: 40,
      danach: "Danke. Und jetzt kommt der schwierige Teil: Der Systemrat will einen Bericht über das, was die Kommandantin gesagt hat. Sprechen Sie mich wieder an, wenn Sie bereit sind.",
    });
    return;
  }
  await nebenquest(welt, {
    id: "station_redewiedergabe", sprecher: OSEI, bild: B,
    frageText: "Der Systemrat will wissen, was Kommandantin Vega gesagt hat. Ich darf ihre Worte nicht als Tatsachen hinstellen – ich muss sie wiedergeben. Das heißt: indirekte Rede, Konjunktiv I. Schreiben Sie den Bericht mit mir?",
    ja: "Ja, den Bericht schreiben", spaeter: "Der Rat wartet. Der Rat wartet immer.",
    titel: "Der Bericht an den Systemrat", untertitel: "Sprachlabor · Redewiedergabe mit Konjunktiv I", aufgaben: REDEWIEDERGABE, xp: 60,
    danach: [
      "Perfekt. Der Rat liest jetzt: Die Kommandantin sagt, die Station sei sicher – nicht: Die Station ist sicher.",
      "Klingt nach einem kleinen Unterschied. Ist es aber nicht. Wer fremde Worte als eigene Tatsachen ausgibt, verliert schnell das Vertrauen. In der Textanalyse übrigens genauso.",
    ],
  });
}

// Zusätzliche Nebenquest (nicht Teil der Sprachlabor-Belohnung): Logistikoffizier Diallo und der Einsatzplan
async function diallo(welt) {
  const B = bild("npc_diallo");
  if (!laborOffen(zustand)) return laborGesperrt(DIALLO, B);
  if (istErledigt("station_adverbial")) {
    await dialog(DIALLO, "Der Einsatzplan läuft wie ein Uhrwerk. Jeder weiß, wann, warum und wozu – und unter welcher Bedingung er besser im Bett bleibt.", B);
    return;
  }
  await nebenquest(welt, {
    id: "station_adverbial", sprecher: DIALLO, bild: B,
    frageText: "Amadou Diallo, Logistik. Ein Einsatzplan besteht eigentlich nur aus Nebensätzen: wann, warum, wozu, unter welcher Bedingung. Das Rauschen hat die Einleitewörter vertauscht – und jetzt steht da „obwohl“, wo „weil“ gemeint war. Helfen Sie mir beim Sortieren?",
    ja: "Ja, den Einsatzplan prüfen", spaeter: "Kein Problem. Sobald Sie Zeit haben, bin ich hier.",
    titel: "Der Einsatzplan", untertitel: "Station · Adverbialsätze: temporal, kausal, konditional, final, konzessiv, konsekutiv …", aufgaben: ADVERBIAL, xp: 50,
    danach: [
      "Hervorragend. Ein Plan, in dem „weil“ und „obwohl“ verwechselt werden, ist schlimmer als gar keiner.",
      "Übrigens: In Ihren Aufsätzen ist es genauso. Wer begründet, braucht „weil“ oder „da“; wer einräumt, braucht „obwohl“. Das richtige Einleitewort ist schon die halbe Argumentation.",
    ],
  });
}

export default {
  id: "station",
  name: "Station Orthos – Kommandodeck",
  // Nach dem Sieg über MEDIAN bis zum Bericht: „Observing the star“ (ende); danach feiert die Station mit der Musik vom Anfang (intro)
  musik: (z) => (z.erledigt.echo_bericht ? "intro" : z.erledigt.echo_boss ? "ende" : "station"),
  raster: RASTER,
  spawns: { start: [15, 16], schleuse: [15, 16] },
  objekte: [
    {
      id: "vega", art: "npc", name: VEGA, bild: "npc_vega", x: 15, y: 8, aktion: vega,
      hinweis: "Mit Kommandantin Vega sprechen",
      marker: (z) => !z.erledigt.station_ausweis || (z.erledigt.station_funkspruch && z.erledigt.station_logbuch && !z.erledigt.station_ende) || (z.erledigt.kolonios_boss && !z.erledigt.kolonios_bericht)
        || (z.erledigt.kolonios_bericht && !z.erledigt.orthogon_auftrag) || (z.erledigt.orthogon_boss && !z.erledigt.orthogon_bericht)
        || (z.erledigt.orthogon_bericht && !z.erledigt.organon_auftrag) || (z.erledigt.organon_boss && !z.erledigt.organon_bericht)
        || (z.erledigt.organon_bericht && !z.erledigt.echo_auftrag) || (z.erledigt.echo_boss && !z.erledigt.echo_bericht),
    },
    {
      id: "tarek", art: "npc", name: TAREK, bild: "npc_tarek", x: 22, y: 5, aktion: tarek, wiederholen: { station_logbuch: LOGBUCH },
      hinweis: "Mit Funkoffizier Tarek sprechen",
      marker: (z) => z.erledigt.station_ausweis && !z.erledigt.station_logbuch,
    },
    {
      id: "funkkonsole", art: "objekt", name: "Funkkonsole", bild: "funkkonsole", x: 4, y: 3, breite: 2, aktion: funkkonsole, wiederholen: { station_funkspruch: FUNKSPRUCH },
      hinweis: "Funkkonsole benutzen",
      marker: (z) => z.erledigt.station_ausweis && !z.erledigt.station_funkspruch,
    },
    {
      id: "schleuse", art: "objekt", name: "Luftschleuse", bild: "schleuse", x: 14, y: 18, breite: 2, aktion: schleuse,
      hinweis: "Zum Shuttle-Hangar",
      leuchtet: (z) => Boolean(z.erledigt.station_ende),
      marker: (z) => (z.erledigt.station_ende && !z.erledigt.kolonios_start) || (z.erledigt.orthogon_auftrag && !z.erledigt.orthogon_start)
        || (z.erledigt.organon_auftrag && !z.erledigt.organon_start) || (z.erledigt.echo_auftrag && !z.erledigt.echo_start),
    },
    // Sprachlabor: blaue Marker für Nebenquests
    {
      id: "lind", art: "npc", name: LIND, bild: "npc_lind", x: 6, y: 14, aktion: lind, wiederholen: { station_wortarten: WORTARTEN },
      hinweis: "Mit Dr. Lind sprechen",
      marker: (z) => laborOffen(z) && (!z.erledigt.station_wortarten || (laborFertig(z) && !z.erledigt.station_sprachlabor)) && "neben",
    },
    {
      id: "falk", art: "npc", name: FALK, bild: "npc_falk", x: 12, y: 2, aktion: falk, wiederholen: { station_satzglieder: SATZGLIEDER },
      hinweis: "Mit Navigator Falk sprechen",
      marker: (z) => laborOffen(z) && !z.erledigt.station_satzglieder && "neben",
    },
    {
      // Bordcomputer-Terminal: Crewakte, Status, Logbuch und Regelarchiv (dasselbe wie der Knopf oben)
      id: "bordcomputer", art: "objekt", name: "Bordcomputer", bild: "bordcomputer", x: 18, y: 2, aktion: () => bordcomputerBenutzen(),
      hinweis: "Bordcomputer öffnen",
    },
    {
      id: "zeitarchiv", art: "objekt", name: "Zeitarchiv", bild: "funkkonsole", x: 26, y: 13, breite: 2, aktion: zeitarchiv, wiederholen: { station_tempus: TEMPUS },
      hinweis: "Zeitarchiv öffnen",
      marker: (z) => laborOffen(z) && !z.erledigt.station_tempus && "neben",
    },
    {
      id: "brandt", art: "npc", name: BRANDT, bild: "npc_brandt", x: 23, y: 15, aktion: brandt, wiederholen: { station_passiv: PASSIV },
      hinweis: "Mit Chefingenieurin Brandt sprechen",
      marker: (z) => laborOffen(z) && !z.erledigt.station_passiv && "neben",
    },
    {
      id: "osei", art: "npc", name: OSEI, bild: "npc_osei", x: 9, y: 8, aktion: osei, wiederholen: { station_modi: MODI, station_redewiedergabe: REDEWIEDERGABE },
      hinweis: "Mit Kommunikationsoffizierin Osei sprechen",
      marker: (z) => laborOffen(z) && !z.erledigt.station_redewiedergabe && "neben",
    },
    {
      id: "diallo", art: "npc", name: DIALLO, bild: "npc_diallo", x: 19, y: 11, aktion: diallo, wiederholen: { station_adverbial: ADVERBIAL },
      hinweis: "Mit Logistikoffizier Diallo sprechen",
      marker: (z) => laborOffen(z) && !z.erledigt.station_adverbial && "neben",
    },
  ],
};
