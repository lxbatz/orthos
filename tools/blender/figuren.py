"""
Figuren von Orthos – modelliert in Blender (bpy), ohne Bildschirm.

Baut alle Teile einer Figur: Köpfe, Münder, Frisuren, Bärte, Körper mit Händen und Stiefeln, Kleidung und Ausrüstung.
Die Formen entstehen als Abstandsfelder (sdf.py) und werden in Blender zu sparsamen Netzen ausgedünnt.
Das Spiel (src/grafik3d/figuren.js) setzt daraus jede Figur nach AUSSEHEN zusammen, färbt sie und bindet sie an die Gelenke.

Aufruf:   python3 tools/blender/figuren.py -- export src/grafik3d/figuren_daten.js   (alles, 4 Prozesse)
          python3 tools/blender/figuren.py -- teile ordner kopf_w1 haar_dutt …      (einzelne Teile als JSON, zum Ausprobieren)
Jedes Teil trägt je Dreieck einen Farbbereich (FARBEN), dazu je Ecke Helligkeit (Verschattung) und Röte (Wangen, Nase, Ohren).
Symmetrische Teile speichern nur die Hälfte x ≥ 0; das Spiel spiegelt sie.
"""
import sys, os, json, base64, struct, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sdf
from sdf import Feld, v, stufe, smin, smax

FARBEN = ["haut", "kleid", "akzent", "hose", "stiefel", "sohle", "kleidD", "metall", "dunkel", "haar", "leucht", "leder", "hemd", "gold",
          "lippe", "mund", "zahn", "bart", "grau", "akzentD", "hoseD", "glas", "band", "rot", "haarband"]
C = {n: i for i, n in enumerate(FARBEN)}
KNOCHEN = ["becken", "rumpf", "kopf", "bein_n", "knie_n", "bein_p", "knie_p", "arm_n", "ell_n", "arm_p", "ell_p"]
K = {n: i for i, n in enumerate(KNOCHEN)}


# ---------- Teile sammeln und verpacken ----------

class Teil:
    """Mehrere Netze zu einem Teil verbinden."""
    def __init__(self, knochen=None, halb=False):
        self.knochen, self.halb = knochen, halb
        self.V, self.T, self.N, self.F, self.H, self.R, self.G = [], [], [], [], [], [], []
        self.n = 0

    def netz(self, feld, ziel, farbe=None, zelle=0.006, schatten=None, hell=None, rot=None, gewicht=None, fein=None, kraft=1.0, weg=None):
        """farbe: fester Farbbereich, sonst aus dem Feld (ton). schatten: Feld für die Verschattung. gewicht: fn(P) → (Knochen N×3, Anteil N×3)"""
        lo, hi = feld.lo.copy(), feld.hi.copy()
        if self.halb: lo[0] = 0.0
        if self.halb: V, T, N = halbes_netz(feld, ziel, zelle, lo, hi, fein)
        else: V, T, N = sdf.netz(feld, ziel, zelle, lo, hi, fein)
        if weg is not None:      # Dreiecke, die in der Unterlage stecken, sieht man nie
            T = T[weg(V[T].mean(1)) > -0.0015]
            b = np.unique(T); neu = np.full(len(V), -1); neu[b] = np.arange(len(b)); V, N, T = V[b], N[b], neu[T]
        if farbe is not None: F = np.full(len(T), C[farbe] if isinstance(farbe, str) else farbe)
        else:
            _, ton = feld(V[T].mean(1), mit_ton=True); F = ton.astype(int)     # ganze Zahl: Farbbereich, Nachkomma: Tönung
        H = sdf.verschattung(schatten or feld, V, N, kraft=kraft)
        H = 0.35 + 0.65 * H
        if hell is not None: H = H * hell(V)
        R = np.zeros(len(V)) if rot is None else feld(V, mit_ton=True)[1] % 1 if isinstance(rot, str) else rot(V)
        self.V.append(V); self.T.append(T + self.n); self.N.append(N); self.F.append(F); self.H.append(H); self.R.append(R)
        if gewicht: self.G.append(gewicht(V))
        self.n += len(V)
        return self

    def verpacken(self):
        V, T, N, F = np.concatenate(self.V), np.concatenate(self.T), np.concatenate(self.N), np.concatenate(self.F)
        H, R = np.clip(np.concatenate(self.H), 0, 1.25), np.clip(np.concatenate(self.R), 0, 1)
        # Ecken je Farbbereich verdoppeln, damit Farbgrenzen scharf sind
        paare = np.stack([T.reshape(-1), np.repeat(F, 3)], 1)
        ein, idx = np.unique(paare, axis=0, return_inverse=True)
        i = ein[:, 0]; idx = idx.reshape(-1)
        # Reihenfolge der Ecken nach erster Verwendung (packt besser)
        _, erst = np.unique(idx, return_index=True); ordnung = np.argsort(erst); neu = np.empty(len(ein), int); neu[ordnung] = np.arange(len(ein))
        ein, i, idx = ein[ordnung], i[ordnung], neu[idx]
        assert len(ein) < 65536
        lo, hi = V[i].min(0), V[i].max(0); m = (lo + hi) / 2; s = max((hi - lo).max() / 2, 1e-6)
        if self.halb: m[0] = 0; s = max(s, np.abs(V[i][:, 0]).max())
        q = np.round((V[i] - m) / s * 32767).astype("<i2")
        d = {"n": len(ein), "t": len(T), "m": [round(float(a), 5) for a in m], "s": round(float(s), 6),
             "pos": b64(q), "nor": b64(np.round(N[i] * 127).astype("i1")), "farbe": b64(ein[:, 1].astype("u1")),
             "hell": b64(np.round(H[i] * 200).astype("u1")), "rot": b64(np.round(R[i] * 255).astype("u1")), "idx": b64(idx.astype("<u2"))}
        if self.halb: d["halb"] = 1
        if self.knochen: d["knochen"] = self.knochen
        else:
            kn = np.concatenate([g[0] for g in self.G])[i]; ge = np.concatenate([g[1] for g in self.G])[i]
            ge = np.round(ge / ge.sum(1, keepdims=True) * 255).astype(int); ge[:, 0] += 255 - ge.sum(1)
            d["kn"] = b64(kn.astype("u1")); d["ge"] = b64(np.clip(ge, 0, 255).astype("u1"))
        return d


