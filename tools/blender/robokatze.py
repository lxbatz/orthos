"""
KASI – die Roboterkatze für Orthos (Weihnachtsgeschenk aus dem Flurfunk-Projekt, Dezember 2026).

Grundlage ist die Schulkatze Minka aus Flurfunk: gleiches Skelett (24 Knochen), gleiche Proportionen,
gleiche Gelenkpunkte – darum passt Minkas Bewegungscode (Gehen, Sitzen, Putzen, Liegen, Schlafen, Strecken)
unverändert. Statt Fell: harte Schalenteile, die je fest an EINEM Knochen hängen, an den Gelenken Kugelgelenke,
eine gerippte Taille (weich zwischen Hüfte und Brust gewichtet). Leuchtende Teile (Augen, Ohrkanten, Antenne,
Rückenstreifen, Schwanzspitze, Brustanzeige) sind ein eigenes Netz, damit das Spiel sie pulsieren lassen kann.

Wie bei tools/blender/objekte.py in Orthos: Umgebungsverschattung je Flächenecke per Strahlen, mit der Grundfarbe
(linear) in die Vertexfarben gebacken.

Aufruf (headless, `pip install bpy`):
  python3 robokatze.py -- export robokatze_daten.js            Daten für das Spiel
  python3 robokatze.py -- blend robokatze.blend                 Blender-Datei (Netze + Skelett + Gewichte + Materialien)
  python3 robokatze.py -- render vorschau.png                   Cycles-Vorschau (drei Ansichten)

Koordinaten: Blender: Katze schaut nach +X, links = +Y, oben = +Z (wie Minka in Flurfunk).
Export (Katzen-Rahmen des Laufzeitmoduls): x = vorn, y = oben, z = rechts  →  (x, z, -y) aus Blender.
Das Laufzeitmodul dreht die Katze selbst (Gruppe.rotation.y = gierwinkel), der Rahmen ist also egal fürs Spiel.
"""
import sys, math, json, base64, struct, random
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

S = 1.15   # etwas größer als Minka – auf der Station soll man sie gut sehen

# ---------- Skelett: exakt wie Minka (Flurfunk tools/blender/props.py) ----------
CJ = dict(
    T0=((-0.205, 0, 0.215), (0.0276, 0.0276)), R=((-0.165, 0, 0.212), (0.0696, 0.0744)), W=((-0.07, 0, 0.208), (0.0659, 0.0708)),
    C=((0.05, 0, 0.212), (0.0720, 0.0768)), S=((0.115, 0, 0.222), (0.0637, 0.0684)), N=((0.165, 0, 0.255), (0.0450, 0.0500)), H0=((0.19, 0, 0.275), (0.0390, 0.0390)),
    FS=((0.118, 0.042, 0.17), (0.0390, 0.0416)), FE=((0.112, 0.046, 0.098), (0.0270, 0.0284)), FW=((0.126, 0.046, 0.03), (0.0202, 0.0208)), FP=((0.146, 0.046, 0.011), (0.0218, 0.0138)),
    HH=((-0.148, 0.046, 0.18), (0.0550, 0.0575)), HK=((-0.105, 0.052, 0.118), (0.0392, 0.0405)), HA=((-0.17, 0.05, 0.05), (0.0230, 0.0243)), HP=((-0.15, 0.05, 0.011), (0.0218, 0.0138)),
    T1=((-0.265, 0, 0.198), (0.0250, 0.0250)), T2=((-0.325, 0, 0.17), (0.0238, 0.0238)), T3=((-0.385, 0, 0.142), (0.0213, 0.0213)), T4=((-0.44, 0, 0.13), (0.0187, 0.0187)),
    T5=((-0.49, 0, 0.135), (0.0163, 0.0163)), T6=((-0.525, 0, 0.145), (0.0108, 0.0108)))
