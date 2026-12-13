"""
Körper für die Figuren von Orthos – gebaut mit Blender (bpy), ohne Bildschirm.

Aus einem Skelettgraphen entsteht mit dem Skin-Modifier EINE durchgehende Hülle (Rumpf, Arme, Beine, Stiefel).
Die Hände mit Fingern werden danach angesetzt und hängen fest am Unterarm. Kopf, Gesicht, Frisur und Ausrüstung
baut weiterhin das Spiel (src/grafik3d/figuren.js), ebenso die Farben: Jede Fläche trägt eine Region
(Haut, Kleid, Akzent, Hose, Stiefel, Sohle, Unterarm, Hand), das Spiel färbt sie nach AUSSEHEN.

Gelenke und Maße stimmen genau mit den Gelenk-Gruppen im Spiel überein (Hüfte 0.86, Schulter 1.40 …),
so bewegt sich die Hülle mit der vorhandenen Animation.

Aufruf:  python3 tools/blender/koerper.py -- export src/grafik3d/koerper_daten.js
Koordinaten: Spiel (x, y hoch, z vorn)  =  Blender (x, -y, z)  → Blender-y zeigt nach hinten.
"""
import sys, math, json, base64, struct
import bpy, bmesh
from mathutils import Vector, Matrix

HAND = 1.45  # Hände etwas größer als echt – passend zum Comicstil der Figuren
REGION = {"haut": 0, "kleid": 1, "akzent": 2, "hose": 3, "stiefel": 4, "sohle": 5, "unterarm": 6, "hand": 7}
KNOCHEN = ["becken", "rumpf", "kopf", "bein_n", "knie_n", "fuss_n", "bein_p", "knie_p", "fuss_p", "arm_n", "ell_n", "arm_p", "ell_p"]


def B(x, y, z):
    """Spielkoordinaten → Blender"""
    return Vector((x, -z, y))


def G(v):
    """Blender → Spielkoordinaten"""
    return (v.x, v.z, -v.y)


# ---------- Gelenke (wie im Spiel: figuren.js) ----------

def gelenke(art):
    w = art == "w"
    J = {}
    J["becken"] = (0, 0.86, 0)
    J["taille"] = (0, 0.99, 0)
    J["bauch"] = (0, 1.12, 0.005)
    J["brust"] = (0, 1.27, 0.012 if not w else 0.02)
    J["oben"] = (0, 1.385, 0)
    J["hals0"] = (0, 1.50, 0)
    J["hals1"] = (0, 1.67, 0.01)
    for s, n in ((-1, "n"), (1, "p")):
        sx, sy = s * 0.27, 1.40
        th = s * 0.1
        e = (sx + 0.27 * math.sin(th), sy - 0.27 * math.cos(th), 0)
        v = (math.cos(0.18) * math.sin(th), -math.cos(0.18) * math.cos(th), math.sin(0.18))
        J["schulter_" + n] = (s * (0.235 if w else 0.25), 1.41, 0)
        J["arm_" + n] = (sx, sy, 0)
        J["ell_" + n] = e
        J["hand_" + n] = (e[0] + 0.215 * v[0], e[1] + 0.215 * v[1], e[2] + 0.215 * v[2])
        J["richt_" + n] = v
        J["huefte_" + n] = (s * 0.115, 0.86, 0)
        J["knie_" + n] = (s * 0.115, 0.48, 0)
        J["knoechel_" + n] = (s * 0.115, 0.125, 0.0)
        J["zeh_" + n] = (s * 0.115, 0.06, 0.17)
    return J


def radien(art):
    """Radien (Breite, Tiefe) je Gelenk – kräftig genug für die großen, runden Köpfe des Spiels."""
    w = art == "w"
    R = {
        "becken": (0.225 if w else 0.21, 0.165),
        "taille": (0.19 if w else 0.205, 0.145),
        "bauch": (0.2 if w else 0.215, 0.15),
        "brust": (0.225 if w else 0.24, 0.17 if w else 0.165),
        "oben": (0.21 if w else 0.23, 0.145),
        "hals0": (0.072 if w else 0.082, 0.074),
        "hals1": (0.064 if w else 0.072, 0.064),
    }
    for n in ("n", "p"):
        R["schulter_" + n] = (0.1, 0.1)
        R["arm_" + n] = (0.088, 0.088)
        R["ell_" + n] = (0.068, 0.068)
        R["hand_" + n] = (0.054, 0.05)
        R["huefte_" + n] = (0.112 if w else 0.108, 0.108)
        R["knie_" + n] = (0.078, 0.08)
        R["knoechel_" + n] = (0.078, 0.08)
        R["zeh_" + n] = (0.085, 0.058)
    return R


