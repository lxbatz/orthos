// Aufgabentyp „datenstrom“: ein Funkspruch ohne Lücken und ohne Großbuchstaben. Man setzt die Wortgrenzen
// und die großen Anfangsbuchstaben wieder ein.
//
//   { typ: "datenstrom", frage, text, loesungen?, regel, erklaerung? }
//
// text:      der richtige Satz. Was eine eigene Regel übt, steht in {…#Regel}: "{Beim Treppensteigen#R7} muss man aufpassen."
// loesungen: weitere richtige Fassungen mit denselben Buchstaben (z. B. „sodass“ und „so dass“)
//
// Satzzeichen bleiben stehen und trennen von selbst. Bedienung: Ein Tipp auf einen Buchstaben beginnt dort ein neues
// Wort, der zweite macht ihn groß, der dritte nimmt beides zurück. Tastatur: Pfeiltasten und Leertaste.

import { el } from "./fenster.js";
import { ton } from "../ton.js";

const BUCHSTABE = /[\p{L}\p{N}]/u;

/** Zerlegt einen Satz in Zellen: { z, trenn, gross, neu, regel } (neu: beginnt ein Wort, trenn: Satzzeichen). */
export function stromZellen(text) {
  const zellen = [];
  let neu = true;
  for (const teil of text.trim().split(/(\{[^}]*\})/)) {
    const [inhalt, regel] = teil.startsWith("{") ? teil.slice(1, -1).split("#") : [teil];
    for (const c of inhalt) {
      if (/\s/.test(c)) { neu = true; continue; }
      const trenn = !BUCHSTABE.test(c);
      zellen.push({ z: c.toLowerCase(), trenn, gross: !trenn && c !== c.toLowerCase(), neu: !trenn && neu, regel: regel ?? null });
      neu = trenn;
    }
  }
  return zellen;
}