BONES = ['body', 'hips', 'chest', 'neck', 'head', 'earL', 'earR', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5',
         'fl1', 'fl2', 'fl3', 'fr1', 'fr2', 'fr3', 'hl1', 'hl2', 'hl3', 'hr1', 'hr2', 'hr3']

def P(k, m=1): return Vector((CJ[k][0][0], CJ[k][0][1] * m, CJ[k][0][2]))

def _bones():
    B = {'body': ((0, 0, 0.212), (0.05, 0, 0.212), None), 'hips': ((-0.03, 0, 0.212), P('R'), 'body'), 'chest': ((0.0, 0, 0.212), P('S'), 'body'),
         'neck': (P('S'), P('N'), 'chest'), 'head': ((0.185, 0, 0.272), (0.27, 0, 0.3), 'neck'),
         'earL': ((0.222, 0.03, 0.332), (0.214, 0.044, 0.378), 'head'), 'earR': ((0.222, -0.03, 0.332), (0.214, -0.044, 0.378), 'head'),
         'tail1': (P('T0'), P('T1'), 'hips'), 'tail2': (P('T1'), P('T2'), 'tail1'), 'tail3': (P('T2'), P('T3'), 'tail2'), 'tail4': (P('T3'), P('T4'), 'tail3'), 'tail5': (P('T4'), P('T6'), 'tail4')}
    for sd, m in (('l', 1), ('r', -1)):
        B['f' + sd + '1'] = (P('FS', m), P('FE', m), 'chest'); B['f' + sd + '2'] = (P('FE', m), P('FW', m), 'f' + sd + '1'); B['f' + sd + '3'] = (P('FW', m), P('FP', m), 'f' + sd + '2')
        B['h' + sd + '1'] = (P('HH', m), P('HK', m), 'hips'); B['h' + sd + '2'] = (P('HK', m), P('HA', m), 'h' + sd + '1'); B['h' + sd + '3'] = (P('HA', m), P('HP', m), 'h' + sd + '2')
    return {k: (Vector(h), Vector(t), p) for k, (h, t, p) in B.items()}
CAT_B = _bones()

# ---------- Farben ----------
WEISS, PERL, GRAPHIT, DUNKEL, VISIER, METALL = '#e9edf2', '#d4dbe3', '#3a404a', '#262a31', '#101318', '#9aa3ad'
CYAN, PINK = '#38d0e0', '#ff5ac8'   # Orthos-Farben (echo3d.js: zeichen / woerter)

def lin(hexwert):
    h = hexwert.lstrip('#'); srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]


