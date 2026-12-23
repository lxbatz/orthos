// Besondere Wörter der Spielwelt (Planeten, Orte, Figuren, Schiffe, besondere Gegenstände)
// werden in allen Texten kursiv gesetzt. So erkennen Deutschlernende: Das ist ein Name,
// den muss ich nicht im Wörterbuch suchen.
//
// Neue Namen hier eintragen. Gebeugte Formen mit -s, -n, -en, -es (Vegas, Tareks)
// werden automatisch mit erkannt; andere Formen bitte eigens eintragen.

export const WELTWOERTER = [
  // Orte
  "Orthos-System", "Station Orthos", "Orthos",
  "Kolonios-Gürtel", "Kolonios", "Punkt-Asteroid", "Komma-Asteroid", "Fragezeichen-Asteroid", "Doppelpunkt-Asteroiden", "Ausrufezeichen-Asteroid",
  "Orthogon", "Orthogonen", "Normtafel", "Organon",
  // Figuren
  "Vega", "Tarek", "Moreno", "Ilka Moreno", "Okafor", "Bram Okafor", "Sorell", "Kade", "Rauschkern", "Ilves", "Runa Ilves",
  "Castell", "Mira Castell", "LOT-4", "Paulsen", "Nakamura", "Aiko Nakamura", "Winkler", "Jonas Winkler", "Obliquus",
  "Lind", "Yara Lind", "Falk", "Brandt", "Osei", "Diallo", "Amadou Diallo", "Feldt", "Nele Feldt", "Systemrat", "MEDIAN", "Echo",
  "Haddad", "Selma Haddad", "Wilk", "Tomasz Wilk", "Carvalho", "Ines Carvalho", "Dr. Berg", "Linnea Berg", "VITA", "Malformis", "Olsen", "Mats Olsen", "KASI",
  // Besondere Dinge
  "Medipack", "Medipacks", "Störfilter", "Crewausweis",
];

const maskieren = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Längere Namen zuerst, damit „Station Orthos“ vor „Orthos“ greift
const MUSTER = new RegExp(
  `(?<![\\p{L}\\p{N}-])(?:${[...WELTWOERTER].sort((a, b) => b.length - a.length).map(maskieren).join("|")})(?:s|n|en|es)?(?![\\p{L}\\p{N}])`,
  "gu",
);

// Hier nichts verändern: Eingabefelder, schon Hervorgehobenes, Code, Name der eigenen Figur
const AUSNAHMEN = "input, textarea, select, option, script, style, code, i, em, .weltwort, .kein-weltwort, #hud-name, canvas, svg";

/** Setzt Weltwörter in einem Textknoten kursiv (in <i class="weltwort">). */
function textKnoten(k) {
  const text = k.data;
  MUSTER.lastIndex = 0;
  if (!MUSTER.test(text)) return;
  MUSTER.lastIndex = 0;
  const teile = document.createDocumentFragment();
  let pos = 0;
  for (const m of text.matchAll(MUSTER)) {
    if (m.index > pos) teile.append(text.slice(pos, m.index));
    const i = document.createElement("i");
    i.className = "weltwort";
    i.textContent = m[0];
    teile.append(i);
    pos = m.index + m[0].length;
  }
  if (pos < text.length) teile.append(text.slice(pos));
  k.replaceWith(teile);
}

/** Durchsucht ein Element (und alles darin) nach Weltwörtern. */
export function weltwoerterMarkieren(wurzel) {
  if (!wurzel) return;
  if (wurzel.nodeType === 3) {
    if (wurzel.parentElement && !wurzel.parentElement.closest(AUSNAHMEN)) textKnoten(wurzel);
    return;
  }
  if (wurzel.nodeType !== 1 || wurzel.closest(AUSNAHMEN)) return;
  const gaenger = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest(AUSNAHMEN) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const knoten = [];
  while (gaenger.nextNode()) knoten.push(gaenger.currentNode);
  knoten.forEach(textKnoten);
}

/** Beobachtet die Seite und markiert neue Texte automatisch (Fenster, Hinweise, Meldungen, Kopfleiste). */
export function weltwoerterBeobachten(wurzel = document.body) {
  weltwoerterMarkieren(wurzel);
  let offen = new Set(), geplant = false;
  const beobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === "characterData") offen.add(m.target);
      else m.addedNodes.forEach((n) => offen.add(n));
    }
    if (geplant) return;
    geplant = true;
    queueMicrotask(() => {
      geplant = false;
      for (const m of beobachter.takeRecords()) {
        if (m.type === "characterData") offen.add(m.target); else m.addedNodes.forEach((n) => offen.add(n));
      }
      const jetzt = offen; offen = new Set();
      beobachter.disconnect();             // eigene Änderungen nicht wieder melden
      jetzt.forEach((n) => n.isConnected && weltwoerterMarkieren(n));
      beobachter.observe(wurzel, { childList: true, subtree: true, characterData: true });
    });
  });
  beobachter.observe(wurzel, { childList: true, subtree: true, characterData: true });
}
