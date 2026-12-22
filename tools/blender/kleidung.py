"""
Körper, Kleidung und Ausrüstung. Koordinaten der Haut: Figur in Ruhe, Füße bei y = 0, Arme leicht abgespreizt.
Die Gelenke liegen genau dort, wo das Spiel sie hat (figuren.js): Hüfte 0.86, Knie 0.48, Schulter 1.40, Ellbogen 1.13.
"""
import math
import numpy as np
import sdf
from sdf import Feld, v, stufe, smin, smax, kurve
from koepfe import Halb, AUGE, AUGE_R

TH = 0.1                                                          # Arme: 0.1 rad abgespreizt, Unterarm 0.18 rad gebeugt
SCH = v(0.27, 1.40, 0)
ELL = SCH + 0.27 * v(math.sin(TH), -math.cos(TH), 0)
RI = v(math.cos(0.18) * math.sin(TH), -math.cos(0.18) * math.cos(TH), math.sin(0.18))      # Richtung des Unterarms
HANDG = ELL + 0.215 * RI
OBEN = v(math.sin(TH), -math.cos(TH), 0)

# Rumpf: Höhe → halbe Breite, halbe Tiefe, Mitte vor/zurück
PROFIL = {
    "m": [(0.80, .222, .174, 0), (0.86, .217, .171, -.001), (0.93, .204, .158, 0), (0.99, .192, .147, 0), (1.05, .2, .152, .002), (1.12, .21, .155, .005), (1.22, .226, .164, .009), (1.30, .236, .163, .008), (1.37, .228, .148, .0), (1.43, .188, .122, -.008), (1.475, .125, .098, -.01), (1.53, .09, .085, -.008), (1.6, .08, .08, -.006)],
    "w": [(0.80, .23, .18, -.002), (0.86, .223, .176, -.003), (0.93, .2, .158, -.003), (0.99, .17, .134, 0), (1.05, .17, .133, .003), (1.12, .182, .142, .008), (1.20, .196, .16, .016), (1.255, .203, .168, .021), (1.31, .204, .156, .012), (1.37, .194, .136, .001), (1.43, .158, .112, -.006), (1.475, .11, .09, -.008), (1.53, .082, .078, -.006), (1.6, .074, .074, -.005)],
}
DICHT = {a: kurve(p, 160) for a, p in PROFIL.items()}


def rumpf(P, art, plus=0.0, profil=None):
    q = DICHT[art] if profil is None else profil
    y = P[:, 1]; rx, rz, cz = (np.interp(y, q[:, 0], q[:, i]) for i in (1, 2, 3))
    rx, rz = rx + plus, rz + plus
    x, z = np.abs(P[:, 0]), P[:, 2] - cz
    e = 2.35
    k = np.maximum(((x / rx) ** e + (np.abs(z) / rz) ** e) ** (1 / e), 1e-4)
    return np.maximum(np.hypot(x, z) * (1 - 1 / k), -np.minimum(rx, rz))


def arm_falten(P, stark=1.0):
    """Falten am Ellbogen und an der Achsel."""
    s = (P - ELL) @ RI; vorn = P[:, 2] - ELL[2]
    a = np.exp(-(s / 0.05) ** 2) * (0.55 + 0.45 * np.tanh(vorn * 40))
    o = (P - SCH) @ OBEN; innen = np.exp(-((o - 0.075) / 0.035) ** 2) * stufe(SCH[0] + 0.02 - P[:, 0], -0.02, 0.05)
    unten = np.exp(-(((P - HANDG) @ RI + 0.035) / 0.03) ** 2)
    return stark * (0.0062 * a * np.cos(s * 175 + P[:, 0] * 40) + 0.005 * innen * np.cos(o * 190) + 0.0042 * unten * np.cos(s * 230 + P[:, 2] * 30))


ARM = {"m": (0.0725, 0.06, 0.05), "w": (0.063, 0.053, 0.046)}       # Radien Schulter, Ellbogen, Handgelenk
SCHULTER = {"m": ((0.216, 1.392, -0.004), (0.082, 0.07, 0.076)), "w": ((0.2, 1.39, -0.004), (0.073, 0.062, 0.068))}


def arm(P, plus=0.0, falten=1.0, art="m"):
    ro, re, rh = ARM[art]
    d = np.minimum(sdf.kegel(P, SCH + OBEN * 0.012, ELL, ro + plus, re + plus), sdf.kegel(P, ELL, HANDG, re + plus, rh + plus))
    return d + arm_falten(P, falten) if falten else d


def schulter(P, art, plus=0.0):
    c, r = SCHULTER[art]; return sdf.ellipsoid(P, c, (r[0] + plus, r[1] + plus, r[2] + plus))


def rumpf_falten(P, art):
    y = P[:, 1]; x = np.abs(P[:, 0]); az = np.arctan2(x, P[:, 2])
    taille = np.exp(-((y - 1.055) / 0.04) ** 2)
    f = 0.0052 * taille * np.cos(y * 150 + az * 2.2 + 0.8 * np.sin(az * 3)) - 0.006 * taille
    zug = np.exp(-((y - 1.31) / 0.05) ** 2) * stufe(x, 0.11, 0.18) * (P[:, 2] > 0)
    return f + 0.0035 * zug * np.cos((y + x * 0.9) * 130)


def jacke(P, art, plus=0.0, falten=1.0, unten=0.845, aermel=0.0):
    """Oberteil mit Ärmeln. aermel: wie weit vor dem Handgelenk der Ärmel endet."""
    P = np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]])
    T = rumpf(P, art, plus) + (rumpf_falten(P, art) * falten if falten else 0)
    s = schulter(P, art, plus)
    T = smin(T, s, 0.06)
    A = arm(P, plus, falten, art)
    A = smax(A, (P - HANDG) @ RI + aermel, 0.006)
    d = smin(T, A, 0.035)
    d = smax(d, unten - P[:, 1], 0.012)
    return smax(d, P[:, 1] - 1.505, 0.008)


def gewicht(art):
    """Bindung an die Gelenke: weiche Übergänge an Schulter, Ellbogen, Taille, Hüfte, Knie."""
    import figuren as B
    K = B.K; namen = ["rumpf", "becken", "arm_p", "ell_p", "bein_p", "bein_n", "knie_p"]
    def fn(P):
        y = P[:, 1]; dT, dA = rumpf(P, art), arm(P, 0, 0, art)
        a = stufe((dT - dA + 0.015) / (0.075 + 0.06 * stufe(y, 1.24, 1.38)), 0.0, 1.0) * stufe(y, 0.6, 0.75); e = stufe((P - ELL) @ RI, -0.045, 0.05)
        b = 1 - stufe(y, 0.93, 1.04)
        l = 1 - stufe(y, 0.76, 0.93); li = 0.5 * (1 - stufe(P[:, 0], 0.0, 0.045)); kn = 1 - stufe(y, 0.425, 0.535)
        G = np.stack([(1 - a) * (1 - b), (1 - a) * b * (1 - l), a * (1 - e), a * e, (1 - a) * b * l * (1 - li) * (1 - kn), (1 - a) * b * l * li, (1 - a) * b * l * (1 - li) * kn], 1)
        o = np.argsort(-G, 1)[:, :3]
        return np.array([K[n] for n in namen])[o], np.take_along_axis(G, o, 1) + 1e-6 * np.array([1, 0, 0])
    return fn


def fest(name):
    import figuren as B
    return lambda P: (np.tile([B.K[name], 0, 0], (len(P), 1)), np.tile([1.0, 0, 0], (len(P), 1)))


# ---------- Bausteine: Auflagen, die der Unterlage folgen ----------

def platte(F, unter, form, dick, lo, hi, k=0.004, tief=0.012):
    """Aufgenähtes Teil: folgt der Fläche `unter`, Umriss `form` (negativ = innen)."""
    return F.plus(lambda P: smax(smax(unter(P) - dick, form(P), k), -unter(P) - tief, 0.002), lo, hi)


def kasten2(x, y, cx, cy, hx, hy, r=0.008, dreh=0.0):
    dx, dy = x - cx, y - cy
    if dreh: c, s = math.cos(dreh), math.sin(dreh); dx, dy = dx * c + dy * s, -dx * s + dy * c
    qx, qy = np.abs(dx) - hx + r, np.abs(dy) - hy + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def band_y(P, y0, h): return np.abs(P[:, 1] - y0) - h
def vorn(P): return -P[:, 2] + 0.03


BOX = (v(0, 0.4, -0.35), v(0.5, 1.62, 0.35))