class Bau:
    """Sammelt Teile (bmesh). Je Fläche: Farbe, glatt; je Ecke: zwei Knochen + Gewicht des zweiten."""
    def __init__(self):
        self.bm = bmesh.new()
        self.f_farbe = self.bm.faces.layers.int.new('farbe'); self.f_glatt = self.bm.faces.layers.int.new('glatt')
        self.v_k1 = self.bm.verts.layers.int.new('k1'); self.v_k2 = self.bm.verts.layers.int.new('k2'); self.v_w2 = self.bm.verts.layers.float.new('w2')
        self.farben = []

    def _einfuegen(self, tmp, hexwert, knochen, glatt=True, mischung=None):
        if hexwert not in self.farben: self.farben.append(hexwert)
        fi = self.farben.index(hexwert)
        me = bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free()
        n0 = len(self.bm.verts); f0 = len(self.bm.faces)
        self.bm.from_mesh(me); bpy.data.meshes.remove(me)
        self.bm.verts.ensure_lookup_table(); self.bm.faces.ensure_lookup_table()
        for v in self.bm.verts[n0:]:
            if mischung: k1, k2, w2 = mischung(v.co)
            else: k1, k2, w2 = knochen, knochen, 0.0
            v[self.v_k1] = BONES.index(k1); v[self.v_k2] = BONES.index(k2); v[self.v_w2] = w2
        for f in self.bm.faces[f0:]: f[self.f_farbe] = fi; f[self.f_glatt] = 1 if glatt else 0

    def ellipsoid(self, mitte, radien, hexwert, knochen, seg=20, potenz=2.0, glatt=True, mischung=None, dreh=None):
        """Superellipsoid: potenz 2 = Ellipsoid, größer = kantiger (abgerundeter Block)."""
        tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=max(8, seg // 2), radius=1.0)
        e = 2.0 / potenz
        for v in tmp.verts:
            v.co = Vector([math.copysign(abs(c) ** e, c) for c in v.co])
        M = Matrix.Diagonal((radien[0], radien[1], radien[2], 1))
        R = dreh.to_4x4() if dreh is not None else Matrix.Identity(4)
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(Vector(mitte)) @ R @ M, verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert, knochen, glatt, mischung)

    def kapsel(self, a, b, ra, rb, hexwert, knochen, seg=14, glatt=True):
        """Kapsel von a nach b (Radius ra → rb) mit halbkugeligen Enden."""
        a, b = Vector(a), Vector(b); d = b - a; L = d.length
        tmp = bmesh.new(); ringe = []; n = 6
        for i in range(-n, 2 * n + 1):   # untere Kappe, Schaft, obere Kappe
            if i < 0: t = 0.0; w = (i + n) / n * math.pi / 2; r = ra * math.sin(w); z = -ra * math.cos(w)
            elif i <= n: t = i / n; r = ra + (rb - ra) * t; z = L * t
            else: w = (i - n) / n * math.pi / 2; r = rb * math.cos(w); z = L + rb * math.sin(w)
            ringe.append([tmp.verts.new((max(r, 1e-5) * math.cos(2 * math.pi * k / seg), max(r, 1e-5) * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
        for r0, r1 in zip(ringe, ringe[1:]):
            for k in range(seg): tmp.faces.new((r0[k], r0[(k + 1) % seg], r1[(k + 1) % seg], r1[k]))
        bmesh.ops.remove_doubles(tmp, verts=tmp.verts[:], dist=1e-6)
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(a) @ q.to_matrix().to_4x4(), verts=tmp.verts[:])
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces[:])
        self._einfuegen(tmp, hexwert, knochen, glatt)

    def ring(self, mitte, achse, r, dicke, breite, hexwert, knochen, seg=24, mischung=None):
        """Flacher Ring (Rippe) um eine Achse."""
        tmp = bmesh.new(); bmesh.ops.create_cone(tmp, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=breite)
        q = Vector((0, 0, 1)).rotation_difference(Vector(achse).normalized())
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(Vector(mitte)) @ q.to_matrix().to_4x4(), verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert, knochen, True, mischung)

    def kasten(self, mitte, groesse, hexwert, knochen, fase=0.004, dreh=None):
        tmp = bmesh.new(); bmesh.ops.create_cube(tmp, size=1.0)
        if fase > 0: bmesh.ops.bevel(tmp, geom=tmp.edges[:], offset=fase / max(groesse), segments=2, affect='EDGES', profile=0.5)
        M = Matrix.Diagonal((groesse[0], groesse[1], groesse[2], 1)); R = dreh.to_4x4() if dreh is not None else Matrix.Identity(4)
        bmesh.ops.transform(tmp, matrix=Matrix.Translation(Vector(mitte)) @ R @ M, verts=tmp.verts[:])
        self._einfuegen(tmp, hexwert, knochen, False)

    def netz(self, V, F, hexwert, knochen, glatt=False):
        tmp = bmesh.new(); vs = [tmp.verts.new(v) for v in V]
        for f in F: tmp.faces.new([vs[i] for i in f])
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces[:])
        self._einfuegen(tmp, hexwert, knochen, glatt)


def waist_mix(co):
    """Taille: von der Hüfte (hinten) zur Brust (vorn) weich überblenden."""
    t = max(0.0, min(1.0, (co.x + 0.075) / 0.085)); t = t * t * (3 - 2 * t)
    return 'hips', 'chest', t


