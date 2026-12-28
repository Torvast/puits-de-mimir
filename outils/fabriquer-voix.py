#!/usr/bin/env python3
"""Fabrique les voix du puits : voix/souffles.mp3 (les chuchotements), voix/chants.mp3 (les chants) et leur table dans sons.js.

    python3 outils/fabriquer-voix.py [dossier des modèles]

Deux voix de synthèse islandaises, Salka et Ugla (Þorsteinn Daði Gunnarsson, université de Reykjavík, CC BY 4.0,
http://hdl.handle.net/20.500.12537/312), apprises sur les lectures du corpus Talrómur 1 (CC BY 4.0, http://hdl.handle.net/20.500.12537/104).
Elles lisent les vers son par son, dans la prononciation reconstituée de l'islandais du XIIIe siècle, autant que ces voix modernes le permettent.
Puis le vocodeur WORLD sépare la bouche des cordes vocales : du souffle à la place des cordes vocales, et la voix chuchote ; une mélodie, et elle chante.

Demande piper-tts, onnx, pyworld, numpy, scipy, setuptools < 80 et ffmpeg ; is_IS-salka-medium.onnx et is_IS-ugla-medium.onnx (projet Piper) avec leurs .json.
Le hasard est fixé, mais deux versions des outils peuvent donner des fichiers un peu différents. SPDX-License-Identifier: CC-BY-SA-4.0"""
import json, pathlib, re, subprocess, sys
import numpy as np, onnxruntime as ort, pyworld as pw
from scipy.ndimage import gaussian_filter1d

ICI = pathlib.Path(__file__).resolve().parent.parent
MODELES = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
TAUX, PAS = 22050, 5.  # millisecondes par trame

# les vers, tels qu'on les lit dans sons.js, et leurs sons ; ð et θ comme en islandais, u et y comme en vieux norrois
SONS = {
    'Ein sat hon úti,': 'ˈeɪːn sˈaːd hɔn ˈuːdɪ,', 'þá er inn aldni kom,': 'θˈaː ɛr ɪnn ˈaldnɪ kˈɔːm,', 'yggjungr ása,': 'ˈyɡɡjunɡr ˈaːsa,', 'ok í augu leit.': 'ɔɡ iː ˈaʊɣu lˈeɪːd.',
    'Hvers fregnið mik?': 'hʋˈɛrs frˈɛɡnɪð mˈɪːɡ?', 'Hví freistið mín?': 'hʋˈiː frˈeɪsdɪð mˈiːn?',
    'Allt veit ek, Óðinn,': 'ˈalt ʋˈeɪːd ˈɛɡ, ˈɔːðɪn,', 'hvar þú auga falt,': 'hʋˈar θuː ˈaʊɣa fˈalt,', 'í inum mæra': 'iː ˈɪnum mˈɛːra', 'Mímisbrunni.': 'mˈiːmɪsbrˌunnɪ.',
    'Rúnar munt þú finna': 'rˈuːnar mˈunt θuː fˈɪnna', 'ok ráðna stafi,': 'ɔɡ rˈaːðna sdˈaʋɪ,', 'mjök stóra stafi,': 'mjˈœɡ sdˈɔːra sdˈaʋɪ,', 'mjök stinna stafi.': 'mjˈœɡ sdˈɪnna sdˈaʋɪ.',
    'Drekkr mjöð Mímir': 'drˈɛhɡr mjˈœːð mˈiːmɪr', 'morgun hverjan': 'mˈɔrɡun hʋˈɛrjan', 'af veði Valföðrs.': 'aʋ ʋˈɛːðɪ ʋˈalʋœðrs.',
    'Veistu, hvé rísta skal?': 'ʋˈeɪsdu hʋˈɛː rˈiːsda sɡˈal?', 'Veistu, hvé ráða skal?': 'ʋˈeɪsdu hʋˈɛː rˈaːða sɡˈal?',
    'Vituð ér enn, eða hvat?': 'ʋˈɪːduð ˈɛːr ˈɛnn, ˈɛːða hʋˈaːd?',
    'Þá mælti Mímis höfuð': 'θˈaː mˈɛːltɪ mˈiːmɪs hˈœːʋuð', 'fróðligt it fyrsta orð': 'frˈɔːðlɪɡt ɪt fˈyrsda ˈɔrð', 'ok sagði sanna stafi.': 'ɔɡ sˈaɣðɪ sˈanna sdˈaʋɪ.',
    'Hátt blæss Heimdallr,': 'hˈaːtt blˈɛːss hˈeɪmdˌallr,', 'horn er á lofti,': 'hˈɔrn ɛr aː lˈɔftɪ,', 'mælir Óðinn': 'mˈɛːlɪr ˈɔːðɪnn', 'við Míms höfuð.': 'ʋɪð mˈiːms hˈœːʋuð.',
    'Fjölð veit ek fræða,': 'fjˈœlð ʋˈeɪːd ɛɡ frˈɛːða,', 'fram sé ek lengra': 'frˈam sˈɛː ɛɡ lˈɛnɡra', 'um ragna rök': 'um rˈaɡna rˈœːɡ', 'römm sigtíva.': 'rˈœmm sˈɪɡtˌiːʋa.',
    'er Óðinn ferr': 'ɛr ˈɔːðɪnn fˈɛrr', 'við ulf vega.': 'ʋɪð ˈulf ʋˈɛːɣa.',
    'Hljóðs bið ek allar': 'hljˈɔːðs bˈɪːð ɛɡ ˈallar', 'helgar kindir.': 'hˈɛlɡar kˈɪndɪr.',
}
VOYELLES = set('aɛɪiɔuœy')
CORDES = {'C': 261.63, 'R': 293.66, 'e': 329.63, 'u': 349.23, 'g': 392., 'm': 440.}