class Kleid:
    """Sammelt die Netze eines Kleidungsstücks; alles ist an die Gelenke gebunden und seitengleich."""
    def __init__(self, art, unter):
        import figuren as B
        self.B, self.art, self.t, self.g = B, art, B.Teil(halb=True), gewicht(art)
        self.unter = unter; self.alles = unter

    def basis(self, ziel, farbe="kleid", zelle=0.0065, lo=(0, 0.8, -0.3), hi=(0.46, 1.56, 0.3), feld=None):
        F = Halb().plus(feld or self.unter, lo, hi).fertig()
        self.t.netz(F, ziel, farbe, zelle, schatten=self.schatten, gewicht=self.g, kraft=1.1); return self

    def schatten(self, P):
        """Verschattung mit Kopf/Hals und Gürtel zusammen."""
        return np.minimum(self.alles(P), sdf.kegel(P, (0, 1.45, -0.01), (0, 1.7, -0.02), 0.075, 0.075))

    def auf(self, farbe, ziel, form, dick=0.007, lo=BOX[0], hi=BOX[1], k=0.004, zelle=0.005, unter=None, bindung=None, tief=0.012):
        u = unter or self.unter
        F = platte(Halb(), u, form, dick, lo, hi, k, tief).fertig()
        self.t.netz(F, ziel, farbe, zelle, schatten=lambda P: np.minimum(self.alles(P), F(P)), gewicht=bindung or self.g, weg=u); return self

    def frei(self, farbe, ziel, F, zelle=0.005, bindung=None, weg=None, kraft=1.0):
        self.t.netz(F.fertig(), ziel, farbe, zelle, schatten=lambda P: np.minimum(self.alles(P), F(P)), gewicht=bindung or self.g, weg=weg, kraft=kraft); return self


def kragen(P, art, unten=1.462, oben=1.558, weit=0.0, dick=0.009, spalt=0.012, neig=0.16):
    """Stehkragen: Ring um den Hals, hinten höher, vorn offen."""
    r = (0.098 if art == "m" else 0.088) + weit
    y = P[:, 1] + neig * P[:, 2]
    x, z = np.abs(P[:, 0]), P[:, 2] + 0.006
    weite = r + 0.022 * stufe(1.51 - P[:, 1], 0, 0.06)
    d = np.abs(np.hypot(x, z * 1.04) - weite) - dick * 0.5
    return smax(smax(d, np.maximum(unten - P[:, 1], y - oben), 0.006), spalt - x - 9 * (P[:, 2] < 0), 0.004)


# ---------- Körper: Hose, Stiefel, Hände, Gürtel ----------

BEIN = 0.115


def hose_feld(P, art, plus=0.0, falten=1.0):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
    w = art == "w"
    T = smax(smax(rumpf(P, art, -0.02 + plus), y - 1.0, 0.01), 0.79 - y, 0.07)
    q = kurve([(0.27, .078, 0), (0.33, .085, 0), (0.4, .084, -.004), (0.48, .083, .002), (0.56, .088, .002), (0.68, .1 if not w else .102, 0), (0.8, .108 if not w else .112, 0), (0.9, .106, 0)], 60)
    r, cz = np.interp(y, q[:, 0], q[:, 1]) + plus, np.interp(y, q[:, 0], q[:, 2])
    B = np.hypot(x - BEIN + 0.003, (z - cz) * 0.97) - r
    if falten:
        a = np.arctan2(z, x - BEIN)
        B = B + 0.0065 * np.exp(-((y - 0.475) / 0.05) ** 2) * np.cos(y * 150 + a * 1.4) * (0.75 - 0.5 * np.sin(a))
        B = B + 0.0075 * np.exp(-((y - 0.33) / 0.032) ** 2) * np.cos(y * 190 + np.sin(a) * 1.2)
        B = B + 0.004 * np.exp(-((y - 0.77) / 0.05) ** 2) * np.cos((y + 0.45 * (x - BEIN)) * 140)
    B = smax(B, y - 0.855, 0.04)
    return smax(smin(T, B, 0.045), 0.285 - y, 0.01)


def stiefel_feld(P, plus=0.0):
    x, y, z = P[:, 0] - BEIN, P[:, 1], P[:, 2]
    q = kurve([(0.03, .074, -.006), (0.1, .072, -.008), (0.16, .073, -.006), (0.24, .083, -.006), (0.33, .092, -.004)], 40)
    r, cz = np.interp(y, q[:, 0], q[:, 1]) + plus, np.interp(y, q[:, 0], q[:, 2])
    S = smax(np.hypot(x, z - cz) - r + 0.0035 * np.exp(-((y - 0.15) / 0.045) ** 2) * np.cos(y * 170 - z * 30), np.maximum(y - 0.325, 0.03 - y), 0.012)
    F = sdf.ellipsoid(P, (BEIN + 0.004, 0.052, 0.075), (0.082 + plus, 0.07 + plus, 0.128 + plus))
    d = smin(S, F, 0.05)
    return smax(d, 0.026 - y, 0.006)


def sohle_form(P, plus=0.0):
    z = P[:, 2]; b = np.interp(z, [-0.1, -0.02, 0.05, 0.13, 0.21], [0.07, 0.066, 0.078, 0.09, 0.07])
    # Umriss als Kapsel von Ferse bis Zehen
    t = np.clip((z + 0.022) / 0.15, 0, 1); r = 0.074 + 0.016 * t
    return np.hypot(P[:, 0] - BEIN - 0.006 * t, z - (-0.022 + 0.15 * t)) - r - plus


def hand_feld():
    """Rechte Hand: Handfläche, vier gekrümmte Finger, Daumen; hängt am Handgelenk, Daumen nach vorn."""
    H = 1.5
    unten = RI / np.linalg.norm(RI); innen = v(-1, 0, 0); innen = innen - unten * (innen @ unten); innen /= np.linalg.norm(innen); vo = np.cross(innen, unten)
    if vo[2] < 0: vo = -vo
    M = np.stack([vo, unten, innen])                                 # lokal: x vorn, y zu den Fingern, z zur Innenseite
    o = HANDG - unten * 0.012
    W = lambda x, y, z: o + (v(x, y, z) * H) @ M
    F = Halb()
    F.kegel(W(0, -0.02, 0), W(0, 0.012, 0), 0.0275 * H, 0.023 * H)
    def flaeche(P):
        L = ((P - o) @ M.T) / H - v(0.001, 0.036, 0.0)
        return (sdf.quader(L, (0, 0, 0), (0.031, 0.03, 0.0125), 0.0125) - 0.002) * H
    c = W(0.001, 0.036, 0); F.plus(flaeche, c - 0.075, c + 0.075, 0.03)
    F.ell(W(0.024, 0.024, 0.008), (0.016 * H,) * 3, k=0.02)           # Daumenballen
    for i, (fx, l) in enumerate(((0.0235, 0.9), (0.008, 1.0), (-0.0075, 0.95), (-0.0225, 0.76))):
        p = v(fx, 0.062, 0.0); w = 0.0
        spreiz = (fx - 0.0005) * 1.4
        for g in range(3):
            w += (0.2, 0.42, 0.4)[g] + i * 0.03; d = v(spreiz * (1 - g * 0.5), math.cos(w), math.sin(w)) * (0.024, 0.018, 0.015)[g] * l
            r0 = (0.0083 - g * 0.0006) * (0.96 if i == 3 else 1.0); F.kegel(W(*p), W(*(p + d)), r0 * H, (r0 - 0.0005) * H, k=0.008 if g == 0 else 0.0015)
            p = p + d
    p = v(0.029, 0.018, 0.008)
    for g, d in enumerate((v(0.013, 0.019, 0.007), v(0.004, 0.02, 0.008))):
        F.kegel(W(*p), W(*(p + d)), (0.0108 - 0.001 * g) * H, (0.0098 - 0.0012 * g) * H, k=0.012 if g == 0 else 0.002); p = p + d
    return F


def hand_roete(P):
    s = (P - HANDG) @ RI
    return 0.42 * stufe(s, 0.05, 0.13)


