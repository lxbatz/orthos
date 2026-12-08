# Orthos

Ein 3D-Browserspiel für den Deutschunterricht: Wer Funksprüche repariert, übt Rechtschreibung, Grammatik,
Zeichensetzung und Satzbau. Zielgruppe sind Schülerinnen und Schüler auf dem Weg zum Fachabitur oder Abitur.

> Im Orthos-System kommt nur eine fehlerfreie Nachricht sicher an. Seit ein seltsames Rauschen die Funksprüche
> stört, braucht die Station jedes Crewmitglied, das Fehler findet und verbessert.

**Stand:** Grundgerüst. Die Raumstation (Kommandodeck) mit zwei Beispiel-Quests ist spielbar;
Planeten, Raumschiffe und die eigentlichen Aufgaben folgen, sobald der Fehlerkatalog steht.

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
| `src/ui/` | Fenster, Aufgabentypen, HUD, Crewausweis |
| `tools/` | Lehrerzimmer (Auswertung der Spielstände) und Lehrercodes |
| `docs/` | Fehlerkatalog und Planung |

## Für Lehrkräfte

- **Dashboard** (`tools/dashboard.html`, ohne Passwort): wertet Spielstand-Dateien aus – für Lernende allein oder für eine ganze Klasse. Im Spiel zeigt „📊 Lernstand“ (Taste L) eine Kurzfassung.
- **Lehrercodes** (`tools/lehrercodes.html`): Codes für XP-Belohnungen im Unterricht.

## Herkunft

Das technische Grundgerüst stammt aus *Die Chroniken von Eldoria*, einem Rollenspiel für Deutsch als Fremdsprache.
Idee, Game Direction und fachliche Leitung: Alexander Batzke. Programmierung, Grafik und Texte: Claude Code.