class Voix:
    def __init__(self, nom):
        import onnx
        from piper_tts.patch_voice_with_alignment import add_alignment_output
        m = onnx.load(str(MODELES / f'is_IS-{nom}-medium.onnx')); add_alignment_output(m)
        self.s = ort.InferenceSession(m.SerializeToString(), providers=['CPUExecutionProvider']); self.ids = json.loads((MODELES / f'is_IS-{nom}-medium.onnx.json').read_text())['phoneme_id_map']; self.nom = nom

    def dit(self, sons, lent, vie=.6):
        """Le son, et pour chaque phonème sa place en échantillons."""
        ids, qui = [1, 0], ['^', '_']
        for p in sons: ids += [*self.ids[p], 0]; qui += [p, '_']
        ids.append(2); qui.append('$'); x = np.array([ids], 'i8')
        y, d = self.s.run(None, {'input': x, 'input_lengths': np.array([len(ids)], 'i8'), 'scales': np.array([.5, lent, vie], 'f4')})[:2]
        fin = np.cumsum(d.reshape(-1)) * 256; debut = np.concatenate([[0], fin[:-1]]).astype(int)
        return y.reshape(-1).astype('f8'), [(p, a, int(b)) for p, a, b in zip(qui, debut, fin)]


def analyse(x):
    f0, t = pw.harvest(x, TAUX, f0_floor=90, f0_ceil=420, frame_period=PAS); return f0, pw.cheaptrick(x, f0, t, TAUX), pw.d4c(x, f0, t, TAUX)


def souffle(x):
    """La même bouche, sans les cordes vocales. Un chuchotement est plus plat, sans grave, et sa première résonance monte."""
    f0, sp, ap = analyse(x); hz = np.linspace(0, TAUX / 2, sp.shape[1])
    voise = gaussian_filter1d((f0 > 0).astype(float), 2)[:, None]
    monte = np.interp(hz, [0, 250, 700, 1500, 2600, TAUX / 2], [0, 190, 560, 1370, 2570, TAUX / 2])  # où lire le spectre d'origine
    haut = np.exp(np.array([np.interp(monte, hz, l) for l in np.log(sp + 1e-16)]))
    pente = np.interp(np.log2(np.maximum(hz, 60)), np.log2([60, 250, 500, 1000, 2000, 3500, 11025]), [-46, -34, -23, -13, -6, -3, -4])
    s = np.exp(np.log(sp + 1e-16) * (1 - voise) + np.log(haut * 10 ** (pente / 10) + 1e-16) * voise)
    return pw.synthesize(np.zeros_like(f0), s.copy(order='C'), np.ones_like(ap), TAUX, PAS)