def koerper(name):
    art = name.split("_")[1]
    hf = lambda P: hose_feld(P, art); sf = stiefel_feld
    K_ = Kleid(art, hf); K_.alles = lambda P: np.minimum(np.minimum(hf(P), sf(P)), smax(jacke(P, art, 0, 0), 0.845 - P[:, 1], 0.01))
    K_.basis(1050, "hose", 0.0065, (0, 0.26, -0.25), (0.26, 1.0, 0.25))
    # Knieaufnäher und Oberschenkeltasche
    K_.auf("hoseD", 190, lambda P: np.maximum(np.hypot((P[:, 0] - BEIN) / 1.0, (P[:, 1] - 0.485) / 1.25) - 0.056, vorn(P)), 0.009, (0, 0.38, 0), (0.24, 0.6, 0.14))
    seite = lambda P: np.maximum(kasten2(P[:, 2], P[:, 1], 0.0, 0.665, 0.052, 0.06, 0.012), BEIN + 0.02 - P[:, 0])
    K_.auf("hose", 200, seite, 0.019, (0.12, 0.58, -0.08), (0.27, 0.75, 0.08), k=0.008)
    K_.auf("hoseD", 110, lambda P: np.maximum(kasten2(P[:, 2], P[:, 1], 0.0, 0.713, 0.056, 0.02, 0.006), BEIN + 0.02 - P[:, 0]), 0.024, (0.12, 0.66, -0.08), (0.27, 0.76, 0.08), k=0.006)
    # Stiefel
    F = Halb().plus(sf, (0.0, 0.0, -0.12), (0.24, 0.34, 0.24)).fertig(); K_.t.netz(F, 430, "stiefel", 0.006, schatten=K_.alles, gewicht=fest("knie_p"))
    auf = lambda farbe, ziel, form, dick, lo, hi, k=0.004: K_.auf(farbe, ziel, form, dick, lo, hi, k, unter=sf, bindung=fest("knie_p"))
    auf("stiefel", 170, lambda P: band_y(P, 0.303, 0.02), 0.012, (0, 0.25, -0.14), (0.25, 0.35, 0.14), 0.01)                                            # Umschlag
    auf("sohle", 190, lambda P: np.maximum(0.158 + (P[:, 1] - 0.05) * 0.35 - P[:, 2], P[:, 1] - 0.105), 0.007, (0, 0.0, 0.12), (0.25, 0.13, 0.25), 0.006)   # Kappe
    auf("sohle", 120, lambda P: np.maximum(P[:, 2] + 0.05, P[:, 1] - 0.115), 0.006, (0, 0.0, -0.14), (0.25, 0.14, 0.0), 0.006)                          # Ferse
    auf("dunkel", 150, lambda P: np.minimum(band_y(P, 0.2, 0.0125), np.abs(P[:, 1] - 0.118 - (0.05 - P[:, 2]) * 0.35) - 0.0125), 0.0065, (0, 0.05, -0.13), (0.25, 0.25, 0.2))   # Riemen
    S = Halb(); S.quader((BEIN + 0.08, 0.2, 0.0), (0.006, 0.017, 0.016), rund=0.004); S.quader((BEIN + 0.078, 0.142, 0.01), (0.007, 0.016, 0.015), rund=0.004)
    K_.frei("metall", 90, S, 0.004, fest("knie_p"))
    S = Halb().plus(lambda P: smax(sohle_form(P, 0.004) + 0.0045 * np.cos(P[:, 2] * 210) * (P[:, 1] < 0.022), np.maximum(P[:, 1] - 0.036 - 0.018 * stufe(P[:, 2], 0.12, 0.22), 0.002 - P[:, 1]), 0.006), (0, 0, -0.12), (0.24, 0.06, 0.25))
    K_.frei("sohle", 230, S, 0.005, fest("knie_p"))
    # Gürtel mit Schnalle und Taschen
    taille = lambda P: np.minimum(rumpf(P, art, 0.004), hf(P))
    gu = fest("becken")
    K_.auf("dunkel", 300, lambda P: band_y(P, 0.985, 0.0235), 0.027, (0, 0.94, -0.25), (0.27, 1.03, 0.25), 0.005, unter=taille, bindung=gu)
    z0 = 0.157 if art == "m" else 0.144
    S = Halb(); S.quader((0, 0.985, z0 + 0.02), (0.038, 0.029, 0.01), rund=0.007); K_.frei("metall", 90, S, 0.0045, gu)
    S = Halb(); S.quader((0, 0.985, z0 + 0.03), (0.02, 0.0125, 0.004), rund=0.003); K_.frei("akzent", 40, S, 0.004, gu, kraft=0)
    bx = 0.205 if art == "m" else 0.185
    S = Halb(); S.quader((bx * 0.8, 0.962, z0 * 0.76), (0.036, 0.042, 0.022), rund=0.01, dreh=(0, -46, 0)); S.quader((bx * 0.8, 0.988, z0 * 0.76 + 0.001), (0.0385, 0.018, 0.0255), rund=0.006, dreh=(0, -46, 0))
    K_.frei("leder", 220, S, 0.0045, gu)
    S = Halb(); S.kugel((bx * 0.8 + 0.0185, 0.976, z0 * 0.76 + 0.0185), 0.006); K_.frei("metall", 30, S, 0.003, gu, kraft=0)
    # Hände
    H = hand_feld(); K_.t.netz(H.fertig(), 660, "haut", 0.0042, schatten=H, gewicht=fest("ell_p"), rot=hand_roete, kraft=1.2)
    return K_.t


# ---------- Oberteile ----------

def aermelstueck(P, a, b):
    """Ring um den Unterarm (oder Oberarm) von a bis b, gemessen ab Handgelenk nach oben (negativ = zur Schulter)."""
    s = (P - HANDG) @ RI; return np.maximum(np.maximum(s - b, a - s), 0.215 - P[:, 0])


def oberarm(P, a, b):
    s = (P - SCH) @ OBEN; return np.maximum(np.maximum(s - b, a - s), 0.2 - P[:, 0])


def teil_crew(name):
    """Bordjacke: Schulterpasse mit Paspel, Knopfleiste, Bündchen, Ärmelstreifen."""
    art = name.split("_")[2]; J = lambda P: jacke(P, art); K_ = Kleid(art, J)
    K_.basis(1150)
    passe = lambda P: 1.352 + 0.28 * np.abs(P[:, 0]) * (P[:, 2] > 0) + 0.12 * np.abs(P[:, 0]) * (P[:, 2] <= 0)
    ob = lambda P: np.maximum(passe(P) - P[:, 1], (P - SCH) @ OBEN - 0.035)
    K_.auf("kleidD", 330, ob, 0.0065, (0, 1.32, -0.2), (0.4, 1.52, 0.2))
    K_.auf("akzent", 330, lambda P: np.maximum(np.abs(P[:, 1] - passe(P) + 0.004) - 0.0068, (P - SCH) @ OBEN - 0.045), 0.0125, (0, 1.32, -0.2), (0.4, 1.5, 0.2), 0.003)
    K_.auf("akzent", 200, lambda P: np.minimum(oberarm(P, 0.105, 0.121), oberarm(P, 0.131, 0.1405)), 0.0105, (0.2, 1.2, -0.12), (0.45, 1.36, 0.12), 0.003)
    K_.auf("kleidD", 170, lambda P: aermelstueck(P, -0.055, 0.006), 0.009, (0.22, 0.88, -0.05), (0.45, 1.02, 0.16), 0.007)
    K_.auf("akzent", 70, lambda P: aermelstueck(P, -0.068, -0.056), 0.0115, (0.22, 0.9, -0.05), (0.45, 1.03, 0.16), 0.003)
    K_.auf("kleidD", 200, lambda P: P[:, 1] - 0.885 + 0.0014 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 60), 0.007, (0, 0.83, -0.25), (0.27, 0.9, 0.25), 0.006)
    K_.auf("kleidD", 110, lambda P: np.maximum(np.abs(P[:, 0]) - 0.021, vorn(P)), 0.008, (0, 0.83, 0), (0.05, 1.5, 0.25))
    K_.auf("metall", 70, lambda P: np.maximum(np.abs(P[:, 0]) - 0.0045, vorn(P)), 0.0115, (0, 0.84, 0), (0.03, 1.47, 0.25), 0.002, zelle=0.0035)
    K_.auf("akzentD", 60, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0.118, 1.105, 0.034, 0.0065, 0.004, 0.5), vorn(P)), 0.0075, (0.06, 1.05, 0), (0.19, 1.16, 0.25), 0.003, zelle=0.004)
    F = Halb().plus(lambda P: kragen(P, art), (0, 1.43, -0.16), (0.16, 1.6, 0.16)); K_.frei("kleidD", 260, F)
    F = Halb().plus(lambda P: smax(kragen(P, art, 1.5, 1.566, 0, 0.0145, 0.01), 1.5475 - P[:, 1] - 0.16 * P[:, 2], 0.003), (0, 1.5, -0.16), (0.16, 1.61, 0.16)); K_.frei("akzent", 130, F, 0.004)
    return K_.t


