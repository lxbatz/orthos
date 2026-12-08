import station from "./station.js";
import kolonios from "./kolonios.js";
import orthogon from "./orthogon.js";
import organon from "./organon.js";
import echo from "./echo.js";
import { STELLEN, TEXTE_OBJEKTE } from "../inhalte/stellen.js";
import { betrachten } from "./stellen.js";

export const KARTEN = { station, kolonios, orthogon, organon, echo };

// Stellen zum Ansehen (inhalte/stellen.js): Texte für Objekte ohne eigene Aufgabe und unsichtbare Stellen auf der Deko
for (const [id, karte] of Object.entries(KARTEN)) {
  const texte = TEXTE_OBJEKTE[id] ?? {};
  karte.objekte = [
    ...karte.objekte.map((o) => {
      const t = texte[o.id];
      return t && !o.aktion ? { ...o, name: o.name ?? t.name, hinweis: t.hinweis, aktion: betrachten(t.name, t.texte, `${id}_${o.id}`) } : o;
    }),
    ...(STELLEN[id] ?? []),
  ];
}
