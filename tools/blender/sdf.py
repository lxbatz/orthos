"""
Bildhauer-Werkzeug für die Figuren: Formen als Abstandsfelder (SDF), daraus mit Blender ein sparsames Netz.

Ein Feld ist eine Liste von Schritten (weich vereinigen, abziehen, verformen). `netz()` tastet es auf einem Gitter ab,
baut die Oberfläche (Surface Nets), dünnt sie in Blender aus (Decimate) und setzt die Ecken wieder genau auf die Form.
Die Normalen kommen aus dem Feld selbst: Darum wirken auch wenige Dreiecke rund und Falten bleiben sichtbar.

Koordinaten wie im Spiel: x rechts, y hoch, z vorn.
"""
import math
import numpy as np
import bpy

WEIT = 9.0


def v(*a):
    return np.array(a, dtype=np.float64)


# ---------- Verknüpfungen ----------

def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def smax(a, b, k):
    return -smin(-a, -b, k)


def stufe(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- Grundformen (P: N×3) ----------

def kugel(P, c, r):
    return np.linalg.norm(P - v(*c), axis=1) - r


def drehen(P, c, r):
    """Punkte ins gedrehte lokale System (Euler xyz in Grad) um c."""
    x, y, z = [math.radians(a) for a in r]
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return (P - v(*c)) @ (Rz @ Ry @ Rx)


def ellipsoid(P, c, r, dreh=None):
    Q = drehen(P, c, dreh) if dreh else P - v(*c)
    r = v(*r)
    k0 = np.linalg.norm(Q / r, axis=1)
    k1 = np.linalg.norm(Q / (r * r), axis=1)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)


def quader(P, c, h, rund=0.01, dreh=None):
    Q = np.abs(drehen(P, c, dreh) if dreh else P - v(*c)) - (v(*h) - rund)
    return np.linalg.norm(np.maximum(Q, 0), axis=1) + np.minimum(Q.max(axis=1), 0) - rund


def kegel(P, a, b, ra, rb):
    """Kapsel mit verlaufendem Radius von a nach b."""
    a, b = v(*a), v(*b)
    ab = b - a
    t = np.clip(((P - a) @ ab) / max(1e-12, ab @ ab), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)


def zylinder(P, a, b, r, rund=0.004):
    a, b = v(*a), v(*b)
    ab = b - a; l = np.linalg.norm(ab); n = ab / l
    d = P - (a + b) / 2
    h = d @ n
    q = np.linalg.norm(d - h[:, None] * n, axis=1)
    X, Y = q - r + rund, np.abs(h) - l / 2 + rund
    return np.minimum(np.maximum(X, Y), 0) + np.hypot(np.maximum(X, 0), np.maximum(Y, 0)) - rund


def torus(P, c, R, r, dreh=None, streck=(1, 1, 1)):
    """Ring um die lokale y-Achse. streck staucht den Ring zur Ellipse."""
    Q = (drehen(P, c, dreh) if dreh else P - v(*c)) / v(*streck)
    return np.hypot(np.hypot(Q[:, 0], Q[:, 2]) - R, Q[:, 1]) - r


def kurve(punkte, n):
    """Catmull-Rom durch die Punkte (jede Zeile: Koordinaten und beliebige weitere Werte)."""
    p = np.asarray(punkte, float)
    if len(p) < 3: 
        t = np.linspace(0, 1, n)[:, None]
        return p[0] * (1 - t) + p[-1] * t
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for u in np.linspace(0, len(p) - 1, n):
        i = min(int(u), len(p) - 2); t = u - i
        a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
        out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


# ---------- Feld ----------