def ohr(bau, led, sd):
    """Ohr als dickes Dreiecksprisma (Schale) + leuchtende Innenkante (eigenes LED-Netz)."""
    b0, tip = Vector((0.222, sd * 0.03, 0.326)), Vector((0.21, sd * 0.048, 0.39))
    fw = Vector((1, 0, 0.12)).normalized(); side = Vector((0, sd, 0.25)).normalized()
    o = [b0 + side * 0.024 * k for k in (-1, 1)]
    V = [o[0] - fw * 0.014, o[1] - fw * 0.014, tip - fw * 0.003, o[0] + fw * 0.008, o[1] + fw * 0.008, tip + fw * 0.003]
    F = [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (0, 3, 5, 2), (1, 2, 5, 4)]
    g = 'earL' if sd > 0 else 'earR'
    bau.netz(V, F, WEISS, g)
    # Innenfläche: etwas vor der Vorderseite, kleiner, leuchtend
    c = (o[0] + o[1] + tip) / 3
    inn = [c + (p - c) * 0.68 + fw * 0.0095 for p in (o[0], o[1], tip)]
    th = fw * 0.002
    V2 = inn + [p - th for p in inn]
    led.netz(V2, [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], CYAN, g)


def bauen():
    bau, led = Bau(), Bau()
    # ----- Rumpf: Hüftschale, gerippte Taille, Brustschale -----
    bau.ellipsoid((-0.118, 0, 0.214), (0.078, 0.072, 0.071), WEISS, 'hips', seg=28, potenz=2.6)
    bau.ellipsoid((0.058, 0, 0.217), (0.086, 0.075, 0.079), WEISS, 'chest', seg=28, potenz=2.6)
    for i, x in enumerate((-0.058, -0.042, -0.026, -0.01)):
        bau.ring((x, 0, 0.212), (1, 0, 0), 0.062 if i % 2 == 0 else 0.057, 0, 0.012, GRAPHIT if i % 2 == 0 else DUNKEL, None, mischung=waist_mix)
    bau.ellipsoid((-0.034, 0, 0.212), (0.05, 0.054, 0.054), DUNKEL, None, seg=20, mischung=waist_mix)   # Kern der Taille (schließt Lücken)
    # Seitenpaneele, Schrauben, Brustgitter
    for sd in (-1, 1):
        bau.ellipsoid((-0.118, sd * 0.07, 0.214), (0.04, 0.006, 0.034), PERL, 'hips', seg=16, potenz=3)
        bau.ellipsoid((0.05, sd * 0.073, 0.214), (0.045, 0.006, 0.038), PERL, 'chest', seg=16, potenz=3)
        for dx, dz in ((-0.03, 0.025), (0.03, 0.025), (-0.03, -0.025), (0.03, -0.025)):
            bau.ellipsoid((-0.118 + dx, sd * 0.0755, 0.214 + dz), (0.0045, 0.002, 0.0045), METALL, 'hips', seg=8)
    bau.kasten((0.138, 0, 0.19), (0.012, 0.05, 0.05), DUNKEL, 'chest', fase=0.004)
    led.kasten((0.1448, 0, 0.19), (0.002, 0.036, 0.034), CYAN, 'chest', fase=0)   # Brustanzeige (flackert beim Sprechen)
    # Rückenstreifen (LED) auf Brust und Hüfte
    led.ellipsoid((0.058, 0, 0.2905), (0.062, 0.0065, 0.006), CYAN, 'chest', seg=16)   # halb in der Schale versenkt
    led.ellipsoid((-0.118, 0, 0.2795), (0.052, 0.0065, 0.006), CYAN, 'hips', seg=16)
    # ----- Hals und Kopf -----
    bau.kapsel(P('S') + Vector((0, 0, 0.005)), P('N') + Vector((0.01, 0, 0.01)), 0.031, 0.028, GRAPHIT, 'neck')
    bau.ring((0.12, 0, 0.235), (0.6, 0, 0.8), 0.04, 0, 0.012, PERL, 'neck')   # Halsmanschette
    bau.ellipsoid((0.228, 0, 0.302), (0.058, 0.062, 0.051), WEISS, 'head', seg=30, potenz=2.7)
    bau.ellipsoid((0.27, 0, 0.307), (0.024, 0.052, 0.024), VISIER, 'head', seg=24, potenz=2.8)      # Visier
    bau.ellipsoid((0.27, 0, 0.278), (0.03, 0.036, 0.019), PERL, 'head', seg=20, potenz=2.6)         # Schnauze
    bau.kasten((0.2995, 0, 0.27), (0.003, 0.024, 0.0035), DUNKEL, 'head', fase=0)                   # Mund-Schlitz (Lautsprecher)
    for sd in (-1, 1):
        led.ellipsoid((0.2925, sd * 0.021, 0.309), (0.0035, 0.0125, 0.0105), CYAN, 'head', seg=14)   # Augen
        bau.ellipsoid((0.236, sd * 0.06, 0.3), (0.016, 0.006, 0.016), GRAPHIT, 'head', seg=14)       # Ohr-/Kopfscheiben
        for k in range(3):   # Schnurrhaare aus Draht
            bau.kapsel((0.282, sd * 0.024, 0.279 + k * 0.003), (0.296, sd * (0.075 + 0.006 * k), 0.284 + (k - 1) * 0.012), 0.0011, 0.0008, METALL, 'head', seg=4)
        ohr(bau, led, sd)
    led.ellipsoid((0.3005, 0, 0.2895), (0.0035, 0.007, 0.005), PINK, 'head', seg=10)               # Nase
    bau.kapsel((0.2, 0, 0.345), (0.168, 0, 0.41), 0.0025, 0.002, GRAPHIT, 'head', seg=6)           # Antenne
    led.ellipsoid((0.166, 0, 0.415), (0.0095, 0.0095, 0.0095), PINK, 'head', seg=12)
    # ----- Beine: Schale oben, Gelenkkugeln, Unterschenkel, Pfote mit dunkler Sohle -----
    for sd, m in (('l', 1), ('r', -1)):
        fs, fe, fw, fp = P('FS', m), P('FE', m), P('FW', m), P('FP', m)
        bau.ellipsoid(fs, (0.034, 0.03, 0.034), GRAPHIT, 'f' + sd + '1', seg=16)
        bau.kapsel(fs + Vector((0, m * 0.004, -0.004)), fe, 0.029, 0.022, WEISS, 'f' + sd + '1')
        bau.ellipsoid(fe, (0.021, 0.021, 0.021), GRAPHIT, 'f' + sd + '2', seg=14)
        bau.kapsel(fe, fw, 0.017, 0.015, PERL, 'f' + sd + '2')
        bau.ellipsoid(fw, (0.016, 0.016, 0.016), GRAPHIT, 'f' + sd + '3', seg=12)
        bau.ellipsoid(fp + Vector((0.004, 0, 0.004)), (0.026, 0.02, 0.013), WEISS, 'f' + sd + '3', seg=16, potenz=2.4)
        bau.ellipsoid(fp + Vector((0.004, 0, -0.006)), (0.024, 0.018, 0.004), DUNKEL, 'f' + sd + '3', seg=14)
        hh, hk, ha, hp = P('HH', m), P('HK', m), P('HA', m), P('HP', m)
        mid = (hh + hk) / 2; d = (hk - hh)
        q = Vector((1, 0, 0)).rotation_difference(d.normalized()).to_matrix()
        bau.ellipsoid(mid + Vector((0, m * 0.004, 0)), (d.length / 2 + 0.03, 0.03, 0.04), WEISS, 'h' + sd + '1', seg=20, potenz=2.4, dreh=q)
        bau.ellipsoid(mid + Vector((0, m * 0.033, 0.0)), (0.02, 0.004, 0.02), PERL, 'h' + sd + '1', seg=12)
        bau.ellipsoid(hk, (0.023, 0.023, 0.023), GRAPHIT, 'h' + sd + '2', seg=14)
        bau.kapsel(hk, ha, 0.019, 0.016, PERL, 'h' + sd + '2')
        bau.ellipsoid(ha, (0.016, 0.016, 0.016), GRAPHIT, 'h' + sd + '3', seg=12)
        bau.ellipsoid(hp + Vector((0.006, 0, 0.004)), (0.028, 0.02, 0.013), WEISS, 'h' + sd + '3', seg=16, potenz=2.4)
        bau.ellipsoid(hp + Vector((0.006, 0, -0.006)), (0.026, 0.018, 0.004), DUNKEL, 'h' + sd + '3', seg=14)
    # ----- Schwanz: Glieder abwechselnd weiß/graphit, leuchtende Spitze -----
    seg = [('T0', 'T1', 'tail1'), ('T1', 'T2', 'tail2'), ('T2', 'T3', 'tail3'), ('T3', 'T4', 'tail4'), ('T4', 'T6', 'tail5')]
    for i, (a, b, bn) in enumerate(seg):
        ra, rb = CJ[a][1][0] * 0.85, CJ[b][1][0] * 0.85
        bau.kapsel(P(a), P(b), ra, rb, WEISS if i % 2 == 0 else GRAPHIT, bn, seg=12)
    led.ellipsoid(P('T6') + Vector((-0.006, 0, 0.001)), (0.013, 0.012, 0.012), CYAN, 'tail5', seg=12)
    return bau, led


