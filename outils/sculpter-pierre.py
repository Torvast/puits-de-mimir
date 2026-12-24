"""Sculpte le puits : margelle, paroi, mousse, herbe et runes.

Produit pierre/relief.webp (pente x, pente y, creux) et pierre/couleur.webp. La page n'a plus qu'à les éclairer.
Usage : pip install numpy opencv-python-headless, puis python3 outils/sculpter-pierre.py
Repère : l'eau a un rayon de 1, l'image couvre de -E à E, le nord est en haut.
"""
import os
import cv2
import numpy as np

N, E = 1536, 1.80
EAU, BORD = 1.0, 1.135          # la paroi se voit entre les deux
ICI = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(1220)  # l'Edda de Snorri, à peu près

# margelle : angle du centre (degrés, sens horaire depuis le nord) et demi-largeur de chaque pierre
SECTEURS = [("NE", 4), ("SE", 4), ("SO", 5), ("NO", 5)]
PIERRES = []
for q, (nom, k) in enumerate(SECTEURS):
    PIERRES.append((q * 90.0, 8.2, None))
    parts = rng.uniform(.74, 1.26, k)
    parts *= (90 - 16.4) / parts.sum()
    a = q * 90 + 8.2
    for w in parts:
        PIERRES.append((a + w / 2, w / 2, nom))
        a += w
# à recopier dans RUNES et TRACES, dans index.html, si l'on change les angles ou les tracés
# runes du futhark récent, à branches longues ; x vers la droite, y vers l'extérieur
RUNES = {
    "m": [(0, -1, 0, 1), (0, 0, -.6, .9), (0, 0, .6, .9)], "i": [(0, -1, 0, 1)],
    "R": [(0, -1, 0, 1), (0, 0, -.6, -.9), (0, 0, .6, -.9)],
    "u": [(-.42, -1, -.42, 1), (-.42, 1, .42, .4), (.42, .4, .42, -1)],
    "th": [(-.32, -1, -.32, 1), (-.32, .55, .38, .1), (.38, .1, -.32, -.35)],
    "n": [(0, -1, 0, 1), (-.45, .4, .45, -.1)], "a": [(0, -1, 0, 1), (-.45, -.1, .45, .4)],
    "k": [(-.2, -1, -.2, 1), (-.2, -.05, .45, .85)]}
MOTS = {"NO": ["m", "i", "m", "i", "R"], "NE": ["u", "th", "i", "n"], "SE": ["a", "u", "k", "a"]}
RC, HR = 1.262, .074            # rayon du centre des runes et demi-hauteur

yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
X, Y = (xx + .5) / N * 2 * E - E, E - (yy + .5) / N * 2 * E
Rr, A = np.hypot(X, Y), np.degrees(np.arctan2(X, Y)) % 360
px = N / (2 * E)


def bruit(maille, octaves=5, gain=.5):
    """Bruit fractal entre -1 et 1 ; maille = taille du plus gros grain, en rayons."""
    out, amp, tot = np.zeros((N, N), np.float32), 1.0, 0.0
    for _ in range(octaves):
        n = max(3, int(round(2 * E / maille)) + 3)
        g = rng.uniform(-1, 1, (n, n)).astype(np.float32)
        ech = (n - 3) / N
        out += amp * cv2.remap(g, (xx * ech + 1).astype(np.float32), (yy * ech + 1).astype(np.float32), cv2.INTER_CUBIC)
        tot, amp, maille = tot + amp, amp * gain, maille / 2.03
        if maille * px < 1.4:
            break
    return out / tot


def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def flou(im, rayon):
    return cv2.GaussianBlur(im, (0, 0), rayon * px)


def melange(c, d, k):
    return c + (np.asarray(d, np.float32) - c) * k[..., None]


gros, moyen, fin, grain = bruit(.30), bruit(.11), bruit(.035, 4), bruit(.010, 3, .7)
gx, gy = bruit(.16, 4), bruit(.16, 4)

