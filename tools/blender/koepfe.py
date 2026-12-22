"""Köpfe, Münder und Alien-Merkmale. Koordinaten: Kopfgelenk = Ursprung, Schädelmitte bei y = 0.25."""
import numpy as np
import sdf
from sdf import Feld, v, stufe, smin, smax

AUGE = (0.092, 0.262, 0.176)     # Mitte des rechten Augapfels (auch im Spiel: figuren.js)
AUGE_R = 0.066

# Kopfformen: k Kieferbreite, ky Kinnlänge, kz Kinn vor, w Wangen, n Nase (Breite, Länge, Höhe), o Ohrgröße, f Falten, h Halsdicke, b Brauenwulst
FORMEN = {
    "w1": dict(k=0.90, ky=0.00, kz=0.00, w=0.9, n=(0.86, 0.95, 0), o=0.92, f=0, h=0.070, b=0.4),   # oval
    "w2": dict(k=0.80, ky=-0.012, kz=0.006, w=1.25, n=(0.78, 1.05, 0.004), o=0.9, f=0, h=0.066, b=0.4), # schmal, hohe Wangen
    "w3": dict(k=1.04, ky=0.014, kz=0.0, w=1.15, n=(1.08, 0.86, -0.002), o=0.95, f=0, h=0.072, b=0.3),  # rund, Stupsnase
    "w4": dict(k=0.90, ky=-0.004, kz=0.0, w=0.95, n=(0.9, 1.08, 0), o=0.95, f=1, h=0.068, b=0.5),   # älter
    "m1": dict(k=1.12, ky=-0.012, kz=0.012, w=0.8, n=(1.0, 1.08, 0), o=1.05, f=0, h=0.086, b=1.0),  # kantig
    "m2": dict(k=0.92, ky=-0.022, kz=0.01, w=0.85, n=(0.98, 1.3, 0.002), o=1.12, f=0, h=0.078, b=0.8),  # schmal, lange Nase
    "m3": dict(k=1.2, ky=0.0, kz=0.004, w=1.15, n=(1.32, 1.0, -0.002), o=1.0, f=0, h=0.092, b=0.8), # breit
    "m4": dict(k=1.05, ky=-0.006, kz=0.004, w=1.05, n=(1.18, 1.18, -0.002), o=1.15, f=1, h=0.08, b=1.0), # älter, Knollennase
}


def schaedel(f):
    """Grundform ohne Nase, Ohren, Augen – auch Unterlage für Haare, Bärte und Mund."""
    F = Feld()
    F.ell((0, 0.29, -0.018), (0.243, 0.243, 0.248))
    F.ell((0, 0.142 + f["ky"] * 0.5, 0.026), (0.206 * f["k"], 0.158 - f["ky"] * 0.5, 0.192), k=0.11)
    return F


def spiegel(fn):
    """Feld nur für x ≥ 0 beschreiben, die andere Seite entsteht durch Spiegeln."""
    return lambda P: fn(np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]]))


class Halb(Feld):
    """Feld, das in x gespiegelt ist: Alle Formen werden für x ≥ 0 angegeben."""
    def __call__(self, P, mit_ton=False):
        return super().__call__(np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]]), mit_ton)
    def fertig(self):
        self.lo[0] = min(self.lo[0], -self.hi[0]); return self


