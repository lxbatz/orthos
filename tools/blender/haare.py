"""Frisuren und Bärte: eine Haarkappe nach dem Haaransatz, darauf dicke Strähnen, die dem Schädel folgen."""
import math
import numpy as np
import sdf
from sdf import Feld, v, stufe, smin, smax, kurve
from koepfe import kopf_feld, Halb, schaedel, FORMEN

MITTE, RAD = v(0, 0.29, -0.018), v(0.243, 0.243, 0.248)
HAAR, BAND, BART, METALL, GOLD = 9, 24, 17, 7, 13        # Nummern in FARBEN (figuren.py)

LINIE = ([0, 25, 45, 60, 70, 76, 84, 88, 108, 118, 135, 180], [47, 46, 40, 25, 8, -13, -13, 10, 8, -20, -50, -60])


def winkel(P):
    d = (P - MITTE) / RAD
    r = np.linalg.norm(d, axis=1)
    return np.degrees(np.arctan2(d[:, 0], d[:, 2])), np.degrees(np.arcsin(np.clip(d[:, 1] / np.maximum(r, 1e-6), -1, 1)))


def auf(x, y, z, h=0.0):
    """Punkt in Richtung (x, y, z) von der Schädelmitte, h Meter über der Haut."""
    d = v(x, y, z); d /= np.linalg.norm(d)
    return MITTE + d * (RAD + h)


def kappe(F, dick=0.02, rand=0.008, linie=LINIE, heben=0.0, k=0.0, ton=HAAR + 0.05):
    def fn(P):
        az, el = winkel(P); g = np.interp(np.abs(az), *linie) + heben
        h = rand + (dick - rand) * stufe(el - g, 0, 28)
        return smax(sdf.ellipsoid(P, MITTE, RAD + dick) + dick - h, (g - el) * 0.0042, 0.012)
    return F.plus(fn, MITTE - RAD - dick, MITTE + RAD + dick, k, ton)


def strang(F, pts, n=9, k=0.007, ton=HAAR, schnitt=1.0):
    """pts: (x, y, z, h, r) – Richtung vom Schädel, Höhe über der Haut, Dicke. Mit h=None: freier Punkt im Raum."""
    q = [[*(auf(a[0], a[1], a[2], a[3]) if a[3] is not None else a[:3]), a[4]] for a in pts]
    q = kurve(q, n)
    # zwischen den Stützpunkten nicht in den Kopf einsinken
    return F.straehne(q, n, k, ton)


class Zufall:
    def __init__(self, s): self.r = np.random.default_rng(s)
    def __call__(self, a, b): return float(self.r.uniform(a, b))


def az_dir(az, el):
    a, e = math.radians(az), math.radians(el)
    return math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)


def zug(F, a, b, h, r, n=10, k=0.007, ton=HAAR, ende=None, biegung=0.0, spitze=0.35):
    """Strähne auf dem Schädel von Richtung a (az, el) nach b, h und r als Verläufe (Anfang, Mitte, Ende); ende: freie Punkte danach."""
    A, E = v(*az_dir(*a)), v(*az_dir(*b))
    om = math.acos(np.clip(A @ E, -1, 1)); quer = np.cross(A, E)
    q = []
    for i in range(6):
        t = i / 5
        d = (math.sin((1 - t) * om) * A + math.sin(t * om) * E) / math.sin(om) if om > 1e-3 else A
        d = d + quer * biegung * math.sin(t * math.pi)
        hh = np.interp(t, [0, 0.5, 1], h); rr = np.interp(t, [0, 0.5, 1], r)
        q.append([*auf(*d, hh), rr])
    if ende: q += [list(e) for e in ende]
    else: q[-1][3] *= spitze
    return F.straehne(kurve(q, n), n, k, ton)


def tonwert(z, stark=0.4, grund=HAAR): return grund + z(0.0, stark)


def fertig(F, ziel, zelle=0.0065, halb=False, extra=None, farbe="haar"):
    import figuren as B
    t = B.Teil("kopf", halb=halb)
    # Verschattung mit dem Kopf zusammen, damit der Ansatz dunkler wird
    K = kopf_feld("w1", ohren=False, hals=False, tiefe=False)
    beide = lambda P: np.minimum(F(P), K(P) + 0.004)
    t.netz(F, ziel, farbe, zelle, schatten=beide, rot="ton", kraft=1.15)
    if extra: extra(t)
    return t


# ---------- Kurze Haare ----------

def kurz(name):
    """Locker nach vorn und zur Seite gestrichen, oben mehr Fülle."""
    z = Zufall(3); F = Feld(); kappe(F, 0.02, 0.006)
    for i in range(15):                                   # Seiten und Hinterkopf, kurz nach unten
        az = 62 + i * (360 - 124) / 14; a = az if az <= 180 else az - 360
        g = np.interp(abs(a), *LINIE)
        zug(F, (a * 0.96 + 6, 58), (a, g + 3), (0.022, 0.024, 0.008), (0.026, 0.032, 0.02), 8, ton=tonwert(z), biegung=z(-0.06, 0.06))
    for reihe, (el0, el1, hh) in enumerate(((78, 44, 0.03), (96, 58, 0.04), (118, 74, 0.036))):       # Deckhaar in drei Lagen
        for i in range(7):
            u = i / 6 - 0.5
            a0 = 180 * (el0 > 90); e0 = el0 if el0 <= 90 else 180 - el0
            zug(F, (u * 110 + 25 if not a0 else 180 - u * 70, e0), (u * 118 + 16, el1 + z(-4, 4)), (hh * 0.8, hh + 0.012, hh * 0.75 if reihe else 0.024), (0.03, 0.036, 0.022), 9, ton=tonwert(z), biegung=0.10, spitze=0.3)
    return fertig(F, 3400)


