// Eigene Bildschirmtastatur für Handy und Tablet.
// Die Tastaturen der Geräte schlagen Wörter vor, korrigieren automatisch und schreiben Satzanfänge groß –
// in Diktaten und Lückentexten wäre das eine unerlaubte Hilfe. Per HTML lässt sich das nicht zuverlässig
// abschalten (Android ignoriert autocorrect="off" oft). Darum blendet das Spiel auf Touchgeräten die
// Gerätetastatur aus (inputmode="none") und zeigt eine eigene: QWERTZ mit Umlauten, ß und Satzzeichen,
// ohne Vorschläge und ohne automatische Großschreibung.
//
//   tastaturAnbinden(feld)   – für <input> und <textarea> in Aufgaben
//
// Am Computer bleibt alles wie gewohnt. Tippt jemand auf einem Tablet auf einer echten Tastatur,
// schaltet das Spiel für den Rest der Sitzung auf die echte Tastatur um.

const BUCHSTABEN = [
  ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
  ["⇧", "y", "x", "c", "v", "b", "n", "m", "ß", "⌫"],
  ["123", ",", "␣", ".", "↵", "✓"],
];
const ZEICHEN = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["„", "“", "–", "-", ":", ";", "!", "?", "(", ")"],
  ["⇧", "'", "/", "%", "&", "+", "=", "…", "⌫"],
  ["ABC", ",", "␣", ".", "↵", "✓"],
];

let feld = null;          // das Feld, in das gerade getippt wird
let ebene = "buchstaben"; // oder "zeichen"
let gross = false, feststell = false, letzterShift = 0;
let echteTastatur = false;
let leiste = null;

const touchGeraet = () => window.matchMedia?.("(pointer: coarse)").matches ?? false;

/** Ein Zeichen (oder Löschen) an der Schreibmarke ausführen und dem Feld ein input-Ereignis schicken. */
function tippen(taste) {
  if (!feld || feld.disabled || feld.readOnly) return;
  const s = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? s;
  let text = null;
  if (taste === "⌫") {
    if (s !== e) feld.setRangeText("", s, e, "end");
    else if (s > 0) feld.setRangeText("", s - 1, s, "end");
  } else {
    text = taste === "␣" ? " " : taste === "↵" ? "\n" : taste;
    if (gross && text.length === 1) text = text === "ß" ? "ẞ" : text.toUpperCase();
    feld.setRangeText(text, s, e, "end");
    if (gross && !feststell) { gross = false; zeichnen(); }
  }
  feld.dispatchEvent(new Event("input", { bubbles: true }));
}

function taste(t) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "tt-taste";
  b.dataset.taste = t;
  const anzeige = { "␣": "Leertaste", "↵": "⏎", "✓": "Fertig" }[t] ?? t;
  b.textContent = gross && t.length === 1 && /\p{Ll}|ß/u.test(t) ? (t === "ß" ? "ẞ" : t.toUpperCase()) : anzeige;
  if (t === "␣") b.classList.add("tt-leer");
  if (["⇧", "⌫", "123", "ABC", "↵", "✓"].includes(t)) b.classList.add("tt-funktion");
  if (t === "⇧" && gross) b.classList.add(feststell ? "tt-fest" : "tt-an");
  if (t === "↵" && feld?.tagName !== "TEXTAREA") b.hidden = true;
  b.setAttribute("aria-label", { "⇧": "Großbuchstabe", "⌫": "Löschen", "123": "Zahlen und Zeichen", "ABC": "Buchstaben", "↵": "Neue Zeile", "✓": "Tastatur schließen", "␣": "Leerzeichen" }[t] ?? t);
  return b;
}

function zeichnen() {
  if (!leiste) return;
  const reihen = (ebene === "zeichen" ? ZEICHEN : BUCHSTABEN).map((reihe) => {
    const r = document.createElement("div");
    r.className = "tt-reihe";
    r.append(...reihe.map(taste));
    return r;
  });
  leiste.replaceChildren(...reihen);
}

