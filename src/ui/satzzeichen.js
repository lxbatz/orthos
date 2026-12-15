// Aufgabentyp „satzzeichen“: Satzzeichen in einen Text setzen.
//
//   { typ: "satzzeichen", frage, text, zeichen?, ende?, regel?, erklaerung? }
//
// text: Der Text mit den richtigen Zeichen in geschweiften Klammern, direkt am Wort:
//   "Die Sonde{,#Z5} die gestern gestartet ist{,#Z5} sendet schon Bilder{.}"
//   "{„}Wir haben Kontakt{“,#Z11} meldet Tarek{.}"
//   "Bitte{(,)} bleib hier{.}"           (in runden Klammern: freigestellt, beides ist richtig)
//   Hinter # steht die Regel aus inhalte/regeln.js; sie erscheint als Regelkarte, wenn hier ein Fehler bleibt.
//   Zeichen ohne Klammern (z. B. ein Punkt in „Dr.“) sind fest und gehören nicht zur Aufgabe.
// zeichen: was man zwischen zwei Wörter setzen kann (Standard: nur Komma). Bei zwei Möglichkeiten
//   schaltet ein Tipp um, bei mehr öffnet sich eine kleine Zeichenleiste mit einzelnen Zeichen.
//   Brauchen Lösungen mehrere Zeichen an einer Stelle (z. B. ?“ oder “, bei wörtlicher Rede), setzt man
//   sie nacheinander; ⌫ löscht das letzte Zeichen. Mit der Tastatur: Zeichen eintippen, " setzt das
//   passende Anführungszeichen („ oder “), Rücktaste löscht, Pfeiltasten springen zur nächsten Stelle.
// ende: was am Textende stehen kann (Standard: . ? !), nur wenn dort eine Lösung steht.
// regel: Regel für Zeichen, die zu viel gesetzt wurden (oder für alle Lücken ohne eigene Regel).
//
// Jede Stelle zwischen zwei Wörtern ist antippbar – auch das Wort selbst schaltet die Stelle dahinter.

import { el } from "./fenster.js";
import { ton } from "../ton.js";

const KLAMMER = /^\{([^}]*)\}/;
const ohneLeer = (s) => s.replace(/\s+/g, "");

/** Zerlegt den Klammerinhalt in Lösung, Regel und „freigestellt“. */
function klammer(inhalt) {
  if (inhalt == null) return null;
  const [z, regel] = inhalt.split("#");
  const frei = /^\(.*\)$/.test(z);
  return { zeichen: frei ? z.slice(1, -1) : z, frei, regel: regel || null };
}

/** Zerlegt den Text in Wörter mit Vorsatz- und Nachsatzklammern. */
export function satzzeichenZerlegen(text) {
  // Leerzeichen innerhalb von {…} trennen keine Wörter
  return (text.trim().match(/(?:\{[^}]*\}|\S)+/g) ?? []).map((stueck) => {
    let vor = null, nach = null, wort = stueck;
    const m1 = wort.match(KLAMMER);
    if (m1) { vor = klammer(m1[1]); wort = wort.slice(m1[0].length); }
    const m2 = wort.match(/\{([^}]*)\}$/);
    if (m2) { nach = klammer(m2[1]); wort = wort.slice(0, -m2[0].length); }
    return { wort, vor, nach };
  });
}

/** Liefert die Lücken mit Lösung: [{ index, loesung, frei, regel, art: "anfang"|"mitte"|"ende" }] */
export function satzzeichenLuecken(text) {
  const w = satzzeichenZerlegen(text);
  const luecken = [];
  for (let k = 0; k <= w.length; k++) {
    const links = k > 0 ? w[k - 1].nach : null;
    const rechts = k < w.length ? w[k].vor : null;
    const teile = [links, rechts].filter(Boolean);
    const art = k === 0 ? "anfang" : k === w.length ? "ende" : "mitte";
    luecken.push({
      index: k, art,
      loesung: teile.map((t) => t.zeichen).join(art === "mitte" && links && rechts ? " " : ""),
      frei: teile.some((t) => t.frei),
      regel: teile.map((t) => t.regel).find(Boolean) ?? null,
      genannt: teile.length > 0,
    });
  }
  return { woerter: w, luecken };
}