# ---------- sol, herbe ----------
H = .012 * gros + .008 * moyen
C = np.empty((N, N, 3), np.float32)
C[:] = (.105, .085, .055)
C = melange(C, (.16, .19, .07), lisse(-.35, .35, moyen))

# ---------- dalles à demi enterrées ----------
pierre = np.zeros((N, N), np.float32)


def bloc(cx, cy, rot, dx, dy, rayon, use=.010):
    c, s = np.cos(rot), np.sin(rot)
    u, v = (X - cx) * c + (Y - cy) * s, -(X - cx) * s + (Y - cy) * c
    u, v = u + use * 1.6 * gx + use * .5 * fin, v + use * 1.6 * gy + use * .5 * fin
    qx, qy = np.abs(u) - dx + rayon, np.abs(v) - dy + rayon
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rayon, u, v


for ang, r, dx, dy in [(27, 1.60, .10, .07), (52, 1.52, .07, .05), (118, 1.58, .12, .08), (141, 1.50, .06, .05), (203, 1.60, .10, .07), (233, 1.54, .08, .06), (292, 1.56, .11, .07), (322, 1.62, .08, .06)]:
    a = np.radians(ang)
    d, u, v = bloc(r * np.sin(a), r * np.cos(a), rng.uniform(0, 3), dx, dy, .035, .016)
    m = lisse(.004, -.012, d)
    pierre = np.maximum(pierre, m)
    H = H * (1 - m) + m * (.028 + .010 * moyen + .007 * fin + .003 * grain + .012 * lisse(0, -.03, d))
    C = melange(C, np.array((.30, .29, .26)) * rng.uniform(.85, 1.15), m)

# ---------- margelle ----------
joint = np.ones((N, N), np.float32)          # 1 hors des pierres
marge = lisse(BORD - .004, BORD + .004, Rr) * lisse(1.435, 1.42, Rr)
H = np.where(Rr < 1.40, np.minimum(H, .0) - .004 + .006 * fin, H)
C = melange(C, (.075, .07, .05), lisse(1.42, 1.37, Rr))
for k, (mid, demi, nom) in enumerate(PIERRES):
    da = (A - mid + 180) % 360 - 180
    ro, ri = rng.uniform(1.352, 1.418), BORD + rng.uniform(-.004, .010)
    if nom is None:
        ro = 1.405
    rm, dv = (ro + ri) / 2, (ro - ri) / 2
    u, v = np.radians(da) * Rr, Rr - rm
    t = rng.uniform(-.06, .06) * (nom is not None)
    u, v = u + v * t + .017 * gx + .006 * fin, v - u * t + .014 * gy + .006 * fin
    du = np.radians(demi) * Rr - .0085
    coin = rng.uniform(.022, .055)
    qx, qy = np.abs(u) - du + coin, np.abs(v) - dv + coin
    d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - coin
    d = np.where(np.abs(da) < demi + 6, d, 1.0)
    m = lisse(.003, -.003, d)
    bosse = 1 - np.exp(np.minimum(d, 0) / .017)                       # arête usée
    pente = u * rng.uniform(-.10, .10) + v * rng.uniform(-.10, .06)
    lit = np.sin((v * np.cos(t * 9) + u * .25) * rng.uniform(60, 110) + 3.5 * moyen + k) * .0016      # lits de la roche
    h = rng.uniform(.070, .092) + pente + .020 * bosse + .014 * moyen + .008 * fin + .0036 * grain + lit
    h -= .016 * lisse(.42, .75, bruit(.05, 3))                                                      # éclats
    if k in (7, 13, 16):                                                                             # pierres fendues
        ligne = u - .03 * np.sin(v * 24 + k) - .012 * fin - rng.uniform(-.05, .05)
        h -= .030 * np.exp(-(ligne / .0045) ** 2) + .006 * np.sign(ligne) * (k == 13)
    H, joint = H * (1 - m) + m * h, np.minimum(joint, 1 - m)
    base = np.array([(.36, .35, .33), (.40, .37, .32), (.31, .33, .35), (.42, .40, .36), (.34, .32, .30)][rng.integers(5)]) * rng.uniform(.88, 1.12)
    c = np.broadcast_to(base.astype(np.float32), (N, N, 3)).copy()
    c *= (1 + .16 * gros + .22 * moyen + .20 * fin + .16 * grain)[..., None]
    c = melange(c, (.44, .34, .22), .35 * lisse(.25, .7, bruit(.13, 4)))                            # rouille
    C = C * (1 - m[..., None]) + c * m[..., None]
    pierre = np.maximum(pierre, m)