KANTEN = [("becken", "taille"), ("taille", "bauch"), ("bauch", "brust"), ("brust", "oben"), ("oben", "hals0"), ("hals0", "hals1")]
for _n in ("n", "p"):
    KANTEN += [("oben", "schulter_" + _n), ("schulter_" + _n, "arm_" + _n), ("arm_" + _n, "ell_" + _n), ("ell_" + _n, "hand_" + _n),
               ("becken", "huefte_" + _n), ("huefte_" + _n, "knie_" + _n), ("knie_" + _n, "knoechel_" + _n), ("knoechel_" + _n, "zeh_" + _n)]


def rumpf_huelle(art):
    J, R = gelenke(art), radien(art)
    namen = list(dict.fromkeys([a for k in KANTEN for a in k]))
    me = bpy.data.meshes.new("koerper")
    me.from_pydata([B(*J[n]) for n in namen], [(namen.index(a), namen.index(b)) for a, b in KANTEN], [])
    ob = bpy.data.objects.new("koerper", me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    sk = ob.modifiers.new("skin", "SKIN")
    sk.branch_smoothing = 0.5
    sk.use_smooth_shade = True
    for i, n in enumerate(namen):
        me.skin_vertices[0].data[i].radius = R[n]
        me.skin_vertices[0].data[i].use_root = n == "becken"
    sub = ob.modifiers.new("sub", "SUBSURF"); sub.levels = 2; sub.render_levels = 2
    dec = ob.modifiers.new("dec", "DECIMATE"); dec.ratio = 0.6
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    return ob, J


def schneiden(ob, J):
    """Saubere Grenzen für die Farbregionen: waagrechte Schnitte und Manschetten am Unterarm."""
    bm = bmesh.new(); bm.from_mesh(ob.data)
    for y in (0.99, 0.31, 0.035, 1.49):
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=B(0, y, 0), plane_no=Vector((0, 0, 1)))
    for n in ("n", "p"):
        h, v = J["hand_" + n], J["richt_" + n]
        nv = B(*v).normalized()
        for d in (0.04,):
            co = B(h[0] - v[0] * d, h[1] - v[1] * d, h[2] - v[2] * d)
            geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
            bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=nv)
    bm.to_mesh(ob.data); bm.free()


def strecke_abstand(p, a, b):
    a, b, p = Vector(a), Vector(b), Vector(p)
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared)))
    return (a + ab * t - p).length, t


def regionen(ob, J):
    me = ob.data
    for n in REGION:
        m = bpy.data.materials.get(n) or bpy.data.materials.new(n)
        if m.name not in [x.name for x in me.materials]:
            me.materials.append(m)
    for f in me.polygons:
        c = G(ob.matrix_world @ f.center)
        x, y, z = c
        # Arm oder Bein oder Rumpf? Nächstes Segment entscheidet
        best, art = 9, None
        for n in ("n", "p"):
            for a, b, k in (("arm_" + n, "ell_" + n, "oberarm"), ("ell_" + n, "hand_" + n, "unterarm"), ("huefte_" + n, "knie_" + n, "bein"), ("knie_" + n, "knoechel_" + n, "bein"), ("knoechel_" + n, "zeh_" + n, "fuss")):
                d, t = strecke_abstand(c, J[a], J[b])
                if d < best: best, art, tt, seite = d, k, t, n
        for a, b in KANTEN[:6]:
            d, t = strecke_abstand(c, J[a], J[b])
            if d < best - 0.03: best, art = d, "rumpf"
        if art in ("oberarm",):
            r = "kleid"
        elif art == "unterarm":
            h, v = J["hand_" + seite], J["richt_" + seite]
            entlang = sum((c[i] - h[i]) * v[i] for i in range(3))
            r = "akzent" if entlang > -0.04 else "unterarm"
        elif art in ("bein", "fuss"):
            r = "sohle" if y < 0.035 else "stiefel" if y < 0.31 else "hose"
        else:
            r = "haut" if y > 1.49 else "kleid" if y > 0.99 else "hose"
        f.material_index = REGION[r]