def scheitel(name):
    """Ordentlicher Seitenscheitel, das Deckhaar liegt in einer Welle nach rechts."""
    z = Zufall(5); F = Feld(); kappe(F, 0.018, 0.006)
    for i in range(15):
        az = 58 + i * (360 - 116) / 14; a = az if az <= 180 else az - 360
        zug(F, (a, 50), (a, np.interp(abs(a), *LINIE) + 2), (0.018, 0.018, 0.006), (0.024, 0.03, 0.02), 8, ton=tonwert(z, 0.25), biegung=0.05)
    for i in range(9):                                    # vom Scheitel (links) über den Kopf
        u = i / 8                                          # vorn → hinten
        start = v(-0.52, 0.80 - 0.12 * abs(u - 0.4), 0.62 - u * 1.35)
        ziel = v(0.84 - 0.25 * (u < 0.15), 0.52 - 0.1 * u, 0.62 - u * 1.4)
        mitte = v(0.18, 1.0, 0.62 - u * 1.36) if u > 0.12 else v(0.12, 0.92, 0.8)
        strang(F, [(*start, 0.012, 0.024), (*(start + mitte) / 2, 0.042, 0.036), (*mitte, 0.056 - 0.018 * u, 0.042), (*(mitte + ziel) / 2, 0.04, 0.036), (*ziel, 0.014, 0.012)], 11, ton=tonwert(z, 0.35))
    for i in range(5):                                    # links vom Scheitel nach unten
        u = i / 4; strang(F, [(-0.55, 0.78, 0.55 - u * 1.2, 0.012, 0.02), (-0.8, 0.5, 0.52 - u * 1.2, 0.024, 0.032), (-0.95, 0.12, 0.42 - u * 1.1, 0.012, 0.014)], 8, ton=tonwert(z, 0.3))
    return fertig(F, 3200)


def wuschel(name):
    """Zerzaust, Strähnen stehen in alle Richtungen."""
    z = Zufall(11); F = Feld(); kappe(F, 0.024, 0.007)
    for i in range(17):
        az = 55 + i * (360 - 110) / 16; a = az if az <= 180 else az - 360
        g = np.interp(abs(a), *LINIE)
        zug(F, (a, 60), (a + z(-9, 9), g - 2), (0.025, 0.036, 0.024), (0.028, 0.034, 0.02), 8, ton=tonwert(z), biegung=z(-0.12, 0.12), spitze=0.2)
    for i in range(26):
        a0, e0 = z(-180, 180), z(58, 88); a1 = a0 + z(-50, 50)
        e1 = max(e0 - z(22, 40), 50 if abs(a1) < 55 else 30)
        zug(F, (a0, e0), (a1, e1), (0.028, 0.05, z(0.03, 0.062)), (0.028, 0.034, 0.02), 8, ton=tonwert(z), biegung=z(-0.2, 0.2), spitze=0.15)
    for i in range(7):
        u = i / 6 - 0.5; zug(F, (u * 90, 74), (u * 105 + z(-6, 6), 38 + z(-3, 6)), (0.034, 0.046, 0.022), (0.03, 0.036, 0.02), 8, ton=tonwert(z), spitze=0.15)
    return fertig(F, 3600)


def zurueck(name):
    """Nach hinten gekämmt, volle Seiten, hohe Stirn (ältere Figur)."""
    z = Zufall(7); F = Feld(); L = ([0, 18, 32, 48, 60, 70, 76, 84, 88, 108, 118, 135, 180], [58, 57, 66, 48, 24, 8, -12, -12, 10, 8, -20, -50, -60])
    kappe(F, 0.018, 0.006, L)
    for i in range(11):
        u = i / 10 - 0.5; g = np.interp(abs(u * 116), *L[:2])
        zug(F, (u * 116, g + 1), (180 - u * 80, 24 + 20 * abs(u)), (0.008, 0.036, 0.022), (0.02, 0.034, 0.022), 11, ton=tonwert(z), biegung=0.03 * u, spitze=0.5)
    for s in (-1, 1):
        for i in range(8):
            a = 66 + i * 14; g = np.interp(a, *L)
            zug(F, (s * (a - 6), 44 - i), (s * (a + 16), g - 2), (0.02, 0.036, 0.028), (0.024, 0.032, 0.02), 8, ton=tonwert(z), biegung=0.1 * s, spitze=0.25)
    for i in range(6): zug(F, (150 + i * 12, 20), (152 + i * 11.5, -62), (0.024, 0.032, 0.022), (0.028, 0.032, 0.018), 8, ton=tonwert(z), spitze=0.25)
    return fertig(F, 3300)