function leisteBauen() {
  leiste = document.createElement("div");
  leiste.id = "tastatur";
  leiste.hidden = true;
  leiste.setAttribute("role", "group");
  leiste.setAttribute("aria-label", "Bildschirmtastatur");
  // Fokus im Feld behalten: Tasten dürfen ihn nicht wegnehmen
  leiste.addEventListener("pointerdown", (ev) => ev.preventDefault());
  leiste.addEventListener("mousedown", (ev) => ev.preventDefault());
  leiste.addEventListener("touchstart", (ev) => ev.preventDefault(), { passive: false });
  let wiederholung = null;
  const stopp = () => { clearTimeout(wiederholung); clearInterval(wiederholung); wiederholung = null; };
  leiste.addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".tt-taste");
    if (!b) return;
    const t = b.dataset.taste;
    b.classList.add("tt-druck");
    setTimeout(() => b.classList.remove("tt-druck"), 120);
    if (t === "⇧") {
      const jetzt = performance.now();
      if (gross && !feststell && jetzt - letzterShift < 350) feststell = true;
      else if (gross) { gross = false; feststell = false; }
      else gross = true;
      letzterShift = jetzt;
      zeichnen();
      return;
    }
    if (t === "123" || t === "ABC") { ebene = t === "123" ? "zeichen" : "buchstaben"; zeichnen(); return; }
    if (t === "✓") { feld?.blur(); verstecken(); return; }
    tippen(t);
    // Gedrückt halten: Löschen wiederholt sich
    if (t === "⌫") {
      stopp();
      wiederholung = setTimeout(() => { wiederholung = setInterval(() => tippen("⌫"), 70); }, 420);
    }
  });
  for (const art of ["pointerup", "pointercancel", "pointerleave"]) leiste.addEventListener(art, stopp);
  document.body.append(leiste);
}

function zeigen(f) {
  if (!leiste) leisteBauen();
  feld = f;
  zeichnen();
  leiste.hidden = false;
  document.body.classList.add("mit-tastatur");
  document.documentElement.style.setProperty("--tastatur-hoehe", `${leiste.offsetHeight}px`);
  // Feld über der Tastatur sichtbar halten
  requestAnimationFrame(() => f.scrollIntoView({ block: "center", behavior: "smooth" }));
}

function verstecken() {
  if (!leiste) return;
  leiste.hidden = true;
  feld = null;
  document.body.classList.remove("mit-tastatur");
}

/** Ein Eingabefeld einer Aufgabe an die eigene Tastatur binden (nur auf Touchgeräten wirksam). */
export function tastaturAnbinden(f) {
  // Vorschläge, Autokorrektur und automatische Großschreibung abschalten – so weit das Gerät es zulässt
  f.setAttribute("autocomplete", "off");
  f.setAttribute("autocorrect", "off");
  f.setAttribute("autocapitalize", "off");
  f.setAttribute("spellcheck", "false");
  if (!touchGeraet() || echteTastatur) return f;
  f.setAttribute("inputmode", "none");
  f.addEventListener("focus", () => { if (!echteTastatur) zeigen(f); });
  f.addEventListener("blur", () => setTimeout(() => { if (feld === f && document.activeElement !== f) verstecken(); }, 0));
  // Echte Tastatur am Tablet: ab dann die Gerätetastatur benutzen
  f.addEventListener("keydown", (ev) => {
    if (ev.isTrusted && ev.key.length === 1 && !echteTastatur) {
      echteTastatur = true;
      document.querySelectorAll("[inputmode='none']").forEach((x) => x.removeAttribute("inputmode"));
      verstecken();
    }
  });
  return f;
}

// Verschwindet das Feld (Aufgabe geprüft, Fenster zu), verschwindet auch die Tastatur
new MutationObserver(() => { if (feld && !feld.isConnected) verstecken(); }).observe(document.documentElement, { childList: true, subtree: true });