export function datenstrom(a) {
  const soll = stromZellen(a.text);
  const fassungen = [soll, ...(a.loesungen ?? []).map(stromZellen)];
  // fest: Nach einem Satzzeichen (und am Anfang) beginnt ohnehin ein Wort
  const fest = soll.map((c, i) => !c.trenn && (i === 0 || soll[i - 1].trenn));
  const neu = [...fest], gross = soll.map(() => false);
  const knoepfe = [];
  let gesperrt = false, versuche = 0;
  const zaehler = el("div", { class: "fortschritt sz-zaehler", hidden: true });

  function anzeigen(i) {
    const b = knoepfe[i];
    b.textContent = gross[i] ? soll[i].z.toLocaleUpperCase("de") : soll[i].z;
    b.classList.toggle("ds-neu", neu[i] && i > 0);
    b.classList.toggle("ds-gross", gross[i]);
    b.classList.remove("falsch", "richtig");
    b.setAttribute("aria-label", `${b.textContent}${neu[i] ? ", Wortanfang" : ""}`);
  }
  function weiterschalten(i) {
    if (gesperrt || soll[i].trenn) return;
    if (!neu[i]) neu[i] = true;
    else if (!gross[i]) gross[i] = true;
    else { gross[i] = false; neu[i] = fest[i]; }
    anzeigen(i);
    ton("klick");
  }

  const strom = el("div", { class: "ds-strom kein-weltwort", role: "group", "aria-label": "Datenstrom" });
  soll.forEach((c, i) => {
    if (c.trenn) { const s = el("span", { class: "ds-zeichen" }, c.z); knoepfe.push(s); 
      // Satzzeichen nie allein in eine neue Zeile rutschen lassen
      const davor = knoepfe[i - 1];
      if (davor?.tagName === "BUTTON" && /[,.;:!?“)]/.test(c.z)) { const paar = el("span", { class: "ds-paar" }); davor.replaceWith(paar); paar.append(davor, s); } else strom.append(s);
      return;
    }
    const b = el("button", { type: "button", class: "ds-zelle", tabindex: i === 0 ? "0" : "-1" }, c.z);
    b.addEventListener("click", () => { merken(i); weiterschalten(i); });
    b.addEventListener("keydown", (ev) => {
      const schritt = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!schritt) return;
      ev.preventDefault();
      let j = i + schritt;
      while (soll[j]?.trenn) j += schritt;
      if (knoepfe[j]) { merken(j); knoepfe[j].focus(); }
    });
    knoepfe.push(b);
    strom.append(b);
  });
  function merken(i) { knoepfe.forEach((b, j) => { if (!soll[j].trenn) b.tabIndex = j === i ? 0 : -1; }); }

  /** Fehler gegenüber der ähnlichsten Fassung: { fehlt, zuviel, gross, stellen: Set, regeln } */
  function auswerten() {
    let beste = null;
    for (const f of fassungen) {
      const e = { fehlt: 0, zuviel: 0, gross: 0, stellen: new Set(), regeln: [] };
      f.forEach((c, i) => {
        if (c.trenn) return;
        let falsch = true;
        if (c.neu && !neu[i]) e.fehlt++;
        else if (!c.neu && neu[i] && !fest[i]) e.zuviel++;
        else if (c.gross !== gross[i]) e.gross++;
        else falsch = false;
        if (falsch) { e.stellen.add(i); e.regeln.push(c.regel ?? soll[i - 1]?.regel ?? null); }
      });
      if (!beste || e.stellen.size < beste.stellen.size) beste = e;
    }
    return beste;
  }
  const zeigen = (f) => {
    f.forEach((c, i) => { if (c.trenn) return; neu[i] = c.neu || fest[i]; gross[i] = c.gross; anzeigen(i); knoepfe[i].classList.add("richtig"); });
  };

  return {
    element: el("div", {},
      el("div", { class: "fortschritt" }, "Tippe auf den Buchstaben, mit dem ein neues Wort beginnt. Ein zweiter Tipp macht ihn groß, ein dritter nimmt beides zurück.", el("span", { class: "nur-tastatur" }, " Mit der Tastatur: ← → und Leertaste.")),
      strom, zaehler),
    erstesFeld: knoepfe.find((b, i) => !soll[i].trenn),
    pruefen() {
      const e = auswerten();
      if (neu.every((n, i) => n === fest[i]) && !gross.some(Boolean)) return { ok: false, leer: true, meldung: "Setz zuerst die Wortgrenzen und die großen Anfangsbuchstaben." };
      versuche++;
      knoepfe.forEach((b, i) => { b.classList.remove("falsch", "richtig"); if (!soll[i].trenn && (versuche >= 2 || !e.stellen.size)) b.classList.toggle(e.stellen.has(i) ? "falsch" : "richtig", e.stellen.has(i) || !e.stellen.size); });
      if (!e.stellen.size) return { ok: true, meldung: "" };
      const t = [];
      if (e.fehlt) t.push(e.fehlt === 1 ? "Eine Wortgrenze fehlt." : `${e.fehlt} Wortgrenzen fehlen.`);
      if (e.zuviel) t.push(e.zuviel === 1 ? "Eine Wortgrenze ist zu viel." : `${e.zuviel} Wortgrenzen sind zu viel.`);
      if (e.gross) t.push(e.gross === 1 ? "Ein Anfangsbuchstabe hat die falsche Größe." : `${e.gross} Anfangsbuchstaben haben die falsche Größe.`);
      if (versuche >= 2) t.push("Die Stellen sind rot markiert.");
      const regeln = [...new Set(e.regeln.map((r) => r ?? [a.regel].flat()[0]).filter(Boolean))];
      return { ok: false, meldung: t.join(" "), regeln };
    },
    loesungZeigen() { zeigen(soll); },
    hilfen: {
      // Störfilter: setzt eine Stelle richtig
      feder() {
        const i = [...auswerten().stellen][0];
        if (i == null) return false;
        neu[i] = soll[i].neu || fest[i]; gross[i] = soll[i].gross;
        anzeigen(i);
        knoepfe[i].classList.add("richtig");
        return true;
      },
      // Scanner: zählt Wörter und Großbuchstaben
      lupe() {
        zaehler.textContent = `🔍 Scanner: Der Text hat ${soll.filter((c) => c.neu).length} Wörter, ${soll.filter((c) => c.gross).length} davon beginnen groß.`;
        zaehler.hidden = false;
        return true;
      },
    },
    punkte() {
      const max = soll.filter((c) => c.neu).length;
      return { punkte: Math.max(0, max - auswerten().stellen.size), max };
    },
    sperren() { gesperrt = true; knoepfe.forEach((b) => { if (b.tagName === "BUTTON") b.disabled = true; }); },
  };
}
