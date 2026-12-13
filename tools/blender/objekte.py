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
        self.glatt_lay = self.bm.faces.layers.int.new("glatt")
        self.farben = []

    def _farbe(self, hexwert):
        if hexwert not in self.farben: self.farben.append(hexwert)
        return self.farben.index(hexwert)

    def kasten(self, mitte, groesse, hexwert, fase=0.0, dreh=(0, 0, 0)):
        """Quader in Spielkoordinaten (Mitte, Größe x/y/z), optional mit abgeschrägten Kanten."""
        tmp = bmesh.new()
        bmesh.ops.create_cube(tmp, size=1.0)
        # Winzige Fasen sieht man nicht – sie kosten nur Ecken. Ab 1,5 cm eine Stufe, ab 4 cm zwei.
        if fase >= 0.015:
            bmesh.ops.bevel(tmp, geom=tmp.edges[:], offset=fase, segments=2 if fase >= 0.04 else 1, affect="EDGES", profile=0.5)
        sx, sy, sz = groesse
        M = Matrix.Diagonal((sx, sz, sy, 1))
        R = (Matrix.Rotation(dreh[1], 4, "Z") @ Matrix.Rotation(dreh[0], 4, "X") @ Matrix.Rotation(dreh[2], 4, "Y"))
        T = Matrix.Translation(B(*mitte))
        bmesh.ops.transform(tmp, matrix=T @ R @ M, verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert)

    def zylinder(self, mitte, radius, hoehe, hexwert, achse="y", seg=16, fase=0.0, radius2=None, dreh=(0, 0, 0)):
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, segments=seg, radius1=radius, radius2=radius if radius2 is None else radius2, depth=hoehe)
        if fase >= 0.015:
            kanten = [e for e in tmp.edges if len(e.link_faces) == 2 and abs(e.link_faces[0].normal.dot(e.link_faces[1].normal)) < 0.5]
            bmesh.ops.bevel(tmp, geom=kanten, offset=fase, segments=1, affect="EDGES")
        R = {"y": Matrix.Identity(4), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "z": Matrix.Rotation(math.pi / 2, 4, "X")}[achse]
        D = Matrix.Rotation(dreh[1], 4, "Z") @ Matrix.Rotation(dreh[0], 4, "X") @ Matrix.Rotation(dreh[2], 4, "Y")
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(B(*mitte)) @ D @ R, verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert, glatt=True)

    def rohr(self, a, b, radius, hexwert, seg=10):
        """Zylinder von Punkt a nach Punkt b (Spielkoordinaten)."""
        pa, pb = B(*a), B(*b)
        d = pb - pa
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, segments=seg, radius1=radius, radius2=radius, depth=d.length)
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        bmesh.ops.transform(tmp, matrix=Matrix.Translation((pa + pb) / 2) @ q.to_matrix().to_4x4(), verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert, glatt=True)

    def kugel(self, mitte, radien, hexwert, seg=16, teil=1.0, dreh=(0, 0, 0)):
        """Kugel oder Kugelkappe (teil < 1: nur der obere Teil), Radien in Spielachsen (x, y, z)."""
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=max(6, seg // 2), radius=1.0)
        if teil < 1:
            grenze = 1 - 2 * teil
            weg = [v for v in tmp.verts if v.co.z < grenze - 1e-4]
            bmesh.ops.delete(tmp, geom=weg, context="VERTS")
        rx, ry, rz = radien
        D = Matrix.Rotation(dreh[1], 4, "Z") @ Matrix.Rotation(dreh[0], 4, "X") @ Matrix.Rotation(dreh[2], 4, "Y")
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(B(*mitte)) @ D @ Matrix.Diagonal((rx, rz, ry, 1)), verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert, glatt=True)

    def loft(self, ringe, hexwert, seg=24, deckel=True):
        """Rumpf aus Querschnitten: ringe = [(z, cx, cy, rx, ry, rundung)] entlang der Spielachse z (Superellipsen)."""
        tmp = bmesh.new()
        reihen = []
        for z, cx, cy, rx, ry, n in ringe:
            reihe = []
            for i in range(seg):
                w = 2 * math.pi * i / seg
                c, s_ = math.cos(w), math.sin(w)
                x = cx + rx * math.copysign(abs(c) ** (2 / n), c)
                y = cy + ry * math.copysign(abs(s_) ** (2 / n), s_)
                reihe.append(tmp.verts.new(B(x, y, z)))
            reihen.append(reihe)
        for a, b in zip(reihen, reihen[1:]):
            for i in range(seg):
                j = (i + 1) % seg
                tmp.faces.new((a[i], a[j], b[j], b[i]))
        if deckel:
            tmp.faces.new(list(reversed(reihen[0])))
            tmp.faces.new(reihen[-1])
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces[:])
        self._einfuegen(tmp, hexwert, glatt=True)

    def prisma(self, punkte, y0, y1, hexwert):
        """Senkrechtes Prisma aus einem Umriss in der x/z-Ebene (Spiel), von Höhe y0 bis y1 – z. B. Flügel."""
        tmp = bmesh.new()
        unten = [tmp.verts.new(B(x, y0, z)) for x, z in punkte]
        oben = [tmp.verts.new(B(x, y1, z)) for x, z in punkte]
        tmp.faces.new(unten); tmp.faces.new(list(reversed(oben)))
        n = len(punkte)
        for i in range(n):
            j = (i + 1) % n
            tmp.faces.new((unten[i], unten[j], oben[j], oben[i]))
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces[:])
        self._einfuegen(tmp, hexwert)

    def flosse(self, punkte, x0, x1, hexwert):
        """Seitliches Prisma aus einem Umriss in der z/y-Ebene (Spiel), von x0 bis x1 – z. B. Leitwerk."""
        tmp = bmesh.new()
        a = [tmp.verts.new(B(x0, y, z)) for z, y in punkte]
        b = [tmp.verts.new(B(x1, y, z)) for z, y in punkte]
        tmp.faces.new(a); tmp.faces.new(list(reversed(b)))
        n = len(punkte)
        for i in range(n):
            j = (i + 1) % n
            tmp.faces.new((a[i], a[j], b[j], b[i]))
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces[:])
        self._einfuegen(tmp, hexwert)

    def _einfuegen(self, tmp, hexwert, glatt=False):
        idx = self._farbe(hexwert)
        lay = tmp.faces.layers.int.new("farbe")
        gl = tmp.faces.layers.int.new("glatt")
        for f in tmp.faces: f[lay] = idx; f[gl] = 1 if glatt else 0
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
            for loop in f.loops:
                n = f.normal
                if f[self.glatt_lay]:
                    # glatte Fläche: Normale aus den Nachbarflächen mit ähnlicher Richtung (Kanten über 45° bleiben hart)
                    summe = Vector((0, 0, 0))
                    for nf in loop.vert.link_faces:
                        if nf[self.glatt_lay] and nf.normal.dot(f.normal) > 0.7: summe += nf.normal * nf.calc_area()
                    if summe.length > 1e-9: n = summe.normalized()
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
    b.kasten((0, 0.92, 0.18), (1.66, 0.09, 0.78), kante, fase=0.025, dreh=(0.35, 0, 0))
    farben = ["#ff5a4a", "#5ad87a", "#ffd04a", "#5ac8ff"]
    rnd = random.Random(3)
    for r in range(2):
        for c in range(7):
            x = -0.62 + c * 0.2
            z = 0.32 - r * 0.16
            y = 0.97 + (0.32 - z) * math.tan(0.35) * 0.95 - 0.07
            b.kasten((x, y, z), (0.09, 0.035, 0.07), farben[rnd.randrange(4)] if rnd.random() < 0.6 else dunkel, fase=0.01, dreh=(0.35, 0, 0))
    for x in (-0.66, 0.66):
        b.zylinder((x, 1.0, 0.0), 0.05, 0.06, dunkel, fase=0.01)
    # Bildschirmrahmen (das Bild selbst setzt das Spiel als leuchtende Fläche davor)
    b.kasten((0, 1.55, -0.3), (1.46, 0.9, 0.1), dunkel, fase=0.03)
    b.kasten((0, 1.04, -0.3), (0.24, 0.3, 0.12), metall, fase=0.02)
    return b