def kraus(name):
    """Sehr kurzes Kraushaar mit sauberer Kontur, an den Seiten ausrasiert."""
    F = Feld(); L = ([0, 30, 46, 52, 62, 70, 76, 84, 88, 108, 118, 135, 180], [47, 46, 45, 26, 20, 8, -12, -12, 10, 8, -18, -46, -54])
    def fn(P):
        az, el = winkel(P); g = np.interp(np.abs(az), *L)
        h = 0.006 + 0.034 * stufe(el, 12, 60)
        n = np.sin(P[:, 0] * 210) * np.sin(P[:, 1] * 230 + 1) * np.sin(P[:, 2] * 220 + 2)
        return smax(sdf.ellipsoid(P, MITTE, RAD + 0.04) + 0.04 - h - 0.0042 * n * stufe(el, 5, 40), (g - el) * 0.0042, 0.006)
    F.plus(fn, MITTE - RAD - 0.045, MITTE + RAD + 0.045, 0, HAAR)
    return fertig(F, 3600, 0.0055)


def locken(name, gross=False):
    z = Zufall(21 if gross else 17); F = Feld()
    kappe(F, 0.045 if gross else 0.03, 0.01)
    n = 62 if gross else 56; gold = math.pi * (3 - math.sqrt(5))
    for i in range(int(n * 1.9)):
        y = 1 - (i + 0.5) / (n * 1.9) * 2; r = math.sqrt(1 - y * y); a = i * gold
        x, zz = math.sin(a) * r, math.cos(a) * r
        az, el = math.degrees(math.atan2(x, zz)), math.degrees(math.asin(y))
        if el < np.interp(abs(az), *LINIE) - (3 if abs(az) < 60 else 10 if gross else 4): continue
        h = (0.055 + 0.03 * stufe(np.array(el), -10, 60)) if gross else 0.03 + 0.016 * stufe(np.array(el), 0, 60)
        c = auf(x, y, zz, float(h) + z(-0.008, 0.008)); rr = z(0.046, 0.06) if gross else z(0.037, 0.05)
        # Locke: runde Kugel mit eingedrehter Rille
        t1 = np.cross([x, y, zz], v(z(-1, 1), z(-1, 1), z(-1, 1))); t1 /= np.linalg.norm(t1); t2 = np.cross([x, y, zz], t1); ph = z(0, 6); sg = 1 if z(-1, 1) > 0 else -1
        def locke(P, c=c, t1=t1, t2=t2, rr=rr, ph=ph, sg=sg):
            Q = P - c; r = np.linalg.norm(Q, axis=1); a, b = Q @ t1, Q @ t2
            return r - rr + 0.1 * rr * np.cos(np.arctan2(b, a) * 2 * sg + np.hypot(a, b) / rr * 5.5 + ph)
        F.plus(locke, c - rr * 1.1, c + rr * 1.1, 0.006, tonwert(z, 0.45))
    return fertig(F, 4800 if gross else 4400, 0.0055)


def irokese(name):
    z = Zufall(9); F = Feld()
    L = ([0, 20, 40, 60, 70, 76, 84, 88, 108, 118, 135, 180], [47, 46, 42, 25, 8, -8, -8, 10, 8, -14, -40, -50])
    kappe(F, 0.008, 0.0035, L, ton=HAAR + 0.0)
    for i in range(13):
        phi = 52 + i * 12.5                                # von der Stirn über den Scheitel in den Nacken
        hoch = 0.135 * math.sin(math.pi * min(1, (i + 2.2) / 14)) ** 0.7 + 0.02
        for s in (-1, 0, 1):
            a = v(0, math.sin(math.radians(phi)), math.cos(math.radians(phi)))
            hinten = v(0, 0.35 * math.cos(math.radians(phi)), -math.sin(math.radians(phi)) * 0.55 - 0.2)
            d0 = a + v(s * 0.16, 0, 0)
            p0 = auf(*d0, 0.0); p1 = auf(*(a + v(s * 0.1, 0, 0)), hoch * 0.5) + hinten * 0.018; p2 = auf(*(a + v(s * 0.05 + z(-0.05, 0.05), 0, 0)), hoch * z(0.9, 1.12)) + hinten * 0.055
            F.straehne([[*p0, 0.034], [*p1, 0.027], [*p2, 0.006]], 7, 0.008, tonwert(z, 0.7))
    return fertig(F, 3000)


def glatze(name):
    """Kurz geschorener Kranz an den Seiten und hinten."""
    F = Feld(); L = ([0, 58, 60, 70, 76, 84, 88, 108, 118, 135, 180], [100, 100, 30, 8, -8, -8, 10, 8, -14, -44, -52])
    def fn(P):
        az, el = winkel(P); a = np.abs(az); g = np.interp(a, *L); ob = np.interp(a, [58, 70, 100, 180], [30, 26, 22, 14])
        kante = np.maximum(np.maximum(g - el, el - ob), 62 - a) * 0.0042
        return smax(sdf.ellipsoid(P, MITTE, RAD + 0.007) , kante, 0.01)
    F.plus(fn, MITTE - RAD - 0.02, MITTE + RAD + 0.02, 0, HAAR)
    return fertig(F, 1300)


# ---------- Lange Haare ----------