def chante(x, places, air, rng, cents=0., pas=.95):
    """Chaque syllabe s'étire sur sa note ; les consonnes gardent leur durée. Rend None si une voyelle est trop brève : on reprend."""
    f0, sp, ap = analyse(x); n = len(f0); tr = lambda e: min(n - 1, e / TAUX * 1000 / PAS)
    blocs, syll = [], -1
    for p, a, b in places:  # voyelles d'un côté, le reste de l'autre
        if p in 'ˈˌ_,.? ^$ː':
            if blocs and (p in 'ː_ˈˌ'): blocs[-1][2] = b
            continue
        v = p in VOYELLES or (p == 'ʊ')
        if v and blocs and blocs[-1][0] and (p in 'ʊ' or (p == 'ɪ' and blocs[-1][3] == 'e')): blocs[-1][2] = b; blocs[-1][3] = p; continue
        blocs.append([v or p == 'e', a, b, p])
    lit, notes, force = [], [], []
    total = sum(b[0] for b in blocs); assert total == len(air), (total, air, [b[3] for b in blocs])
    for b in blocs: b[1], b[2] = tr(b[1]), tr(b[2])
    aigu = (sp[:, int(sp.shape[1] * .32):].sum(1) / sp.sum(1)); clair = (f0 > 0) & (aigu < .2)  # vraies trames de voyelle : la voix sonne, rien ne siffle
    for i, b in enumerate(blocs):
        if not b[0]: continue
        g = np.flatnonzero(clair[int(b[1]):int(b[2]) + 1]); suites = np.split(g, np.flatnonzero(np.diff(g) > 1) + 1) if len(g) else []
        if not suites or len(max(suites, key=len)) < 4: return None
        l = max(suites, key=len); a, z = int(b[1]) + l[0], int(b[1]) + l[-1]
        if i and not blocs[i - 1][0]: blocs[i - 1][2] = a
        if i + 1 < len(blocs) and not blocs[i + 1][0]: blocs[i + 1][1] = z  # le souffle qui déborde revient à la consonne
        b[1], b[2] = a, z
    for i, (v, a, b, p) in enumerate(blocs):
        if v:
            syll += 1; longue = pas * (2.3 if syll == total - 1 else rng.uniform(.9, 1.15)); k = max(12, int(longue * 1000 / PAS)); u = np.linspace(0, 1, k)
            pos = a + (b - a) * np.clip(np.interp(u, [0, .12, .8, 1], [0, .32, .72, 1]) + .03 * np.sin(2 * np.pi * (u * longue * .7 + rng.random())) * np.sin(np.pi * u), 0, 1)
            lit.append(pos); notes += [CORDES[air[syll]]] * k; force.append(np.interp(u, [0, .15, .7, 1], [.75, 1, .92, .45 if syll == total - 1 else .8]))
        else:
            k = max(2, int((b - a) * 1.15)); lit.append(np.linspace(a, b, k)); notes += [CORDES[air[min(syll + 1, total - 1)]]] * k; force.append(np.full(k, .8))
    lit, force = np.concatenate(lit), np.concatenate(force); j = lit.astype(int); r = (lit - j)[:, None]; k = np.minimum(j + 1, n - 1)
    spec = np.exp(np.log(sp[j] + 1e-16) * (1 - r) + np.log(sp[k] + 1e-16) * r); apn = np.clip(ap[j] * (1 - r) + ap[k] * r, 0, 1)
    m = len(lit); t = np.arange(m) * PAS / 1000; hauteur = gaussian_filter1d(np.log2(np.array(notes)), 9, mode='nearest')
    tremble = gaussian_filter1d(rng.normal(size=m), 12); tremble /= np.abs(tremble).max(); profond = gaussian_filter1d(rng.random(m), 60) * 34
    f = 2 ** (hauteur + (cents + 7 * tremble + profond * np.sin(2 * np.pi * np.cumsum(5.1 + .5 * tremble) * PAS / 1000)) / 1200)
    voise = gaussian_filter1d((f0[j] > 0).astype(float), 3) > .35
    y = pw.synthesize(np.where(voise, f, 0.), (spec * (force ** 2)[:, None]).copy(order='C'), np.clip(apn + .06, 0, 1).copy(order='C'), TAUX, PAS)
    return y


def tenu(sons):
    """Pour chanter, toutes les voyelles s'allongent."""
    return re.sub('([aɛɪiɔuœy])(?![ːɪʊ])', r'\1ː', sons)


