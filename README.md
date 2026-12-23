# Orthos

Ein 3D-Browserspiel für den Deutschunterricht: Wer Funksprüche repariert, übt Rechtschreibung, Grammatik,
Zeichensetzung und Satzbau. Zielgruppe sind Schülerinnen und Schüler auf dem Weg zum Fachabitur oder Abitur.

> Im Sprachsystem kommt nur eine fehlerfreie Nachricht sicher an. Seit ein seltsames Rauschen die Funksprüche
> stört, braucht die Station jedes Crewmitglied, das Fehler findet und verbessert.

**Stand:** vollständig durchspielbar, von der Ankunft auf der Station bis zum Endgegner.

| Ort | Bereich | Inhalt |
|---|---|---|
| Station Orthos | Einstieg, Sprachlabor | erste Quests; sechs Nebenquests zu Wortarten, Satzgliedern, Tempus, Passiv, Modi und indirekter Rede, dazu Adverbialsätze (Diallo) und Zitieren (Feldt); nach dem Finale die Abschlussklausur |
| Kolonios-Gürtel | Zeichensetzung (Z) | Asteroiden in Form von Satzzeichen, Nebenquest Infinitivgruppen (Ilves), Endgegner Rauschkern |
| Orthogon | Rechtschreibung (R) | Tempel der rechten Winkel, Nebenquest Getrennt- und Zusammenschreibung (Winkler), Endgegner Obliquus |
| Organon | Grammatik (Gr) und Satzbau (Sb) | lebender Planet: Knochen, Muskeln, Nerven, Wirbelsäule, Nebenquest ein/kein (Olsen), Endgegner Malformis am Herz |
| Echo | alle Bereiche | Finale im alten Funkarchiv: vier Ebenen (Z, R, Gr, Sb) und MEDIAN |

**Selbst schreiben:** Neben Auswahl- und Lückenaufgaben gibt es Aufgaben, bei denen man selbst schreibt oder Fehler selbst findet:
- **Datenstrom:** ein Funkspruch ohne Lücken und Großbuchstaben (`src/ui/datenstrom.js`)
- **Fehler finden:** Stellen im Text selbst entdecken und verbessern oder mit R, Gr, Z, Sb markieren (`src/ui/korrektur.js`)
- **Verbessern:** einen fehlerhaften Satz richtig neu schreiben (`src/ui/verbessern.js`)
- **Abschlussklausur:** nach dem Finale einen Text von rund 230 Wörtern ohne Hilfe überarbeiten, mit Korrekturrand, Fehlerquotient und Auswertung nach Bereichen (`src/ui/klausur.js`)

Geprüft wird nur im Browser durch den Vergleich mit hinterlegten Lösungen: keine KI, keine Anmeldung, keine Übertragung von Daten.

**Freie Wahl der Welt:** Nach der Einführung auf der Station sind Kolonios-Gürtel, Orthogon und Organon sofort offen.
An der Luftschleuse und an jedem Shuttle öffnet sich eine Sternenkarte (`src/ui/kurswahl.js`): Man wählt, was man üben möchte,
fliegt von Welt zu Welt und macht später dort weiter, wo man aufgehört hat. Im Fenster „Aufgaben“ lässt sich das Shuttle von überall rufen.
Echo wird freigeschaltet, wenn alle drei Welten geschafft sind und Kommandantin Vega die Berichte hat. Innerhalb einer Welt bauen die Quests aufeinander auf.

Beim ersten Flug zu jeder Welt zeigt eine kurze **Anflugsequenz** mit Kinobalken, wie das Shuttle aus dem Hyperraum kommt,
das Ziel ansteuert und landet (auf Echo mit Störsignal und Alarm). Sie lässt sich mit „Überspringen“ oder Esc abbrechen;
danach geht jeder Flug wie gewohnt mit einer Schwarzblende (`src/grafik3d/anflug.js`).

Weitere Zwischensequenzen (alle einmal pro Spielstand, alle überspringbar):
- **Andocken** an der Station nach dem Prolog (`src/grafik3d/andocken.js`; nicht, wenn das Intro übersprungen wird).
- **Auftritt** jedes Endgegners vor dem Kampf mit Namenstafel und einem Störsignal voller typischer Fehler seines Bereichs,
  **Sieg-Szene** danach: Das Rauschen steigt auf und verfliegt, die Station meldet sich wieder (`src/grafik3d/szenen.js`).