# ---------- Umgebungsverschattung (wie Orthos objekte.py) ----------
def verschatten(bau, andere, strahlen=40, weite=0.12):
    for b in (bau, andere): b.bm.normal_update()
    alle = bmesh.new()
    for b in (bau, andere):
        me = bpy.data.meshes.new('t'); b.bm.to_mesh(me); alle.from_mesh(me); bpy.data.meshes.remove(me)
    baum = BVHTree.FromBMesh(alle); alle.free()
    rnd = random.Random(7); R = []
    while len(R) < strahlen:
        v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if 0.05 < v.length <= 1: R.append(v.normalized())
    daten = []
    for f in bau.bm.faces:
        for loop in f.loops:
            n = f.normal
            if f[bau.f_glatt]:
                s = Vector((0, 0, 0))
                for nf in loop.vert.link_faces:
                    if nf[bau.f_glatt] and nf.normal.dot(f.normal) > 0.7: s += nf.normal * nf.calc_area()
                if s.length > 1e-12: n = s.normalized()
            p = loop.vert.co + n * 0.0008; frei = gew = 0.0
            for d in R:
                c = d.dot(n)
                if c <= 0: d = -d; c = -c
                t = baum.ray_cast(p, d, weite); gew += c
                frei += c if t[0] is None else c * min(1.0, t[3] / weite) ** 2 * 0.6
            daten.append((loop, n.copy(), frei / max(1e-6, gew)))
    return daten