def _lang(pony, glattheit, seed):
    z = Zufall(seed); F = Feld(); kappe(F, 0.022, 0.007)
    sch = -0.0 if pony else -0.28                            # Lage des Scheitels
    for s in (-1, 1):
        for i in range(10):                                 # vom Scheitel über die Seiten nach unten, hinten länger
            u = i / 9                                       # 0 vorn … 1 hinten
            zz = 0.55 - 1.35 * u
            start = v(sch + s * 0.03, 1, zz * 0.95)
            seite = v(s * (0.98 - 0.35 * u * u), 0.32, 0.42 - 1.15 * u)
            w = z(-0.012, 0.012); welle = 0.016 * (1 - glattheit)
            x1 = s * (0.262 - 0.13 * u ** 1.6); z1 = 0.085 - 0.30 * u ** 0.8
            yl = 0.02 - 0.23 * stufe(np.array(u), 0.05, 0.6)
            p = [(*start, 0.014, 0.024), (*((start + seite) / 2 + v(s * 0.05, 0.12, 0)), 0.034, 0.036), (*seite, 0.036, 0.038),
                 (x1 * 1.12, 0.19, z1 - 0.005, None, 0.04), (x1 * 1.1 + w, 0.09, z1 + welle, None, 0.041), (x1 * 1.04 - w, 0.5 * (0.09 + yl), z1 - welle, None, 0.037), (x1 * 0.98 + s * 0.012, yl, z1 + 0.012, None, 0.010)]
            strang(F, p, 16, ton=tonwert(z, 0.42), k=0.009)
    for i in range(6):                                     # Nackenmitte
        x = (i / 5 - 0.5) * 0.2
        strang(F, [(x * 1.5, 1, -0.55, 0.02, 0.03), (x * 3, 0.35, -1, 0.05, 0.042), (x * 1.2, 0.18, -0.262, None, 0.043), (x * 1.15, 0.02, -0.245, None, 0.04), (x, -0.13, -0.225, None, 0.034), (x * 0.95, -0.235 + z(-0.02, 0.02), -0.215, None, 0.009)], 14, ton=tonwert(z, 0.42), k=0.009)
    if pony:
        for i in range(8):
            u = i / 7 - 0.5; zug(F, (u * 50, 78), (u * 108, 33 + 26 * abs(u) ** 2), (0.022, 0.036, 0.013), (0.026, 0.032, 0.025), 9, ton=tonwert(z, 0.35), spitze=0.7)
    else:                                                   # Stirnsträhnen zu beiden Seiten des Scheitels
        for s, n in ((1, 6), (-1, 3)):
            for i in range(n):
                u = i / max(1, n - 1)
                strang(F, [(sch, 0.93 - 0.06 * u, 0.62 - 0.3 * u, 0.014, 0.024), (sch + s * (0.38 + 0.2 * (s > 0)), 0.78 - 0.14 * u, 0.74 - 0.3 * u, 0.04, 0.036), (s * 0.86, 0.36 - 0.1 * u, 0.62 - 0.25 * u, 0.034, 0.032), (s * 0.99, -0.06, 0.42 - 0.12 * u, 0.026, 0.014)], 11, ton=tonwert(z, 0.42))
    return F


def lang(name): return fertig(_lang(False, 0.2, 31), 5200, 0.007)
def lang_pony(name): return fertig(_lang(True, 0.95, 33), 5000, 0.007)


def bob(name):
    """Kinnlanger Bob mit eingedrehten Spitzen."""
    z = Zufall(37); F = Feld(); kappe(F, 0.024, 0.007)
    for s in (-1, 1):
        for i in range(11):
            u = i / 10; start = v(0.22 + s * 0.02, 1, 0.55 - 1.4 * u); seite = v(s * (1 - 0.45 * u * u), 0.25, 0.5 - 1.35 * u)
            x1, z1 = s * (0.272 - 0.17 * u ** 1.7), 0.1 - 0.36 * u ** 0.85
            strang(F, [(*start, 0.014, 0.024), (*((start + seite) / 2 + v(s * 0.05, 0.14, 0)), 0.036, 0.037), (*seite, 0.042, 0.041), (x1 * 1.12, 0.16, z1, None, 0.045), (x1 * 1.08, 0.085, z1, None, 0.042), (x1 * 0.93, 0.045 - 0.02 * u, z1 * 0.93, None, 0.014)], 14, ton=tonwert(z, 0.42), k=0.009)
    for i in range(7):
        u = i / 6; strang(F, [(0.24, 0.95, 0.5 - 0.1 * u, 0.016, 0.024), (-0.2 - 0.1 * u, 0.86 - 0.1 * u, 0.7, 0.044, 0.036), (-0.72, 0.5 - 0.14 * u, 0.72 - 0.12 * u, 0.034, 0.032), (-0.95, 0.1, 0.5 - 0.1 * u, 0.028, 0.014)], 11, ton=tonwert(z, 0.42))
    for i in range(4):
        u = i / 3; strang(F, [(0.26, 0.95, 0.5 - 0.1 * u, 0.016, 0.024), (0.6, 0.7 - 0.05 * u, 0.68 - 0.1 * u, 0.034, 0.032), (0.93, 0.18, 0.5 - 0.1 * u, 0.028, 0.014)], 9, ton=tonwert(z, 0.42))
    for i in range(5):                                      # Nacken schließen
        x = (i / 4 - 0.5) * 0.2
        strang(F, [(x * 1.6 + 0.05, 1, -0.5, 0.02, 0.03), (x * 3.2, 0.4, -1, 0.05, 0.044), (x * 1.3, 0.17, -0.27, None, 0.046), (x * 1.2, 0.08, -0.262, None, 0.042), (x * 1.05, 0.02, -0.225, None, 0.014)], 12, ton=tonwert(z, 0.42), k=0.009)
    return fertig(F, 4200, 0.007)