- **Finale** nach MEDIAN: Welt für Welt verschwindet das Rauschen, die Funksprüche werden vor den Augen korrigiert,
  dann feiert die Station, die Crew stellt sich vor und der Abspann läuft (`src/grafik3d/finale.js`).
  Kommandantin Vega bietet den Abspann danach noch einmal an.

**MEDIAN** ist eine kybernetische Lebensform, die aus allen gespeicherten Funksprüchen gelernt hat und jeden Text
zur wahrscheinlichsten Fassung glättet – samt der häufigsten Fehler. Das Finale zeigt so nebenbei, warum
„klingt richtig“ und „ist richtig“ nicht dasselbe sind und warum man Werkzeuge nur nutzen kann, wenn man die Regeln selbst kennt.

## Online spielen

Das Spiel läuft direkt im Browser, auch auf dem Handy: **https://lxbatz.github.io/orthos/**

<img src="docs/qr-code.png" alt="QR-Code zu https://lxbatz.github.io/orthos/" width="200">

Den QR-Code gibt es als [PNG](docs/qr-code.png) und als [SVG](docs/qr-code.svg) (für Ausdrucke und Beamer, bleibt in jeder Größe scharf).

## Starten

Kein Build-Schritt nötig. Einen kleinen Webserver im Ordner starten, z. B.:

```bash
python3 -m http.server 8000
```

Dann `http://localhost:8000/` im Browser öffnen.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/inhalte/` | Aufgaben, Quests, Gegenstände, Sprungpunkte |
| `src/welt/` | Karten (Raster, Figuren, Objekte, Abläufe) und Ziele |
| `src/grafik3d/` | 3D-Grafik mit Three.js (Station, Figuren, Effekte, Steuerung) |
| `src/ui/` | Fenster, Aufgabentypen, HUD, Bordcomputer (Crewakte, Status, Training, Logbuch, Regelarchiv) |
| `tools/` | Lehrerzimmer (Auswertung der Spielstände) und Lehrercodes |
| `docs/` | Fehlerkatalog, Planung und QR-Code zum Spiel |

## Für Lehrkräfte

- **Bordcomputer** (Knopf oben, Taste B, Konsole auf der Station, Shuttle in jeder Welt): Crewakte, Status (Lernstand), Logbuch (XP-Verlauf, Spielzeit, Quests, Fehler im ersten Versuch) und **Regelarchiv**. Dort sammeln die Lernenden die Regelkarten, üben sie als Karteikarten und nehmen sie mit: als Druckbogen (doppelseitig zum Ausschneiden) oder als Datei für Anki und Quizlet. Alles liest direkt aus dem Spielstand, ohne Datei.
- **Training** (Reiter im Bordcomputer): übt gezielt die eigenen Fehler. Eine Runde hat acht Aufgaben: zuerst Baustellen, dann Regeln mit einem Fehler in letzter Zeit, zum Schluss etwas zum Auffrischen. Nach einem Fehler folgt am Ende eine andere Aufgabe zur selben Regel. Drei richtige Aufgaben in Folge beheben eine Baustelle. Einzelne Regeln lassen sich auch aus dem Regelarchiv heraus üben. Höchstens 30 XP am Tag. Das Dashboard zeigt Runden und Treffer je Person.
- **Dashboard** (`tools/dashboard.html`, ohne Passwort): wertet Spielstand-Dateien aus, etwa für eine ganze Klasse. Im Spiel ist es nicht mehr verlinkt; Lernende nutzen den Bordcomputer.
- **Lehrercodes** (`tools/lehrercodes.html`): Codes für XP-Belohnungen im Unterricht.
- **Handy und Tablet:** In Diktaten und Lückentexten erscheint eine eigene Bildschirmtastatur (QWERTZ mit Umlauten und Satzzeichen). Sie macht keine Wortvorschläge, korrigiert nicht automatisch und schreibt Satzanfänge nicht von selbst groß – die Gerätetastatur würde das tun.

## Herkunft

Das technische Grundgerüst stammt aus *Die Chroniken von Eldoria*, einem Rollenspiel für Deutsch als Fremdsprache.
Idee, Game Direction und fachliche Leitung: Alexander Batzke. Programmierung, Grafik und Texte: Claude Code.
*KASI*, die Roboterkatze der Station, ist ein Geschenk aus dem Projekt *Flurfunk* (Modell: `tools/blender/robokatze.py`).

Musik: OpenGameArt.org (CC0), Interpreten und Links in [`Sound/README.md`](Sound/README.md).

Making-of (wie das Spiel entstanden ist, mit Prompts, Meilensteinen und Grenzen): [`making-of/index.html`](making-of/index.html), online unter https://lxbatz.github.io/orthos/making-of/
