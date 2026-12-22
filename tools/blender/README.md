# Blender-Werkzeuge

Figuren und Objekte, die mit Blender gebaut werden – ganz aus Python-Code, ohne Bildschirm (`pip install bpy`).
Die Skripte sind die Quelle; die erzeugten Daten liegen als JavaScript-Module in `src/grafik3d/`.

| Skript | Erzeugt | Inhalt |
|---|---|---|
| `figuren.py` (mit `koepfe.py`, `haare.py`, `kleidung.py`, `sdf.py`) | `src/grafik3d/figuren_daten.js` | alle Teile der Figuren: 8 Köpfe, Münder und Brauen je Ausdruck, 19 Frisuren, 5 Bärte, 2 Körper mit Händen und Stiefeln, 5 Anzüge, Ausrüstung |
| `objekte.py` | `src/grafik3d/objekte_daten.js` | Objekte mit eingebackener Umgebungsverschattung: Shuttle, Terminals, Funkkonsole, Konsole, Schleuse, Lichtsäule, Kistenstapel, Ausrüstungskisten, Frachtcontainer, Antenne |
| `robokatze.py` | `src/grafik3d/robokatze_daten.js` | *KASI*, die Roboterkatze der Station: Schalenteile, Kugelgelenke, 24 Knochen, Leuchtteile als eigenes Netz. Ein Geschenk aus dem Flurfunk-Projekt; Laufzeit in `src/grafik3d/robokatze.js` |

```bash
python3 tools/blender/figuren.py -- export src/grafik3d/figuren_daten.js     # alles, rund 100 Sekunden
python3 tools/blender/figuren.py -- teile /tmp/teile haar_bob kopf_m2         # einzelne Teile ausprobieren …
python3 tools/blender/figuren.py -- packen src/grafik3d/figuren_daten.js /tmp/teile   # … und aus einem vollständigen Ordner zusammenpacken
python3 tools/blender/objekte.py -- export src/grafik3d/objekte_daten.js
python3 tools/blender/robokatze.py -- export src/grafik3d/robokatze_daten.js
```

**Figuren:** Die Formen sind als Abstandsfelder beschrieben (`sdf.py`: Kugeln, Kapseln, Platten, Strähnen, weich verbunden).
Daraus entsteht ein feines Netz, das Blender ausdünnt; die Normalen kommen aus der Form selbst, darum wirken auch wenige
Dreiecke rund. Je Ecke werden Verschattung und Röte (Wangen, Nase, Ohren) gespeichert, je Dreieck ein Farbbereich (`FARBEN`).
Symmetrische Teile speichern nur eine Hälfte. Die Gelenke liegen genau dort, wo das Spiel sie hat (`src/grafik3d/figuren.js`).

- `koepfe.py`: Kopfformen `w1`–`w4`, `m1`–`m4` (Tabelle `FORMEN`), Münder, Brauen, Alien-Merkmale. Augäpfel und Lider baut das Spiel, weil sie sich bewegen.
- `haare.py`: Frisuren und Bärte aus dicken Strähnen auf einer Haarkappe (`LINIE` = Haaransatz).
- `kleidung.py`: Körper, Anzüge (`crew`, `kittel`, `weste`, `feld`, `taktik`) je für `m` und `w`, Abzeichen, Ausrüstung.

Das Spiel setzt die Teile in `src/grafik3d/figurteile.js` nach `AUSSEHEN` zusammen (`koerper`, `kopfform`, `haarform`, `bartform`,
`anzug`, `rang`, `tasche`), färbt sie und verbindet sie zu drei Meshes je Figur: Körper, Haare, Leuchtteile.

**Objekte:** Abgeschrägte Kanten, Paneele und Griffe; danach wird je Ecke die Umgebungsverschattung berechnet und mit
der Grundfarbe in die Vertexfarben gebacken. Im Spiel genügt ein Material ohne Textur (`src/grafik3d/blenderobjekte.js`).
Leuchtende und bewegte Teile (Bildschirme, Lampen, Triebwerksglühen, Schleusentore) setzt weiterhin das Spiel.
