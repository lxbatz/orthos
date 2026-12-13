"""
Objekte für Orthos – gebaut mit Blender (bpy), ohne Bildschirm.

Jedes Objekt entsteht aus Code: abgeschrägte Kanten (Bevel), Paneele, Griffe, Nieten. Danach berechnet das Skript
für jede Ecke die Umgebungsverschattung (Ambient Occlusion: Strahlen in die Halbkugel über der Fläche, wie viele
treffen auf Geometrie?) und backt sie mit der Grundfarbe in die Vertexfarben. Im Spiel reicht dann ein einziges
Material ohne Textur – ein Zeichenaufruf je Objekt.

Aufruf:  python3 tools/blender/objekte.py -- export src/grafik3d/objekte_daten.js
Koordinaten: Spiel (x, y hoch, z vorn) = Blender (x, -y, z).
"""
import sys, math, json, base64, struct, random
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree


def B(x, y, z):
    return Vector((x, -z, y))


def farbe(hexwert):
    h = hexwert.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]  # linear


class Bau:
    """Sammelt Teile (bmesh) mit Farbe je Fläche."""

    def __init__(self):
        self.bm = bmesh.new()
        self.lay = self.bm.faces.layers.int.new("farbe")
        self.farben = []

    def _farbe(self, hexwert):
        if hexwert not in self.farben: self.farben.append(hexwert)
        return self.farben.index(hexwert)

    def kasten(self, mitte, groesse, hexwert, fase=0.0, dreh=(0, 0, 0)):
        """Quader in Spielkoordinaten (Mitte, Größe x/y/z), optional mit abgeschrägten Kanten."""
        tmp = bmesh.new()
        bmesh.ops.create_cube(tmp, size=1.0)
        if fase > 0:
            bmesh.ops.bevel(tmp, geom=tmp.edges[:], offset=fase, segments=2, affect="EDGES", profile=0.5)
        sx, sy, sz = groesse
        M = Matrix.Diagonal((sx, sz, sy, 1))
        R = (Matrix.Rotation(dreh[1], 4, "Z") @ Matrix.Rotation(-dreh[0], 4, "X") @ Matrix.Rotation(dreh[2], 4, "Y"))
        T = Matrix.Translation(B(*mitte))
        bmesh.ops.transform(tmp, matrix=T @ R @ M, verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert)

    def zylinder(self, mitte, radius, hoehe, hexwert, achse="y", seg=16, fase=0.0):
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, segments=seg, radius1=radius, radius2=radius, depth=hoehe)
        if fase > 0:
            kanten = [e for e in tmp.edges if len(e.link_faces) == 2 and abs(e.link_faces[0].normal.dot(e.link_faces[1].normal)) < 0.5]
            bmesh.ops.bevel(tmp, geom=kanten, offset=fase, segments=2, affect="EDGES")
        R = {"y": Matrix.Identity(4), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "z": Matrix.Rotation(math.pi / 2, 4, "X")}[achse]
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(B(*mitte)) @ R, verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert)

    def _einfuegen(self, tmp, hexwert):
        idx = self._farbe(hexwert)
        lay = tmp.faces.layers.int.new("farbe")
        for f in tmp.faces: f[lay] = idx
        me = bpy.data.meshes.new("t"); tmp.to_mesh(me); tmp.free()
        self.bm.from_mesh(me)
        bpy.data.meshes.remove(me)

    def fertig(self, ao_strahlen=48, ao_weite=0.6):
        bm = self.bm
        bm.normal_update()
        baum = BVHTree.FromBMesh(bm)
        rnd = random.Random(7)
        richtungen = []
        while len(richtungen) < ao_strahlen:
            v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
            if 0.05 < v.length <= 1: richtungen.append(v.normalized())
        # AO je Ecke einer Fläche (Ecke + Flächennormale), damit harte Kanten sauber bleiben
        daten = []
        for f in bm.faces:
            fi = f[self.lay]
            n = f.normal
            for loop in f.loops:
                p = loop.vert.co + n * 0.002
                frei, gewicht = 0.0, 0.0
                for d in richtungen:
                    c = d.dot(n)
                    if c <= 0: d = -d; c = -c
                    treffer = baum.ray_cast(p, d, ao_weite)
                    w = c
                    gewicht += w
                    if treffer[0] is None: frei += w
                    else: frei += w * min(1.0, treffer[3] / ao_weite) ** 2 * 0.6
                ao = frei / max(1e-6, gewicht)
                daten.append((loop.vert.co.copy(), n.copy(), fi, ao))
        return daten


def b64(fmt, werte):
    return base64.b64encode(struct.pack("<" + fmt * len(werte), *werte)).decode()