def skelett(J):
    arm = bpy.data.armatures.new("skelett")
    ob = bpy.data.objects.new("skelett", arm)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode="EDIT")
    def knochen(name, a, b, eltern=None):
        bn = arm.edit_bones.new(name)
        bn.head, bn.tail = B(*a), B(*b)
        if eltern: bn.parent = arm.edit_bones[eltern]
        return bn
    knochen("becken", (0, 0.78, 0), J["taille"])
    knochen("rumpf", J["taille"], J["hals0"], "becken")
    knochen("kopf", J["hals0"], (0, 1.85, 0), "rumpf")
    for n in ("n", "p"):
        knochen("bein_" + n, J["huefte_" + n], J["knie_" + n], "becken")
        knochen("knie_" + n, J["knie_" + n], J["knoechel_" + n], "bein_" + n)
        knochen("fuss_" + n, J["knoechel_" + n], J["zeh_" + n], "knie_" + n)
        knochen("arm_" + n, J["arm_" + n], J["ell_" + n], "rumpf")
        knochen("ell_" + n, J["ell_" + n], J["hand_" + n], "arm_" + n)
    bpy.ops.object.mode_set(mode="OBJECT")
    return ob


def gewichte(koerper, ske):
    bpy.ops.object.select_all(action="DESELECT")
    koerper.select_set(True); ske.select_set(True)
    bpy.context.view_layer.objects.active = ske
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")


# ---------- Hände ----------

def hand(seite, J):
    """Handfläche (abgerundeter Klotz), vier gekrümmte Finger, Daumen nach vorn-innen. Lokal: y nach unten entlang des Unterarms."""
    bm = bmesh.new()
    teile = []
    def roehre(p0, p1, r0, r1, seg=8):
        d = (p1 - p0)
        l = d.length
        res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=l)
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        bmesh.ops.rotate(bm, verts=res["verts"], cent=Vector((0, 0, 0)), matrix=q.to_matrix())
        bmesh.ops.translate(bm, verts=res["verts"], vec=(p0 + p1) / 2)
        teile.append(res["verts"])
    def kugel(p, r):
        res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=7, radius=r)
        bmesh.ops.translate(bm, verts=res["verts"], vec=p)
    # Handfläche: weich gerundeter Klotz (Superellipsoid-Näherung über eine verformte Kugel)
    res = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.0)
    for v in res["verts"]:
        x, y, z = v.co
        f = lambda a: math.copysign(abs(a) ** 0.6, a)
        v.co = Vector((f(x) * 0.036, f(y) * 0.044 - 0.035, f(z) * 0.017))
    # Finger: drei Glieder mit zunehmender Krümmung nach innen (−z = zur Handinnenseite)
    for i, fx in enumerate((-0.024, -0.008, 0.008, 0.024)):
        laenge = (0.022, 0.025, 0.024, 0.019)[i]
        p = Vector((fx, -0.074, 0.0))
        winkel = 0.0
        for g in range(3):
            winkel += (0.25, 0.45, 0.5)[g]
            d = Vector((0, -math.cos(winkel), -math.sin(winkel))) * laenge * (1.0, 0.8, 0.65)[g]
            r0 = 0.0085 - g * 0.001
            roehre(p, p + d, r0, r0 - 0.0008)
            kugel(p + d, r0 - 0.0008)
            p = p + d
    # Daumen: an der vorderen Kante (lokal +x = vorn, siehe Ausrichten unten), nach vorn-innen gedreht
    p = Vector((0.036, -0.03, 0.004))
    for g, (dx, dy, dz) in enumerate(((0.012, -0.02, -0.01), (0.004, -0.02, -0.014))):
        d = Vector((dx, dy, dz))
        roehre(p, p + d, 0.0105 - g * 0.0015, 0.0095 - g * 0.0015)
        kugel(p + d, 0.0095 - g * 0.0015)
        p = p + d
    # Ausrichten: Hand liegt am Handgelenk, Handfläche zeigt zum Körper (Daumen nach vorn)
    h, v = Vector(J["hand_" + seite]), Vector(J["richt_" + seite])
    s = -1 if seite == "n" else 1
    unten = v.normalized()                              # Spiel: entlang des Unterarms
    innen = Vector((-s, 0, 0))
    innen = (innen - unten * innen.dot(unten)).normalized()
    vorn = unten.cross(innen) * (-s)
    # lokales x (Fingerreihe) → vorn, lokales -y (Fingerrichtung) → unten, lokales -z (Handinnenseite) → innen
    M = Matrix((
        (vorn.x, -unten.x, -innen.x),
        (vorn.y, -unten.y, -innen.y),
        (vorn.z, -unten.z, -innen.z),
    ))
    for vert in bm.verts:
        g = M @ (vert.co * HAND) + h + unten * 0.006
        vert.co = B(g.x, g.y, g.z)
    me = bpy.data.meshes.new("hand_" + seite)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new("hand_" + seite, me)
    bpy.context.collection.objects.link(ob)
    return ob