def teil_kittel(name):
    """Offener Laborkittel mit Revers und Taschen über einem Hemd."""
    art = name.split("_")[2]
    hemd = lambda P: np.maximum(jacke(P, art, -0.006), P[:, 0] - 0.16)
    lang = kurve([(0.44, .278, .212, .0), (0.6, .264, .196, 0), (0.75, .246, .184, 0)] + [(y, a + 0.012, b + 0.012, c) for y, a, b, c in PROFIL[art][1:]], 200)
    def zu(P):
        T = rumpf(P, art, 0.004, lang)
        az = np.arctan2(np.abs(P[:, 0]), P[:, 2]); u = stufe(0.92 - P[:, 1], 0, 0.4)
        T = T - 0.012 * u * np.cos(az * 7 + 0.6) + 0.4 * rumpf_falten(P, art)
        T = smin(T, schulter(P, art, 0.0115), 0.06)
        A = smax(arm(P, 0.0105, 1.0, art), (P - HANDG) @ RI + 0.004, 0.006)
        return smax(smin(T, A, 0.035), P[:, 1] - 1.5, 0.008)
    offen = lambda P: np.interp(P[:, 1], [0.44, 0.9, 1.1, 1.18, 1.42, 1.5], [0.075, 0.03, 0.016, 0.022, 0.085, 0.1])
    def schale(P):
        d = zu(P); d = np.maximum(d, -(d + 0.013) - 9 * ((P[:, 0] > 0.235) & (P[:, 1] > 0.86)))
        return smax(smax(d, offen(P) - np.abs(P[:, 0]) - 9 * (P[:, 2] < 0), 0.006), 0.455 - P[:, 1], 0.006)
    K_ = Kleid(art, zu); K_.alles = lambda P: np.minimum(schale(P), hemd(P))
    K_.basis(1750, "kleid", 0.0065, (0, 0.44, -0.3), (0.46, 1.53, 0.3), schale)
    K_.basis(330, "hemd", 0.007, (0, 0.84, -0.0), (0.15, 1.53, 0.24), lambda P: np.maximum(hemd(P), 0.06 - P[:, 2]))
    def revers(P):
        x = np.abs(P[:, 0]); o = offen(P); br = np.interp(P[:, 1], [1.14, 1.33, 1.345, 1.365, 1.38, 1.47], [0.004, 0.062, 0.062, 0.045, 0.06, 0.05])
        return np.maximum(np.maximum(o - 0.004 - x, x - o - br + 0.002), np.maximum(vorn(P), 1.14 - P[:, 1]))
    K_.auf("kleid", 420, revers, 0.0125, (0, 1.12, 0), (0.24, 1.5, 0.27), 0.005)
    K_.auf("akzent", 300, lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - offen(P) - np.interp(P[:, 1], [1.14, 1.33, 1.345, 1.365, 1.38, 1.47], [0.004, 0.062, 0.062, 0.045, 0.06, 0.05])) - 0.005, np.maximum(vorn(P), 1.15 - P[:, 1])), 0.0175, (0, 1.12, 0), (0.24, 1.49, 0.27), 0.002, zelle=0.004)
    K_.auf("kleid", 190, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0.142, 0.83, 0.052, 0.062, 0.012), vorn(P)), 0.012, (0.07, 0.75, 0), (0.24, 0.91, 0.3), 0.006)
    K_.auf("akzent", 60, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0.142, 0.884, 0.055, 0.0075, 0.004), vorn(P)), 0.015, (0.07, 0.86, 0), (0.24, 0.91, 0.3), 0.003, zelle=0.004)
    K_.auf("kleid", 170, lambda P: aermelstueck(P, -0.058, 0.0), 0.009, (0.22, 0.88, -0.06), (0.46, 1.02, 0.17), 0.006)
    K_.auf("akzent", 70, lambda P: aermelstueck(P, -0.069, -0.058), 0.0115, (0.22, 0.88, -0.06), (0.46, 1.04, 0.17), 0.003)
    K_.auf("metall", 70, lambda P: np.maximum(np.minimum.reduce([np.hypot(np.abs(P[:, 0]) - 0.0, P[:, 1] - y) for y in (1.16, 1.23, 1.3)]) - 0.0075, vorn(P)), 0.006, (0, 1.14, 0), (0.03, 1.32, 0.25), 0.003, zelle=0.003, unter=hemd)
    F = Halb().plus(lambda P: kragen(P, art, 1.45, 1.552, 0.0, 0.009, 0.016), (0, 1.43, -0.16), (0.16, 1.6, 0.16)); K_.frei("akzent", 220, F)
    # Umgelegter Kragen hinten herum
    F = Halb().plus(lambda P: smax(kragen(P, art, 1.44, 1.53, 0.022, 0.014, 0.05, 0.2), P[:, 2] - 0.09, 0.01), (0, 1.42, -0.2), (0.2, 1.58, 0.12)); K_.frei("kleid", 200, F)
    return K_.t


def teil_weste(name):
    """Arbeitskleidung: Weste mit Leuchtstreifen und Taschen, aufgekrempelte Ärmel."""
    art = name.split("_")[2]; J = lambda P: jacke(P, art, 0, 1.0, 0.845, 0.115); K_ = Kleid(art, J)
    K_.basis(1000, "hemd")
    # Unterarm (Haut) und Ärmelumschlag
    U = Halb().plus(lambda P: smax(sdf.kegel(P, ELL + RI * 0.05, HANDG, ARM[art][1] - 0.01, 0.039), (ELL + RI * 0.06 - P) @ RI, 0.004), (0.22, 0.88, -0.06), (0.44, 1.13, 0.15)).fertig()
    K_.t.netz(U, 170, "haut", 0.006, schatten=lambda P: np.minimum(J(P), U(P)), gewicht=K_.g, rot=lambda P: 0.0 * P[:, 0] + 0.08)
    for a, b, d in ((-0.152, -0.118, 0.014), (-0.123, -0.1, 0.009)):
        K_.auf("hemd", 110, lambda P, a=a, b=b: aermelstueck(P, a, b), d, (0.22, 0.95, -0.08), (0.46, 1.12, 0.14), 0.008)
    armloch = lambda P: (np.abs(P[:, 0]) - (0.19 if art == "m" else 0.168) - 0.55 * np.maximum(0, 1.3 - P[:, 1]) - 0.01)
    ausschnitt = lambda P: np.interp(P[:, 1], [0.84, 1.2, 1.44, 1.5], [0.007, 0.007, 0.075, 0.095])
    west = lambda P: np.maximum(np.maximum(armloch(P), ausschnitt(P) - np.abs(P[:, 0]) - 9 * (P[:, 2] < 0)), np.maximum(0.875 - P[:, 1], P[:, 1] - 1.485))
    RJ = lambda P: np.minimum(rumpf(P, art) + 0.5 * rumpf_falten(P, art), smin(rumpf(P, art), schulter(P, art), 0.06))
    K_.auf("kleid", 800, west, 0.019, (0, 0.85, -0.25), (0.3, 1.52, 0.26), 0.008, zelle=0.005, unter=RJ)
    W = lambda P: RJ(P) - 0.019
    innen = lambda P: west(P) + 0.004
    K_.auf("akzent", 230, lambda P: np.maximum(innen(P), np.abs(P[:, 1] - 1.135) - 0.019), 0.0055, (0, 1.1, -0.25), (0.32, 1.17, 0.26), 0.003, unter=W)
    K_.auf("akzent", 230, lambda P: np.maximum(innen(P), np.maximum(np.abs(np.abs(P[:, 0]) - 0.128) - 0.0165, 1.15 - P[:, 1])), 0.0055, (0.09, 1.14, -0.25), (0.17, 1.5, 0.26), 0.003, unter=W)
    K_.auf("grau", 200, lambda P: np.maximum(innen(P), np.minimum(np.abs(P[:, 1] - 1.135) - 0.0055, np.maximum(np.abs(np.abs(P[:, 0]) - 0.128) - 0.005, 1.15 - P[:, 1]))), 0.0078, (0, 1.12, -0.25), (0.32, 1.5, 0.26), 0.002, unter=W, zelle=0.004)
    tasche = lambda P, cy, hy, hx=0.044: np.maximum(kasten2(P[:, 0], P[:, 1], 0.1, cy, hx, hy, 0.01), vorn(P))
    K_.auf("kleid", 140, lambda P: tasche(P, 1.02, 0.06, 0.056), 0.018, (0.03, 0.94, 0), (0.18, 1.1, 0.28), 0.007, unter=W)
    K_.auf("kleidD", 90, lambda P: tasche(P, 1.068, 0.016, 0.06), 0.023, (0.03, 1.04, 0), (0.18, 1.1, 0.28), 0.005, unter=W)
    F = Halb().plus(lambda P: kragen(P, art, 1.455, 1.53, 0.006, 0.013, 0.045), (0, 1.43, -0.18), (0.18, 1.58, 0.16)); K_.frei("kleidD", 200, F)
    # Rundes Hemd darunter
    H_ = Halb().plus(lambda P: smax(np.abs(np.hypot(P[:, 0], P[:, 2] + 0.006) - (0.09 if art == "m" else 0.082)) - 0.008, np.maximum(1.45 - P[:, 1], P[:, 1] + 0.3 * P[:, 2] - 1.527), 0.005), (0, 1.43, -0.13), (0.13, 1.57, 0.13)); K_.frei("hemd", 110, H_)
    # Druckknöpfe
    K_.auf("metall", 60, lambda P: np.maximum(np.minimum.reduce([np.hypot(np.abs(P[:, 0]) - 0.024, P[:, 1] - y) for y in (0.92, 1.0, 1.08, 1.19)]) - 0.0075, vorn(P)), 0.006, (0, 0.9, 0), (0.05, 1.22, 0.28), 0.003, zelle=0.0035, unter=W)
    return K_.t