def b64(fmt, werte): return base64.b64encode(struct.pack('<' + fmt * len(werte), *werte)).decode()
def G(v): return (v[0] * S, v[2] * S, -v[1] * S)   # Blender → Katzen-Rahmen (x vorn, y oben, z rechts), skaliert


def netz_daten(bau, ao=None, ao_staerke=0.7):
    """Ecken je (Position, Normale, Farbe, Knochen) zusammenfassen; Dreiecke als Fächer."""
    if ao is None:
        bau.bm.normal_update()
        ao = [(l, (f.normal if not f[bau.f_glatt] else l.vert.normal).copy(), 1.0) for f in bau.bm.faces for l in f.loops]
    pos, nor, col, kn, gw, idx, schl, ecken = [], [], [], [], [], [], {}, []
    for loop, n, a in ao:
        v = loop.vert; fi = loop.face[bau.f_farbe]; c = lin(bau.farben[fi])
        k = 1 - ao_staerke * (1 - (0.25 + 0.75 * a ** 0.85))
        k1, k2, w2 = v[bau.v_k1], v[bau.v_k2], v[bau.v_w2]
        key = (round(v.co.x, 5), round(v.co.y, 5), round(v.co.z, 5), round(n.x, 2), round(n.y, 2), round(n.z, 2), fi, round(k, 2))
        if key not in schl:
            schl[key] = len(pos) // 3
            pos += list(G(v.co)); nor += [max(-127, min(127, round(x * 127))) for x in (n.x, n.z, -n.y)]
            col += [max(0, min(255, round(c[i] * k * 255))) for i in range(3)]
            w = round(w2 * 255); kn += [k1, k2, 0, 0]; gw += [255 - w, w, 0, 0]
        ecken.append(schl[key])
    i = 0
    for f in bau.bm.faces:
        n = len(f.loops)
        for j in range(1, n - 1): idx += [ecken[i], ecken[i + j], ecken[i + j + 1]]
        i += n
    return {'anzahl': len(pos) // 3, 'dreiecke': len(idx) // 3, 'skala': 4000, 'pos': b64('h', [round(v * 4000) for v in pos]), 'nor': b64('b', nor),
            'farbe': b64('B', col), 'index': b64('H', idx), 'knochen': b64('B', kn), 'gewicht': b64('B', gw)}, (pos, col, idx, kn, gw)