# ---------- Export ----------

def b64(fmt, werte):
    return base64.b64encode(struct.pack("<" + fmt * len(werte), *werte)).decode()


def exportieren(teile, ske):
    """teile: Liste (Objekt, feste Region oder None, fester Knochen oder None). Liefert ein Dict mit base64-Puffern."""
    pos, nor, reg, ki, kw, idx = [], [], [], [], [], []
    schluessel = {}
    for ob, fest_region, fest_knochen in teile:
        dg = bpy.context.evaluated_depsgraph_get()
        oe = ob.evaluated_get(dg)
        me = oe.to_mesh()
        me.calc_loop_triangles()
        cn = me.corner_normals
        gruppen = {g.index: g.name for g in ob.vertex_groups}
        for tri in me.loop_triangles:
            r = fest_region if fest_region is not None else tri.material_index
            ecke = []
            for li in tri.loops:
                vi = me.loops[li].vertex_index
                n = cn[li].vector
                key = (ob.name, vi, r, round(n.x * 40), round(n.y * 40), round(n.z * 40))
                if key not in schluessel:
                    schluessel[key] = len(pos) // 3
                    co = ob.matrix_world @ me.vertices[vi].co
                    g = G(co); pos += [g[0], g[1], g[2]]
                    nn = G(n.normalized()); nor += [max(-127, min(127, round(c * 127))) for c in nn]
                    reg.append(r)
                    if fest_knochen:
                        w = [(KNOCHEN.index(fest_knochen), 1.0)]
                    else:
                        w = [(KNOCHEN.index(gruppen[ge.group]), ge.weight) for ge in me.vertices[vi].groups if gruppen.get(ge.group) in KNOCHEN and ge.weight > 0.001]
                        w = sorted(w, key=lambda a: -a[1])[:4] or [(KNOCHEN.index("rumpf"), 1.0)]
                    summe = sum(a[1] for a in w)
                    bytes_ = [round(a[1] / summe * 255) for a in w]
                    bytes_[0] += 255 - sum(bytes_)
                    while len(w) < 4: w.append((0, 0)); bytes_.append(0)
                    ki += [a[0] for a in w]; kw += bytes_
                ecke.append(schluessel[key])
            idx += ecke
        oe.to_mesh_clear()
    return {"anzahl": len(pos) // 3, "dreiecke": len(idx) // 3, "pos": b64("f", pos), "nor": b64("b", nor), "region": b64("B", reg),
            "knochen": b64("B", ki), "gewicht": b64("B", kw), "index": b64("H", idx)}


def bauen(art):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    koerper, J = rumpf_huelle(art)
    schneiden(koerper, J)
    regionen(koerper, J)
    ske = skelett(J)
    gewichte(koerper, ske)
    haende = [hand("n", J), hand("p", J)]
    return koerper, ske, haende, J


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if argv[:1] == ["export"]:
        ziel = argv[1]
        daten = {}
        for art in ("m", "w"):
            koerper, ske, haende, J = bauen(art)
            teile = [(koerper, None, None), (haende[0], REGION["hand"], "ell_n"), (haende[1], REGION["hand"], "ell_p")]
            daten[art] = exportieren(teile, ske)
            print(art, daten[art]["anzahl"], "Ecken,", daten[art]["dreiecke"], "Dreiecke")
        with open(ziel, "w") as f:
            f.write("// Erzeugt von tools/blender/koerper.py – nicht von Hand ändern.\n")
            f.write("// Durchgehende Körperhülle mit Händen (m: Standard, w: schmalere Schultern und Taille, breitere Hüfte).\n")
            f.write("// Regionen: 0 Haut, 1 Kleid, 2 Akzent, 3 Hose, 4 Stiefel, 5 Sohle, 6 Unterarm, 7 Hand\n")
            f.write(f"export const KNOCHEN = {json.dumps(KNOCHEN)};\n")
            f.write(f"export const KOERPER = {json.dumps(daten)};\n")
        print("geschrieben:", ziel)


main()