class Feld:
    """Schritte mit Umgebungsquader: weit entfernte Punkte werden übersprungen."""
    def __init__(self): self.schritte = []; self.lo = v(9, 9, 9); self.hi = v(-9, -9, -9)

    def plus(self, fn, lo, hi, k=0.0, ton=0.0):
        lo, hi = v(*lo), v(*hi)
        self.schritte.append(("plus", fn, lo - k - 0.03, hi + k + 0.03, k, ton))
        self.lo = np.minimum(self.lo, lo); self.hi = np.maximum(self.hi, hi)
        return self

    def minus(self, fn, lo=None, hi=None, k=0.0):
        lo = v(-9, -9, -9) if lo is None else v(*lo) - k - 0.03
        hi = v(9, 9, 9) if hi is None else v(*hi) + k + 0.03
        self.schritte.append(("minus", fn, lo, hi, k, 0)); return self

    def schnitt(self, fn, k=0.0):
        self.schritte.append(("schnitt", fn, v(-9, -9, -9), v(9, 9, 9), k, 0)); return self

    def verformen(self, fn):
        """fn(P, d) → neues d (Falten, Relief)"""
        self.schritte.append(("form", fn, None, None, 0, 0)); return self

    # Kurzformen
    def kugel(self, c, r, k=0.0, ton=0): c = v(*c); return self.plus(lambda P: kugel(P, c, r), c - r, c + r, k, ton)
    def ell(self, c, r, k=0.0, dreh=None, ton=0):
        c = v(*c); m = max(r) if dreh else v(*r)
        return self.plus(lambda P: ellipsoid(P, c, r, dreh), c - m, c + m, k, ton)
    def quader(self, c, h, k=0.0, rund=0.01, dreh=None, ton=0):
        c = v(*c); m = np.linalg.norm(h) if dreh else v(*h)
        return self.plus(lambda P: quader(P, c, h, rund, dreh), c - m, c + m, k, ton)
    def kegel(self, a, b, ra, rb, k=0.0, ton=0):
        m = max(ra, rb); return self.plus(lambda P: kegel(P, a, b, ra, rb), np.minimum(v(*a), v(*b)) - m, np.maximum(v(*a), v(*b)) + m, k, ton)
    def zyl(self, a, b, r, k=0.0, rund=0.004, ton=0):
        return self.plus(lambda P: zylinder(P, a, b, r, rund), np.minimum(v(*a), v(*b)) - r, np.maximum(v(*a), v(*b)) + r, k, ton)
    def ring(self, c, R, r, k=0.0, dreh=None, streck=(1, 1, 1), ton=0):
        c = v(*c); m = (R + r) * max(streck)
        return self.plus(lambda P: torus(P, c, R, r, dreh, streck), c - m, c + m, k, ton)

    def straehne(self, punkte, n=9, k=0.006, ton=0.0, flach=None):
        """Haarsträhne: Kurve aus [x, y, z, radius]; ein Zug aus verjüngten Kapseln."""
        q = kurve(punkte, n); q[:, 3] = np.maximum(q[:, 3], 0.002)
        m = q[:, 3].max()
        def fn(P):
            d = np.full(len(P), WEIT)
            for a, b in zip(q[:-1], q[1:]): d = np.minimum(d, kegel(P, a[:3], b[:3], a[3], b[3]))
            return d
        return self.plus(fn, q[:, :3].min(0) - m, q[:, :3].max(0) + m, k, ton)

    def __call__(self, P, mit_ton=False):
        d = np.full(len(P), WEIT); ton = np.zeros(len(P)); nah = np.full(len(P), WEIT)
        for art, fn, lo, hi, k, t in self.schritte:
            if art == "form": d = fn(P, d); continue
            drin = np.all((P >= lo) & (P <= hi), axis=1)
            if not drin.any(): continue
            e = fn(P[drin]); alt = d[drin]
            if art == "plus":
                d[drin] = smin(alt, e, k)
                if mit_ton:
                    m = e < nah[drin]; i = np.flatnonzero(drin)[m]; ton[i] = t; nah[i] = e[m]
            elif art == "minus": d[drin] = smax(alt, -e, k)
            else: d[drin] = smax(alt, e, k)
        return (d, ton) if mit_ton else d


def gradient(f, P, h=0.0012):
    g = np.empty_like(P)
    for i in range(3):
        o = np.zeros(3); o[i] = h
        g[:, i] = f(P + o) - f(P - o)
    return g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]


# ---------- Netz ----------

