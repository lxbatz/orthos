# Blender-Werkzeuge

Figuren und Objekte, die mit Blender gebaut werden – ganz aus Python-Code, ohne Bildschirm (`pip install bpy`).
Die Skripte sind die Quelle; die erzeugten Daten liegen als JavaScript-Module in `src/grafik3d/`.

| Skript | Erzeugt | Inhalt |
|---|---|---|
| `koerper.py` | `src/grafik3d/koerper_daten.js` | durchgehende Körperhülle (Rumpf, Arme, Beine, Stiefel) mit Händen, Körperart `m` und `w` |
| `objekte.py` | `src/grafik3d/objekte_daten.js` | Objekte mit eingebackener Umgebungsverschattung: Shuttle, Terminals, Funkkonsole, Konsole, Schleuse, Lichtsäule, Kistenstapel, Ausrüstungskisten, Frachtcontainer, Antenne |
| `robokatze.py` | `src/grafik3d/robokatze_daten.js` | *KASI*, die Roboterkatze der Station: Schalenteile, Kugelgelenke, 24 Knochen, Leuchtteile als eigenes Netz. Ein Geschenk aus dem Flurfunk-Projekt; Laufzeit in `src/grafik3d/robokatze.js` |

```bash
python3 tools/blender/koerper.py -- export src/grafik3d/koerper_daten.js
python3 tools/blender/objekte.py -- export src/grafik3d/objekte_daten.js
python3 tools/blender/robokatze.py -- export src/grafik3d/robokatze_daten.js
```

**Körper:** Ein Skelettgraph mit dem Skin-Modifier ergibt eine geschlossene Hülle, die Gelenke liegen genau dort,
wo das Spiel seine Gelenk-Gruppen hat (`figuren.js`). Die Gewichte kommen aus der automatischen Gewichtung von Blender;
die Hände werden danach angesetzt und hängen fest am Unterarm. Jede Fläche trägt eine Region (Haut, Kleid, Akzent,
Hose, Stiefel, Sohle, Unterarm, Hand); das Spiel färbt sie nach `AUSSEHEN`. Eine Figur nutzt die Hülle, wenn in
`AUSSEHEN` `koerper: "m"` oder `koerper: "w"` steht. Kopf, Gesicht, Frisur und Ausrüstung baut weiterhin das Spiel.

**Objekte:** Abgeschrägte Kanten, Paneele und Griffe; danach wird je Ecke die Umgebungsverschattung berechnet und mit
der Grundfarbe in die Vertexfarben gebacken. Im Spiel genügt ein Material ohne Textur (`src/grafik3d/blenderobjekte.js`).
Leuchtende und bewegte Teile (Bildschirme, Lampen, Triebwerksglühen, Schleusentore) setzt weiterhin das Spiel.