def shuttle():
    """Raumfähre: Rumpf aus Querschnitten, Cockpitkuppel, gepfeilte Flügel mit Akzentstreifen, Triebwerke,
    Leitwerk, Landebeine. Maße wie das bisherige Modell (Triebwerksglühen setzt das Spiel bei z = −2.52)."""
    b = Bau()
    rumpf, dunkel, akzent, glas, hell = "#c8ccd8", "#3a3e48", "#38c8e0", "#16283c", "#e4e8f0"
    ringe = [(2.35, 0, 1.28, 0.05, 0.05, 2.2), (2.2, 0, 1.28, 0.32, 0.26, 2.2), (1.85, 0, 1.3, 0.62, 0.5, 2.4), (1.2, 0, 1.32, 0.82, 0.68, 2.6),
             (0.0, 0, 1.32, 0.88, 0.74, 2.8), (-1.2, 0, 1.3, 0.84, 0.72, 2.8), (-1.9, 0, 1.28, 0.7, 0.6, 2.6), (-2.25, 0, 1.26, 0.5, 0.42, 2.4)]
    b.loft(ringe, rumpf, seg=28)

    def ring_bei(z):
        """Querschnitt des Rumpfs an der Stelle z (linear zwischen den Ringen)."""
        for (z0, *a), (z1, *c) in zip(ringe, ringe[1:]):
            if z1 <= z <= z0:
                t = (z0 - z) / (z0 - z1)
                return [a[i] + (c[i] - a[i]) * t for i in range(5)]
        return ringe[0][1:]

    def aussen_x(z, y):
        cx, cy, rx, ry, n = ring_bei(z)
        u = min(1.0, abs(y - cy) / ry)
        return rx * (1 - u ** n) ** (1 / n)

    # Cockpit
    b.kugel((0, 1.84, 1.3), (0.44, 0.3, 0.72), glas, seg=24, teil=0.6, dreh=(0.2, 0, 0))
    b.kugel((0, 1.82, 1.28), (0.48, 0.3, 0.76), dunkel, seg=24, teil=0.22, dreh=(0.2, 0, 0))
    # Zierlinien: schmale Ringe, die genau dem Rumpf folgen
    for z in (0.6, -0.55, -1.45):
        cx, cy, rx, ry, n = ring_bei(z)
        b.loft([(z + 0.025, cx, cy, rx * 1.012, ry * 1.012, n), (z - 0.025, cx, cy, rx * 1.012, ry * 1.012, n)], dunkel, seg=28)
    # Fenster: flache Scheiben auf der Rumpfseite
    for s_ in (-1, 1):
        for i in range(3):
            z = 0.42 - i * 0.36
            x = aussen_x(z, 1.45)
            b.kasten((s_ * (x - 0.008), 1.45, z), (0.03, 0.15, 0.22), glas, fase=0.0)
    # Flügel (gepfeilt) mit Akzentstreifen und Spitzen
    for s_ in (-1, 1):
        umriss = [(s_ * 0.6, 0.65), (s_ * 2.15, -0.35), (s_ * 2.15, -0.95), (s_ * 0.6, -1.25)]
        b.prisma(umriss if s_ < 0 else list(reversed(umriss)), 0.98, 1.12, rumpf)
        streifen = [(s_ * 1.35, 0.12), (s_ * 1.95, -0.29), (s_ * 1.95, -0.6), (s_ * 1.35, -0.48)]
        b.prisma(streifen if s_ < 0 else list(reversed(streifen)), 1.12, 1.14, akzent)
        b.kasten((s_ * 2.18, 1.06, -0.65), (0.1, 0.22, 0.75), dunkel, fase=0.02)
        b.kugel((s_ * 2.18, 1.06, -0.25), (0.05, 0.05, 0.05), "#ff5040", seg=8)
    # Triebwerke mit Einlass und Düse
    for s_ in (-1, 1):
        b.zylinder((s_ * 0.7, 1.2, -1.95), 0.34, 1.0, dunkel, achse="z", seg=20, fase=0.02)
        b.zylinder((s_ * 0.7, 1.2, -1.42), 0.37, 0.08, hell, achse="z", seg=20)
        b.zylinder((s_ * 0.7, 1.2, -2.48), 0.3, 0.12, "#262a32", achse="z", seg=20, radius2=0.26)
        for k in range(4):
            b.kasten((s_ * 0.7, 1.2, -1.75 - k * 0.15), (0.72, 0.04, 0.03), "#2a2e38")
    # Leitwerk
    b.flosse([(-1.0, 1.95), (-1.95, 2.85), (-2.25, 2.85), (-2.1, 1.95)], -0.06, 0.06, rumpf)
    b.flosse([(-1.95, 2.85), (-2.25, 2.85), (-2.21, 2.7), (-1.92, 2.7)], -0.07, 0.07, akzent)
    # Landebeine mit Füßen
    for x, z in ((-0.9, 0.4), (0.9, 0.4), (0, -0.6)):
        b.rohr((x, 1.0, z), (x * 1.08, 0.12, z), 0.06, dunkel)
        b.rohr((x * 0.7, 1.0, z + 0.35), (x * 1.05, 0.45, z), 0.035, dunkel)
        b.zylinder((x * 1.08, 0.05, z), 0.22, 0.1, dunkel, seg=14, fase=0.015)
    return b