# ---------- runes et creux ----------
grave, table = np.full((N, N), 9.0, np.float32), []
libres = {nom: [p for p in PIERRES if p[2] == nom] for nom in MOTS}
for nom, mot in MOTS.items():
    for lettre, (mid, demi, _) in zip(mot, libres[nom]):
        a = np.radians(mid)
        er, et = (np.sin(a), np.cos(a)), (np.cos(a), -np.sin(a))
        u = (X - RC * er[0]) * et[0] + (Y - RC * er[1]) * et[1] + .0015 * fin
        v = (X - RC * er[0]) * er[0] + (Y - RC * er[1]) * er[1] + .0015 * grain
        for x0, y0, x1, y1 in RUNES[lettre]:
            ax, ay, bx, by = x0 * HR * .72, y0 * HR, x1 * HR * .72, y1 * HR
            t = np.clip(((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
            grave = np.minimum(grave, np.hypot(u - ax - t * (bx - ax), v - ay - t * (by - ay)))
        table.append((lettre, round(mid, 2), nom))
sillon = lisse(.0105, .001, grave)
H -= .026 * sillon * pierre
C *= (1 - .42 * sillon)[..., None]

# ---------- lichens, mousse ----------
lich = bruit(.055, 4)
taches = lisse(.34, .46, lich) * pierre * (1 - sillon) * lisse(-.2, .3, gros)
C = melange(C, (.58, .60, .47), .55 * taches * (.7 + .3 * grain))
taches2 = lisse(.42, .50, bruit(.035, 3)) * pierre * (1 - sillon) * lisse(.1, .5, -gros)
C = melange(C, (.66, .50, .16), .5 * taches2)
creux = flou(H, .022) - H
humide = lisse(.10, .55, .55 * bruit(.24, 4) + .45 * moyen + 11 * creux + .34 * joint)
nord = .5 + .5 * np.cos(np.radians(A - 200))            # le côté sud de l'anneau regarde le nord : plus moussu
mousse = np.clip(humide * (.45 + .75 * nord) + .75 * lisse(.35, 1, joint) * (Rr < 1.42), 0, 1) * marge * (1 - .92 * sillon)
velours = bruit(.016, 3, .75)
H += mousse * (.011 + .007 * velours)
verts = melange(np.broadcast_to(np.float32((.16, .22, .055)), (N, N, 3)).copy(), (.36, .42, .11), lisse(-.5, .7, velours + .5 * moyen))
C = C * (1 - .93 * mousse[..., None]) + verts * .93 * mousse[..., None]

# ---------- paroi : trois rangs de pierres qui s'enfoncent, vus en perspective ----------
t = np.clip((BORD - Rr) / (BORD - EAU), 0, 1.3)
prof = t / (1.75 - .75 * t)            # la perspective resserre les rangs du fond
rang = np.minimum(np.floor(prof * 4), 3)
paroi = lisse(BORD + .003, BORD - .003, Rr)
hw = np.zeros((N, N), np.float32)
cw = np.zeros((N, N, 3), np.float32)
for i, n in enumerate((25, 23, 21, 19)):
    dec = rng.uniform(0, 1)
    f = A / 360 * n + dec + .10 * moyen
    ident = np.floor(f).astype(int) % n
    w = f - np.floor(f)
    bw = np.minimum(w, 1 - w) * 2 * np.pi * Rr / n
    fr = prof * 4 - i
    bh = np.minimum(fr, 1 - fr) * .030
    b = np.minimum(bw, bh * 1.2) + .003 * fin
    ton = rng.uniform(.70, 1.15, n)[ident]
    ici = rang == i
    hw = np.where(ici, .022 * lisse(.0, .010, b) + .006 * fin + .004 * grain, hw)
    pierre_w = np.float32((.30, .30, .28))[None, None] * (ton * (1 + .25 * moyen + .3 * fin))[..., None]
    cw = np.where(ici[..., None], pierre_w * lisse(-.002, .009, b)[..., None] + .02, cw)
algue = lisse(.35, 1.0, prof + .25 * moyen + .15 * fin)
cw = melange(cw, (.075, .115, .045), .8 * algue)
coul = lisse(.25, .6, bruit(.06, 3) + .25 - .5 * prof)
cw = melange(cw, (.17, .23, .07), .7 * coul)
H = H * (1 - paroi) + paroi * (hw - .05 * prof)
C = C * (1 - paroi[..., None]) + cw * paroi[..., None]

# ---------- brins d'herbe et fougères : chaque brin a sa hauteur, donc sa lumière ----------
S = 2                                                   # dessin suréchantillonné
haut = np.zeros((N * S, N * S), np.uint8)
teinte = np.zeros((N * S, N * S, 3), np.uint8)
P = lambda x, y: (int((x + E) / (2 * E) * N * S * 16), int((E - y) / (2 * E) * N * S * 16))


def brin(x, y, ang, lon, larg, c, h0, h1, courbe=0.0, seg=5):
    pts = []
    for i in range(seg + 1):
        pts.append((x, y))
        ang += courbe / seg
        x, y = x + np.sin(ang) * lon / seg, y + np.cos(ang) * lon / seg
    for i in range(seg):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        dx, dy = x1 - x0, y1 - y0
        n = np.hypot(dx, dy) + 1e-9
        w0, w1 = larg * (1 - i / seg) ** .7, larg * (1 - (i + 1) / seg) ** .7
        nx, ny = -dy / n, dx / n
        for cote, dh, f in ((1, 0, .80), (-1, 12, 1.12)):  # une nervure au milieu
            poly = np.array([P(x0, y0), P(x1, y1), P(x1 + cote * nx * w1, y1 + cote * ny * w1), P(x0 + cote * nx * w0, y0 + cote * ny * w0)], np.int32)
            hh = h0 + (h1 - h0) * (i + .5) / seg + dh
            cv2.fillConvexPoly(haut, poly, int(np.clip(hh, 1, 255)), cv2.LINE_AA, 4)
            cv2.fillConvexPoly(teinte, poly, [int(np.clip(v * 255 * f, 0, 255)) for v in c], cv2.LINE_AA, 4)
    return pts


bord_ext = np.full(3600, 1.40)
for passe, (nb, h) in enumerate(((15000, 40), (9000, 80), (3500, 120))):
    for _ in range(nb):
        a, r = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform(1.385 ** 2, 1.80 ** 2))
        if r < 1.43 and rng.random() < .45:
            continue
        x, y = r * np.sin(a), r * np.cos(a)
        i, j = int((E - y) / (2 * E) * N), int((x + E) / (2 * E) * N)
        if not (0 <= i < N and 0 <= j < N) or (pierre[i, j] > .5 and rng.random() < .96):
            continue
        v = moyen[i, j]
        c = np.array((.20, .27, .075)) * (1 + .5 * v) * rng.uniform(.65, 1.35) + np.array((.10, .06, 0)) * (rng.random() < .10)
        ang = a + rng.normal(0, 1.1) if r > 1.47 else a + rng.normal(0, .8)
        brin(x, y, ang, rng.uniform(.035, .085), rng.uniform(.0022, .0042), c, h, h + 60 + 20 * passe, rng.normal(0, .8), 4)


def fougere(ang, r, tourne, taille):
    a = np.radians(ang)
    x, y, d = r * np.sin(a), r * np.cos(a), a + np.pi + tourne
    c = np.array((.150, .235, .062)) * rng.uniform(.8, 1.2)
    n = 17
    tige = brin(x, y, d, taille, .0030, np.array((.16, .13, .05)), 130, 205, rng.uniform(-.8, .8), n)
    for i in range(1, n):
        (x0, y0), (x1, y1) = tige[i - 1], tige[i]
        dd, f = np.arctan2(x1 - x0, y1 - y0), i / n
        l = taille * .40 * min(1, .35 + 2.2 * f) * (1 - f) ** .75 + .004
        for s in (-1, 1):
            b = brin(x1, y1, dd + s * (1.18 - .35 * f) + rng.normal(0, .05), l, .0036, c * rng.uniform(.85, 1.2), 150 + 3 * i, 200 + 2 * i, -s * .35, 6)
            for (u0, v0), (u1, v1) in zip(b[1:-1], b[2:]):       # folioles
                e = np.arctan2(u1 - u0, v1 - v0)
                for q in (-1, 1):
                    brin(u1, v1, e + q * .95, l * .20 + .003, .0030, c * rng.uniform(.8, 1.25), 165 + 3 * i, 205 + 2 * i, 0, 2)


for ang, r, tourne, taille in [(209, 1.70, .75, .30), (215, 1.72, .25, .37), (221, 1.72, -.15, .40), (227, 1.72, -.55, .35), (233, 1.70, -1.0, .27), (64, 1.72, -.6, .30), (70, 1.72, -.05, .36), (76, 1.71, .5, .30), (330, 1.73, .55, .27), (335, 1.74, .05, .33), (341, 1.73, -.5, .28)]:
    fougere(ang, r, tourne, taille)

haut = cv2.resize(haut, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
teinte = cv2.resize(teinte, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
herbe = lisse(.04, .16, haut)
ombre_h = flou(haut, .012)
H = H * (1 - herbe) + herbe * np.maximum(H + .01, .012 + .085 * haut)
C = C * (1 - .55 * np.clip(ombre_h * 1.4 - haut, 0, 1))[..., None]
C = C * (1 - herbe[..., None]) + (teinte / np.maximum(haut.clip(.12), .12)[..., None] * haut.clip(.12)[..., None]) * herbe[..., None]

# ---------- pentes et creux ----------
dy, dx = np.gradient(H)
k = px * .55
nx, ny = -dx * k, dy * k
nz = 1 / np.sqrt(1 + nx ** 2 + ny ** 2)
nx, ny = nx * nz, ny * nz
ao = np.ones((N, N), np.float32)
for rayon, force in ((.006, 16), (.018, 11), (.050, 6)):
    ao *= np.clip(1 - force * np.maximum(flou(H, rayon) - H, 0), .25, 1)
ao *= 1 - .70 * paroi * lisse(.0, 1, prof)                              # la lumière s'éteint en descendant
ao *= 1 - .35 * lisse(BORD - .030, BORD - .002, Rr) * paroi             # sous le rebord

vu = lisse(.965, .985, Rr) * lisse(1.80, 1.74, Rr)
calme = lisse(1.46, 1.70, Rr)                          # l'herbe lointaine, moins détaillée
nx, ny, ao = (v * (1 - .7 * calme) + flou(v, .004) * .7 * calme for v in (nx, ny, ao))
nx, ny, ao = nx * vu, ny * vu, 1 - (1 - ao) * vu
C = C * vu[..., None] + np.float32((.10, .13, .05)) * (1 - vu[..., None])
os.makedirs(os.path.join(ICI, "..", "pierre"), exist_ok=True)
rel = np.dstack([ao, ny * .5 + .5, nx * .5 + .5])                       # OpenCV range en bleu, vert, rouge
cv2.imwrite(os.path.join(ICI, "..", "pierre", "relief.webp"), (rel.clip(0, 1) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 76])
coul = cv2.resize(np.sqrt(C.clip(0, 1)), (1024, 1024), interpolation=cv2.INTER_AREA)   # racine : plus de finesse dans l'ombre
cv2.imwrite(os.path.join(ICI, "..", "pierre", "couleur.webp"), (coul[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
print("runes :", [[l, float(a), {"NO": 0, "NE": 1, "SE": 2}[n]] for l, a, n in table])