def oberflaeche(f, lo, hi, zelle):
    """Surface Nets: eine Ecke je durchquerter Gitterzelle, Vierecke dazwischen."""
    lo, hi = v(*lo) - 2.5 * zelle, v(*hi) + 2.5 * zelle
    n = np.ceil((hi - lo) / zelle).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * zelle for i in range(3)]
    D = np.empty(n, dtype=np.float32)
    Y, Z = np.meshgrid(ax[1], ax[2], indexing="ij")
    block = max(1, int(400000 // (n[1] * n[2])))
    for x0 in range(0, n[0], block):
        xs = ax[0][x0:x0 + block]
        P = np.empty((len(xs), n[1], n[2], 3)); P[..., 0] = xs[:, None, None]; P[..., 1] = Y; P[..., 2] = Z
        D[x0:x0 + block] = f(P.reshape(-1, 3)).reshape(len(xs), n[1], n[2])
    S = D < 0
    summe = np.zeros(n - 1); zahl = np.zeros(n - 1); pos = np.zeros((*(n - 1), 3))
    def ecke(a, dx, dy, dz): return a[dx:a.shape[0] - 1 + dx, dy:a.shape[1] - 1 + dy, dz:a.shape[2] - 1 + dz]
    E = [(a, b) for a in np.ndindex(2, 2, 2) for b in np.ndindex(2, 2, 2) if sum(b) - sum(a) == 1 and all(y >= x for x, y in zip(a, b))]
    for a, b in E:
        da, db = ecke(D, *a), ecke(D, *b)
        q = (da < 0) != (db < 0)
        t = np.where(q, da / np.where(q, da - db, 1), 0)
        for i in range(3): pos[..., i] += np.where(q, a[i] + (b[i] - a[i]) * t, 0)
        zahl += q
    aktiv = zahl > 0
    nr = np.full(n - 1, -1, int); nr[aktiv] = np.arange(aktiv.sum())
    I = np.argwhere(aktiv)
    V = lo + (I + pos[aktiv] / zahl[aktiv][:, None]) * zelle
    F = []
    for ax_ in range(3):
        u, w = (ax_ + 1) % 3, (ax_ + 2) % 3
        s0 = [slice(None)] * 3; s1 = [slice(None)] * 3; s0[ax_] = slice(0, -1); s1[ax_] = slice(1, None)
        A, B = S[tuple(s0)], S[tuple(s1)]
        q = np.argwhere(A != B)
        q = q[(q[:, u] > 0) & (q[:, w] > 0) & (q[:, u] < n[u] - 1) & (q[:, w] < n[w] - 1)]
        innen = A[q[:, 0], q[:, 1], q[:, 2]]
        def z(du, dw):
            r = q.copy(); r[:, u] -= du; r[:, w] -= dw; return nr[r[:, 0], r[:, 1], r[:, 2]]
        a, b, c, d = z(1, 1), z(0, 1), z(0, 0), z(1, 0)
        F.append(np.where(innen[:, None], np.stack([a, b, c, d], 1), np.stack([d, c, b, a], 1)))
    return V, np.concatenate(F)


def aufsetzen(f, V, schritte=3, weite=0.006):
    for _ in range(schritte):
        d = f(V); g = gradient(f, V)
        V = V - np.clip(d, -weite, weite)[:, None] * g
    return V


def ausduennen(V, F, ziel, gewicht=None):
    """Decimate in Blender. gewicht (0…1 je Ecke): wo es klein ist, bleiben mehr Dreiecke."""
    me = bpy.data.meshes.new("roh")
    me.from_pydata(V.tolist(), [], F.tolist())
    ob = bpy.data.objects.new("roh", me)
    bpy.context.collection.objects.link(ob)
    m = ob.modifiers.new("dreiecke", "TRIANGULATE")
    anzahl = len(F) * 2
    if ziel < anzahl:
        d = ob.modifiers.new("weniger", "DECIMATE"); d.ratio = ziel / anzahl; d.use_collapse_triangulate = True
        if gewicht is not None:
            vg = ob.vertex_groups.new(name="g")
            for w in np.unique(np.round(gewicht, 1)): vg.add(np.flatnonzero(np.round(gewicht, 1) == w).tolist(), float(w), "REPLACE")
            d.vertex_group = "g"; d.vertex_group_factor = 1.0
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    e.calc_loop_triangles()
    V2 = np.empty(len(e.vertices) * 3); e.vertices.foreach_get("co", V2)
    T = np.empty(len(e.loop_triangles) * 3, dtype=np.int32); e.loop_triangles.foreach_get("vertices", T)
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return V2.reshape(-1, 3), T.reshape(-1, 3)


def verschattung(f, V, N, stufen=(0.012, 0.03, 0.06, 0.1), kraft=1.0):
    """Umgebungsverschattung: Wie viel Luft ist vor der Oberfläche? 1 = frei, 0 = Spalte."""
    dunkel = np.zeros(len(V)); g = 1.0
    for s in stufen:
        dunkel += g * np.clip(s - f(V + N * s), 0, s) / s; g *= 0.75
    return np.clip(1 - kraft * dunkel / sum(0.75 ** i for i in range(len(stufen))), 0, 1)


def netz(f, ziel, zelle=0.006, lo=None, hi=None, gewicht=None):
    V, F = oberflaeche(f, f.lo if lo is None else lo, f.hi if hi is None else hi, zelle)
    V = aufsetzen(f, V, 2)
    V, T = ausduennen(V, F, ziel, gewicht(V) if gewicht else None)
    V = aufsetzen(f, V, 3, 0.004)
    N = gradient(f, V)
    # Drehsinn nach außen sicherstellen
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if (np.einsum("ij,ij->i", fn, N[T].sum(1)) < 0).mean() > 0.5: T = T[:, ::-1]
    # degenerierte und umgeklappte Dreiecke entfernen
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    T = T[np.linalg.norm(fn, axis=1) > 1e-9]
    return V, T, N