def range_(morceaux, nom, debit):
    """Bout à bout, une demi-seconde de silence entre deux ; rend les places [début, durée] en secondes."""
    blanc = np.zeros(int(.5 * TAUX)); suite, places, t = [blanc], [], .5
    for y in morceaux: places.append([round(t, 2), round(len(y) / TAUX, 2)]); suite += [y, blanc]; t += (len(y) + len(blanc)) / TAUX
    x = np.concatenate(suite).astype('f4')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(TAUX), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', debit, str(ICI / 'voix' / nom)], input=x.tobytes(), check=True)
    return places


def adoucit(y, rms, plafond=.7):
    """Même force moyenne pour tous, et les éclats de consonnes arrondis."""
    e = np.sqrt(gaussian_filter1d(y ** 2, .012 * TAUX)); y = y / np.maximum(e, np.sqrt(np.mean(y ** 2)) * 1.6) * np.sqrt(np.mean(y ** 2)); y *= rms / np.sqrt(np.mean(y ** 2)); return plafond * np.tanh(y / plafond)


def coupe(y, seuil=.012):
    fort = np.flatnonzero(np.abs(y) > seuil * np.abs(y).max()); y = y[max(0, fort[0] - 400):fort[-1] + 1500].copy(); n = 300; y[:n] *= np.linspace(0, 1, n); y[-1200:] *= np.linspace(1, 0, 1200); return y


if __name__ == '__main__':
    ort.set_seed(2026); (ICI / 'voix').mkdir(exist_ok=True); code = (ICI / 'sons.js').read_text(encoding='utf8')
    versets = [re.findall(r"'([^']+)'", l) for l in re.search(r'const VERS = \[\n(.*?)\n\];', code, re.S)[1].split('\n')]; refrain = re.search(r"const REFRAIN = '([^']+)'", code)[1]
    chants = [[(t if t else refrain, a.split()) for t, a in re.findall(r"\[(?:REFRAIN|'([^']+)'), '([^']+)'\]", l)] for l in re.search(r'const CHANTS = \[\n(.*?)\n\];', code, re.S)[1].split('\n')]
    voix = [Voix('salka'), Voix('ugla')]
    morceaux = []
    for v, lignes in zip(voix, ([l for v in versets for l in v], [l for v in versets for l in v[1::2]] + [refrain])):  # la voyante, puis celle qui la reprend
        for l in lignes:
            morceaux.append(adoucit(coupe(souffle(v.dit(SONS[l], 1.45)[0])), .1))
    haut = max(np.abs(y).max() for y in morceaux); print('chuchotements : crête', haut.round(2)); S = range_([y * min(1, .95 / haut) for y in morceaux], 'souffles.mp3', '56k')
    airs = []
    for i, strophe in enumerate(chants):
        choeur = np.zeros(TAUX * 40); fin = 0
        for k in range(5):  # cinq femmes presque ensemble : chacune a sa prise, sa justesse et son retard
            rng = np.random.default_rng(100 * i + k); v = voix[k % 2]; t = .1 + rng.uniform(0, .05)
            for l, (texte, air) in enumerate(strophe):
                debut = t if not l else max(t, places[l]); y = next(y for y in (chante(*v.dit(tenu(SONS[texte]), 1.5, .3), air, np.random.default_rng(1000 * i + l), [-6, 7, 3, -9, 11][k]) for _ in range(40)) if y is not None); y /= np.sqrt(np.mean(y ** 2))
                a = int((debut + rng.uniform(0, .03)) * TAUX); choeur[a:a + len(y)] += y * [1, .9, .7, .7, .6][k]; t = debut + len(y) / TAUX + .55
                if not k: places = (places if l else [0]) + [t]
                fin = max(fin, a + len(y))
        y = coupe(choeur[:fin + 2000]); airs.append(adoucit(y, .13))
    haut = max(np.abs(y).max() for y in airs); print('chants : crête', haut.round(2)); C = range_([y * min(1, .95 / haut) for y in airs], 'chants.mp3', '64k')
    (ICI / 'sons.js').write_text(re.sub(r'const PRISES = .*', lambda _: 'const PRISES = ' + json.dumps({'souffles': S, 'chants': C}).replace('"', '') + ';', code), encoding='utf8'); print(len(S), 'chuchotements,', len(C), 'chants')