def exportieren(bau, ao_staerke=0.6):
    daten = bau.fertig()
    pos, nor, col, idx = [], [], [], []
    schl = {}
    ecken = []
    for co, n, fi, ao in daten:
        lin = farbe(bau.farben[fi])
        k = 0.25 + 0.75 * ao ** 0.85
        k = 1 - ao_staerke * (1 - k)
        key = (round(co.x, 4), round(co.y, 4), round(co.z, 4), round(n.x, 2), round(n.y, 2), round(n.z, 2), fi, round(k, 1))
        if key not in schl:
            schl[key] = len(pos) // 3
            pos += [co.x, co.z, -co.y]
            nor += [max(-127, min(127, round(c * 127))) for c in (n.x, n.z, -n.y)]
            col += [max(0, min(255, round(lin[i] * k * 255))) for i in range(3)]
        ecken.append(schl[key])
    # Ecken kommen flächenweise; Flächen in Dreiecke zerlegen (Fächer)
    i = 0
    for f in bau.bm.faces:
        n = len(f.loops)
        for j in range(1, n - 1):
            idx += [ecken[i], ecken[i + j], ecken[i + j + 1]]
        i += n
    # Positionen als 16-Bit-Ganzzahlen (1/4000 Einheit), das halbiert die Datenmenge
    return {"anzahl": len(pos) // 3, "dreiecke": len(idx) // 3, "skala": 4000, "pos": b64("h", [round(v * 4000) for v in pos]), "nor": b64("b", nor), "farbe": b64("B", col), "index": b64("H", idx)}


# ---------- Objekte ----------

def kistenstapel(saat):
    """Drei Frachtkisten übereinander: abgeschrägte Kanten, Rahmen, Querstreben, gelbe Warnbänder, Griffe."""
    b = Bau()
    rnd = random.Random(saat)
    y = 0.0
    for i, s in enumerate((0.78, 0.66, 0.54)):
        breite, tiefe, hoehe = s * 1.6, s * 1.35, s * 0.95
        dx, dz = rnd.uniform(-0.12, 0.12), rnd.uniform(-0.1, 0.1)
        dreh = rnd.uniform(-0.35, 0.35)
        mitte = (dx, y + hoehe / 2, dz)
        holz = ["#b08850", "#8a92a2", "#c09a5a"][i % 3]
        b.kasten(mitte, (breite, hoehe, tiefe), holz, fase=0.03, dreh=(0, dreh, 0))
        # Rahmen an den senkrechten Kanten
        cs, sn = math.cos(dreh), math.sin(dreh)
        for ex in (-1, 1):
            for ez in (-1, 1):
                lx, lz = ex * (breite / 2 - 0.02), ez * (tiefe / 2 - 0.02)
                px, pz = dx + lx * cs + lz * sn, dz - lx * sn + lz * cs
                b.kasten((px, y + hoehe / 2, pz), (0.07, hoehe + 0.01, 0.07), "#5a606c", fase=0.012, dreh=(0, dreh, 0))
        # Warnband und Querstrebe vorn/hinten
        b.kasten((dx, y + hoehe * 0.72, dz), (breite + 0.012, 0.07, tiefe + 0.012), "#f0b828", fase=0.008, dreh=(0, dreh, 0))
        b.kasten((dx, y + hoehe * 0.3, dz), (breite + 0.008, 0.04, tiefe + 0.008), "#3a3d44", fase=0.006, dreh=(0, dreh, 0))
        # Griffe an den Seiten
        for ex in (-1, 1):
            lx = ex * (breite / 2 + 0.02)
            px, pz = dx + lx * cs, dz - lx * sn
            b.kasten((px, y + hoehe * 0.52, pz), (0.03, 0.05, tiefe * 0.4), "#2a2c32", fase=0.01, dreh=(0, dreh, 0))
        y += hoehe
    return b


def konsole():
    """Bedienpult: Sockel mit Lüftungsschlitzen, schräge Pultplatte mit Tasten und Reglern, Bildschirmrahmen."""
    b = Bau()
    metall, dunkel, kante = "#5a6474", "#2e343e", "#7a8494"
    b.kasten((0, 0.42, 0.05), (1.7, 0.84, 0.86), metall, fase=0.05)
    b.kasten((0, 0.06, 0.05), (1.76, 0.12, 0.92), dunkel, fase=0.02)
    for i in range(6):
        b.kasten((-0.55 + i * 0.22, 0.42, 0.49), (0.14, 0.36, 0.02), dunkel, fase=0.006)
    # Pultplatte, nach vorn geneigt
    b.kasten((0, 0.92, 0.18), (1.66, 0.09, 0.78), kante, fase=0.025, dreh=(-0.35, 0, 0))
    farben = ["#ff5a4a", "#5ad87a", "#ffd04a", "#5ac8ff"]
    rnd = random.Random(3)
    for r in range(2):
        for c in range(7):
            x = -0.62 + c * 0.2
            z = 0.32 - r * 0.16
            y = 0.97 + (0.32 - z) * math.tan(0.35) * 0.95 - 0.07
            b.kasten((x, y, z), (0.09, 0.035, 0.07), farben[rnd.randrange(4)] if rnd.random() < 0.6 else dunkel, fase=0.01, dreh=(-0.35, 0, 0))
    for x in (-0.66, 0.66):
        b.zylinder((x, 1.0, 0.0), 0.05, 0.06, dunkel, fase=0.01)
    # Bildschirmrahmen (das Bild selbst setzt das Spiel als leuchtende Fläche davor)
    b.kasten((0, 1.55, -0.3), (1.46, 0.9, 0.1), dunkel, fase=0.03)
    b.kasten((0, 1.04, -0.3), (0.24, 0.3, 0.12), metall, fase=0.02)
    return b


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if argv[:1] != ["export"]: return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    daten = {}
    for name, bauen in (("kisten_0", lambda: kistenstapel(1)), ("kisten_1", lambda: kistenstapel(2)), ("konsole", konsole)):
        daten[name] = exportieren(bauen())
        print(name, daten[name]["anzahl"], "Ecken,", daten[name]["dreiecke"], "Dreiecke")
    with open(argv[1], "w") as f:
        f.write("// Erzeugt von tools/blender/objekte.py – nicht von Hand ändern.\n")
        f.write("// Objekte mit eingebackener Umgebungsverschattung in den Vertexfarben.\n")
        f.write(f"export const OBJEKTE = {json.dumps(daten)};\n")
    print("geschrieben:", argv[1])


main()