def kopf_feld(form, ohren=True, hals=True, tiefe=True):
    f = FORMEN[form]; F = Halb()
    F.schritte += schaedel(f).schritte; F.lo, F.hi = v(-0.25, -0.03, -0.27), v(0.25, 0.535, 0.24)
    w = f["w"]
    F.ell((0.118, 0.168, 0.128), (0.075, 0.062, 0.07), k=0.06) if w > 1.1 else F.ell((0.11, 0.165, 0.125), (0.07, 0.06, 0.066), k=0.07)
    F.ell((0, 0.028 + f["ky"], 0.142 + f["kz"]), (0.062 * f["k"], 0.042, 0.048), k=0.09)                        # Kinn
    F.kegel((0.035, 0.352, 0.202), (0.135, 0.345, 0.165), 0.016 + 0.008 * f["b"], 0.012 + 0.006 * f["b"], k=0.05)    # Brauenwulst
    ax, ay, az = AUGE
    F.minus(lambda P: sdf.ellipsoid(P, (ax + 0.002, ay - 0.002, az + 0.062), (0.066, 0.064, 0.042)), k=0.045)    # Augenhöhle
    # Lider: Schale um den Augapfel mit ovaler Öffnung
    aug = v(1.0, 1.1, 1.0)
    F.plus(lambda P: sdf.ellipsoid(P, AUGE, AUGE_R * aug + 0.0035), v(*AUGE) - 0.085, v(*AUGE) + 0.085, k=0.03)
    if f["f"]:   # Tränensäcke und Lachfalten
        F.verformen(lambda P, d: d + 0.0045 * np.exp(-((np.hypot((P[:, 0] - ax) / 1.25, P[:, 1] - ay + 0.0) - 0.083) / 0.0055) ** 2) * stufe(ay - P[:, 1], 0.01, 0.04) * (P[:, 2] > 0.05))
    n = f["n"]; nb, nl, nh = n
    zn = 0.262 + 0.03 * nl
    F.kegel((0, 0.285, 0.222), (0, 0.205 + nh, zn - 0.012), 0.014 * nb, 0.028 * nb, k=0.03)                           # Nasenrücken
    F.ell((0, 0.196 + nh, zn - 0.008), (0.04 * nb, 0.034, 0.036), k=0.014)
    F.ell((0.03 * nb, 0.188 + nh, zn - 0.032), (0.02 * nb, 0.02, 0.026), k=0.012)                                      # Nasenflügel
    F.minus(lambda P: sdf.ellipsoid(P, (0.015 * nb, 0.168 + nh, zn - 0.016), (0.0085 * nb, 0.009, 0.012)), k=0.006)  # Nasenlöcher
    # Öffnung der Lider: danach, damit die Nase sie nicht füllt
    F.minus(lambda P: np.maximum(np.hypot(P[:, 0] - ax, (P[:, 1] - ay) / 0.97) - 0.054, az + 0.015 - P[:, 2]), v(*AUGE) - 0.08, v(*AUGE) + 0.09, k=0.0)
    if tiefe:    # Oberlippenrinne und Mundfalten
        F.verformen(lambda P, d: d + 0.003 * np.exp(-(P[:, 0] / 0.008) ** 2) * stufe(P[:, 1], 0.128, 0.14) * (1 - stufe(P[:, 1], 0.16, 0.172)) * (P[:, 2] > 0.1))
        if f["f"]:
            def lach(P, d):
                bx = 0.052 + (0.185 - P[:, 1]) * 0.42
                return d + 0.0055 * np.exp(-((P[:, 0] - bx) / 0.006) ** 2) * stufe(P[:, 1], 0.07, 0.1) * (1 - stufe(P[:, 1], 0.17, 0.19)) * (P[:, 2] > 0.1)
            F.verformen(lach)
            def stirn(P, d):
                s = sum(np.exp(-((P[:, 1] - y - 0.012 * np.cos(P[:, 0] * 18)) / 0.005) ** 2) for y in (0.405, 0.435))
                return d + 0.0035 * s * (1 - stufe(P[:, 0], 0.07, 0.11)) * (P[:, 2] > 0.1)
            F.verformen(stirn)
    if ohren:
        o = f["o"]; c = v(0.247, 0.232, -0.02)
        D = (0, -22, -10)
        F.ell(c, (0.02 * o, 0.062 * o, 0.043 * o), k=0.02, dreh=D)
        F.minus(lambda P: sdf.ellipsoid(P, c + v(0.019, 0.004, 0.012) * o, (0.017 * o, 0.043 * o, 0.027 * o), D), k=0.008)
        F.ell(c + v(0.012, -0.012, 0.018) * o, (0.01 * o, 0.016 * o, 0.012 * o), k=0.01)                                # Tragus
        F.ell(c + v(-0.002, -0.052, 0.012) * o, (0.014 * o, 0.02 * o, 0.017 * o), k=0.012)                             # Ohrläppchen
    if hals:
        F.kegel((0, 0.07, -0.025), (0, -0.125, -0.012), f["h"], f["h"] * 1.04, k=0.04)
        F.kegel((f["h"] * 0.95, 0.085, -0.04), (0.018, -0.105, 0.052), 0.013, 0.01, k=0.03)     # Halsmuskel
    F.hi[2] = max(F.hi[2], zn + 0.035); F.lo[1] = -0.17
    return F.fertig()


def roete(form):
    f = FORMEN[form]; zn = 0.262 + 0.03 * f["n"][1]
    def fn(P):
        x = np.abs(P[:, 0])
        g = lambda c, r: np.exp(-(((x - c[0]) / r[0]) ** 2 + ((P[:, 1] - c[1]) / r[1]) ** 2 + ((P[:, 2] - c[2]) / r[2]) ** 2))
        r = 0.5 * g((0.135, 0.165, 0.17), (0.055, 0.04, 0.09)) + 0.42 * g((0, 0.195, zn), (0.035, 0.03, 0.045)) + 0.5 * g((0.27, 0.225, 0.0), (0.03, 0.07, 0.06))
        return r + 0.18 * g((0, 0.03, 0.18), (0.05, 0.03, 0.05)) + 0.2 * g((0.092, 0.262, 0.24), (0.075, 0.075, 0.05))
    return fn


