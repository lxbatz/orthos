# Orthos – Arbeitsregeln

Browser-Spiel in 3D (Three.js, ES-Module ohne Build-Schritt) für den Deutschunterricht an Berufskollegs
und Gymnasien: Fachabitur und Abitur, Muttersprachlerinnen und Muttersprachler.
Ziel ist **sprachliche Richtigkeit**: Rechtschreibung, Grammatik, Zeichensetzung und Satzbau.
Das technische Grundgerüst stammt aus dem Schwesterprojekt *Die Chroniken von Eldoria* (DaF/DSD).

## Welt und Geschichte

Science-Fiction: Raumstation Orthos, Planeten, Raumschiffe. Ein kosmisches **Rauschen** stört alle Funksprüche:
Es verdreht Buchstaben, verschluckt Kommas und wirft Sätze durcheinander. Nur fehlerfreie Nachrichten kommen an.
Jede Aufgabe ist darum eine Reparatur: einen Funkspruch, ein Logbuch, eine Anzeige, eine Navigationsanweisung
fehlerfrei machen. Keine Fantasy-Begriffe (Reiche, Zauber, Tränke) in neuen Texten.

## Der Fehlerkatalog ist die Grundlage

Vor neuen Aufgaben, Quests oder Bosskämpfen **`docs/fehlerkatalog.md`** lesen. Die Bereiche folgen den
Korrekturzeichen am Rand, die Lernende aus ihren Klausuren kennen:
- **R** Rechtschreibung (das/dass, Groß- und Kleinschreibung, Getrennt- und Zusammenschreibung, s/ss/ß …)
- **Gr** Grammatik (Kasus, Präpositionen, Kongruenz, Tempus, Konjunktiv …)
- **Z** Zeichensetzung (Kommas bei Nebensätzen, Infinitivgruppen, Einschüben, Aufzählungen …)
- **Sb** Satzbau (Verbstellung, Satzgefüge, unvollständige Sätze …)

Für jede Aufgabe gilt:
- Jede Quest hat einen Bereich (`fertigkeit` in `src/inhalte/quests.js`: `r`, `gr`, `z`, `sb`) und einen Hinweis in `BEZUG`.
- Jede Aufgabe hat eine **`erklaerung`**: die Regel in einem Satz plus eine Probe (Ersatzprobe, Umstellprobe …).
- Jede Aufgabe nennt ihre **`regel`** (Kennung aus dem Katalog, z. B. `"Z5"`). Nach einem Fehler erscheint dazu die Regelkarte aus `src/inhalte/regeln.js`.
  Im Typ `satzzeichen` kann jede Lücke eine eigene Regel haben: `{,#Z5}`.
- Schreibaufgaben (`datenstrom`, `fehlerfinden`, `verbessern`, Abschlussklausur) prüft das Spiel nur im Browser gegen hinterlegte Lösungen:
  **keine KI, keine Anmeldung, kein Upload** (ausdrücklicher Wunsch der Lehrkraft). Jede sprachlich richtige Verbesserung muss als Lösung eingetragen sein.
- Sätze in Fachabitur-Niveau: echte Satzgefüge, Fachwörter aus Ausbildung und Beruf, keine Kinderbuchsätze.
- Ablenker sind die **typischen Fehler** aus dem Katalog, keine Zufallsfehler.

## Urheberrecht

Das Repository ist **öffentlich**. Übungsblätter aus Verlagen, Scans und Kopiervorlagen sind geschützt.
**Keine Scans, keine Originalsätze, keine Verlagsdateien ins Repository.** Die Lehrkraft lädt Material nur im Chat hoch.
Daraus werden nur Fehlertypen, Regeln und Aufgabenformate übernommen; alle Sätze und Texte werden neu geschrieben.

## Technik und Ablauf

- Inhalte: `src/inhalte/*.js`, Karten: `src/welt/*.js`, 3D: `src/grafik3d/*.js`. Die Aufgabentypen stehen in `src/ui/aufgaben.js`.
- Gegner: Endgegner in `src/grafik3d/gegner.js` (Obliquus aus geraden Würfeln in `orthogon3d.js`, Wunsch der Lehrkraft: In Orthogon ist alles rechtwinklig), kleine Gegner in `src/grafik3d/kleingegner.js`, ihr Verhalten in `action.js`.
- Neue Quests in `src/inhalte/quests.js` eintragen (Lehrerzimmer, dazu der Hinweis in `BEZUG`), Schritte einer Welt in `src/welt/weltstand.js` (daraus entstehen Aufgabenliste und Kurswahl), Nebenquests in `src/welt/ziele.js`, Sprungpunkte in `src/inhalte/sprungpunkte.js`.
- Die drei Welten sind frei wählbar (Wunsch der Lehrkraft): Dialoge in einer Welt dürfen nicht voraussetzen, dass eine andere schon geschafft ist. Echo kommt erst nach allen dreien.
- Training im Bordcomputer: Aufgaben in `src/inhalte/training.js` (mindestens drei je Regel, eigene Sätze aus Ausbildung und Beruf), Auswahl und Ablauf in `src/ui/training.js`.
  Neue Regeln brauchen dort eigene Aufgaben; neue Quests in `QUEST_AUFGABEN` eintragen, damit ihre Aufgaben im Training wiederkommen.
- Neue Namen der Spielwelt (Planeten, Orte, Figuren, Schiffe, besondere Gegenstände) in `src/ui/weltwoerter.js` eintragen.
  Sie erscheinen dann überall kursiv. Achtung: In Aufgaben zur Rechtschreibung dürfen keine Weltwörter vorkommen, die wie Fehler aussehen.
- Figuren (Köpfe, Frisuren, Kleidung, Ausrüstung) und Objekte aus Blender: Skripte in `tools/blender/` (siehe dortige README), neue Figuren über `AUSSEHEN` in `src/grafik16/figuren.js` (Kopf-, Haar-, Bartform, Anzug), erzeugte Daten in `src/grafik3d/*_daten.js` nie von Hand ändern.
- Oberflächen mit Relief (Normal Maps, Glanzkarten, Detail-Texturen für Objekte und Figuren) entstehen beim Laden in `src/grafik3d/oberflaechen.js`.
  Nur auf den Stufen „Hoch“ und „Mittel“ (`details` in `qualitaet.js`); auf „Niedrig“ bleiben die einfachen Texturen. Neue Objekte bekommen eine `oberflaeche` (z. B. `"metall"`, `"stein"`, `"gestein"`, `"zelt"`).
- Neue Karten: Raster in `src/welt/<karte>.js`, Bauer in `src/grafik3d/<karte>3d.js`, eintragen in `src/welt/karten.js` und `BAUER` in `src/grafik3d/spiel.js`.
- Sprungcodes stehen im Spiel nur als SHA-256-Hash in `src/inhalte/codes.js`. Die Klartext-Liste für die Lehrkraft liegt
  auf ihren Wunsch in `tools/.lehrkraft/sprungcodes.md`; neue Sprungcodes dort mit eintragen.
  Das ist eine Ausnahme nur für *Orthos*: Im Schwesterprojekt *Eldoria* kommen Klartext-Codes nie ins Repository.
  Passwörter und andere Geheimnisse kommen nie ins Repository.
- Vor dem Commit mit einem automatischen Playwright-Durchlauf testen (Sprungpunkt setzen, Objekte benutzen, Aufgaben lösen, keine Seitenfehler).
- Keine Modellbezeichnungen in Commits, Code oder Doku.