def teil_feld(name):
    """Expeditionsjacke: vier Pattentaschen, Schulterriegel, Halstuch."""
    art = name.split("_")[2]; J = lambda P: jacke(P, art, 0.004, 1.25); K_ = Kleid(art, J)
    K_.basis(1200)
    K_.auf("kleidD", 120, lambda P: np.maximum(np.abs(P[:, 0]) - 0.026, vorn(P)), 0.007, (0, 0.83, 0), (0.05, 1.47, 0.26), 0.005)
    K_.auf("gold", 70, lambda P: np.maximum(np.minimum.reduce([np.hypot(np.abs(P[:, 0]) - 0.0, P[:, 1] - y) for y in (0.9, 1.08, 1.17, 1.26, 1.35)]) - 0.0095, vorn(P)), 0.0115, (0, 0.88, 0), (0.03, 1.37, 0.26), 0.003, zelle=0.0035)
    for cy, hy, hx, cx in ((1.225, 0.045, 0.043, 0.112),):
        K_.auf("kleid", 170, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], cx, cy, hx, hy, 0.01), vorn(P)), 0.015, (0.05, 1.15, 0), (0.19, 1.3, 0.27), 0.007)
        K_.auf("kleidD", 110, lambda P: np.maximum(np.maximum(kasten2(P[:, 0], P[:, 1], cx, cy + hy - 0.012, hx + 0.005, 0.018, 0.004), cy + hy - 0.032 + 0.3 * np.abs(P[:, 0] - cx) - P[:, 1]), vorn(P)), 0.0195, (0.05, 1.2, 0), (0.19, 1.31, 0.27), 0.004)
        K_.auf("gold", 30, lambda P: np.maximum(np.hypot(P[:, 0] - cx, P[:, 1] - cy - hy + 0.017) - 0.007, vorn(P)), 0.0235, (0.09, 1.22, 0), (0.14, 1.28, 0.28), 0.003, zelle=0.0035)
    # Schoßtaschen unter dem Gürtel
    K_.auf("kleidD", 110, lambda P: np.maximum(kasten2(P[:, 0], P[:, 1], 0.12, 0.905, 0.05, 0.02, 0.005), vorn(P)), 0.011, (0.05, 0.86, 0), (0.2, 0.95, 0.26), 0.005)
    # Schulterriegel, Ärmelriegel, Ellbogenflicken
    K_.auf("kleidD", 110, lambda P: np.maximum(np.maximum(np.abs(P[:, 2] + 0.004) - 0.024, np.maximum(0.115 - P[:, 0], P[:, 0] - (0.198 if art == "m" else 0.186))), 1.36 - P[:, 1]), 0.013, (0.1, 1.36, -0.05), (0.28, 1.52, 0.05), 0.005)
    K_.auf("gold", 24, lambda P: np.maximum(np.hypot(P[:, 2] + 0.004, P[:, 0] - 0.137) - 0.008, 1.36 - P[:, 1]), 0.0175, (0.12, 1.38, -0.03), (0.16, 1.53, 0.03), 0.003, zelle=0.004)
    K_.auf("kleidD", 150, lambda P: aermelstueck(P, -0.045, -0.02), 0.011, (0.22, 0.88, -0.06), (0.46, 1.02, 0.17), 0.005)
    K_.auf("leder", 130, lambda P: np.maximum(np.hypot(P[:, 0] - ELL[0], (P[:, 1] - ELL[1]) / 1.35) - 0.043, P[:, 2] + 0.0), 0.007, (0.22, 1.05, -0.12), (0.42, 1.22, 0.01), 0.005)
    # Kragen und Halstuch
    F = Halb().plus(lambda P: kragen(P, art, 1.44, 1.52, 0.03, 0.014, 0.05, 0.22), (0, 1.41, -0.2), (0.2, 1.58, 0.17)); K_.frei("kleidD", 230, F)
    r = 0.096 if art == "m" else 0.088
    F = Halb()
    def tuch(P):
        a = np.arctan2(P[:, 0], P[:, 2]); q = np.hypot(P[:, 0], P[:, 2] + 0.004)
        h = 1.515 - 0.05 * np.cos(a) * (P[:, 2] > 0); w = 0.0036 * np.cos((P[:, 1] + 0.06 * np.cos(a)) * 330 + 2 * np.sin(a * 3))
        return np.hypot((q - r - 0.01) / 1.0, (P[:, 1] - h) / 1.5) - 0.022 - w
    F.plus(tuch, (0, 1.41, -0.16), (0.16, 1.58, 0.17))
    F.ell((0, 1.445, 0.125), (0.026, 0.024, 0.022), k=0.012)                          # Knoten und Zipfel
    F.kegel((0.012, 1.44, 0.135), (0.04, 1.36, 0.17), 0.013, 0.023, k=0.01); F.kegel((0.01, 1.435, 0.135), (0.012, 1.375, 0.168), 0.012, 0.018, k=0.008)
    K_.frei("akzent", 420, F, 0.0055)
    return K_.t


def teil_taktik(name):
    """Schutzausrüstung: Brustpanzer, Bauchplatten, Schulter- und Unterarmschützer."""
    art = name.split("_")[2]; J = lambda P: jacke(P, art); K_ = Kleid(art, J)
    K_.basis(1050)
    R = lambda P: rumpf(P, art)
    f = 1.0 if art == "m" else 0.9
    brust = lambda P: np.maximum(np.maximum(np.maximum(P[:, 0] - (0.165 - 0.35 * np.maximum(0, P[:, 1] - 1.36)) * f, P[:, 1] - 1.425), 1.175 + 0.25 * P[:, 0] - P[:, 1]), vorn(P) + 0.03)
    K_.auf("grau", 330, brust, 0.026, (0, 1.14, 0), (0.24, 1.46, 0.27), 0.014, unter=R)
    P2 = lambda P: R(P) - 0.026
    K_.auf("akzent", 130, lambda P: np.maximum(np.maximum(np.abs(P[:, 1] - 1.375 + 0.35 * P[:, 0]) - 0.0085, P[:, 0] - 0.125 * f), vorn(P)), 0.0035, (0, 1.3, 0), (0.2, 1.42, 0.28), 0.002, unter=P2, zelle=0.004)
    K_.auf("dunkel", 60, lambda P: np.maximum(np.maximum(P[:, 0] - 0.004, brust(P) + 0.012), vorn(P)), 0.004, (0, 1.16, 0), (0.02, 1.43, 0.28), 0.002, unter=P2, zelle=0.004)
    for y in (1.055, 1.115):
        K_.auf("grau", 90, lambda P, y=y: np.maximum(np.maximum(np.abs(P[:, 1] - y - 0.18 * P[:, 0]) - 0.024, P[:, 0] - 0.125 * f), vorn(P)), 0.02, (0, 1.0, 0), (0.2, 1.18, 0.25), 0.009, unter=R)
    K_.auf("dunkel", 170, lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - 0.13 * f) - 0.02, 1.33 - P[:, 1]), 0.016, (0.08, 1.33, -0.2), (0.2, 1.52, 0.22), 0.005)
    # Rückenplatte
    K_.auf("grau", 200, lambda P: np.maximum(np.maximum(P[:, 0] - 0.145 * f, np.maximum(P[:, 1] - 1.41, 1.1 - P[:, 1])), P[:, 2] + 0.05), 0.022, (0, 1.08, -0.27), (0.22, 1.44, 0), 0.012, unter=R)
    ar = fest("arm_p"); S = Halb()                                      # Schulterschale aus drei Lamellen
    for i in range(3):
        c = SCH + OBEN * (0.02 + i * 0.045) + v(0.012, 0, 0); r = 0.102 - i * 0.007
        S.plus(lambda P, c=c, r=r, i=i: smax(smax(np.abs(sdf.ellipsoid(P, c, (r, r * 0.9, r * 1.02))) - 0.0065, (P - c) @ OBEN - 0.02, 0.006), c[0] - 0.052 - P[:, 0] - 0.3 * (P[:, 1] - c[1]), 0.006), c - 0.13, c + 0.13)
    K_.frei("grau", 420, S, 0.0055, ar)
    S = Halb(); c = SCH + OBEN * 0.02 + v(0.012, 0, 0)
    S.plus(lambda P: np.maximum(np.maximum(np.abs(sdf.ellipsoid(P, c, (0.102, 0.0918, 0.104))) - 0.0098, np.abs((P - c) @ OBEN - 0.008) - 0.0065), c[0] - 0.045 - P[:, 0]), c - 0.13, c + 0.13); K_.frei("akzent", 130, S, 0.0045, ar)
    ell = fest("ell_p")
    A = lambda P: arm(P, 0, 0, art)
    K_.auf("grau", 230, lambda P: np.maximum(aermelstueck(P, -0.15, -0.03), -(P[:, 0] - ELL[0] + 0.022)), 0.02, (0.24, 0.9, -0.1), (0.48, 1.12, 0.17), 0.01, unter=A, bindung=ell)
    K_.auf("akzent", 60, lambda P: np.maximum(aermelstueck(P, -0.052, -0.041), -(P[:, 0] - ELL[0] + 0.012)), 0.0235, (0.24, 0.9, -0.1), (0.48, 1.12, 0.17), 0.002, unter=A, bindung=ell, zelle=0.004)
    K_.auf("dunkel", 130, lambda P: aermelstueck(P, -0.03, 0.004), 0.009, (0.22, 0.88, -0.06), (0.46, 1.02, 0.17), 0.006)
    F = Halb().plus(lambda P: kragen(P, art, 1.455, 1.555, 0.002, 0.014), (0, 1.43, -0.17), (0.17, 1.6, 0.17)); K_.frei("dunkel", 260, F)
    # Knieschützer
    S = Halb().plus(lambda P: smax(np.maximum(hose_feld(P, art, 0, 0) - 0.03, -hose_feld(P, art, 0, 0) + 0.004), np.maximum(np.hypot(P[:, 0] - BEIN, (P[:, 1] - 0.485) / 1.2) - 0.066, vorn(P) - 0.01), 0.014), (0.02, 0.38, 0), (0.23, 0.6, 0.17)); K_.frei("grau", 200, S, 0.0055, fest("knie_p"))
    return K_.t