def kopf(name):
    import figuren as B
    form = name.split("_")[1]; F = kopf_feld(form)
    t = B.Teil("kopf", halb=True)
    # Gesicht, Nase und Ohren fein, Hinterkopf (unter den Haaren) grob
    def fein(P):
        g = 0.9 - 0.75 * stufe(P[:, 2], 0.02, 0.14) * stufe(P[:, 1], 0.05, 0.1) * (1 - 0.6 * stufe(P[:, 1], 0.36, 0.42))
        return np.where((np.abs(P[:, 0]) > 0.225) & (P[:, 1] < 0.32), 0.1, g)
    t.netz(F, 1850, "haut", 0.0045, rot=roete(form), fein=fein)
    return t


# ---------- Münder: liegen auf der Haut auf, eine Form je Ausdruck und ein offener zum Sprechen ----------

def mund(name):
    import figuren as B
    art = name.split("_")[1]
    # Mittelwert der Gesichter: Die Mundpartie ist bei allen Formen fast gleich
    G = kopf_feld("w1", ohren=False, hals=False, tiefe=False)
    ym = 0.118
    kur = {"froh": 0.024, "neugierig": 0.016, "mutig": 0.012, "ruhig": 0.0, "weise": 0.006, "offen": 0.012}[art]
    br = {"froh": 0.062, "neugierig": 0.05, "mutig": 0.052, "ruhig": 0.05, "weise": 0.052, "offen": 0.05}[art]
    schief = 0.16 if art == "mutig" else 0.0
    linie = lambda x: ym - kur * 0.35 + kur * (x / br) ** 2 + schief * x
    t = B.Teil("kopf")
    auf = 0.021 if art == "offen" else 0.0
    ol, ul = (0.0095, 0.0125)
    def lippen(P):
        x = P[:, 0]; u = np.clip(np.abs(x) / br, 0, 1); s = np.sqrt(np.maximum(1 - u ** 2.2, 0)); y = P[:, 1] - linie(x)
        oben = np.abs(y - (auf * 0.55 * s + ol * 0.5 * s)) - ol * 0.62 * s * (1 - 0.22 * np.exp(-(x / 0.008) ** 2))
        unten = np.abs(y + (auf * s + ul * 0.5 * s)) - ul * 0.62 * s
        e = np.maximum(np.minimum(oben, unten), np.abs(x) - br)
        d = G(P)
        # Lippen: gewölbte Kissen über der Haut
        return smax(d - 0.0085, e, 0.012)
    F = Feld().plus(lippen, (-0.07, 0.07, 0.12), (0.07, 0.16, 0.26))
    t.netz(F, 420, "lippe", 0.0026, kraft=0.6)
    def spalt(P):
        x = P[:, 0]; u = np.clip(np.abs(x) / br, 0, 1); s = np.sqrt(np.maximum(1 - u ** 2, 0)); y = P[:, 1] - linie(x)
        h = np.maximum(auf * s, 0.0021)
        e = np.maximum(np.abs(y + auf * 0.2 * s) - h, np.abs(x) - br * 1.05)
        return np.maximum(np.abs(G(P) - 0.0005) - 0.0032, e)
    F = Feld().plus(spalt, (-0.075, 0.07, 0.12), (0.075, 0.16, 0.26))
    t.netz(F, 160 if auf else 130, "mund", 0.002, kraft=0)
    if auf:
        def zahn(P):
            x = P[:, 0]; u = np.clip(np.abs(x) / br, 0, 1); s = np.sqrt(np.maximum(1 - u ** 2, 0)); y = P[:, 1] - linie(x)
            return smax(np.abs(G(P) - 0.001) - 0.0045, np.maximum(np.abs(y - auf * 0.45 * s) - 0.0065 * s, np.abs(x) - br * 0.72), 0.003)
        t.netz(Feld().plus(zahn, (-0.05, 0.1, 0.12), (0.05, 0.15, 0.26)), 90, "zahn", 0.002, kraft=0)
        F = Feld(); F.plus(lambda P: smax(np.abs(G(P) - 0.0005) - 0.0045, np.hypot(P[:, 0] / 1.7, P[:, 1] - 0.093) - 0.013, 0.004), (-0.04, 0.07, 0.12), (0.04, 0.12, 0.26))
        t.netz(F, 70, "rot", 0.0025, kraft=0)
    return t


