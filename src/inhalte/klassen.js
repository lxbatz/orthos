// Crew-Klassen für den Crewausweis. "textur" verweist auf eine Figur aus grafik16/figuren.js (AUSSEHEN).
// w / m: Name, wenn man im Ausweis die weibliche oder männliche Form gewählt hat (sonst gilt name).
// Angriff und Ausrüstung: siehe ANGRIFFE in src/grafik3d/action.js und d.extra in AUSSEHEN.
export const KLASSEN = {
  wissenschaft: {
    kurz: "Wissenschaft", name: "Wissenschaftsoffizierin / Wissenschaftsoffizier", w: "Wissenschaftsoffizierin", m: "Wissenschaftsoffizier",
    textur: "held_wissenschaft", text: "analytisch und präzise", waffe: "Laser-Skalpell (Nahkampf)",
  },
  ingenieur: {
    kurz: "Technik", name: "Ingenieurin / Ingenieur", w: "Ingenieurin", m: "Ingenieur",
    textur: "held_ingenieur", text: "erfinderisch und belastbar", waffe: "Energieball mit Blitzen (Fernkampf, lenkt ins Ziel)",
  },
  taktik: {
    kurz: "Taktik", name: "Taktische Offizierin / Taktischer Offizier", w: "Taktische Offizierin", m: "Taktischer Offizier",
    textur: "held_taktik", text: "entschlossen und zielsicher", waffe: "Laserpistole (Fernkampf, große Reichweite)",
  },
  kommunikation: {
    kurz: "Kommunikation", name: "Kommunikationsoffizierin / Kommunikationsoffizier", w: "Kommunikationsoffizierin", m: "Kommunikationsoffizier",
    textur: "held_kommunikation", text: "einfühlsam und wortgewandt", waffe: "Schockwelle (rundum)",
  },
};