def terminal_saeule():
    """Datenterminal im Kolonios-Gürtel: Sockel, Säule mit Kühlrippen, schräger Bildschirmrahmen (Bild setzt das Spiel)."""
    b = Bau()
    metall, dunkel, kante = "#4a4e5a", "#2a2c34", "#6a7080"
    b.zylinder((0, 0.08, 0), 0.58, 0.16, dunkel, seg=20, fase=0.02)
    b.zylinder((0, 0.2, 0), 0.46, 0.1, metall, seg=20, fase=0.015)
    b.kasten((0, 0.65, 0), (0.42, 0.95, 0.3), metall, fase=0.03)
    for i in range(5):
        b.kasten((0, 0.32 + i * 0.13, -0.16), (0.36, 0.05, 0.04), dunkel, fase=0.008)
    for s_ in (-1, 1):
        b.kasten((s_ * 0.23, 0.62, 0), (0.05, 0.8, 0.22), kante, fase=0.01)
    b.rohr((0.12, 0.25, -0.15), (0.12, 1.05, -0.12), 0.025, dunkel)
    # Rahmen um den Bildschirm (Bildfläche liegt im Spiel bei y 1.21, z 0.13, Neigung 0.5)
    b.kasten((0, 1.2, 0.06), (0.92, 0.62, 0.07), dunkel, fase=0.02, dreh=(-0.5, 0, 0))
    b.kasten((0, 1.2, 0.025), (0.98, 0.68, 0.04), kante, fase=0.015, dreh=(-0.5, 0, 0))
    b.kasten((0, 0.98, 0.2), (0.5, 0.04, 0.16), kante, fase=0.01, dreh=(0.3, 0, 0))
    return b


