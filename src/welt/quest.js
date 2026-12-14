// Gemeinsamer Ablauf beim Start einer Quest:
// Die Figur fragt, ob man jetzt helfen will („Später“ ist immer möglich),
// dann folgen die Aufgaben. Bricht man ab, wird nichts gespeichert.

import { dialog, frage } from "../ui/fenster.js";
import { aufgabenFolge } from "../ui/aufgaben.js";
import { bild } from "../ui/bilder.js";
import { QUESTS } from "../inhalte/quests.js";
import { zustand } from "../zustand.js";

// Quests, die während der laufenden Interaktion schon angeboten wurden (dann fragt wiederholungAnbieten nicht noch einmal)
const angeboten = new Set();
export function angeboteVergessen() { angeboten.clear(); }

/**
 * sprecher, bild:  wer fragt
 * frageText, ja:   die Frage vor dem Start und der Text für „Ja“
 * spaeter:         was die Figur sagt, wenn man später wiederkommen will
 * folge:           Daten für aufgabenFolge ({ titel, untertitel, aufgaben })
 * Liefert true, wenn alle Aufgaben gelöst wurden.
 */
export async function questStarten({ sprecher, bild, frageText, ja, spaeter, folge }) {
  if (folge?.id) angeboten.add(folge.id);
  const antwort = await frage(sprecher, frageText, [ja, "Später"], bild);
  if (antwort !== 0) {
    await dialog(sprecher, spaeter, bild);
    return false;
  }
  const ergebnis = await aufgabenFolge(folge);
  if (ergebnis.abgebrochen) {
    await dialog(sprecher, spaeter, bild);
    return false;
  }
  return true;
}

/**
 * Nach dem Gespräch mit einer Figur (oder einem Terminal), deren Quests schon gelöst sind: freiwillig wiederholen.
 * def: Objekt aus der Karte mit  wiederholen: { questId: aufgaben }.  ids: Quests, die schon vor dem Gespräch gelöst waren.
 * Keine XP; der Lernstand zählt den neuen Durchgang (zustand.statistik, „letzter“ Durchgang).
 */
export async function wiederholungAnbieten(def, ids) {
  const offen = ids.filter((id) => zustand.erledigt?.[id] && def.wiederholen?.[id] && !angeboten.has(id));
  if (!offen.length) return;
  const sprecher = def.name ?? "Bordcomputer";
  const B = String(def.bild ?? "").startsWith("npc_") ? bild(def.bild) : null;
  const titel = (id) => QUESTS.find((q) => q.id === id)?.titel ?? id;
  const wahl = await frage(sprecher, offen.length === 1
    ? "Möchten Sie die Aufgaben noch einmal üben? XP gibt es dafür nicht mehr, aber Ihr Lernstand zählt den neuen Durchgang mit."
    : "Möchten Sie eine der Aufgaben noch einmal üben? XP gibt es dafür nicht mehr, aber Ihr Lernstand zählt den neuen Durchgang mit.",
  [...offen.map((id) => `🔁 Wiederholen: ${titel(id)}`), "Nein, danke"], B);
  if (wahl == null || wahl < 0 || wahl >= offen.length) return;
  const id = offen[wahl];
  const q = QUESTS.find((x) => x.id === id);
  const ergebnis = await aufgabenFolge({ id, titel: `Wiederholung: ${titel(id)}`, untertitel: [q?.ort, q?.thema].filter(Boolean).join(" · "), aufgaben: def.wiederholen[id] });
  if (!ergebnis.abgebrochen) await dialog(sprecher, "Gut geübt! Sie können jederzeit wiederkommen.", B);
}