def export(pfad):
    bau, led = bauen()
    ao = verschatten(bau, led)
    koerper, _ = netz_daten(bau, ao)
    leucht, _ = netz_daten(led, None, ao_staerke=0)
    sk = {'knochen': BONES, 'eltern': [CAT_B[b][2] for b in BONES], 'drehpunkte': [[round(c, 5) for c in G(CAT_B[b][0])] for b in BONES]}
    js = ('// Erzeugt von robokatze.py (Geschenk aus dem Flurfunk-Projekt) – nicht von Hand ändern.\n'
          '// KASI, die Roboterkatze: Körper mit eingebackener Umgebungsverschattung (Vertexfarben, linear) und Leuchtteile.\n'
          '// Katzen-Rahmen: x = vorn, y = oben, z = rechts; Meter. knochen/gewicht: je Ecke 4 Bytes (Index, Gewicht 0–255).\n'
          'export const ROBOKATZE = ' + json.dumps(dict(skelett=sk, koerper=koerper, leucht=leucht), separators=(',', ':')) + ';\n')
    open(pfad, 'w').write(js)
    print('Körper', koerper['anzahl'], 'Ecken', koerper['dreiecke'], 'Dreiecke | Leucht', leucht['anzahl'], leucht['dreiecke'], '| Bytes', len(js))