def abzeichen(name):
    """Namensschild und Stationsabzeichen auf der Brust (links aus Sicht der Figur), dazu ein Stift."""
    import figuren as B
    _, anzug, art = name.split("_")
    dick = {"crew": 0.0, "kittel": 0.013, "weste": 0.02, "feld": 0.004, "taktik": 0.026}[anzug]
    U = lambda P: rumpf(P, art, dick)
    t = B.Teil("rumpf"); d = v(0, 0.96, 0)                               # Gelenk Oberkörper liegt bei y = 0.96
    y0 = {"feld": 1.325, "taktik": 1.29}.get(anzug, 1.29); cx = -0.108 if anzug != "weste" else -0.07
    def dazu(form, dk, farbe, ziel, zelle=0.0035, k=0.002):
        F = Feld().plus(lambda Q: (lambda P: smax(smax(U(P) - dk, form(P), k), -U(P) - 0.004, 0.001))(Q + d), v(-0.2, 1.1, 0.05) - d, v(0.2, 1.42, 0.26) - d)
        t.netz(F, ziel, farbe, zelle, kraft=0.3, weg=lambda Q: U(Q + d))
    hexa = lambda P, r, dx=0.0, dy=0.0: np.maximum(np.abs(P[:, 0] - cx - dx) * 0.866 + np.abs(P[:, 1] - y0 - dy) * 0.5, np.abs(P[:, 1] - y0 - dy)) - r
    dazu(lambda P: hexa(P, 0.026), 0.007, "gold", 70)
    dazu(lambda P: hexa(P, 0.0185), 0.0095, "dunkel", 40)
    dazu(lambda P: np.minimum(np.abs(np.hypot(P[:, 0] - cx, P[:, 1] - y0) - 0.0105) - 0.0026, np.hypot(P[:, 0] - cx, P[:, 1] - y0) - 0.0042), 0.0115, "leucht", 110, 0.0022, 0.001)
    if anzug in ("crew", "kittel"):
        x2 = 0.105; dazu(lambda P: kasten2(P[:, 0], P[:, 1], x2, y0, 0.036, 0.0115, 0.003), 0.007, "dunkel", 50)
        dazu(lambda P: np.minimum(kasten2(P[:, 0], P[:, 1], x2 - 0.006, y0 + 0.003, 0.022, 0.0022, 0.001), kasten2(P[:, 0], P[:, 1], x2 - 0.012, y0 - 0.0045, 0.016, 0.0018, 0.001)), 0.009, "hemd", 50, 0.0022, 0.0006)
    if anzug == "kittel":       # Brusttasche mit Stiften
        dazu(lambda P: kasten2(P[:, 0], P[:, 1], 0.125, 1.222, 0.036, 0.034, 0.007), 0.007, "kleid", 90, 0.004)
        z = 0.186 if art == "w" else 0.182
        for i, (x, h) in enumerate(((0.108, 1.283), (0.122, 1.277))):
            t.netz(Feld().zyl(v(x, 1.23, z) - d, v(x, h, z - 0.004) - d, 0.0055), 44, ("akzent", "metall")[i], 0.003, kraft=0)
    return t


# ---------- Ausrüstung ----------

def K0(knochen, halb=False):
    import figuren as B
    return B.Teil(knochen, halb)


def headset(name):
    """Kopfhörer mit gepolstertem Bügel und Mikrofon."""
    t = K0("kopf"); y0, z0 = 0.236, -0.02
    F = Feld(); R = 0.318
    def buegel(P):
        q = np.hypot(P[:, 0] / 0.97, P[:, 1] - 0.275); return sdf.quader(np.column_stack([q - R, np.maximum(0.235 - P[:, 1], 0), P[:, 2] - z0]), (0, 0, 0), (0.0075, 0.004, 0.017), 0.004)
    F.plus(buegel, (-0.33, 0.22, -0.05), (0.33, 0.61, 0.01)); t.netz(F, 420, "dunkel", 0.0055, kraft=0.3)
    F = Feld().plus(lambda P: smax(sdf.quader(np.column_stack([np.hypot(P[:, 0] / 0.97, P[:, 1] - 0.275) - R + 0.004, 0 * P[:, 0], P[:, 2] - z0]), (0, 0, 0), (0.014, 0.01, 0.022), 0.01), 0.5 - P[:, 1], 0.01), (-0.24, 0.49, -0.06), (0.24, 0.62, 0.02)); t.netz(F, 200, "grau", 0.006, kraft=0.2)
    for farbe, ziel, a, b, r in (("dunkel", 260, 0.262, 0.294, 0.063), ("grau", 240, 0.29, 0.322, 0.054), ("leucht", 110, 0.318, 0.3265, 0.03)):
        F = Feld()
        for s in (-1, 1): F.zyl((s * a, y0, z0), (s * b, y0 + 0.004, z0), r, rund=0.012 if r > 0.05 else 0.003)
        t.netz(F, ziel, farbe, 0.005, kraft=0.4 if farbe != "leucht" else 0)
    F = Feld().straehne([[-0.315, y0 - 0.03, 0.0, 0.0065], [-0.29, 0.135, 0.12, 0.006], [-0.19, 0.09, 0.215, 0.006], [-0.098, 0.088, 0.262, 0.006]], 14, 0.0); t.netz(F, 170, "dunkel", 0.0035, kraft=0)
    F = Feld().ell((-0.085, 0.089, 0.268), (0.021, 0.0145, 0.0155)); t.netz(F, 90, "grau", 0.0035, kraft=0)
    return t


def brille(name):
    """Schutzbrille, auf die Stirn geschoben."""
    t = K0("kopf"); W = 24; c, s = math.cos(math.radians(W)), math.sin(math.radians(W))
    def lok(P):          # Ebene des Bandes: vorn nach oben gekippt
        Q = P - v(0, 0.345, -0.02); return np.column_stack([Q[:, 0], Q[:, 1] * c - Q[:, 2] * s, Q[:, 1] * s + Q[:, 2] * c])
    F = Feld()
    def riemen(P):
        Q = lok(P); q = np.hypot(Q[:, 0] / 0.284, Q[:, 2] / 0.30); return sdf.quader(np.column_stack([(q - 1) * 0.29, Q[:, 1], 0 * q]), (0, 0, 0), (0.0062, 0.021, 1), 0.004)
    F.plus(riemen, (-0.31, 0.19, -0.33), (0.31, 0.53, 0.31)); t.netz(F, 620, "leder", 0.0065, kraft=0.3)
    zu = lambda x, y, z: v(0, 0.345, -0.02) + v(x, y * c + z * s, -y * s + z * c)
    A, G, S, M = Feld(), Feld(), Feld(), Feld()
    for sx in (-1, 1):
        x = sx * 0.083; b0, b1, b2 = zu(x, 0.002, 0.255), zu(x * 1.13, 0.004, 0.328), zu(x * 1.16, 0.004, 0.334); g1 = zu(x * 1.12, 0.004, 0.324)
        A.zyl(b0, zu(x * 1.08, 0.003, 0.31), 0.064, rund=0.01); M.zyl(zu(x * 1.08, 0.003, 0.302), b1, 0.069, rund=0.006); M.minus(lambda P, b1=b1, b2=b2, m=zu(x * 1.1, 0.003, 0.316): sdf.zylinder(P, m, b2, 0.053, 0.002))
        G.zyl(b0, zu(x * 1.125, 0.0038, 0.3245), 0.0535, rund=0.004)
        S.kegel(zu(x * 1.115 - 0.02, 0.026, 0.3245), zu(x * 1.115 + 0.004, 0.036, 0.3245), 0.0055, 0.0035); 
    A.quader(zu(0, 0.002, 0.292), (0.03, 0.017, 0.012), dreh=(-W, 0, 0))
    t.netz(A, 340, "dunkel", 0.0055, kraft=0.4); t.netz(M, 520, "metall", 0.005, kraft=0.6); t.netz(G, 200, "glas", 0.005, kraft=0.3); t.netz(S, 60, "leucht", 0.003, kraft=0)
    return t