# ---------- Zusammengebundene Haare ----------

def gebunden(F, z, knoten, ansatz=LINIE, seitlich=None, n=26, volumen=0.026, stirn=True):
    """Alle Haare laufen vom Ansatz zum Knoten (Richtung). seitlich: Scheitel-Lage, dann fallen die Stirnhaare zur Seite."""
    kappe(F, volumen * 0.75, 0.006, ansatz)
    Kn = v(*knoten); Kn /= np.linalg.norm(Kn)
    kaz, kel = math.degrees(math.atan2(Kn[0], Kn[2])), math.degrees(math.asin(Kn[1]))
    for i in range(n):
        az = -180 + (i + 0.5) * 360 / n
        g = np.interp(abs(az), *ansatz)
        if 84 < abs(az) < 104: g += 3
        zug(F, (az, g + 1.5), (kaz, kel), (0.006, volumen + 0.008, volumen), (0.02, 0.034, 0.02), 11, ton=tonwert(z, 0.36), biegung=z(-0.03, 0.03), spitze=1, k=0.006)


def ringband(F, c, R, r, dreh, ton=BAND): F.ring(c, R, r, 0.0, dreh, ton=ton)


def zopfstrang(F, z, pts, dick, umdreh=5):
    """Geflochtener Zopf: drei Strähnen, die umeinander laufen."""
    q = kurve(pts, 60); L = len(q)
    for s in range(3):
        bahn = []
        for i in range(L):
            u = i / (L - 1); w = u * umdreh * math.tau + s * math.tau / 3
            tang = q[min(i + 1, L - 1)] - q[max(i - 1, 0)]; tang /= np.linalg.norm(tang)
            a = np.cross(tang, v(1, 0, 0)); a = a / max(np.linalg.norm(a), 1e-6) if np.linalg.norm(a) > 0.2 else v(0, 0, 1); b = np.cross(tang, a)
            d = dick * (1.0 - 0.35 * u)
            bahn.append([*(q[i] + b * math.cos(w) * d * 0.72 + a * math.sin(2 * w) * d * 0.34), d * 0.62])
        F.straehne(bahn, 60, 0.003, HAAR + (0.05, 0.22, 0.4)[s])


def pony_seite(F, z, n=5):
    for i in range(n):
        u = i / (n - 1)
        strang(F, [(-0.3, 0.9 - 0.02 * u, 0.62 - 0.16 * u, 0.02, 0.024), (0.12, 0.84 - 0.04 * u, 0.84 - 0.1 * u, 0.042, 0.036), (0.6, 0.6 - 0.08 * u, 0.8 - 0.12 * u, 0.034, 0.033), (0.92, 0.14 - 0.05 * u, 0.58 - 0.1 * u, 0.022, 0.011)], 11, ton=tonwert(z, 0.42))
    for i in range(3):
        u = i / 2; strang(F, [(-0.32, 0.9, 0.6 - 0.2 * u, 0.018, 0.022), (-0.64, 0.66, 0.66 - 0.15 * u, 0.032, 0.03), (-0.92, 0.12, 0.55 - 0.1 * u, 0.02, 0.01)], 9, ton=tonwert(z, 0.42))


def zopf(name):
    """Geflochtener Zopf im Nacken, vorn seitlicher Pony."""
    z = Zufall(41); F = Feld(); gebunden(F, z, (0, -0.02, -1)); pony_seite(F, z)
    c = auf(0, -0.02, -1, 0.03); F.kugel(c, 0.05, 0.01, HAAR)
    zopfstrang(F, z, [c + v(0, -0.02, -0.012), v(0, 0.13, -0.345), v(0, 0.0, -0.33), v(0, -0.13, -0.285), v(0, -0.24, -0.255)], 0.05, 3.1)
    F.straehne([[0, -0.245, -0.253, 0.03], [0, -0.29, -0.25, 0.034], [0, -0.345, -0.255, 0.006]], 6, 0.004, HAAR + 0.3)
    def extra(t):
        G = Feld(); ringband(G, c + v(0, -0.028, -0.015), 0.046, 0.013, (22, 0, 0)); ringband(G, (0, -0.243, -0.254), 0.027, 0.011, (6, 0, 0)); t.netz(G, 260, "haarband", 0.005)
    return fertig(F, 4000, 0.0065, extra=extra)


def zopf_seite(name):
    """Dicker Flechtzopf, der über die linke Schulter nach vorn fällt."""
    z = Zufall(43); F = Feld(); gebunden(F, z, (0.62, -0.42, -0.62)); pony_seite(F, z)
    c = auf(0.62, -0.42, -0.62, 0.03); F.kugel(c, 0.05, 0.01, HAAR)
    zopfstrang(F, z, [c + v(0.01, -0.012, 0.0), v(0.215, 0.075, -0.13), v(0.225, -0.0, 0.0), v(0.185, -0.07, 0.13), v(0.16, -0.2, 0.19), v(0.15, -0.31, 0.2)], 0.046, 3.5)
    F.straehne([[0.15, -0.31, 0.2, 0.028], [0.148, -0.35, 0.202, 0.032], [0.145, -0.4, 0.2, 0.005]], 6, 0.004, HAAR + 0.3)
    def extra(t):
        G = Feld(); ringband(G, (0.15, -0.31, 0.2), 0.026, 0.011, (0, 0, 0)); t.netz(G, 150, "haarband", 0.005)
    return fertig(F, 4000, 0.0065, extra=extra)


