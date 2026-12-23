// Aufgabentyp „fehlerfinden“: Im Text stecken Fehler. Welche Wörter betroffen sind, muss man selbst herausfinden,
// wie bei der Korrektur einer Klausur. Auch die Abschlussklausur (ui/klausur.js) benutzt dieses Feld.
//
//   { typ: "fehlerfinden", frage, text, modus?: "verbessern" | "zeichen", regel?, erklaerung? }
//
// text:  ein Satz (oder eine Liste von Sätzen: je Eintrag eine Zeile mit eigenem Rand). Fehler stehen in Klammern:
//          "Der Rat hat {ein Versuch|einen Versuch#Gr12} durchgeführt."     {falsch|richtig|auch richtig#Regel}
//        Bei einem fehlenden Komma gehören beide Nachbarwörter in die Klammer: {Programm das|Programm, das#Z5}
//        Was so stehen bleiben darf, aber auch anders ginge, beginnt mit ~:   {~lässt|lasse}
// modus: "verbessern" (Standard) – Wort antippen und richtig neu schreiben
//        "zeichen"               – Wort antippen und das Korrekturzeichen setzen (R, Gr, Z, Sb)
//
// Geprüft wird nur im Browser. Erster Versuch: Zahl der Fehler je Bereich. Ab dem zweiten stehen die Korrekturzeichen
// am Rand neben der Zeile, in der noch ein Fehler steckt.

import { el } from "./fenster.js";
import { ton } from "../ton.js";
import { zerlegen } from "./diktat.js";
import { tastaturAnbinden } from "./tastatur.js";
import { zeichenDerRegel } from "../inhalte/regeln.js";

export const BEREICHE = ["R", "Gr", "Z", "Sb"];
export const BEREICH_NAMEN = { R: "Rechtschreibung", Gr: "Grammatik", Z: "Zeichensetzung", Sb: "Satzbau" };

/** Vergleichsform: Leerzeichen vor Satzzeichen und die Form der Anführungszeichen spielen keine Rolle. */
const form = (text) => zerlegen(text).map((x) => x.n).join(" ");

/**
 * Zerlegt den Text: { zeilen: [[Wortnummern]], woerter: [{ text, stelle }], stellen: [{ woerter, falsch, richtig, regel, zeichen, frei }] }
 */
export function korrekturZerlegen(text) {
  const zeilen = [], woerter = [], stellen = [];
  for (const satz of [text].flat()) {
    const zeile = [];
    const wort = (t, stelle) => { zeile.push(woerter.length); woerter.push({ text: t, stelle }); };
    for (const stueck of satz.trim().match(/(?:\{[^}]*\}|[^\s{])+/g) ?? []) {
      const m = stueck.match(/^([^{]*)\{([^}]*)\}(.*)$/);
      if (!m) { wort(stueck, null); continue; }
      const [inhalt, regel] = m[2].split("#");
      const frei = inhalt.startsWith("~");
      const formen = inhalt.replace(/^~/, "").split("|").map((f) => `${m[1]}${f}${m[3]}`.trim());
      const s = {
        falsch: formen[0], richtig: frei ? formen : formen.slice(1), regel: regel ?? null, zeichen: zeichenDerRegel(regel), frei,
        woerter: [], zeile: zeilen.length,
      };
      for (const t of s.falsch.split(/\s+/)) { s.woerter.push(woerter.length); wort(t, s); }
      stellen.push(s);
    }
    zeilen.push(zeile);
  }
  return { zeilen, woerter, stellen };
}

/** Der Text mit allen Fehlern verbessert (für Tests und Vergleiche). */
export function korrekturLoesung(text) {
  const { zeilen, woerter } = korrekturZerlegen(text);
  return zeilen.map((z) => z.map((i) => { const s = woerter[i].stelle; return !s ? woerter[i].text : s.woerter[0] === i ? s.richtig[0] : null; }).filter(Boolean).join(" "));
}