def terminal_pult():
    """Archivterminal auf Echo: breites Pult mit schräger Bildwand (Bild setzt das Spiel bei y 1.62, z −0.13)."""
    b = Bau()
    metall, dunkel, kante = "#2e3240", "#1c2028", "#4a5062"
    b.kasten((0, 0.5, 0), (1.8, 1.0, 1.0), metall, fase=0.04)
    b.kasten((0, 0.05, 0), (1.86, 0.1, 1.06), dunkel, fase=0.015)
    for i in range(7):
        b.kasten((-0.6 + i * 0.2, 0.5, 0.51), (0.1, 0.6, 0.02), dunkel, fase=0.005)
    b.kasten((0, 1.02, 0.15), (1.7, 0.06, 0.62), kante, fase=0.02, dreh=(0.25, 0, 0))
    b.kasten((0, 1.6, -0.25), (1.8, 1.4, 0.2), dunkel, fase=0.03, dreh=(-0.35, 0, 0))
    b.kasten((0, 1.6, -0.29), (1.88, 1.48, 0.12), kante, fase=0.02, dreh=(-0.35, 0, 0))
    for s_ in (-1, 1):
        b.kasten((s_ * 0.95, 1.25, -0.2), (0.08, 1.1, 0.3), kante, fase=0.015, dreh=(-0.35, 0, 0))
    return b


def funkkonsole():
    """Funkkonsole auf der Station: Sockel mit Schubfächern, Pult mit Tasten und Reglern, Bildwand mit Rahmen,
    Antennenmast mit Ringen (Bild und Blinklampe setzt das Spiel)."""
    b = Bau()
    metall, dunkel, kante = "#4a5464", "#2a303a", "#6a7484"
    b.kasten((0, 0.5, 0), (2.6, 1.0, 1.2), metall, fase=0.05)
    b.kasten((0, 0.06, 0), (2.66, 0.12, 1.26), dunkel, fase=0.02)
    for x in (-0.85, 0, 0.85):
        b.kasten((x, 0.55, 0.6), (0.7, 0.62, 0.03), dunkel, fase=0.01)
        b.kasten((x, 0.72, 0.625), (0.22, 0.05, 0.03), kante, fase=0.008)
    b.kasten((0, 1.05, 0.15), (2.4, 0.1, 0.9), kante, fase=0.025, dreh=(0.4, 0, 0))
    rnd = random.Random(5)
    farben = ["#ff5a4a", "#5ad87a", "#ffd04a", "#5ac8ff"]
    for r in range(3):
        for c in range(10):
            x = -1.0 + c * 0.22
            z = 0.42 - r * 0.17
            y = 1.1 + (0.42 - z) * math.tan(0.4) * 0.9 - 0.02
            b.kasten((x, y, z), (0.1, 0.035, 0.08), farben[rnd.randrange(4)] if rnd.random() < 0.55 else dunkel, fase=0.01, dreh=(0.4, 0, 0))
    for x in (-1.05, 1.05):
        b.zylinder((x, 1.15, 0.0), 0.07, 0.07, dunkel, seg=14, fase=0.01)
    b.kasten((0, 2.0, -0.45), (2.4, 1.5, 0.15), metall, fase=0.04)
    b.kasten((0, 2.0, -0.39), (2.3, 1.4, 0.04), dunkel, fase=0.01)
    b.kasten((0, 2.78, -0.45), (2.5, 0.08, 0.22), kante, fase=0.015)
    b.kasten((0, 1.2, -0.45), (0.6, 0.5, 0.12), metall, fase=0.02)
    # Mast mit Ringen und kleiner Schüssel
    b.rohr((0.9, 2.7, -0.45), (0.9, 4.15, -0.45), 0.05, kante)
    for y in (3.1, 3.5, 3.9):
        b.zylinder((0.9, y, -0.45), 0.1, 0.05, dunkel, seg=12)
    b.kugel((0.9, 3.35, -0.3), (0.28, 0.28, 0.12), "#c8ccd8", seg=18, teil=0.35, dreh=(math.pi / 2 - 0.3, 0, 0))
    return b


