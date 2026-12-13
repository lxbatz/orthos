// Grafikqualität: drei Stufen, automatisch passend zum Gerät gewählt.
// Eingebaute Intel-Grafik (typisch für Schul-PCs) startet auf „Mittel“.
// Läuft das Spiel zu langsam, wird die Stufe selbsttätig gesenkt –
// außer, jemand hat sie im Menü selbst eingestellt.
// Schatten: „Hoch“ weich und in jedem Bild, „Mittel“ einfach und nur in jedem zweiten Bild.

const SCHLUESSEL = "orthos-grafik";

export const STUFEN = {
  hoch: { name: "Hoch", schatten: true, schattenGroesse: 1024, schattenWeich: true, schattenTakt: 1, pixelRatio: 2, bloom: true, kerzenlichter: 6, partikel: 1, details: true },
  mittel: { name: "Mittel", schatten: true, schattenGroesse: 1024, schattenWeich: false, schattenTakt: 2, pixelRatio: 1.5, bloom: false, kerzenlichter: 4, partikel: 0.75, details: true },
  niedrig: { name: "Niedrig", schatten: false, schattenGroesse: 512, schattenWeich: false, schattenTakt: 2, pixelRatio: 1, bloom: false, kerzenlichter: 3, partikel: 0.45, details: false },
};

export const istTouch = () => ("ontouchstart" in window) || (window.matchMedia?.("(pointer: coarse)").matches ?? false);

function lesen() {
  try { return localStorage.getItem(SCHLUESSEL); } catch { return null; }
}

/** Gewählte Stufe (vom Menü) oder null, wenn automatisch. */
export function gewaehlteStufe() {
  const s = lesen();
  return STUFEN[s] ? s : null;
}

export function stufeSpeichern(stufe) {
  try {
    if (stufe) localStorage.setItem(SCHLUESSEL, stufe);
    else localStorage.removeItem(SCHLUESSEL);
  } catch { /* egal */ }
}

/** Name des Grafikchips (einmal mit einer kleinen Probe-Leinwand ermittelt). */
let chip;
export function grafikChip() {
  if (chip !== undefined) return chip;
  chip = "";
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    chip = String(gl ? gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : "");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { /* egal */ }
  return chip;
}

/** Eingebaute Intel-Grafik (UHD, HD, Iris) – auf Schul-PCs bei Full HD zu schwach für „Hoch“. Intel Arc ist eine eigene Grafikkarte. */
export const intelGrafik = (name = grafikChip()) => /intel/i.test(name) && !/\barc\b/i.test(name);

/** Startstufe: Handy „niedrig“, Tablet und eingebaute Intel-Grafik „mittel“, sonst „hoch“. */
export function startStufe() {
  const g = gewaehlteStufe();
  if (g) return g;
  const klein = Math.min(screen.width, screen.height) < 700;
  if (istTouch()) return klein ? "niedrig" : "mittel";
  return intelGrafik() ? "mittel" : "hoch";
}

/** Misst die Bildrate und meldet, wenn eine Stufe tiefer nötig ist. */
export class Messung {
  constructor() { this.mittel = 16; this.zeit = 0; this.schritte = 0; }
  /** Liefert true, wenn seit 5 s im Schnitt weniger als ca. 25 Bilder pro Sekunde kommen. */
  bild(ms) {
    if (ms > 500) { this.zeit = 0; return false; }
    this.mittel = this.mittel * 0.95 + ms * 0.05;
    this.zeit += ms / 1000;
    if (this.zeit < 5 || this.mittel < 40 || this.schritte >= 2) return false;
    this.zeit = 0;
    this.schritte++;
    return true;
  }
}

// ---------- Leistungsmessung für das Lehrerzimmer ----------
// Schreibt in den Spielstand, wie flüssig das Spiel in jedem Reich läuft
// und auf welchem Gerät. So sieht die Lehrkraft, woran es hakt.

/** Kurzbeschreibung des Geräts (ohne persönliche Daten). */
export function geraetInfo(renderer) {
  let gpu = "";
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  } catch { /* egal */ }
  const ua = navigator.userAgent;
  const browser = (m => m ? `${m[1]} ${m[2]}` : "")(ua.match(/(Edg|Firefox|OPR|Chrome)\/(\d+)/)) || (/Safari/.test(ua) ? "Safari" : "");
  return {
    gpu: gpu.replace(/^ANGLE \((.*)\)$/, "$1").slice(0, 160),
    kerne: navigator.hardwareConcurrency ?? null,
    speicher: navigator.deviceMemory ?? null,
    bildschirm: `${screen.width}×${screen.height}`,
    pixeldichte: Math.round((window.devicePixelRatio || 1) * 100) / 100,
    browser: browser.replace(/^Edg /, "Edge ").replace(/^OPR /, "Opera "),
    datum: new Date().toISOString(),
  };
}

/** Sammelt die Bildzeiten je Reich. ziel: zustand.statistik.leistung */
export class Leistung {
  constructor(ziel) { this.ziel = ziel; this.anzeige = []; }
  reich(id) {
    const r = this.ziel.reiche;
    return (r[id] ??= { sekunden: 0, bilder: 0, zaeh: 0, ruckler: 0, stufen: {}, aufrufe: 0, dreiecke: 0 });
  }
  /** ms: Dauer des letzten Bildes; info: renderer.info.render */
  bild(id, ms, stufe, info) {
    if (!id || ms <= 0 || ms > 1000) return;        // Laden oder Tab im Hintergrund zählt nicht
    const r = this.reich(id);
    r.sekunden += ms / 1000;
    r.bilder++;
    if (ms > 40) r.zaeh += ms / 1000;               // Zeit mit weniger als 25 Bildern pro Sekunde
    if (ms > 100) r.ruckler++;                      // spürbarer Hänger
    r.stufen[stufe] = (r.stufen[stufe] ?? 0) + ms / 1000;
    if (info) { r.aufrufe = Math.max(r.aufrufe, info.calls); r.dreiecke = Math.max(r.dreiecke, info.triangles); }
    this.anzeige.push(ms);
    if (this.anzeige.length > 60) this.anzeige.shift();
  }
  /** Bilder pro Sekunde der letzten etwa 60 Bilder (für die Anzeige im Spiel). */
  bildrate() {
    const a = this.anzeige;
    return a.length ? Math.round(1000 / (a.reduce((x, y) => x + y, 0) / a.length)) : 0;
  }
}

const ANZEIGE = "orthos-bildrate";
export const bildrateAn = () => { try { return localStorage.getItem(ANZEIGE) === "1"; } catch { return false; } };
export function bildrateSetzen(an) { try { an ? localStorage.setItem(ANZEIGE, "1") : localStorage.removeItem(ANZEIGE); } catch { /* egal */ } }
