# Sound

Hintergrundmusik von Orthos. Alle Stücke stammen von [OpenGameArt.org](https://opengameart.org) und stehen unter **CC0**
(*Tragic ambient main menu* zusätzlich unter OGA-BY 3.0). Eine Nennung ist nicht vorgeschrieben – wir nennen die Interpreten trotzdem gern.

| Datei | Wo sie läuft | Stück | Interpret | Quelle |
|---|---|---|---|---|
| `intro.mp3` | Titel und Intro, dazu die Feier auf der Station nach dem Bericht bei Vega | Enchanted Tiki 86 | cynicmusic (cynicmusic.com) | https://opengameart.org/content/enchanted-tiki-86 |
| `station.mp3` | Station Orthos | Woobly Sci Fi Melody With Shield Array | Tozan | https://opengameart.org/content/woobly-sci-fi-melody-with-shield-array |
| `kolonios.ogg` | Kolonios-Gürtel | Unstable Field | Centurion_of_war | https://opengameart.org/content/unstable-field |
| `orthogon.ogg` | Orthogon | Galactic Temple | yd | https://opengameart.org/content/galactic-temple |
| `organon.ogg` | Organon | Tragic ambient main menu | Brandon Morris (brandon75689) | https://opengameart.org/content/tragic-ambient-main-menu |
| `echo.ogg` | Echo | Dark Intro | Nikke | https://opengameart.org/content/dark-intro |
| `kampf.ogg` | Bosskämpfe | Fast fight / battle music | Ville Nousiainen (mutkanto) | https://opengameart.org/content/fast-fight-battle-music |
| `endboss.mp3` | Kampf gegen MEDIAN | Chase | Adiutorium | https://opengameart.org/content/chase-2 |
| `ende.ogg` | Nach dem Sieg über MEDIAN bis zum Bericht bei Vega | Observing The Star (aus *Another space background track*) | yd | https://opengameart.org/content/another-space-background-track |
| `sieg.mp3` | Sieg über einen Boss | Victory | celestialghost8 | https://opengameart.org/content/victory |
| `sieg_endboss.ogg` | Sieg über MEDIAN (Finale) | Sega Mega Drive/Genesis Victory Jingle | Spring Spring (Julie Damsgaard) | https://opengameart.org/content/sega-mega-drivegenesis-victory-jingle |

Die Station ist ursprünglich eine MIDI-Datei. Browser spielen MIDI nicht ab, darum liegt hier eine MP3-Fassung (mit dem General-MIDI-Klangsatz FluidR3 erzeugt, die Stille am Anfang gekürzt).

## Technik

Welche Datei wo läuft und wie laut, steht in `src/musik.js` (`MUSIK`, Jingles in `JINGLES`). Die Soundeffekte brauchen keine Dateien:
Sie werden direkt im Browser erzeugt (`src/ton.js`).

Neue Musik bitte nur hochladen, wenn sie frei verwendet werden darf (eigene Stücke oder passende Lizenz). Das Repository ist öffentlich.