def schleuse_rahmen():
    """Rahmen der Luftschleuse: Pfosten mit Hydraulik, Sturz mit Leuchtfuge, dunkler Schacht."""
    b = Bau()
    metall, dunkel, kante = "#465060", "#0c1018", "#6a7484"
    z0 = 0.85
    for s_ in (-1, 1):
        b.kasten((s_ * 1.95, 1.7, z0), (0.45, 3.4, 0.5), metall, fase=0.04)
        b.kasten((s_ * 1.95, 1.7, z0 - 0.26), (0.3, 3.1, 0.04), kante, fase=0.01)
        for y in (0.6, 1.6, 2.6):
            b.kasten((s_ * 1.95, y, z0 - 0.28), (0.34, 0.08, 0.06), "#2a2e38", fase=0.01)
        b.rohr((s_ * 1.75, 0.3, z0 - 0.2), (s_ * 1.75, 3.0, z0 - 0.2), 0.04, "#9aa2b0")
    b.kasten((0, 3.45, z0), (4.35, 0.5, 0.5), metall, fase=0.04)
    b.kasten((0, 3.72, z0), (4.5, 0.06, 0.56), kante, fase=0.01)
    b.kasten((0, 1.6, z0 + 0.2), (3.45, 3.2, 0.1), dunkel)
    b.kasten((0, 0.03, z0), (3.6, 0.06, 0.6), "#2a2e38")
    return b


def schleuse_tuer():
    """Eine Torhälfte (die zweite ist gespiegelt): Platte mit Kanten, Warnband, Fensterrahmen (Glas setzt das Spiel)."""
    b = Bau()
    platte, rahmen = "#6a7484", "#3a4250"
    b.kasten((0, 1.6, 0), (1.72, 3.2, 0.16), platte, fase=0.03)
    b.kasten((0, 1.6, 0.085), (1.5, 2.95, 0.02), "#5e6878", fase=0.01)
    for i in range(10):
        b.kasten((-0.774 + i * 0.172, 0.5, 0.0), (0.172, 0.35, 0.24), "#e8b820" if i % 2 == 0 else "#1c1e24")
    b.kasten((-0.4, 2.2, 0), (0.62, 1.02, 0.2), rahmen, fase=0.02)
    for y in (1.2, 2.95):
        b.kasten((0, y, 0.095), (1.4, 0.05, 0.02), rahmen)
    b.kasten((0.78, 1.6, 0.0), (0.08, 3.1, 0.2), rahmen, fase=0.01)
    return b


def container(farbwert):
    """Frachtcontainer im Kolonios-Gürtel: gerippte Wände, Eckpfosten, Türriegel, Warnbalken oben."""
    b = Bau()
    eck = "#2a2c34"
    b.kasten((0, 0.75, 0), (1.8, 1.5, 1.5), farbwert, fase=0.03)
    for i in range(9):
        x = -0.8 + i * 0.2
        b.kasten((x, 0.75, 0.0), (0.06, 1.34, 1.54), farbwert, fase=0.012)
    for ex in (-1, 1):
        for ez in (-1, 1):
            b.kasten((ex * 0.88, 0.75, ez * 0.73), (0.1, 1.52, 0.1), eck, fase=0.012)
    for y in (0.04, 1.46):
        b.kasten((0, y, 0), (1.84, 0.08, 1.54), eck, fase=0.01)
    for x in (-0.3, 0.3):
        b.rohr((x, 0.15, 0.78), (x, 1.35, 0.78), 0.025, "#9aa2b0")
        b.kasten((x, 0.75, 0.8), (0.1, 0.06, 0.05), eck)
    b.kasten((0, 1.53, 0), (1.2, 0.05, 0.3), "#f0c030", fase=0.008)
    return b