/**
 * Das Korrekturfeld. aendern(): wird nach jeder Änderung aufgerufen.
 * Liefert { element, erstesFeld, stand(), setzen(stand), auswerten(), markieren(stufe), loesung(), eineLoesen(), sperren(), geaendert() }
 */
export function korrekturFeld(text, { modus = "verbessern", aendern = null } = {}) {
  const { zeilen, woerter, stellen } = korrekturZerlegen(text);
  const fehler = stellen.filter((s) => !s.frei);
  const neu = new Map();       // Wortnummer -> neue Schreibung ("" = gestrichen) oder Korrekturzeichen
  const knoepfe = [], raender = [];
  let gesperrt = false, offen = null, leiste = null;

  const blatt = el("div", { class: `kr-blatt kein-weltwort${modus === "zeichen" ? " kr-zeichen" : ""}` });
  const beschriften = (i) => {
    const b = knoepfe[i], w = woerter[i];
    b.classList.remove("richtig", "falsch", "versucht");
    b.classList.toggle("geaendert", neu.has(i));
    if (modus === "zeichen") {
      b.replaceChildren(w.text, ...(neu.has(i) ? [el("sup", { class: "kr-marke" }, neu.get(i))] : []));
      return;
    }
    const t = neu.get(i);
    b.classList.toggle("gestrichen", t === "");
    b.textContent = t === "" ? w.text : t ?? w.text;
    b.title = neu.has(i) ? `Vorher: ${w.text}` : "";
  };
  const setzeWort = (i, t) => {
    const wert = t == null ? null : t.trim().replace(/\s+/g, " ");
    if (wert === neu.get(i) || (wert == null && !neu.has(i))) return;
    if (wert == null || (modus === "verbessern" && wert === woerter[i].text)) neu.delete(i); else neu.set(i, wert);
    beschriften(i);
    ton("klick");
    aendern?.();
  };

  // ----- Verbessern: Das Wort wird an Ort und Stelle zum Schreibfeld -----
  function schreiben(i) {
    const b = knoepfe[i];
    const alt = neu.get(i) ?? woerter[i].text;
    const feld = tastaturAnbinden(el("input", {
      type: "text", class: "kr-feld", value: alt, spellcheck: "false", autocomplete: "off", autocapitalize: "off", autocorrect: "off",
      "aria-label": `${woerter[i].text} verbessern`,
    }));
    const breite = () => { feld.style.width = `${Math.max(4, feld.value.length + 2)}ch`; };
    const zurueck = el("button", { type: "button", class: "kr-zurueck", title: "wie vorher", "aria-label": "wie vorher", onpointerdown: (ev) => ev.preventDefault(), onmousedown: (ev) => ev.preventDefault(),
      onclick: () => { feld.value = woerter[i].text; schliessen(true); } }, "↺");
    const halter = el("span", { class: "kr-halter" }, feld, zurueck);
    let fertig = false;
    const schliessen = (fokus) => {
      if (fertig) return;
      fertig = true; offen = null;
      halter.replaceWith(b);
      setzeWort(i, feld.value);
      if (fokus) b.focus({ preventScroll: true });
    };
    feld.addEventListener("input", breite);
    feld.addEventListener("blur", () => schliessen(false));
    feld.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); schliessen(true); }
      else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); feld.value = alt; schliessen(true); }
      else ev.stopPropagation();
    });
    breite();
    offen = schliessen;
    b.replaceWith(halter);
    feld.focus();
    feld.setSelectionRange(feld.value.length, feld.value.length);
  }

  // ----- Korrekturzeichen: kleine Leiste unter dem Wort -----
  const leisteZu = () => { leiste?.remove(); leiste = null; document.removeEventListener("pointerdown", aussen, true); };
  function aussen(ev) { if (leiste && !leiste.contains(ev.target)) leisteZu(); }
  function zeichenWaehlen(i) {
    const schonOffen = leiste?.dataset.index === String(i);
    leisteZu();
    if (schonOffen) return;
    const wahl = (z) => () => { setzeWort(i, z); leisteZu(); knoepfe[i].focus({ preventScroll: true }); };
    leiste = el("div", { class: "sz-leiste", role: "menu" },
      BEREICHE.map((z) => el("button", { type: "button", class: "sz-wahl" + (neu.get(i) === z ? " gewaehlt" : ""), title: BEREICH_NAMEN[z], onclick: wahl(z) }, z)),
      neu.has(i) ? el("button", { type: "button", class: "sz-wahl sz-taste", title: "Zeichen entfernen", "aria-label": "Zeichen entfernen", onclick: wahl(null) }, "⌫") : null);
    leiste.dataset.index = String(i);
    blatt.append(leiste);
    const t = blatt.getBoundingClientRect(), k = knoepfe[i].getBoundingClientRect();
    leiste.style.left = `${Math.min(Math.max(4, k.left + k.width / 2 - t.left - leiste.offsetWidth / 2), Math.max(4, t.width - leiste.offsetWidth - 4))}px`;
    leiste.style.top = `${k.bottom - t.top + 2}px`;
    setTimeout(() => document.addEventListener("pointerdown", aussen, true));
  }

  const fokusAuf = (i) => { knoepfe.forEach((b, j) => { b.tabIndex = j === i ? 0 : -1; }); };
  woerter.forEach((w, i) => {
    const b = el("button", { type: "button", class: "kr-wort", tabindex: i ? "-1" : "0" }, w.text);
    b.addEventListener("click", () => { if (gesperrt) return; fokusAuf(i); (modus === "zeichen" ? zeichenWaehlen : schreiben)(i); });
    b.addEventListener("keydown", (ev) => {
      const j = i + ({ ArrowRight: 1, ArrowLeft: -1 }[ev.key] ?? 0);
      if (j !== i && knoepfe[j]) { ev.preventDefault(); leisteZu(); fokusAuf(j); knoepfe[j].focus(); }
      else if (ev.key === "Escape" && leiste) { ev.preventDefault(); ev.stopPropagation(); leisteZu(); }
    });
    knoepfe.push(b);
  });
  for (const z of zeilen) {
    const rand = el("div", { class: "kr-rand", "aria-live": "polite" });
    raender.push(rand);
    blatt.append(el("div", { class: "kr-zeile" }, el("div", { class: "kr-satz" }, z.flatMap((i) => [knoepfe[i], " "])), rand));
  }

  const jetzt = (nummern) => nummern.map((i) => neu.get(i) ?? woerter[i].text).join(" ");
  const geaendert = (nummern) => nummern.some((i) => neu.has(i));
  /** Ist eine ganze Zeile richtig, zählt sie auch dann, wenn jemand über die Grenzen einer Stelle hinweg verbessert hat. */
  function zeileRichtig(n) {
    let liste = [""];
    const z = zeilen[n];
    for (const i of z) {
      const s = woerter[i].stelle;
      if (s && s.woerter[0] !== i) continue;
      liste = liste.flatMap((v) => (s ? s.richtig : [woerter[i].text]).map((t) => `${v} ${t}`)).slice(0, 96);
    }
    const ist = form(jetzt(z));
    return liste.some((l) => form(l) === ist);
  }

  /** Stand jeder Stelle: "richtig" | "offen" (nichts geändert) | "versucht"; dazu Wörter, die richtig waren und es nicht mehr sind. */
  function auswerten() {
    const ganz = modus === "verbessern" ? zeilen.map((_, n) => zeileRichtig(n)) : [];
    const art = new Map(), schlimmer = [];
    for (const s of stellen) {
      if (modus === "zeichen") {
        const marken = s.woerter.filter((i) => neu.has(i)).map((i) => neu.get(i));
        if (s.frei) { schlimmer.push(...s.woerter.filter((i) => neu.has(i))); continue; }
        art.set(s, !marken.length ? "offen" : marken.every((m) => m === s.zeichen) ? "richtig" : "versucht");
        continue;
      }
      const ok = ganz[s.zeile] || s.richtig.some((r) => form(r) === form(jetzt(s.woerter)));
      if (s.frei) { if (!ok) schlimmer.push(...s.woerter.filter((i) => neu.has(i))); continue; }
      art.set(s, ok ? "richtig" : geaendert(s.woerter) ? "versucht" : "offen");
    }
    woerter.forEach((w, i) => {
      if (w.stelle || !neu.has(i)) return;
      if (modus === "zeichen" || (!ganz[zeilen.findIndex((z) => z.includes(i))] && form(neu.get(i)) !== form(w.text))) schlimmer.push(i);
    });
    const offene = fehler.filter((s) => art.get(s) !== "richtig");
    return { fehler, art, schlimmer: [...new Set(schlimmer)], offen: offene, richtig: fehler.length - offene.length };
  }

  /** Farben nach dem Prüfen. mitRand: Korrekturzeichen neben den Zeilen, in denen noch etwas offen ist. */
  function markieren(mitRand) {
    const e = auswerten();
    knoepfe.forEach((b) => b.classList.remove("richtig", "falsch", "versucht"));
    for (const s of fehler) if (e.art.get(s) !== "offen") for (const i of s.woerter) if (neu.has(i)) knoepfe[i].classList.add(e.art.get(s));
    e.schlimmer.forEach((i) => knoepfe[i].classList.add("falsch"));
    raender.forEach((r, n) => {
      r.replaceChildren(...(mitRand ? e.offen.filter((s) => s.zeile === n).map((s) => el("span", { class: "kr-am-rand", title: BEREICH_NAMEN[s.zeichen] }, s.zeichen)) : []));
    });
    return e;
  }

  function stelleLoesen(s) {
    if (modus === "zeichen") { s.woerter.forEach((i, k) => { if (k) neu.delete(i); else neu.set(i, s.zeichen); beschriften(i); }); }
    else s.woerter.forEach((i, k) => {
      if (k) { knoepfe[i].hidden = true; neu.set(i, ""); return; }
      neu.set(i, s.richtig[0]); beschriften(i);
    });
    s.woerter.forEach((i) => knoepfe[i].classList.add("richtig"));
  }

  return {
    element: blatt,
    erstesFeld: knoepfe[0],
    fehler, stellen, woerter, zeilen,
    abschliessen() { offen?.(false); leisteZu(); },
    stand: () => Object.fromEntries(neu),
    setzen(stand) { for (const [i, t] of Object.entries(stand ?? {})) if (woerter[i]) { neu.set(Number(i), t); beschriften(Number(i)); } },
    geaendert: () => neu.size,
    auswerten, markieren,
    /** Alles richtigstellen; im Modus „zeichen“ steht danach zusätzlich die Verbesserung im Text. */
    loesung() {
      woerter.forEach((w, i) => { if (!w.stelle || w.stelle.frei) { neu.delete(i); beschriften(i); } });
      fehler.forEach(stelleLoesen);
      raender.forEach((r) => r.replaceChildren());
    },
    verbesserungZeigen() {
      if (modus !== "zeichen") return;
      for (const s of fehler) {
        s.woerter.slice(1).forEach((i) => { knoepfe[i].hidden = true; });
        knoepfe[s.woerter[0]].replaceChildren(el("del", {}, s.falsch), " ", el("ins", {}, s.richtig[0]), el("sup", { class: "kr-marke" }, s.zeichen));
        knoepfe[s.woerter[0]].classList.add("richtig");
      }
    },
    eineLoesen() {
      const s = auswerten().offen[0];
      if (!s) return false;
      stelleLoesen(s);
      return true;
    },
    sperren() { this.abschliessen(); gesperrt = true; knoepfe.forEach((b) => { b.disabled = true; }); },
  };
}