export function satzzeichen(a) {
  const { woerter, luecken } = satzzeichenLuecken(a.text);
  const einmalig = (liste) => [...new Map(liste.map((z) => [ohneLeer(z), z])).values()];
  const mitteOpt = einmalig(["", ...(a.zeichen ?? [","]), ...luecken.filter((l) => l.art === "mitte" && l.loesung).map((l) => l.loesung)]);
  const endeOpt = einmalig(["", ...(a.ende ?? [".", "?", "!"]), ...luecken.filter((l) => l.art === "ende" && l.loesung).map((l) => l.loesung)]);
  const anfangOpt = einmalig(["", "„", ...luecken.filter((l) => l.art === "anfang" && l.loesung).map((l) => l.loesung)]);

  // Einzelne Zeichen für die Leiste; Zeichenfolgen werden aus ihnen zusammengesetzt
  const folge = luecken.some((l) => [...ohneLeer(l.loesung)].length > 1);
  const einzeln = (liste) => [...new Set(liste.flatMap((z) => [...ohneLeer(z)]))];
  const EINZELN = { mitte: einzeln(mitteOpt), ende: einzeln(endeOpt), anfang: einzeln(anfangOpt) };

  let gesperrt = false;
  let leiste = null;
  const werte = luecken.map(() => "");
  const knoepfe = [];
  const zaehler = el("div", { class: "fortschritt sz-zaehler", hidden: true });

  const optionenVon = (l) => (l.art === "mitte" ? mitteOpt : l.art === "ende" ? endeOpt : anfangOpt);
  const aktiv = (l) => l.art === "mitte" || l.genannt;

  function anzeigen(i) {
    const b = knoepfe[i];
    if (!b) return;
    const v = werte[i];
    // „ nach einem anderen Zeichen mit kleinem Abstand zeigen: “, „ statt “,„
    b.textContent = v.replace(/(\S)„/g, "$1\u2009„");
    b.classList.toggle("leer", !v);
    b.classList.toggle("oeffnend", /„$/.test(v));
    b.classList.remove("richtig", "falsch", "fehlt", "frei");
  }

  function setzen(i, v) {
    werte[i] = v;
    anzeigen(i);
    ton("klick");
  }

  function leisteSchliessen() {
    leiste?.remove();
    leiste = null;
    document.removeEventListener("pointerdown", aussen, true);
  }
  function aussen(ev) {
    if (leiste && !leiste.contains(ev.target)) leisteSchliessen();
  }

  /** Welches Anführungszeichen passt hier? Ist vorher eins geöffnet und nicht geschlossen: “, sonst „ */
  function anfuehrung(i) {
    const davor = werte.slice(0, i + 1).join("");
    return (davor.match(/„/g)?.length ?? 0) > (davor.match(/“/g)?.length ?? 0) ? "“" : "„";
  }

  /** Ein Zeichen setzen (Leiste oder Tastatur): in Zeichenfolgen anhängen, sonst ersetzen */
  function zeichenSetzen(i, z) {
    const l = luecken[i];
    if (optionenVon(l).length <= 2) { setzen(i, z); return; }
    if (!folge) { setzen(i, z); return; }
    if ([...werte[i]].length >= 4) return;
    setzen(i, werte[i] + z);
  }

  function taste(i, ev) {
    if (gesperrt || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const l = luecken[i];
    const erlaubt = EINZELN[l.art];
    let z = ev.key;
    if (z === '"' || z === "„" || z === "“") z = erlaubt.includes("„") || erlaubt.includes("“") ? anfuehrung(i) : null;
    if (z && z.length === 1 && erlaubt.includes(z)) {
      ev.preventDefault();
      zeichenSetzen(i, z);
      if (leiste) { leisteSchliessen(); if (folge) antippen(i); }
    } else if (ev.key === "Backspace") {
      ev.preventDefault();
      setzen(i, [...werte[i]].slice(0, -1).join(""));
    } else if (ev.key === "Delete") {
      ev.preventDefault();
      setzen(i, "");
    } else if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
      const schritt = ev.key === "ArrowRight" ? 1 : -1;
      for (let j = i + schritt; j >= 0 && j < knoepfe.length; j += schritt) {
        if (knoepfe[j]) { ev.preventDefault(); leisteSchliessen(); knoepfe[j].focus(); break; }
      }
    } else if (ev.key === "Escape" && leiste) {
      ev.preventDefault(); ev.stopPropagation();
      leisteSchliessen();
    }
  }

  function antippen(i) {
    if (gesperrt) return;
    // Fokus auf die Stelle, damit man danach auch mit der Tastatur weiterschreiben kann
    if (document.activeElement !== knoepfe[i]) knoepfe[i]?.focus({ preventScroll: true });
    const l = luecken[i];
    const opt = optionenVon(l);
    if (folge && opt.length > 2) {
      // Zeichen nacheinander setzen: Leiste bleibt offen, bis man außerhalb tippt
      if (leiste?.dataset.index === String(i)) { leisteSchliessen(); return; }
      leisteSchliessen();
      const zeichen = EINZELN[l.art];
      leiste = el("div", { class: "sz-leiste", role: "menu" },
        zeichen.map((z) => el("button", {
          type: "button", class: "sz-wahl", title: `„${z}“ anfügen`,
          onclick: () => { zeichenSetzen(i, z); knoepfe[i].focus(); },
        }, z)),
        el("button", { type: "button", class: "sz-wahl sz-taste", title: "letztes Zeichen löschen", "aria-label": "letztes Zeichen löschen",
          onclick: () => { setzen(i, [...werte[i]].slice(0, -1).join("")); knoepfe[i].focus(); } }, "⌫"),
        el("button", { type: "button", class: "sz-wahl sz-taste sz-fertig", title: "fertig",
          onclick: () => { leisteSchliessen(); knoepfe[i].focus(); } }, "✓"));
      leisteZeigen(i);
      return;
    }
    if (opt.length <= 2) {
      // Umschalten zwischen „nichts“ und dem einen Zeichen
      setzen(i, werte[i] ? "" : opt[1]);
      return;
    }
    if (leiste?.dataset.index === String(i)) { leisteSchliessen(); return; }
    leisteSchliessen();
    leiste = el("div", { class: "sz-leiste", role: "menu" },
      opt.map((z) => el("button", {
        type: "button", class: "sz-wahl" + (ohneLeer(z) === ohneLeer(werte[i]) ? " gewaehlt" : ""), title: z ? `„${z}“ setzen` : "kein Zeichen",
        onclick: () => { setzen(i, z); leisteSchliessen(); knoepfe[i].focus(); },
      }, z || "–")));
    leisteZeigen(i);
  }

  function leisteZeigen(i) {
    leiste.dataset.index = String(i);
    // Unter der Stelle anzeigen, aber immer ganz im Textfeld
    text.append(leiste);
    const t = text.getBoundingClientRect(), k = knoepfe[i].getBoundingClientRect();
    const breite = leiste.offsetWidth;
    const links = Math.min(Math.max(4, k.left + k.width / 2 - t.left - breite / 2), Math.max(4, t.width - breite - 4));
    leiste.style.left = `${links}px`;
    leiste.style.top = `${k.bottom - t.top + 4}px`;
    setTimeout(() => document.addEventListener("pointerdown", aussen, true));
  }

  // Text aufbauen: [Lücke 0] Wort [Lücke 1] Wort … [Lücke n]
  const text = el("div", { class: "sz-text" });
  luecken.forEach((l, i) => {
    if (aktiv(l)) {
      const b = el("button", { type: "button", class: `sz-luecke leer sz-${l.art}`, "aria-label": `Stelle ${i + 1}: Satzzeichen setzen` });
      b.addEventListener("click", (ev) => { ev.stopPropagation(); antippen(i); });
      b.addEventListener("keydown", (ev) => taste(i, ev));
      knoepfe[i] = b;
      text.append(el("span", { class: "sz-halter" }, b));
    } else if (l.art === "mitte") {
      text.append(" ");
    }
    if (i < woerter.length) {
      const w = el("span", { class: "sz-wort" }, woerter[i].wort);
      if (aktiv(luecken[i + 1])) w.addEventListener("click", () => antippen(i + 1));
      text.append(w);
    }
  });

  const ergebnis = () => luecken.map((l, i) => {
    if (!aktiv(l)) return "ok";
    const soll = ohneLeer(l.loesung), ist = ohneLeer(werte[i]);
    if (ist === soll || (l.frei && (ist === "" || ist === soll))) return l.frei ? "frei" : "ok";
    if (!ist) return "fehlt";
    if (!soll) return "zuviel";
    return "falsch";
  });

  return {
    element: el("div", {},
      el("div", { class: "fortschritt" }, folge
        ? "Tippe auf die Stelle zwischen zwei Wörtern (oder auf das Wort davor) und wähle die Zeichen nacheinander, ⌫ löscht das letzte. Mit der Tastatur: Zeichen eintippen, \" setzt Anführungszeichen, ← → springen weiter."
        : (a.zeichen?.length ?? 1) > 1
          ? "Tippe auf die Stelle zwischen zwei Wörtern (oder auf das Wort davor) und wähle das Zeichen – oder tippe es mit der Tastatur ein."
          : "Tippe auf die Stelle zwischen zwei Wörtern (oder auf das Wort davor), um ein Komma zu setzen oder zu entfernen."),
      text, zaehler),
    erstesFeld: knoepfe.find(Boolean),
    pruefen() {
      leisteSchliessen();
      const e = ergebnis();
      const fehlt = e.filter((x) => x === "fehlt").length;
      const zuviel = e.filter((x) => x === "zuviel").length;
      const falsch = e.filter((x) => x === "falsch").length;
      e.forEach((x, i) => {
        const b = knoepfe[i];
        if (!b) return;
        b.classList.remove("richtig", "falsch", "fehlt", "frei");
        if (x === "frei" && werte[i]) b.classList.add("frei");
        else if (x === "ok" && werte[i]) b.classList.add("richtig");
        else if (x === "zuviel" || x === "falsch") b.classList.add("falsch");
        // fehlende Zeichen werden nicht verraten – nur gezählt
      });
      const ok = !fehlt && !zuviel && !falsch;
      if (ok) {
        const frei = luecken.filter((l, i) => e[i] === "frei");
        return { ok, meldung: frei.length ? "Hinweis: An einer Stelle war das Zeichen freigestellt – mit und ohne ist richtig." : "" };
      }
      const teile = [];
      if (fehlt) teile.push(fehlt === 1 ? "Ein Zeichen fehlt noch." : `${fehlt} Zeichen fehlen noch.`);
      if (zuviel) teile.push(zuviel === 1 ? "Ein Zeichen steht zu viel (rot markiert)." : `${zuviel} Zeichen stehen zu viel (rot markiert).`);
      if (falsch) teile.push(falsch === 1 ? "Ein Zeichen ist das falsche (rot markiert)." : `${falsch} Zeichen sind die falschen (rot markiert).`);
      const regeln = luecken.filter((l, i) => ["fehlt", "zuviel", "falsch"].includes(e[i])).map((l) => l.regel ?? a.regel);
      return { ok, meldung: teile.join(" "), regeln: regeln.flat().filter(Boolean) };
    },
    loesungZeigen() {
      leisteSchliessen();
      luecken.forEach((l, i) => {
        if (!aktiv(l)) return;
        werte[i] = l.loesung;
        anzeigen(i);
        if (l.loesung) knoepfe[i].classList.add(l.frei ? "frei" : "richtig");
      });
    },
    hilfen: {
      // Störfilter: korrigiert eine falsche oder fehlende Stelle
      feder() {
        const e = ergebnis();
        const i = e.findIndex((x) => x === "fehlt" || x === "zuviel" || x === "falsch");
        if (i < 0) return false;
        werte[i] = luecken[i].loesung;
        anzeigen(i);
        knoepfe[i].classList.add("richtig", "geholfen");
        return true;
      },
      // Scanner: sagt, wie viele Zeichen insgesamt gesetzt werden müssen
      lupe() {
        const n = luecken.filter((l) => aktiv(l) && l.loesung && !l.frei).length;
        zaehler.textContent = `🔍 Scanner: Im Text müssen ${n} Zeichen gesetzt werden${luecken.some((l) => l.frei) ? " (dazu kommen freigestellte)" : ""}.`;
        zaehler.hidden = false;
        return true;
      },
    },
    punkte() {
      const e = ergebnis();
      const max = luecken.filter((l) => aktiv(l) && l.loesung && !l.frei).length || 1;
      const richtig = luecken.filter((l, i) => aktiv(l) && l.loesung && !l.frei && e[i] === "ok").length;
      const zuviel = e.filter((x) => x === "zuviel").length;
      return { punkte: Math.max(0, richtig - zuviel), max };
    },
    sperren() { gesperrt = true; leisteSchliessen(); knoepfe.forEach((b) => { if (b) b.disabled = true; }); },
  };
}