def antenne():
    """Antenne: Fußplatte, Gittermast aus drei Stangen mit Streben, Parabolschüssel mit Empfänger (Blinklampe setzt das Spiel)."""
    b = Bau()
    metall, dunkel = "#5a5e6a", "#3a3e48"
    b.zylinder((0, 0.1, 0), 0.55, 0.2, dunkel, seg=16, fase=0.02)
    b.kasten((0, 0.28, 0), (0.5, 0.18, 0.5), metall, fase=0.02)
    beine = []
    for k in range(3):
        w = k * 2 * math.pi / 3
        beine.append(((math.cos(w) * 0.22, 0.35, math.sin(w) * 0.22), (math.cos(w) * 0.05, 4.35, math.sin(w) * 0.05)))
    for a, e in beine:
        b.rohr(a, e, 0.025, metall, seg=6)
    for i in range(8):
        t0, t1 = i / 8, (i + 1) / 8
        for k in range(3):
            a0, e0 = beine[k]; a1, e1 = beine[(k + 1) % 3]
            p0 = [a0[j] + (e0[j] - a0[j]) * t0 for j in range(3)]
            p1 = [a1[j] + (e1[j] - a1[j]) * t1 for j in range(3)]
            b.rohr(tuple(p0), tuple(p1), 0.012, metall, seg=5)
    b.kugel((0.25, 3.25, 0.2), (0.7, 0.7, 0.3), "#c8ccd8", seg=20, teil=0.35, dreh=(0.9, 0.6, 0))
    b.rohr((0.1, 3.1, 0.1), (0.3, 3.3, 0.35), 0.03, dunkel)
    b.rohr((0.25, 3.25, 0.2), (0.6, 3.75, 0.62), 0.02, dunkel)
    b.zylinder((0, 4.4, 0), 0.06, 0.1, dunkel, seg=10)
    return b


def kiste(band):
    """Ausrüstungskiste (Echo, Orthogon, Organon): Koffer mit Rillen, Verschlüssen, Griffen und farbigem Band."""
    b = Bau()
    grau, dunkel = "#5a5e6a", "#2e323c"
    b.kasten((0, 0.55, 0), (1.4, 1.1, 1.1), grau, fase=0.06)
    b.kasten((0, 0.55, 0), (1.42, 0.16, 1.12), band, fase=0.02)
    for y in (0.25, 0.85):
        b.kasten((0, y, 0), (1.43, 0.04, 1.13), dunkel, fase=0.01)
    for x in (-0.45, 0.45):
        b.kasten((x, 0.72, 0.565), (0.14, 0.12, 0.04), dunkel, fase=0.01)
        b.kasten((x, 0.68, 0.585), (0.06, 0.05, 0.02), "#9aa2b0")
    for s_ in (-1, 1):
        b.kasten((s_ * 0.72, 0.8, 0), (0.05, 0.06, 0.42), dunkel, fase=0.01)
    for ex in (-1, 1):
        for ez in (-1, 1):
            b.kasten((ex * 0.67, 0.55, ez * 0.52), (0.1, 1.12, 0.1), dunkel, fase=0.02)
    return b


def lichtsaeule():
    """Lichtsäule der Station: Sockel, gerippter Schaft, Kopf mit Ring (Leuchtstreifen setzt das Spiel)."""
    b = Bau()
    rahmen, dunkel = "#2a303a", "#1c2028"
    b.zylinder((0, 0.15, 0), 0.6, 0.3, dunkel, seg=16, fase=0.03)
    b.zylinder((0, 2.1, 0), 0.4, 3.8, rahmen, seg=16, radius2=0.36)
    for y in (0.5, 3.75):
        b.zylinder((0, y, 0), 0.48, 0.14, "#4a5464", seg=16, fase=0.02)
    for k in range(8):
        w = k * math.pi / 4 + math.pi / 8
        b.kasten((math.cos(w) * 0.4, 2.1, math.sin(w) * 0.4), (0.05, 3.1, 0.05), "#3a4250", dreh=(0, -w, 0))
    b.zylinder((0, 4.1, 0), 0.5, 0.2, dunkel, seg=16, fase=0.03)
    return b