/** „R 2 · Z 1“ */
export const bereicheZaehlen = (stellen) => BEREICHE.map((b) => [b, stellen.filter((s) => s.zeichen === b).length]).filter(([, n]) => n).map(([b, n]) => `${b} ${n}`).join(" · ");

export function fehlerfinden(a) {
  const modus = a.modus ?? "verbessern";
  const feld = korrekturFeld(a.text, { modus });
  let versuche = 0;
  const zaehler = el("div", { class: "fortschritt sz-zaehler", hidden: true });
  return {
    element: el("div", {},
      el("div", { class: "fortschritt" }, modus === "zeichen"
        ? "Tippe ein Wort an, bei dem etwas nicht stimmt, und wähle das Korrekturzeichen. Fehlt ein Satzzeichen, tippe das Wort davor oder danach an."
        : "Tippe ein Wort an, um es zu verbessern: Schreib es neu, ergänze ein Satzzeichen oder lösche es ganz. Nicht jedes Wort ist falsch!"),
      feld.element, zaehler),
    erstesFeld: feld.erstesFeld,
    pruefen() {
      feld.abschliessen();
      if (!feld.geaendert()) return { ok: false, leer: true, meldung: modus === "zeichen" ? "Tippe zuerst die Stellen an, die falsch sind." : "Verbessere zuerst die Stellen, die falsch sind." };
      versuche++;
      const e = feld.markieren(versuche >= 2);
      if (!e.offen.length && !e.schlimmer.length) { feld.verbesserungZeigen(); return { ok: true, meldung: "" }; }
      const versucht = e.offen.filter((s) => e.art.get(s) === "versucht").length;
      const t = [];
      if (e.offen.length) t.push(`${e.offen.length === 1 ? "Ein Fehler ist" : `${e.offen.length} Fehler sind`} noch offen (${bereicheZaehlen(e.offen)}).`);
      if (versucht) t.push(modus === "zeichen"
        ? (versucht === 1 ? "Eine Stelle hast du gefunden, aber das Zeichen passt nicht (gelb)." : `${versucht} Stellen hast du gefunden, aber das Zeichen passt nicht (gelb).`)
        : (versucht === 1 ? "Eine Stelle hast du geändert, sie stimmt aber noch nicht (gelb)." : `${versucht} Stellen hast du geändert, sie stimmen aber noch nicht (gelb).`));
      if (e.schlimmer.length) t.push(modus === "zeichen"
        ? (e.schlimmer.length === 1 ? "Ein Wort ist markiert, obwohl es richtig ist (rot)." : `${e.schlimmer.length} Wörter sind markiert, obwohl sie richtig sind (rot).`)
        : (e.schlimmer.length === 1 ? "Ein Wort war vorher richtig (rot)." : `${e.schlimmer.length} Wörter waren vorher richtig (rot).`));
      if (versuche >= 2 && e.offen.length) t.push("Die Zeichen am Rand zeigen, in welcher Zeile noch etwas steckt.");
      return { ok: false, meldung: t.join(" "), regeln: e.offen.map((s) => s.regel).filter(Boolean) };
    },
    loesungZeigen() { feld.abschliessen(); feld.loesung(); feld.verbesserungZeigen(); },
    hilfen: {
      feder: () => { feld.abschliessen(); return feld.eineLoesen(); }, // Störfilter: löst eine Stelle
      lupe() {                                                          // Scanner: zählt die Fehler je Bereich
        zaehler.textContent = `🔍 Scanner: Im Text ${feld.fehler.length === 1 ? "steckt ein Fehler" : `stecken ${feld.fehler.length} Fehler`} (${bereicheZaehlen(feld.fehler)}).`;
        zaehler.hidden = false;
        return true;
      },
    },
    punkte() { const e = feld.auswerten(); return { punkte: Math.max(0, e.richtig - e.schlimmer.length), max: feld.fehler.length }; },
    sperren() { feld.sperren(); },
  };
}