def visier(name):
    """Datenmonokel vor dem rechten Auge der Figur, Bügel zum Ohr."""
    t = K0("kopf"); ax, ay, az = AUGE; c = v(-ax - 0.004, ay, az + 0.078)
    F = Feld(); F.plus(lambda P: np.hypot(np.hypot(P[:, 0] - c[0], (P[:, 1] - c[1]) / 1.03) - 0.062, P[:, 2] - c[2] - 0.35 * (P[:, 0] - c[0])) - 0.0062, c - v(0.075, 0.075, 0.035), c + v(0.075, 0.075, 0.035)); t.netz(F, 360, "metall", 0.0035, kraft=0)
    F = Feld(); F.straehne([[-0.152, 0.272, 0.236, 0.0062], [-0.225, 0.285, 0.165, 0.0062], [-0.272, 0.29, 0.06, 0.0068], [-0.275, 0.285, -0.02, 0.0062], [-0.262, 0.262, -0.075, 0.004]], 16, 0); F.quader((-0.268, 0.291, 0.075), (0.012, 0.02, 0.042), k=0.004, rund=0.007); t.netz(F, 260, "grau", 0.004, kraft=0.2)
    F = Feld(); F.quader((-0.281, 0.295, 0.077), (0.0025, 0.005, 0.026), rund=0.002)
    F.plus(lambda P: smax(np.hypot(np.abs(np.hypot(P[:, 0] - c[0], (P[:, 1] - c[1]) / 1.03) - 0.0535), P[:, 2] - c[2] - 0.35 * (P[:, 0] - c[0])) - 0.0024, np.abs(P[:, 1] - c[1] + 0.034) - 0.016, 0.001), c - v(0.07, 0.07, 0.035), c + v(0.07, 0.0, 0.035)); t.netz(F, 170, "leucht", 0.0026, kraft=0)
    return t


def funkgeraet(name):
    """Tornister-Funkgerät mit Antenne, Drehknöpfen und Gurten. Gelenk Oberkörper."""
    t = K0("rumpf"); z = -0.225
    F = Feld(); F.quader((0, 0.27, z), (0.125, 0.15, 0.058), rund=0.02); t.netz(F, 260, "grau", 0.0065)
    F = Feld(); F.quader((0, 0.395, z), (0.132, 0.03, 0.064), rund=0.014); F.quader((0, 0.145, z), (0.132, 0.026, 0.064), rund=0.014)
    for s in (-1, 1): F.quader((s * 0.128, 0.27, z), (0.016, 0.075, 0.04), rund=0.009)
    t.netz(F, 420, "dunkel", 0.006)
    F = Feld(); F.quader((0, 0.315, z - 0.06), (0.078, 0.036, 0.006), rund=0.004); t.netz(F, 60, "dunkel", 0.0045, kraft=0)
    F = Feld()
    for i, h in enumerate((0.008, 0.017, 0.024, 0.013, 0.02, 0.01, 0.015)): F.quader((-0.052 + i * 0.0172, 0.293 + h, z - 0.0665), (0.0055, h, 0.0022), rund=0.0015)
    t.netz(F, 130, "leucht", 0.003, kraft=0)
    F = Feld()
    for i in range(3): F.zyl((-0.05 + i * 0.05, 0.225, z - 0.055), (-0.05 + i * 0.05, 0.225, z - 0.075), 0.0155, rund=0.004); F.quader((-0.05 + i * 0.05, 0.232, z - 0.077), (0.0025, 0.007, 0.003), rund=0.001)
    t.netz(F, 260, "metall", 0.004, kraft=0.3)
    F = Feld(); F.zyl((0.092, 0.42, z), (0.092, 0.45, z), 0.016, rund=0.004); F.kegel((0.092, 0.44, z), (0.125, 0.86, z - 0.03), 0.0058, 0.0035); 
    for k in range(4): F.kugel((0.092 + 0.0085 * k, 0.45 + 0.107 * k, z - 0.0075 * k), 0.0085)
    t.netz(F, 260, "metall", 0.0035, kraft=0)
    gurte(t, name[-1], 0.008); return t


def gurte(t, art, dick, farbe="leder"):
    """Rucksackgurte über die Schultern, folgen dem Oberteil (dick: wie weit es aufträgt)."""
    d = v(0, 0.96, 0); U = lambda P: jacke(P, art, dick, 0)
    for s in (-1, 1):
        F = Feld()
        def g(Q, s=s):
            P = Q + d; u = U(P); x = s * P[:, 0]
            return smax(smax(np.abs(u - 0.004) - 0.0075, np.abs(x - (0.135 if art == "m" else 0.12) - 0.05 * stufe(1.3 - P[:, 1], 0, 0.2)) - 0.021, 0.004), np.maximum(1.06 - P[:, 1], -P[:, 2] - 0.17), 0.004)
        F.plus(g, (min(s * 0.08, s * 0.26), 0.08, -0.2), (max(s * 0.08, s * 0.26), 0.56, 0.24)); t.netz(F, 300, farbe, 0.0055, kraft=0.4)
        F = Feld(); F.plus(lambda Q, s=s: (lambda P: smax(np.abs(U(P) - 0.01) - 0.008, kasten2(s * P[:, 0], P[:, 1], 0.148 if art == "m" else 0.133, 1.245, 0.0265, 0.017, 0.004), 0.003))(Q + d), (min(s * 0.1, s * 0.2), 0.25, 0.1), (max(s * 0.1, s * 0.2), 0.32, 0.24)); t.netz(F, 70, "metall", 0.0045, kraft=0)


def energiepack(name):
    """Energiekern in einem Käfig, Schläuche zu den Schultern. Der glühende Zylinder dreht sich im Spiel."""
    t = K0("rumpf"); z = -0.225
    F = Feld(); F.zyl((0, 0.1, z), (0, 0.155, z), 0.098, rund=0.014); F.zyl((0, 0.385, z), (0, 0.44, z), 0.098, rund=0.014)
    F.quader((0, 0.27, z + 0.06), (0.1, 0.16, 0.022), rund=0.012); t.netz(F, 520, "grau", 0.006)
    F = Feld()
    for i in range(5):                                      # Käfigstäbe hinten herum
        a = math.radians(180 + 45 * i); x, zz = 0.086 * math.cos(a), z + 0.086 * math.sin(a)
        F.kegel((x, 0.14, zz), (x, 0.4, zz), 0.0095, 0.0095)
    F.ring((0, 0.27, z), 0.087, 0.009); t.netz(F, 520, "metall", 0.005, kraft=0.4)
    for s in (-1, 1):
        F = Feld().straehne([[s * 0.06, 0.43, z, 0.015], [s * 0.1, 0.5, z + 0.02, 0.015], [s * 0.15, 0.51, -0.12, 0.015], [s * 0.165, 0.44, -0.1, 0.015]], 14, 0.0); F.verformen(lambda P, d: d + 0.0018 * np.cos((P[:, 1] + P[:, 2]) * 420)); t.netz(F, 200, "dunkel", 0.0045, kraft=0)
    gurte(t, name[-1], 0.02); return t


def handschuh(name):
    """Energiehandschuh für die rechte Hand (Gelenk Unterarm; Lage aus der Ruhehaltung zurückgerechnet)."""
    import figuren as B
    H = hand_feld(); t = B.Teil(halb=True); g = fest("ell_p")
    F = Halb().plus(lambda P: smax(H(P) - 0.0052, -(P - HANDG) @ RI - 0.01, 0.004), (0.22, 0.72, 0.0), (0.42, 0.97, 0.2)).fertig(); t.netz(F, 620, "dunkel", 0.005, schatten=F, gewicht=g)
    M = lambda P: arm(P, 0, 0)
    F = platte(Halb(), M, lambda P: aermelstueck(P, -0.115, 0.012), 0.021, (0.22, 0.86, -0.08), (0.46, 1.08, 0.18), 0.009).fertig(); t.netz(F, 260, "grau", 0.0055, schatten=F, gewicht=g, weg=M)
    F = platte(Halb(), M, lambda P: np.minimum(aermelstueck(P, -0.1, -0.088), aermelstueck(P, -0.022, -0.01)), 0.0265, (0.22, 0.86, -0.08), (0.46, 1.08, 0.18), 0.004).fertig(); t.netz(F, 200, "metall", 0.0045, schatten=F, gewicht=g, weg=M)
    F = platte(Halb(), M, lambda P: np.minimum(aermelstueck(P, -0.074, -0.062), aermelstueck(P, -0.05, -0.038)), 0.0245, (0.22, 0.86, -0.08), (0.46, 1.08, 0.18), 0.003).fertig(); t.netz(F, 190, "leucht", 0.0045, schatten=F, gewicht=g, weg=M, kraft=0)
    return t