# ---------- Blender-Datei und Vorschau ----------
def szene_bauen(mit_ao=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bau, led = bauen()
    ao = verschatten(bau, led) if mit_ao else None
    arm = bpy.data.armatures.new('KASI_Skelett'); rig = bpy.data.objects.new('KASI_Skelett', arm); bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for nm in BONES:
        h, t, par = CAT_B[nm]; b = arm.edit_bones.new(nm); b.head = h * S; b.tail = t * S
        if par: b.parent = arm.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    obs = []
    for name, b, a, emit in (('KASI_Koerper', bau, ao, False), ('KASI_Leucht', led, None, True)):
        me = bpy.data.meshes.new(name); b.bm.to_mesh(me)
        me.transform(Matrix.Scale(S, 4))
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); obs.append(ob)
        # Vertexfarben (Ecken): Grundfarbe × Verschattung
        ca = me.color_attributes.new('Farbe', 'FLOAT_COLOR', 'CORNER')
        aos = {}
        if a:
            for loop, n, v in a: aos[(loop.face.index, loop.vert.index)] = v
        b.bm.faces.ensure_lookup_table()
        for poly in me.polygons:
            fi = b.bm.faces[poly.index][b.f_farbe]; c = lin(b.farben[fi])
            poly.use_smooth = bool(b.bm.faces[poly.index][b.f_glatt])
            for li, vi in zip(poly.loop_indices, poly.vertices):
                k = 1.0
                if a: av = aos.get((poly.index, vi), 1.0); k = 1 - 0.7 * (1 - (0.25 + 0.75 * av ** 0.85))
                ca.data[li].color = (c[0] * k, c[1] * k, c[2] * k, 1)
        # Material: Vertexfarbe (Körper: leicht metallisch; Leuchtteile: Emission)
        mat = bpy.data.materials.new(name + '_Mat'); mat.use_nodes = True; nt = mat.node_tree
        bs = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Farbe'
        nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = 0.38; bs.inputs['Metallic'].default_value = 0.25
        if emit:
            nt.links.new(at.outputs['Color'], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 4.0
        me.materials.append(mat)
        # Gewichte → Vertexgruppen
        b.bm.verts.ensure_lookup_table()
        grp = {nm: ob.vertex_groups.new(name=nm) for nm in BONES}
        for v in b.bm.verts:
            k1, k2, w2 = BONES[v[b.v_k1]], BONES[v[b.v_k2]], v[b.v_w2]
            grp[k1].add([v.index], 1 - w2, 'ADD')
            if w2 > 0: grp[k2].add([v.index], w2, 'ADD')
        md = ob.modifiers.new('Skelett', 'ARMATURE'); md.object = rig; ob.parent = rig
    return rig, obs


def blend(pfad):
    szene_bauen(); bpy.ops.wm.save_as_mainfile(filepath=pfad, compress=True); print('gespeichert', pfad)


def render(pfad):
    from PIL import Image
    rig, obs = szene_bauen()
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
    sc.render.resolution_x, sc.render.resolution_y = 640, 520; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.05, 0.07, 0.11, 1); bg.inputs[1].default_value = 0.6; sc.world = w
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (0.8, 0.2, 0.9)
    rim = bpy.data.lights.new('rim', 'AREA'); rim.energy = 25; rim.color = (0.5, 0.85, 1.0); ro = bpy.data.objects.new('rim', rim); sc.collection.objects.link(ro); ro.location = (-0.8, -0.6, 0.9); ro.rotation_euler = (0.9, 0, -2.2)
    fl = bpy.data.meshes.new('boden'); fl.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)]); fo = bpy.data.objects.new('boden', fl); sc.collection.objects.link(fo)
    fm = bpy.data.materials.new('b'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.08, 0.09, 0.11, 1); fl.materials.append(fm)
    cam = bpy.data.cameras.new('cam'); cam.lens = 70; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    tmp = []
    for i, (ang, el) in enumerate(((35, 0.28), (90, 0.12), (150, 0.32))):
        a = math.radians(ang); r = 1.6; ctr = Vector((-0.02, 0, 0.2))
        co.location = ctr + Vector((math.cos(a) * r, math.sin(a) * r, el * r + 0.05))
        co.rotation_euler = (ctr - co.location).to_track_quat('-Z', 'Y').to_euler()
        p = pfad + '.%d.png' % i; sc.render.filepath = p; bpy.ops.render.render(write_still=True); tmp.append(p)
    ims = [Image.open(p) for p in tmp]; M = Image.new('RGB', (sum(i.width for i in ims), ims[0].height)); x = 0
    for im in ims: M.paste(im, (x, 0)); x += im.width
    M.save(pfad); print('Vorschau', pfad)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['export', 'robokatze_daten.js']
    {'export': export, 'blend': blend, 'render': render}[args[0]](args[1])