def zelt_orthogon():
    """Forschungszelt auf Orthogon: Stoffwände mit Nähten, Pyramidendach mit Traufe, türkisfarbenes Band,
    aufgerollte Türplane, Eckstangen, Spannseile und Heringe. Grundfläche wie bisher (3,5 × 3,5)."""
    b = Bau()
    stoff, naht, dach, band, dunkel = "#eef0f2", "#d4d8de", "#f07030", "#2aa6a0", "#3a3e48"
    b.kasten((0, 0.8, 0), (3.4, 1.6, 3.4), stoff, fase=0.04)
    for k in (-1, 1):
        for d in (-0.6, 0.6):
            b.kasten((d, 0.8, k * 1.705), (0.04, 1.5, 0.02), naht)
            b.kasten((k * 1.705, 0.8, d), (0.02, 1.5, 0.04), naht)
    b.zylinder((0, 2.2, 0), 2.7, 1.3, dach, seg=4, radius2=0.08, dreh=(0, math.pi / 4, 0))
    b.zylinder((0, 1.56, 0), 2.72, 0.06, "#c85a20", seg=4, dreh=(0, math.pi / 4, 0))
    b.kasten((0, 1.45, 0), (3.44, 0.12, 3.44), band)
    # Tür vorn (+z): dunkle Öffnung, aufgerollte Plane, Reißverschluss-Kanten
    b.kasten((0, 0.65, 1.71), (1.1, 1.3, 0.03), "#2a2e3a")
    b.zylinder((0, 1.33, 1.75), 0.09, 1.2, stoff, achse="x", seg=12)
    for x in (-0.57, 0.57):
        b.kasten((x, 0.65, 1.715), (0.03, 1.3, 0.03), dunkel)
    # Eckstangen, Spannseile, Heringe
    for ex in (-1, 1):
        for ez in (-1, 1):
            b.rohr((ex * 1.72, 0.0, ez * 1.72), (ex * 1.72, 1.68, ez * 1.72), 0.035, dunkel)
            b.rohr((ex * 1.85, 1.62, ez * 1.85), (ex * 2.45, 0.02, ez * 2.45), 0.008, "#c8b890", seg=4)
            b.kasten((ex * 2.45, 0.04, ez * 2.45), (0.06, 0.08, 0.06), dunkel)
    b.zylinder((0, 2.88, 0), 0.07, 0.16, dunkel, seg=8)
    return b


def zelt_kuppel():
    """Kuppelzelt im Lager auf Organon: Stoffkuppel mit Gestängebögen, Fenstern, Eingangstunnel und Bodenring.
    Den leuchtenden Ring setzt das Spiel."""
    b = Bau()
    stoff, gestaenge, dunkel = "#e8eef2", "#4a5262", "#2a2e3a"
    b.kugel((0, 0, 0), (1.9, 1.8, 1.9), stoff, seg=28, teil=0.5)
    # Gestängebögen: zwei sich kreuzende Halbkreise
    for w in (math.pi / 4, -math.pi / 4):
        punkte = []
        for i in range(17):
            a = math.pi * i / 16
            r = 1.93
            x, y = math.cos(a) * r, math.sin(a) * 1.83
            punkte.append((x * math.cos(w), y, x * math.sin(w)))
        for p0, p1 in zip(punkte, punkte[1:]):
            b.rohr(p0, p1, 0.035, gestaenge, seg=6)
    # Fenster
    for w in (math.pi * 0.5, math.pi * 1.5, math.pi):
        b.kugel((math.sin(w) * 1.62, 0.95, math.cos(w) * 1.62), (0.34, 0.24, 0.06), "#3a6a8a", seg=12, dreh=(0, w, 0))
    # Eingangstunnel nach vorn (+z)
    b.loft([(2.25, 0, 0, 0.72, 1.18, 2.2), (1.2, 0, 0, 0.72, 1.18, 2.2)], stoff, seg=24)
    b.loft([(2.27, 0, 0, 0.76, 1.22, 2.2), (2.2, 0, 0, 0.76, 1.22, 2.2)], gestaenge, seg=24)
    b.kasten((0, 0.5, 2.27), (0.8, 0.95, 0.03), dunkel)
    b.zylinder((0, 0.04, 0), 1.98, 0.08, gestaenge, seg=28)
    return b