def halter(name):
    """Rückenhalter für das Laser-Skalpell mit Griff."""
    t = K0("rumpf"); r = lambda x, y: v(0.04 + x * math.cos(-0.6) - y * math.sin(-0.6), 0.22 + x * math.sin(-0.6) + y * math.cos(-0.6), -0.212)
    F = Feld(); F.kegel(r(0, -0.15), r(0, 0.07), 0.026, 0.032); t.netz(F, 170, "dunkel", 0.0055, kraft=0.4)
    F = Feld(); F.zyl(r(0, 0.075), r(0, 0.1), 0.036, rund=0.005); F.zyl(r(0, -0.09), r(0, -0.07), 0.034, rund=0.005); F.zyl(r(0, 0.1), r(0, 0.235), 0.0185, rund=0.004); t.netz(F, 300, "metall", 0.005, kraft=0.4)
    F = Feld()
    for i in range(4): F.zyl(r(0, 0.118 + i * 0.022), r(0, 0.128 + i * 0.022), 0.0215, rund=0.003)
    t.netz(F, 190, "dunkel", 0.004, kraft=0); F = Feld().zyl(r(0, 0.233), r(0, 0.243), 0.021, rund=0.003); t.netz(F, 50, "leucht", 0.004, kraft=0)
    d = v(0, 0.96, 0)
    def riem(Q):
        P = Q + d; u = jacke(P, name[-1], 0.014, 0); return smax(np.abs(u - 0.003) - 0.0075, np.maximum(np.abs(P[:, 0] * 0.83 + (P[:, 1] - 1.22) * 0.56) - 0.0165, np.abs(P[:, 0]) - 0.215), 0.004)
    F = Feld().plus(riem, (-0.28, 0.02, -0.22), (0.28, 0.52, 0.24)); t.netz(F, 460, "leder", 0.006, kraft=0.3); return t


def tasche(name):
    """Umhängetasche an der linken Hüfte mit Riemen quer über die Brust."""
    t = K0("rumpf"); d = v(0, 0.96, 0)
    def riem(Q):
        P = Q + d; u = jacke(P, name[-1], 0.006, 0); return smax(np.abs(u - 0.003) - 0.0075, np.maximum(np.abs(P[:, 0] * 0.8 + (P[:, 1] - 1.2) * 0.6) - 0.0175, np.maximum(np.abs(P[:, 0]) - 0.23, 0.99 - P[:, 1])), 0.004)
    F = Feld().plus(riem, (-0.28, 0.02, -0.22), (0.28, 0.52, 0.24)); t.netz(F, 460, "leder", 0.006, kraft=0.3)
    c = v(0.262, -0.06, 0.02); F = Feld(); F.quader(c, (0.04, 0.085, 0.1), rund=0.022, dreh=(0, 0, 5)); t.netz(F, 240, "leder", 0.0065, kraft=0.5)
    F = Feld(); F.quader(c + v(0.012, 0.03, 0), (0.037, 0.06, 0.104), rund=0.014, dreh=(0, 0, 5)); t.netz(F, 200, "kleidD", 0.0065, kraft=0.5)
    F = Feld(); F.quader(c + v(0.05, -0.022, 0), (0.006, 0.016, 0.02), rund=0.004); F.ring(c + v(0, 0.098, -0.05), 0.016, 0.004, dreh=(90, 0, 0)); F.ring(c + v(0, 0.098, 0.05), 0.016, 0.004, dreh=(90, 0, 0)); t.netz(F, 260, "metall", 0.004, kraft=0); return t


def schulterstuecke(name):
    """Rangabzeichen der Kommandantin: Schulterklappen mit goldener Borte."""
    t = K0("rumpf", True); d = v(0, 0.96, 0); art = name.split("_")[1]; J = lambda P: jacke(P, art, 0, 0)
    um = lambda P, r: np.maximum(np.maximum(np.abs(P[:, 2] + 0.004) - 0.033 - r, np.maximum(0.112 - r - P[:, 0], P[:, 0] - 0.262 - r)), 1.36 - P[:, 1])
    for farbe, r, dk, ziel in (("gold", 0.0, 0.016, 150), ("dunkel", -0.007, 0.019, 110)):
        F = Halb().plus(lambda Q: (lambda P: smax(smax(J(P) - dk, um(P, r), 0.004), -J(P) - 0.01, 0.002))(Q + d), (0.08, 0.38, -0.06), (0.29, 0.58, 0.06)).fertig(); t.netz(F, ziel, farbe, 0.0045, kraft=0.3, weg=lambda Q: J(Q + d))
    F = Halb().plus(lambda Q: (lambda P: np.maximum(J(P) - 0.0225, np.maximum(np.minimum.reduce([np.hypot(P[:, 0] - x, P[:, 2] + 0.004) for x in (0.15, 0.18, 0.21)]) - 0.0095, 1.36 - P[:, 1])))(Q + d), (0.13, 0.38, -0.03), (0.23, 0.58, 0.03)).fertig(); t.netz(F, 120, "leucht", 0.0035, kraft=0, weg=lambda Q: J(Q + d)); return t


def ohrringe(name):
    t = K0("kopf", True); F = Halb().ring((0.262, 0.16, 0.0), 0.02, 0.0048, dreh=(0, 0, 90)).fertig(); t.netz(F, 170, "gold", 0.003, kraft=0); return t


def tablet(name):
    """Logbuch-Tablet in der linken Hand. Eigenes Koordinatensystem (Mitte = Ursprung, Bildschirm nach +z)."""
    t = K0("ell_n"); F = Feld(); F.quader((0, 0, 0), (0.108, 0.145, 0.0125), rund=0.011); t.netz(F, 170, "dunkel", 0.0055, kraft=0.3)
    F = Feld()
    for x in (-1, 1):
        for y in (-1, 1): F.quader((x * 0.092, y * 0.129, 0), (0.026, 0.026, 0.0165), rund=0.01)
    t.netz(F, 260, "akzent", 0.0055, kraft=0.3)
    F = Feld(); F.quader((0, 0.004, 0.0125), (0.086, 0.116, 0.0022), rund=0.002); t.netz(F, 40, "glas", 0.005, kraft=0)
    F = Feld()
    for i, w in enumerate((0.06, 0.07, 0.048, 0.066, 0.055, 0.03)): F.quader((-0.074 + w, 0.09 - i * 0.03, 0.0152), (w, 0.0048, 0.0012), rund=0.001)
    t.netz(F, 90, "leucht", 0.0035, kraft=0); return t


def pistole(name):
    """Lähmstrahler für die rechte Hand. Eigenes Koordinatensystem: Griff im Ursprung, Lauf nach +z."""
    t = K0("ell_p"); F = Feld(); F.quader((0, -0.012, -0.002), (0.0165, 0.052, 0.024), rund=0.01, dreh=(14, 0, 0)); F.ring((0, 0.0, 0.04), 0.022, 0.005, dreh=(0, 0, 90)); t.netz(F, 230, "dunkel", 0.0045, kraft=0.4)
    F = Feld(); F.quader((0, 0.047, 0.055), (0.0235, 0.026, 0.092), rund=0.011); F.zyl((0, 0.049, 0.14), (0, 0.049, 0.178), 0.018, rund=0.005); F.quader((0, 0.078, 0.04), (0.007, 0.008, 0.05), rund=0.003); t.netz(F, 330, "grau", 0.0045, kraft=0.5)
    F = Feld(); F.quader((0, 0.05, 0.06), (0.026, 0.006, 0.055), rund=0.002); t.netz(F, 60, "akzent", 0.0045, kraft=0)
    F = Feld().zyl((0, 0.049, 0.176), (0, 0.049, 0.184), 0.0125, rund=0.002); t.netz(F, 50, "leucht", 0.0035, kraft=0); return t


def eintragen(B):
    for a in "mw":
        B.TEILE["koerper_" + a] = koerper
        for n, f in dict(crew=teil_crew, kittel=teil_kittel, weste=teil_weste, feld=teil_feld, taktik=teil_taktik).items():
            B.TEILE[f"jacke_{n}_{a}"] = f; B.TEILE[f"abzeichen_{n}_{a}"] = abzeichen
        for n, f in dict(schulterstuecke=schulterstuecke, funkgeraet=funkgeraet, energiepack=energiepack, halter=halter, tasche=tasche).items(): B.TEILE[f"{n}_{a}"] = f
    for n, f in dict(headset=headset, brille=brille, visier=visier, handschuh=handschuh, ohrringe=ohrringe, tablet=tablet, pistole=pistole).items(): B.TEILE[n] = f