def pferdeschwanz(name):
    """Hoher, schwungvoller Pferdeschwanz."""
    z = Zufall(47); F = Feld(); gebunden(F, z, (0, 0.62, -0.78), volumen=0.024); pony_seite(F, z, 4)
    c = auf(0, 0.62, -0.78, 0.045); F.kugel(auf(0, 0.62, -0.78, 0.02), 0.045, 0.012, HAAR)
    for i in range(11):
        a = i / 11 * math.tau; r = 0.03 if i else 0
        q = v(math.cos(a) * r, math.sin(a) * r * 0.6, math.sin(a) * r * 0.6)
        F.straehne([[*(c + q * 0.7), 0.026], [*(v(0, 0.5, -0.33) + q * 1.7), 0.036], [*(v(0, 0.39, -0.405) + q * 2.1), 0.038], [*(v(0.01, 0.23, -0.41) + q * 2.0), 0.034], [*(v(0.02, 0.1, -0.375) + q * 1.4), 0.026], [*(v(0.012, 0.02 + z(-0.03, 0.03), -0.39) + q * 0.7), 0.006]], 13, 0.007, tonwert(z, 0.5))
    def extra(t):
        G = Feld(); ringband(G, c + v(0, -0.004, 0.006), 0.044, 0.014, (52, 0, 0)); t.netz(G, 170, "haarband", 0.005)
    return fertig(F, 4000, 0.0065, extra=extra)