def b64(a): return base64.b64encode(a.tobytes()).decode()


def halbes_netz(feld, ziel, zelle, lo, hi, fein):
    """Nur x ≥ 0: Netz bauen, an der Mitte aufschneiden, Rand genau auf x = 0 legen."""
    lo = lo.copy(); lo[0] = -zelle
    V, F = sdf.oberflaeche(feld, lo, hi, zelle)
    # an x = 0 schneiden: Vierecke ganz links weg, Randecken auf 0 schieben
    V = sdf.aufsetzen(feld, V, 2)
    links = V[:, 0] < zelle * 0.5
    F = F[~links[F].all(1)]
    benutzt = np.unique(F); neu = np.full(len(V), -1); neu[benutzt] = np.arange(len(benutzt)); V, F = V[benutzt], neu[F]
    V[V[:, 0] < zelle * 0.5, 0] = 0
    V, T = sdf.ausduennen(V, F, ziel, fein(V) if fein is not None else None)
    # Schnittrand finden (Kanten mit nur einem Dreieck, nahe der Mitte) und genau auf x = 0 legen
    k = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); ein, zahl = np.unique(k, axis=0, return_counts=True)
    rand = np.zeros(len(V), bool); rand[ein[zahl == 1].reshape(-1)] = True; rand &= V[:, 0] < zelle
    V[rand, 0] = 0
    def auf(P): return sdf.gradient(feld, P)
    for _ in range(3):
        d = feld(V); n = auf(V); n[rand, 0] = 0; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        V = V - np.clip(d, -0.004, 0.004)[:, None] * n
    V[rand, 0] = 0
    N = auf(V); N[rand, 0] = 0; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if (np.einsum("ij,ij->i", fn, N[T].sum(1)) < 0).mean() > 0.5: T = T[:, ::-1]
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    T = T[(np.linalg.norm(fn, axis=1) > 1e-9) & ~rand[T].all(1)]
    return V, T, N


TEILE = {}


def eintragen():
    """Alle Bauanleitungen aus den drei Modulen sammeln (Name → Funktion)."""
    import koepfe, haare, kleidung
    B = sys.modules["figuren"]
    for m in (koepfe, haare, kleidung): m.eintragen(B)


def bauen(name):
    return TEILE[name](name).verpacken()


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if argv[:1] == ["liste"]: print(" ".join(TEILE)); return
    if argv[:1] == ["teile"]:
        os.makedirs(argv[1], exist_ok=True)
        for n in argv[2:]:
            t0 = time.time(); d = bauen(n)
            json.dump(d, open(f"{argv[1]}/{n}.json", "w"))
            print(f"{n:22} {d['n']:6} Ecken {d['t']:6} Dreiecke {time.time() - t0:5.1f} s", flush=True)
    if argv[:1] in (["export"], ["packen"]):
        ziel = argv[1]; ordner = argv[2] if len(argv) > 2 else "/tmp/orthos_figuren"
        namen = list(TEILE)
        if argv[0] == "export":
            pr = [subprocess.Popen([sys.executable, os.path.abspath(__file__), "--", "teile", ordner, *namen[i::4]]) for i in range(4)]
            if any([p.wait() for p in pr]): sys.exit("Ein Teil ist fehlgeschlagen.")
        daten = {n: json.load(open(f"{ordner}/{n}.json")) for n in namen}
        with open(ziel, "w") as f:
            f.write("// Erzeugt von tools/blender/figuren.py – nicht von Hand ändern.\n// Köpfe, Frisuren, Bärte, Körper, Kleidung und Ausrüstung der Figuren.\n")
            f.write(f"export const FARBEN = {json.dumps(FARBEN)};\nexport const KNOCHEN = {json.dumps(KNOCHEN)};\n")
            f.write("export const TEILE = {\n" + ",\n".join(f"{json.dumps(n)}: {json.dumps(d, separators=(',', ':'))}" for n, d in daten.items()) + "\n};\n")
        print("geschrieben:", ziel, os.path.getsize(ziel) // 1024, "KB,", sum(d["t"] for d in daten.values()), "Dreiecke")


if __name__ == "__main__":
    import figuren              # als Modul laden, damit die Teilmodule dieselben Klassen benutzen
    figuren.eintragen(); figuren.main()