def server():
    """Serverschrank auf Echo: Rahmen mit Eckprofilen, Seitenwände mit Lüftungsschlitzen, Sockel, Dachlüfter,
    Kabelkanal. Vorder- und Rückseite (Einschübe mit blinkenden Lämpchen) setzt das Spiel als leuchtende Fläche."""
    b = Bau()
    rahmen, seite, dunkel = "#2a2e3a", "#1c2028", "#3a4050"
    for ex in (-1, 1):
        for ez in (-1, 1):
            b.kasten((ex * 0.8, 1.7, ez * 0.8), (0.1, 3.4, 0.1), rahmen, fase=0.015)
    for ex in (-1, 1):
        b.kasten((ex * 0.8, 1.7, 0), (0.06, 3.3, 1.5), seite, fase=0.015)
        for i in range(10):
            b.kasten((ex * 0.835, 0.4 + i * 0.3, 0), (0.02, 0.06, 1.1), dunkel)
    b.kasten((0, 0.06, 0), (1.74, 0.12, 1.74), dunkel, fase=0.02)
    b.kasten((0, 3.36, 0), (1.74, 0.08, 1.74), rahmen, fase=0.015)
    b.kasten((0, 1.7, 0), (1.5, 3.3, 1.4), "#101216")
    b.zylinder((0, 3.42, 0), 0.32, 0.06, dunkel, seg=16)
    for k in range(4):
        b.kasten((0, 3.46, 0), (0.6, 0.02, 0.03), rahmen, dreh=(0, k * math.pi / 4, 0))
    b.kasten((0.55, 3.5, -0.4), (0.25, 0.14, 0.9), dunkel, fase=0.015)
    for ez in (-1, 1):
        b.kasten((0.68, 1.7, ez * 0.79), (0.06, 0.5, 0.04), "#6a7080")
    return b


def laser_emitter():
    """Emitter einer Laserbrücke: Fußplatte mit Bolzen, gerippter Pfosten, Linsenfassungen für die Strahlen
    (die leuchtenden Lampen setzt das Spiel bei y 0.1 und 0.97)."""
    b = Bau()
    metall, dunkel, hell = "#3a3e48", "#2a2c34", "#6a7080"
    b.kasten((0, 0.06, 0), (0.55, 0.12, 0.55), dunkel, fase=0.02)
    for ex in (-1, 1):
        for ez in (-1, 1):
            b.zylinder((ex * 0.2, 0.13, ez * 0.2), 0.03, 0.04, hell, seg=6)
    b.kasten((0, 0.55, 0), (0.3, 1.05, 0.3), metall, fase=0.03)
    for y in (0.35, 0.55, 0.75):
        b.kasten((0, y, 0), (0.33, 0.04, 0.33), dunkel)
    for y in (0.1, 0.97):
        b.zylinder((0, y, 0), 0.13, 0.36, hell, achse="z", seg=14)
        b.zylinder((0, y, 0), 0.1, 0.4, dunkel, achse="z", seg=14)
    b.kasten((0, 1.12, 0), (0.36, 0.06, 0.36), hell, fase=0.015)
    return b


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if argv[:1] != ["export"]: return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    daten = {}
    liste = (("kisten_0", lambda: kistenstapel(1)), ("kisten_1", lambda: kistenstapel(2)), ("konsole", konsole), ("shuttle", shuttle),
             ("terminal_saeule", terminal_saeule), ("terminal_pult", terminal_pult), ("funkkonsole", funkkonsole),
             ("schleuse_rahmen", schleuse_rahmen), ("schleuse_tuer", schleuse_tuer), ("container_orange", lambda: container("#c06a2a")),
             ("container_blau", lambda: container("#3a6a8a")), ("antenne", antenne), ("kiste_orange", lambda: kiste("#f07030")),
             ("kiste_tuerkis", lambda: kiste("#2aa6a0")), ("lichtsaeule", lichtsaeule), ("zelt_orthogon", zelt_orthogon),
             ("zelt_kuppel", zelt_kuppel), ("server", server), ("laser_emitter", laser_emitter))
    nur = set(argv[2].split(",")) if len(argv) > 2 else None
    for name, bauen in liste:
        if nur and name not in nur: continue
        daten[name] = exportieren(bauen())
        print(name, daten[name]["anzahl"], "Ecken,", daten[name]["dreiecke"], "Dreiecke")
    with open(argv[1], "w") as f:
        f.write("// Erzeugt von tools/blender/objekte.py – nicht von Hand ändern.\n")
        f.write("// Objekte mit eingebackener Umgebungsverschattung in den Vertexfarben.\n")
        f.write(f"export const OBJEKTE = {json.dumps(daten)};\n")
    print("geschrieben:", argv[1])


main()
