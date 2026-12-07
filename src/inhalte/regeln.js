// Regelkarten: Sie erscheinen nach einem Fehler unter der Rückmeldung.
// Die Kennungen und Texte folgen docs/fehlerkatalog.md (Regel, Probe, Beispiel – alle Beispiele selbst geschrieben).
// Eine Aufgabe nennt ihre Regel mit  regel: "Z4"  (oder mehrere: ["Z4", "Z5"]).
// Im Aufgabentyp „satzzeichen“ kann jede Lücke ihre eigene Regel haben: {,#Z5}

export const REGELN = {
  Z1: {
    titel: "Aufzählung",
    regel: "Gleichrangige Wörter oder Wortgruppen trennt man durch Komma – außer, sie sind mit und, oder, sowie, bzw., weder … noch oder entweder … oder verbunden.",
    probe: "Kann ich „und“ einsetzen? Dann ist es eine Aufzählung.",
    beispiel: "An Bord sind Wasser, Treibstoff, Ersatzteile und zwei Medipacks.",
  },
  Z2: {
    titel: "Hauptsatz neben Hauptsatz",
    regel: "Vollständige Hauptsätze trennt man durch Komma. Vor und/oder ist das Komma freigestellt.",
    probe: "Subjekt und gebeugtes Verb suchen: Zwei Paare bedeuten zwei Sätze.",
    beispiel: "Der Motor brummt, die Lichter flackern, die Crew wartet.",
  },
  Z3: {
    titel: "Gegensatz: aber, sondern, doch, jedoch",
    regel: "Vor entgegensetzenden Konjunktionen wie aber, sondern, doch und jedoch steht ein Komma.",
    probe: "Drückt das Wort einen Gegensatz aus? Dann Komma davor.",
    beispiel: "Das Signal ist schwach, aber lesbar.",
  },
  Z4: {
    titel: "Hauptsatz und Nebensatz",
    regel: "Ein Nebensatz wird durch Komma vom Hauptsatz getrennt – egal, ob er vorn, hinten oder in der Mitte steht.",
    probe: "Nebensätze beginnen mit einem Einleitewort (weil, dass, ob, wenn, obwohl, nachdem …) und enden mit dem gebeugten Verb. Das Komma steht VOR dem Einleitewort.",
    beispiel: "Nachdem die Antenne repariert war, kam die erste Nachricht an.",
  },
  Z5: {
    titel: "Eingeschobener Nebensatz",
    regel: "Steht ein Nebensatz (oft ein Relativsatz) mitten im Hauptsatz, braucht er zwei Kommas: eins davor und eins danach.",
    probe: "Lass den Nebensatz weg. Der Rest muss ein vollständiger Satz sein. Das zweite Komma steht direkt hinter dem gebeugten Verb des Nebensatzes.",
    beispiel: "Die Sonde, die gestern gestartet ist, sendet schon Bilder.",
  },
  Z6: {
    titel: "Mehrere Nebensätze",
    regel: "Auch Nebensätze untereinander trennt man durch Komma, wenn sie nicht mit und/oder verbunden sind.",
    probe: "Jedes gebeugte Verb gehört zu einem eigenen Satz. Zwischen zwei Sätzen steht ein Komma.",
    beispiel: "Weil der Funkspruch, den Tarek empfangen hatte, verrauscht war, schickte Vega einen Scanner los.",
  },
  Z7: {
    titel: "Infinitivgruppe mit zu",
    regel: "Das Komma ist Pflicht, wenn die Gruppe mit um, ohne, statt, anstatt, außer oder als beginnt, von einem Nomen abhängt oder ein Hinweiswort hat (daran, darauf, es …). Sonst ist es erlaubt – im Zweifel setzen.",
    probe: "Steht um/ohne/anstatt am Anfang oder ein Hinweiswort davor? Dann Komma vor der ganzen Gruppe, nicht hinter „um“.",
    beispiel: "Die Crew trainiert täglich, um im Notfall bereit zu sein.",
  },
  Z8: {
    titel: "Anrede und Ausruf",
    regel: "Anreden, Ausrufe und Stellungnahmen wie ja, nein, doch werden durch Komma abgetrennt.",
    probe: "Kann ich das Wort weglassen, ohne dass der Satz unvollständig wird? Dann abtrennen.",
    beispiel: "Kommandantin, der Kontakt steht. – Ja, ich höre Sie.",
  },
  Z9: {
    titel: "Einschub und Nachtrag",
    regel: "Einschübe und nachgestellte Erläuterungen trennt man ab, oft eingeleitet durch und zwar, nämlich, vor allem, insbesondere, d. h., z. B. Ein Einschub in der Mitte braucht zwei Kommas.",
    probe: "Lässt sich der Teil weglassen und erklärt er etwas genauer? Dann Kommas.",
    beispiel: "Wir landen morgen, und zwar auf dem Nordkontinent.",
  },
  Z10: {
    titel: "Vergleich mit wie und als",
    regel: "Vor wie und als steht nur dann ein Komma, wenn ein ganzer Satz mit gebeugtem Verb folgt.",
    probe: "Folgt nach wie/als ein gebeugtes Verb? Dann Komma, sonst nicht.",
    beispiel: "Das Schiff ist schneller als die Sonde. – Das Schiff ist schneller, als wir dachten.",
  },
  Z11: {
    titel: "Wörtliche Rede",
    regel: "Begleitsatz vorn: Doppelpunkt, dann „…“. Begleitsatz hinten: „…“, dann Komma. Frage- und Ausrufezeichen bleiben in der Rede, der Punkt der Rede entfällt.",
    probe: "Wo steht der Begleitsatz (sagt, fragt, meldet …)? Davor Doppelpunkt, danach Komma hinter dem schließenden Anführungszeichen.",
    beispiel: "Vega fragt: „Wie stark ist das Signal?“ – „Stark genug“, meldet Tarek.",
  },
  Z12: {
    titel: "Zitieren",
    regel: "Zitate stehen in Anführungszeichen, die Belegstelle folgt in Klammern. Der Satzpunkt steht hinter der Klammer. Auslassungen kennzeichnet man mit […].",
    probe: "Steht alles Wörtliche in „…“ und ist die Stelle angegeben?",
    beispiel: "Im Bericht heißt es, das Signal sei „deutlich schwächer […] als erwartet“ (Z. 12).",
  },
  Z13: {
    titel: "Satzschlusszeichen",
    regel: "Aussagen enden mit Punkt, direkte Fragen mit Fragezeichen, Aufforderungen und Ausrufe mit Ausrufezeichen. Eine indirekte Frage (…, ob …; …, wann …) ist ein Aussagesatz und endet mit Punkt.",
    probe: "Steht das Verb am Satzanfang oder ein Fragewort vorn, und wird wirklich gefragt? Dann Fragezeichen. Ist die Frage nur berichtet (ob, wann, wie im Nebensatz)? Dann Punkt.",
    beispiel: "Tarek will wissen, ob das Signal stabil ist. – Ist das Signal stabil?",
  },
  Z14: {
    titel: "Punkt bei Abkürzungen",
    regel: "Abkürzungen, die man beim Lesen ausspricht wie das volle Wort (z. B., usw., d. h., bzw., Nr., Dr.), bekommen einen Punkt. Buchstabenwörter und Maßeinheiten (EU, LKW, km, kg) bekommen keinen. Am Satzende steht nur ein Punkt.",
    probe: "Spreche ich die Abkürzung als ganzes Wort aus („zum Beispiel“)? Dann Punkt.",
    beispiel: "Die Crew braucht Ersatzteile, z. B. Filter, Dichtungen usw.",
  },
  Z15: {
    titel: "Doppelpunkt",
    regel: "Ein Doppelpunkt kündigt etwas an: eine Aufzählung, eine Erklärung, eine Zusammenfassung oder wörtliche Rede. Folgt ein ganzer Satz, schreibt man groß weiter.",
    probe: "Folgt etwas, das vorher angekündigt wurde (Folgendes, nämlich, Ergebnis)? Dann Doppelpunkt.",
    beispiel: "Für den Außeneinsatz braucht ihr drei Dinge: Helm, Sauerstoff und Funkgerät.",
  },
  R1: {
    titel: "das oder dass",
    regel: "„das“ ist Artikel oder Pronomen, „dass“ ist eine Konjunktion und leitet einen Nebensatz ein.",
    probe: "Lässt sich „dieses“, „welches“ oder „dies“ einsetzen? Dann „das“. Sonst „dass“.",
    beispiel: "Das Signal, das wir empfangen, zeigt, dass jemand antwortet.",
  },
};

/** Liefert die Regelkarten zu einer Kennung oder Liste von Kennungen (unbekannte werden übersprungen). */
export function regelnZu(ids) {
  return [...new Set([ids].flat().filter(Boolean))].map((id) => (REGELN[id] ? { id, ...REGELN[id] } : null)).filter(Boolean);
}