def _dutt(F, z, c, R, n=9):
    """Knoten aus eingedrehten Strähnen."""
    F.kugel(c, R * 0.72, 0.01, HAAR)
    up = c - MITTE; up /= np.linalg.norm(up); a = np.cross(up, v(1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(up, a)
    for i in range(n):
        w0 = i / n * math.tau; p = []
        for j in range(8):
            u = j / 7; w = w0 + u * 2.6; e = -0.9 + u * 2.35
            p.append([*(c + (a * math.cos(w) + b * math.sin(w)) * math.cos(e) * R * 0.78 + up * math.sin(e) * R * 0.72), R * (0.3 - 0.1 * abs(u - 0.45))])
        F.straehne(p, 12, 0.004, tonwert(z, 0.42))


def dutt(name):
    """Eleganter Knoten am Hinterkopf, Haare streng zurück, zwei lose Strähnen."""
    z = Zufall(51); F = Feld(); gebunden(F, z, (0, 0.5, -0.87), n=30)
    _dutt(F, z, auf(0, 0.5, -0.87, 0.075), 0.098)
    for s in (-1, 1): strang(F, [(s * 0.8, 0.36, 0.6, 0.01, 0.014), (s * 0.95, 0.05, 0.5, 0.02, 0.017), (s * 0.255, 0.17, 0.115, None, 0.013), (s * 0.24, 0.11, 0.125, None, 0.004)], 9, ton=HAAR + 0.3)
    def extra(t):
        G = Feld(); p = auf(0, 0.5, -0.87, 0.018); ringband(G, p, 0.075, 0.012, (60, 0, 0)); t.netz(G, 200, "haarband", 0.005)
    return fertig(F, 3900, 0.0065, extra=extra)


def dutt_locker(name):
    """Hoch gestecktes, lockeres Haar mit herausfallenden Strähnen und Haarnadel."""
    z = Zufall(53); F = Feld(); gebunden(F, z, (0, 0.86, -0.5), volumen=0.034, n=26)
    c = auf(0, 0.86, -0.5, 0.075); _dutt(F, z, c, 0.112, 11)
    for i in range(8):
        a = i / 8 * math.tau; d = v(math.cos(a), 0.55, math.sin(a) - 0.2)
        F.straehne([[*(c + d * 0.055), 0.015], [*(c + d * 0.1 + v(0, 0.01, 0)), 0.013], [*(c + d * 0.135 + v(0, -0.012, 0)), 0.003]], 6, 0.004, tonwert(z, 0.6))
    for s in (-1, 1):
        strang(F, [(s * 0.72, 0.5, 0.62, 0.012, 0.018), (s * 0.94, 0.14, 0.55, 0.03, 0.02), (s * 0.272, 0.16, 0.115, None, 0.017), (s * 0.25, 0.085, 0.12, None, 0.004)], 10, ton=HAAR + 0.35)
    for i in range(4):
        u = i / 3; strang(F, [(0.1, 0.95, 0.4, 0.02, 0.022), (-0.25 - 0.1 * u, 0.8 - 0.05 * u, 0.76, 0.044, 0.03), (-0.7 - 0.06 * u, 0.42 - 0.1 * u, 0.72 - 0.1 * u, 0.024, 0.01)], 9, ton=tonwert(z, 0.4))
    def extra(t):
        G = Feld(); G.kegel(c + v(-0.15, 0.05, 0.04), c + v(0.15, -0.03, 0.03), 0.0075, 0.005); G.kugel(c + v(-0.155, 0.052, 0.04), 0.016, 0.004); t.netz(G, 200, "haarband", 0.005)
    return fertig(F, 4200, 0.0065, extra=extra)


def dutt_pony(name):
    """Hoher Dutt mit geradem Pony."""
    z = Zufall(57); F = Feld(); gebunden(F, z, (0, 0.93, -0.37), n=30)
    _dutt(F, z, auf(0, 0.93, -0.37, 0.07), 0.1)
    for i in range(9):
        u = i / 8 - 0.5; zug(F, (u * 60, 76), (u * 112, 31 + 12 * abs(2 * u) ** 2.5), (0.03, 0.036, 0.014), (0.026, 0.031, 0.026), 9, ton=tonwert(z, 0.28), spitze=0.75)
    for s in (-1, 1): strang(F, [(s * 0.84, 0.4, 0.55, 0.016, 0.02), (s * 0.97, 0.02, 0.4, 0.022, 0.026), (s * 0.262, 0.15, 0.09, None, 0.024), (s * 0.25, 0.07, 0.092, None, 0.012)], 9, ton=HAAR + 0.15)
    def extra(t):
        G = Feld(); ringband(G, auf(0, 0.93, -0.37, 0.02), 0.07, 0.013, (22, 0, 0)); t.netz(G, 200, "haarband", 0.005)
    return fertig(F, 4000, 0.0065, extra=extra)


def zwei_puffs(name):
    """Zwei hochgebundene Kraushaar-Puffs."""
    F = Feld(); z = Zufall(59)
    def fn(P):
        az, el = winkel(P); g = np.interp(np.abs(az), *LINIE)
        sch = 0.006 * np.exp(-(P[:, 0] / 0.006) ** 2)
        rippe = 0.0035 * np.sin(np.arctan2(P[:, 1] - 0.44, P[:, 2] + 0.05) * 16)
        return smax(sdf.ellipsoid(P, MITTE, RAD + 0.02) + 0.004 + sch - rippe * stufe(el, 0, 30), (g - el) * 0.0042, 0.008)
    F.plus(fn, MITTE - RAD - 0.03, MITTE + RAD + 0.03, 0, HAAR)
    for s in (-1, 1):
        c = auf(s * 0.78, 0.66, -0.3, 0.085)
        def puff(P, c=c):
            Q = P - c; n = np.sin(Q[:, 0] * 130 + 1) * np.sin(Q[:, 1] * 125) * np.sin(Q[:, 2] * 128 + 2)
            return np.linalg.norm(Q / v(1, 0.95, 1), axis=1) - 0.115 - 0.0055 * n
        F.plus(puff, c - 0.135, c + 0.135, 0.01, HAAR + 0.15)
    for i in range(5):
        a = (i - 2) * 14; p = auf(*az_dir(a, 43), 0.012)
        F.straehne([[*(p + v(0.008 * math.cos(w), 0.008 * math.sin(w), 0.003 * w)), 0.006] for w in np.linspace(0, 5.5, 8)], 10, 0.002, HAAR + 0.2)
    def extra(t):
        G = Feld()
        for s in (-1, 1): 
            q = auf(s * 0.78, 0.66, -0.3, 0.012); ringband(G, q, 0.052, 0.013, (-16, 0, -s * 48))
        t.netz(G, 300, "haarband", 0.005)
    return fertig(F, 4300, 0.006, extra=extra)


# ---------- Bärte ----------

G_ = kopf_feld("m1", ohren=False, hals=False, tiefe=False)


def _bartflaeche(P):
    """Fläche des Bartwuchses: Kiefer, Kinn, Oberlippe; Mund bleibt frei (Abstand < 0 = innen, ungefähr in Metern)."""
    x, y = np.abs(P[:, 0]), P[:, 1]
    wange = 0.098 + np.interp(x, [0, 0.06, 0.11, 0.17, 0.215, 0.25], [0.062, 0.052, 0.018, 0.055, 0.12, 0.15])
    d = np.maximum(y - wange, -0.03 - y)
    d = np.maximum(d, -P[:, 2] - 0.012)
    mund = np.hypot(x / 0.068, (y - 0.112) / 0.03) - 1
    return np.maximum(d, -mund * 0.03)


def bart_kurz(name):
    """Gepflegter kurzer Vollbart."""
    F = Feld()
    def fn(P):
        kl = 0.0035 * np.sin(P[:, 0] * 190 + np.sin(P[:, 1] * 60)) * np.sin(P[:, 1] * 75 + 1)
        dick = 0.013 + 0.014 * stupf(P)
        return smax(G_(P) - dick - kl, _bartflaeche(P), 0.012)
    F.plus(fn, (-0.25, -0.06, -0.03), (0.25, 0.27, 0.27), 0, BART)
    schnurr(F, 0.012, 0.04)
    return bart_fertig(F, 1900)


def stupf(P): return np.exp(-((P[:, 0] / 0.09) ** 2 + ((P[:, 1] - 0.03) / 0.06) ** 2))


def schnurr(F, dick=0.018, tief=0.05, breit=0.085, hoch=0.0):
    for s in (-1, 1):
        for i, (dy, r) in enumerate(((0.0, 1.0), (0.013, 0.8))):
            q = []
            for x, y, rr in ((0.004, 0.152 + dy * 0.6, 0.8), (0.03, 0.149 + dy, 1.0), (0.06, 0.128 + dy * 0.7, 0.8), (breit, 0.128 - tief + 0.02 + hoch, 0.18)):
                p = v(s * x, y, 0.22)
                for _ in range(5): p[2] -= G_(p[None])[0] * 0.9
                p[2] += dick * 0.55; q.append([*p, dick * rr * r])
            F.straehne(q, 9, 0.005, BART + 0.15 + 0.2 * i)


def bart_fertig(F, ziel, extra=None, zelle=0.006):
    import figuren as B
    t = B.Teil("kopf"); beide = lambda P: np.minimum(F(P), G_(P) + 0.004)
    t.netz(F, ziel, "bart", zelle, schatten=beide, rot="ton", kraft=1.1)
    if extra: extra(t)
    return t


def bart_voll(name, lang=0.0, spitz=False):
    """Vollbart aus Strähnen, die über das Kinn fallen."""
    z = Zufall(61); F = Feld()
    F.plus(lambda P: smax(G_(P) - 0.016, _bartflaeche(P), 0.012), (-0.25, -0.06, -0.03), (0.25, 0.27, 0.27), 0, BART)
    for reihe in range(3):
        n = (13, 11, 7)[reihe]
        for i in range(n):
            u = (i / (n - 1) - 0.5) * 2; x = u * (0.215 - 0.04 * reihe)
            y0 = 0.17 * abs(u) ** 2.2 + 0.055 - 0.03 * reihe + (0.02 if abs(u) > 0.8 else 0)
            p = v(x, y0, 0.24 * math.sqrt(max(0.02, 1 - u * u * 0.98)))
            for _ in range(6):
                g = sdf.gradient(G_, p[None])[0]; p = p - g * G_(p[None])[0]
            g = sdf.gradient(G_, p[None])[0]
            lae = (0.05 + 0.035 * (1 - abs(u)) + lang * (1 - 0.75 * u * u)) * z(0.9, 1.12)
            r = 0.031 - 0.007 * abs(u)
            ziel = v(x * (0.72 if not spitz else 0.45), p[1] - lae, p[2] * 0.93 + 0.012)
            F.straehne([[*(p + g * 0.004 + v(0, 0.02, 0)), r * 0.6], [*(p + g * 0.018 - v(0, lae * 0.3, 0)), r], [*(0.5 * (p + g * 0.012) + 0.5 * ziel + v(0, -0.01, 0.006)), r * 0.85], [*ziel, 0.006]], 9, 0.007, tonwert(z, 0.45, BART))
    schnurr(F, 0.017, 0.055, 0.095)
    return F


def voll(name): return bart_fertig(bart_voll(name), 3000)
def bart_lang(name): return bart_fertig(bart_voll(name, 0.16, True), 3300)


def bart_zoepfe(name):
    """Vollbart mit zwei geflochtenen Zöpfen und Metallringen."""
    F = bart_voll(name); z = Zufall(67); Z = []
    for s in (-1, 1):
        zopfstrang(F, z, [v(s * 0.05, 0.0, 0.2), v(s * 0.062, -0.06, 0.225), v(s * 0.066, -0.13, 0.232), v(s * 0.066, -0.2, 0.232)], 0.03, 2.1)
        F.straehne([[s * 0.066, -0.2, 0.232, 0.017], [s * 0.067, -0.225, 0.233, 0.02], [s * 0.067, -0.258, 0.234, 0.004]], 5, 0.003, BART + 0.3)
    def extra(t):
        G = Feld()
        for s in (-1, 1):
            G.zyl((s * 0.061, -0.05, 0.221), (s * 0.064, -0.082, 0.227), 0.034, rund=0.006); G.zyl((s * 0.066, -0.19, 0.232), (s * 0.066, -0.207, 0.232), 0.024, rund=0.005)
        t.netz(G, 420, "metall", 0.005)
    return bart_fertig(F, 3800, extra)


def bart_schnauzer(name):
    """Buschiger Schnauzer mit Kinnbart."""
    F = Feld(); schnurr(F, 0.022, 0.03, 0.1, 0.02); z = Zufall(71)
    for i in range(7):
        u = (i / 6 - 0.5) * 2; x = u * 0.045; p = v(x, 0.055, 0.24)
        for _ in range(6): p[2] -= G_(p[None])[0]
        F.straehne([[*p, 0.017], [x * 0.95, 0.02, p[2] + 0.014, 0.021], [x * 0.4, -0.035 - 0.02 * (1 - abs(u)), p[2] + 0.006, 0.005]], 7, 0.006, tonwert(z, 0.45, BART))
    return bart_fertig(F, 1700)


def eintragen(B):
    for n, f in dict(kurz=kurz, scheitel=scheitel, wuschel=wuschel, zurueck=zurueck, kraus=kraus, locken=locken, afro=lambda n: locken(n, True), irokese=irokese, glatze=glatze,
                     lang=lang, lang_pony=lang_pony, bob=bob, zopf=zopf, zopf_seite=zopf_seite, pferdeschwanz=pferdeschwanz, dutt=dutt, dutt_locker=dutt_locker, dutt_pony=dutt_pony, puffs=zwei_puffs).items():
        B.TEILE["haar_" + n] = f
    for n, f in dict(kurz=bart_kurz, voll=voll, lang=bart_lang, zoepfe=bart_zoepfe, schnauzer=bart_schnauzer).items(): B.TEILE["bart_" + n] = f