def brauen(name):
    """Augenbrauen aus kurzen Haarbüscheln, liegen auf dem Brauenwulst."""
    import figuren as B
    art = name.split("_")[1]
    G = kopf_feld("w1", ohren=False, hals=False, tiefe=False)
    neig = {"froh": 0.10, "neugierig": 0.2, "mutig": -0.30, "ruhig": 0.02, "weise": 0.10}[art]
    y0 = {"froh": 0.363, "neugierig": 0.37, "mutig": 0.352, "ruhig": 0.357, "weise": 0.362}[art]
    F = Halb()
    for i in range(6):
        u = i / 5; x = 0.04 + u * 0.095; bogen = 0.016 * np.sin(u * 2.6 + 0.25)
        y = y0 + bogen - neig * (u - 0.45) * 0.09
        r = 0.0125 * (1 - 0.45 * u) 
        pkt = []
        for k in range(3):
            q = v(x + k * 0.014, y + (0.004 - 0.003 * k) * (1 - u), 0.24)
            for _ in range(4): q[2] -= G(q[None])[0] * 0.95
            pkt.append([*q, r * (1, 0.9, 0.35)[k]])
        F.straehne(pkt, 5, k=0.005)
    t = B.Teil("kopf", halb=True); t.netz(F.fertig(), 260, "bart", 0.0035, kraft=0.5)
    return t


def spitzohren(name):
    import figuren as B
    F = Halb(); D = (0, -20, -14)
    F.straehne([[0.238, 0.205, 0.0, 0.026], [0.262, 0.26, -0.02, 0.034], [0.3, 0.34, -0.055, 0.02], [0.335, 0.415, -0.09, 0.004]], 9, k=0.01)
    F.minus(lambda P: sdf.kegel(P, (0.279, 0.235, 0.012), (0.325, 0.36, -0.045), 0.019, 0.008), k=0.012)
    t = B.Teil("kopf", halb=True); t.netz(F.fertig(), 420, "haut", 0.005, rot=lambda P: 0.35 * stufe(P[:, 1], 0.2, 0.4)); return t


def hoerner(name):
    import figuren as B
    F = Halb()
    F.straehne([[0.11, 0.47, 0.085, 0.036], [0.135, 0.545, 0.1, 0.03], [0.165, 0.605, 0.075, 0.02], [0.175, 0.65, 0.03, 0.005]], 10, k=0.004)
    F.verformen(lambda P, d: d + 0.003 * np.cos((P[:, 1] + P[:, 0] * 0.3) * 260) * (1 - stufe(P[:, 1], 0.6, 0.64)))
    t = B.Teil("kopf", halb=True); t.netz(F.fertig(), 420, "zahn", 0.005); return t


def stirnmal(name):
    """Leuchtzeichen auf Stirn und Schläfen."""
    import figuren as B
    G = kopf_feld("w2", ohren=False, hals=False, tiefe=False); F = Halb()
    def punkte(P):
        x, y = P[:, 0], P[:, 1]
        e = np.minimum.reduce([np.hypot(P[:, 2] - z, (y - a) / 1.5) - r for z, a, r in ((0.115, 0.31, 0.0095), (0.12, 0.27, 0.0075), (0.118, 0.236, 0.006))])
        e = np.where(x > 0.15, e, 9)
        stern = (np.abs(x) / 0.62 + np.abs(y - 0.418)) - 0.02
        return smax(np.abs(G(P) - 0.001) - 0.004, np.minimum(e, np.where(P[:, 2] > 0.1, stern, 9)), 0.002)
    F.plus(punkte, (0, 0.2, 0.06), (0.26, 0.45, 0.26))
    t = B.Teil("kopf", halb=True); t.netz(F.fertig(), 260, "leucht", 0.0025, kraft=0); return t


def fuehler(name):
    import figuren as B
    F = Halb()
    F.straehne([[0.062, 0.5, 0.05, 0.026], [0.08, 0.56, 0.075, 0.0135], [0.12, 0.65, 0.1, 0.012], [0.175, 0.72, 0.085, 0.013]], 12, k=0.004)
    F.verformen(lambda P, d: d + 0.0018 * np.cos(P[:, 1] * 300))
    t = B.Teil("kopf", halb=True); t.netz(F.fertig(), 360, "haut", 0.005)
    t.netz(Halb().ell((0.182, 0.735, 0.08), (0.034, 0.036, 0.034)).fertig(), 160, "leucht", 0.006, kraft=0); return t


def eintragen(B):
    for f in FORMEN: B.TEILE["kopf_" + f] = kopf
    for a in ("froh", "neugierig", "mutig", "ruhig", "weise"): B.TEILE["mund_" + a] = mund; B.TEILE["brauen_" + a] = brauen
    B.TEILE["mund_offen"] = mund
    B.TEILE["merkmal_spitzohren"] = spitzohren; B.TEILE["merkmal_hoerner"] = hoerner; B.TEILE["merkmal_fuehler"] = fuehler; B.TEILE["merkmal_stirnmal"] = stirnmal
