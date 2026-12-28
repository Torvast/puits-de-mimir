/* L'ambiance du puits, entièrement calculée (Web Audio) : aucun enregistrement, aucun échantillon. Seules les voix, en option, viennent de deux fichiers.
   La mélodie, ce sont les runes de la margelle : huit runes différentes, huit notes. Les trois mots gravés se chantent donc.
   L'ambiance démarre au premier geste sur la page : les navigateurs refusent plus tôt. Le chant des runes et des étoiles attend qu'on le demande.
   Sons.possible, .allume(), .eteint(), .sonne, .musique(oui), .runes(oui), .nature(oui), .voix(oui), .baisse(oui), .scene({…}), .goutte(x, k), .etoile(ci), .mot(n), .surChant(f), .surEtat(f)
   La mélodie d'un ciel : .partition(ciels), .compose(partition), .joue(son, fini), .wav(son), .bande(partition)
   © 2026 Torvast. SPDX-License-Identifier: CC-BY-SA-4.0 */
{
const Contexte = window.AudioContext || window.webkitAudioContext;
const hasard = (a = 0, b = 1) => a + Math.random() * (b - a), choix = l => l[Math.random() * l.length | 0], borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ré grave, la, do, ré, mi, fa, sol, la : ni majeur ni mineur, c'est le bourdon qui décide */
const NOTES = { R: 146.83, m: 220, n: 261.63, i: 293.66, th: 329.63, u: 349.23, a: 392, k: 440 };
const MOTS = [['m', 'i', 'm', 'i', 'R'], ['u', 'th', 'i', 'n'], ['a', 'u', 'k', 'a']];
/* une étoile rouge sonne grave, une bleue aiguë */
const CLOCHES = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99, 880];

/* ---------- la mélodie d'un ciel ----------
   Une aiguille fait le tour de l'horizon, du nord au nord en passant par l'est, comme le cylindre d'une boîte à musique ; chaque astre sonne quand elle passe sur lui.
   Plus il est haut, plus la note est aiguë ; plus il brille, plus elle est forte. Les étoiles blanches et bleues tintent, les jaunes et les rouges se pincent, la Lune, le Soleil et les planètes prennent les cordes graves.
   Aux quatre vents, la note du fond du puits. À la fin, le prénom, une note par rune. Aucun hasard : le même ciel donne toujours la même mélodie. */
const GAMME = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99, 880, 1046.5, 1174.66];
const RUNES = { ...NOTES, r: 196, h: 587.33, l: 698.46, s: 659.26, t: 587.33, b: 783.99, f: 523.25 };
const PAS = .36, TOUR = 64, DEBUT = 1.6;
/* ciels : un ou deux { astres : [{ az, alt, mag, ci, genre }], runes, jour } ; genre : 'etoile', 'planete', 'lune' ou 'soleil' */
function partition(ciels) {
  const notes = [], deux = ciels.length > 1, fond = [];
  ciels.forEach(({ astres, runes, jour }, k) => {
    const cote = deux ? (k ? .55 : -.55) : 0, pris = Array(TOUR).fill(0);
    astres.map((o, i) => ({ ...o, i })).sort((a, b) => a.mag - b.mag).forEach(o => { // les plus vifs choisissent leur place ; au plus deux notes ensemble
      const q = Math.round(o.az / 360 * TOUR) % TOUR, p = [0, 1, -1, 2, -2].map(d => (q + d + TOUR) % TOUR).find(n => pris[n] < 2); if (p === undefined) return;
      const f = GAMME[Math.round(borne(o.alt / 80) * (GAMME.length - 1))], grave = o.genre !== 'etoile', appui = p % 8 ? 1 : 1.15;
      notes.push({ t: DEBUT + p * PAS + pris[p]++ * .05, f: grave ? f / 2 : f, v: (grave ? .34 : borne(.30 - .05 * o.mag, .13, .36)) * appui * (deux ? .8 : 1), pan: cote || Math.sin(o.az * Math.PI / 180) * .6, son: grave || o.ci >= .45 ? 'corde' : 'cloche', ciel: k, astre: o.i });
      if (o.genre === 'lune') notes.push({ t: DEBUT + p * PAS + .02, f, v: .16, pan: cote, son: 'cloche' });
    });
    fond.push(jour);
  });
  /* les quatre vents : ré et la, la nuit ; fa et do, le jour, comme le bourdon */
  for (let i = 0; i <= 4; i++) { const jour = fond[i % fond.length]; notes.push({ t: DEBUT + i * TOUR / 4 * PAS, f: jour ? (i % 2 ? 130.81 : 174.61) : (i % 2 ? 110 : 146.83), v: .3, pan: 0, son: 'corde', vent: i % 4 }) }
  let u = DEBUT + TOUR * PAS + 1.1;
  const chante = (runes, k, pan, pas) => { runes.forEach((r, i) => { if (r !== ' ') { const f = RUNES[r] || 293.66; notes.push({ t: u, f, v: .36, pan, son: 'corde', ciel: k, rune: i }, { t: u + pas, f: f * (f > 500 ? 1 : 2), v: .07, pan: -pan, son: 'cloche' }) } u += pas * (i === runes.length - 2 ? 1.35 : 1) }); u += pas };
  ciels.forEach((c, k) => { if (k) chante(['a', 'u', 'k'], 'auk', 0, .42); chante(c.runes, k, deux ? (k ? .55 : -.55) : 0, c.runes.length > 9 ? .3 : .44) });
  notes.push(...(fond.every(j => j) ? [87.31, 174.61, 261.63] : [73.42, 146.83, 220]).map((f, i) => ({ t: u + i * .06, f, v: .34, pan: 0, son: 'corde' })), { t: u + .2, f: 587.33, v: .1, pan: 0, son: 'cloche' });
  return { notes: notes.sort((a, b) => a.t - b.t), fond, debut: DEBUT, tour: TOUR * PAS, fin: u, duree: u + 5 };
}

/* ---------- la même mélodie sur une bande à perforer ----------
   Pour les petites boîtes à musique à manivelle de quinze notes, de do à do sur deux octaves : bande de 41 mm, un trou tous les 2 mm en travers, un temps tous les 8 mm.
   La mélodie n'emploie que des touches blanches : aucune note ne change de nom, certaines changent d'octave. Un pas de l'aiguille prend 4 mm.
   Une même dent a besoin de 8 mm pour se reposer : une note trop proche passe à l'autre octave, sinon elle se tait, et la plus faible cède. */
const BANDE = { large: 41, bord: 6.5, ecart: 2, temps: 8, debut: 36, dents: 15 };
function bande({ notes, debut, tour, fin }) {
  const B = BANDE, trous = [], blanches = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  const perce = (x, n, plus) => { // la dent la plus proche de la vraie hauteur, puis les autres octaves
    const m = Math.round(69 + 12 * Math.log2(n.f / 440)), vraie = 7 * (Math.floor(m / 12) - 5) + blanches[(m % 12 + 12) % 12];
    const dent = [0, 7, 14].map(o => (vraie % 7 + 7) % 7 + o).filter(d => d < B.dents).sort((a, b) => Math.abs(a - vraie) - Math.abs(b - vraie)).find(d => !trous.some(t => t.dent === d && Math.abs(t.x - x) < B.temps));
    if (dent === undefined) return 0; trous.push({ x, dent, ...plus }); return 1;
  };
  const ciel = notes.filter(n => n.t < debut + tour + .5).sort((a, b) => b.v - a.v), pas = tour / TOUR; let muettes = 0;
  for (const n of ciel) if (!perce(B.debut + 4 * Math.round((n.t - debut) / pas), n, n.vent === undefined ? {} : { vent: n.vent })) muettes++;
  let x = B.debut + 4 * TOUR + 4, avant = null;
  for (const n of notes.filter(n => n.rune !== undefined)) { x += avant && (avant.ciel !== n.ciel || n.rune > avant.rune + 1) ? 16 : 8; perce(x, n, { rune: n.rune, ciel: n.ciel }); avant = n } // le prénom, une rune par temps
  x += 16; for (const n of notes.filter(n => n.t >= fin && n.son === 'corde')) perce(x, n, {});
  return { ...B, trous: trous.sort((a, b) => a.x - b.x || a.dent - b.dent), long: x + 14, muettes };
}

/* ---------- les voix du puits ----------
   Les seuls enregistrements du puits, chargés quand on les demande : deux voix de synthèse islandaises, Salka et Ugla (université de Reykjavík, CC BY 4.0), retouchées par outils/fabriquer-voix.py.
   Une petite scène d'aujourd'hui, avec de vrais vers en vieux norrois, tels que les donne l'édition de Guðni Jónsson : Odin vient consulter une voyante, elle lui parle du puits de Mímir et des runes, un chœur l'avertit.
   Aucune mélodie viking ne nous est parvenue : l'air est inventé, sur les notes du puits. Une note par syllabe : C, R, e, u, g et m valent do, ré, mi, fa, sol et la. */
const VERS = [
  ['Ein sat hon úti,', 'þá er inn aldni kom,', 'yggjungr ása,', 'ok í augu leit.', 'Hvers fregnið mik?', 'Hví freistið mín?'],
  ['Allt veit ek, Óðinn,', 'hvar þú auga falt,', 'í inum mæra', 'Mímisbrunni.'],
  ['Drekkr mjöð Mímir', 'morgun hverjan', 'af veði Valföðrs.'],
  ['Rúnar munt þú finna', 'ok ráðna stafi,', 'mjök stóra stafi,', 'mjök stinna stafi.', 'Veistu, hvé rísta skal?', 'Veistu, hvé ráða skal?'],
  ['Þá mælti Mímis höfuð', 'fróðligt it fyrsta orð', 'ok sagði sanna stafi.'],
  ['Hátt blæss Heimdallr,', 'horn er á lofti,', 'mælir Óðinn', 'við Míms höfuð.'],
];
const REFRAIN = 'Vituð ér enn, eða hvat?';
const CHANTS = [
  [['Hljóðs bið ek allar', 'R u g m g'], ['helgar kindir.', 'u g e R']],
  [['Fjölð veit ek fræða,', 'R R u g u'], ['fram sé ek lengra', 'g g m g u'], ['um ragna rök', 'e u e C'], ['römm sigtíva.', 'R u e R']],
  [[REFRAIN, 'm m g u g e R']],
  [['er Óðinn ferr', 'm m g u'], ['við ulf vega.', 'g u e R']],
];
/* les scènes : les vers de la voyante, le chant du chœur, et s'il chante avant elle */
const SCENES = [[0, 0, true], [1, 1], [2, 2], [3, 1], [4, 2], [5, 3]];
/* où trouver chaque prise, en secondes : [début, durée]. Souffles : tous les vers par Salka, puis un vers sur deux et le refrain par Ugla. Table écrite par outils/fabriquer-voix.py */
const PRISES = {souffles: [[0.5, 2.03], [3.03, 2.15], [5.68, 1.66], [7.84, 1.86], [10.2, 1.72], [12.42, 1.68], [14.6, 2.52], [17.63, 2.23], [20.35, 1.61], [22.47, 1.3], [24.27, 2.06], [26.83, 1.71], [29.04, 1.88], [31.42, 1.96], [33.88, 1.64], [36.02, 1.71], [38.23, 1.82], [40.55, 2.19], [43.24, 2.37], [46.11, 2.22], [48.83, 2.78], [52.1, 2.36], [54.97, 2.76], [58.23, 2.04], [60.77, 1.38], [62.65, 1.82], [64.97, 1.71], [67.18, 1.48], [69.17, 1.31], [70.98, 1.67], [73.15, 1.12], [74.77, 1.43], [76.7, 1.28], [78.48, 1.34], [80.32, 1.74], [82.56, 2.07], [85.12, 1.4], [87.02, 1.46], [88.98, 2.34]], chants: [[0.5, 15.07], [16.07, 28.1], [44.67, 10.37], [55.55, 12.52]]};
let prises = null, enRoute = null;
const chargeVoix = c => enRoute ||= Promise.all(window.Sons.fichiers.map(async f => { const r = await fetch(f); if (!r.ok) throw Error(f); const b = await r.arrayBuffer(); return new Promise((ok, non) => c.decodeAudioData(b, ok, non)?.catch?.(non)) }))
  .then(([souffles, chants]) => { prises = { souffles, chants } }, () => { setTimeout(() => { enRoute = null }, 2e4) }); // sans réseau, le puits garde le silence et réessaiera

/* Un instrument branché sur un contexte audio : en direct, ou hors ligne pour outils/verifier-sons.py */
function instrument(c, chante = () => {}) {
  const sr = c.sampleRate, garde = {};
  let scene = { alt: -30, montant: false, ete: 0, cigales: false, eclipse: 0 }, musique = true, runes = false;
  const gain = (vers, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(vers); return g };
  const filtre = (vers, type, f, q = .7) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(vers); return b };
  const cote = (vers, p) => { if (!c.createStereoPanner) return vers; const n = c.createStereoPanner(); n.pan.value = borne(p, -1, 1); n.connect(vers); return n };
  const tampon = (d, f, voies = 1) => { const n = Math.ceil(sr * d), b = c.createBuffer(voies, n, sr); for (let v = 0; v < voies; v++) f(b.getChannelData(v), n, v); return b };
  const lire = (b, vers, t, vitesse = 1, boucle = false) => { const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = vitesse; s.loop = boucle; s.connect(vers); s.start(t); return s };

  /* sortie : un limiteur doux, puis le volume général */
  const sortie = gain(c.destination, 0), limite = c.createDynamicsCompressor();
  limite.threshold.value = -16; limite.knee.value = 12; limite.ratio.value = 5; limite.attack.value = .006; limite.release.value = .3; limite.connect(sortie); // tout passe par là, sauf les voix du puits
  const nature = gain(limite, 1.6), chant = gain(limite, 1.15);
  /* l'écho du puits : quelques rebonds serrés sur la pierre, puis une queue sombre */
  const echo = c.createConvolver();
  echo.buffer = tampon(2.8, (x, n) => {
    let g = 0; for (let i = 0; i < n; i++) { const u = i / sr, k = .55 * Math.exp(-u * 1.1) + .05; g += k * (hasard(-1, 1) - g); x[i] = g * Math.exp(-u * 2.3) * borne(u / .012) * borne((2.8 - u) / .3) }
    for (const d of [.011, .019, .027, .041]) x[Math.round((d + hasard(0, .003)) * sr)] += hasard(.5, .9);
  }, 2);
  echo.connect(limite);
  const brume = gain(echo), envoi = (n, v, vers = echo) => n.connect(gain(vers, v)); // brume : l'écho de la nature, qui se coupe avec elle

  /* ---- sons courts ---- */
  const enveloppe = (p, t, pts) => { p.setValueAtTime(0, t); for (const [d, v] of pts) p.linearRampToValueAtTime(v, t + d) };
  const siffle = (vers, t, f0, f1, d, v) => { // une note d'oiseau : un sinus qui glisse
    const o = c.createOscillator(), g = gain(vers, 0); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    enveloppe(g.gain, t, [[Math.min(.012, d * .25), v], [d * .7, v * .7], [d, 0]]); o.connect(g); o.start(t); o.stop(t + d + .02);
  };
  const place = (p, loin, v = 1) => { const g = gain(nature, v * (1 - loin * .7)); envoi(g, .25 + loin * .6, brume); return cote(g, p) };
  const bulle = (vers, t, f, d, v) => { // une goutte sonne surtout par la bulle qu'elle enferme : un son bref qui monte
    const o = c.createOscillator(), g = gain(vers, 0); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.75, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(v * .001, t + d); o.connect(g); o.start(t); o.stop(t + d + .02);
  };
  const goutte = (t, pan = 0, k = .4) => {
    const g = gain(nature, .55), p = cote(g, pan * .7), f = hasard(620, 1150) / (1 + k * .55); envoi(g, .9, brume);
    bulle(p, t, f, .09 + k * .05, .1 + .13 * k); bulle(p, t + hasard(.03, .07), f * hasard(1.4, 1.9), .06, .035 + .05 * k);
    if (k > 1) { bulle(p, t, f * .42, .17, .22); bulle(p, t + hasard(.11, .17), f * 2.3, .05, .05) }
  };

  /* ---- la lyre : corde pincée de Karplus-Strong, calculée une fois par note ---- */
  const corde = f => garde['c' + f] || (garde['c' + f] = tampon(4.2, (y, n) => {
    const D = sr / f - .5, N = Math.floor(D), a = D - N, perte = 10 ** (-3 / (f * (f < 200 ? 5.2 : 4))), x = new Float32Array(N), pli = Math.max(1, Math.round(N * .21));
    let b = 0; for (let i = 0; i < N; i++) { b += .34 * (hasard(-1, 1) - b); x[i] = b }
    const lu = i => i < 0 ? 0 : y[i];
    let av = 0, haut = 0; for (let i = 0; i < n; i++) { const s = (1 - a) * lu(i - N) + a * lu(i - N - 1); y[i] = (i < N ? x[i] - x[(i + N - pli) % N] : 0) + perte * .5 * (s + av); av = s; haut = Math.max(haut, Math.abs(y[i])) }
    for (let i = 0; i < n; i++) y[i] *= .8 / haut * borne((n - i) / (sr * .4));
  }));
  const corps = filtre(chant, 'peaking', 260, 1.1); corps.gain.value = 5;
  envoi(corps, .5);
  const pince = (t, f, v, pan = 0, octave = 1) => lire(corde(f), gain(cote(corps, pan), v), t, octave);
  /* un mot gravé, une note par rune ; la page fait luire chaque rune à son tour */
  const mot = (t, n, { pas = .62, v = .3, octave = 1, reponse = false } = {}) => {
    const l = MOTS[n], temps = []; let u = t;
    l.forEach((r, i) => {
      const q = u + hasard(0, .024); temps.push(q);
      pince(q, NOTES[r], v * hasard(.82, 1) * (i ? 1 : 1.1), (i / (l.length - 1) - .5) * .5, octave);
      if (reponse) pince(q + pas * 2, NOTES[r], v * .38, .5 - i * .25, octave * 2);
      u += pas * (i === l.length - 2 ? 1.35 : 1);
    });
    pince(u + pas * .4, NOTES.R, v * .55); // la note du fond, toujours la même
    chante(n, temps); return u + pas - t;
  };
  const cloche = (t, f, v = .1, pan = 0) => {
    const g = gain(cote(chant, pan), v); envoi(g, .9);
    for (const [k, a, d] of [[1, 1, 3.2], [2.003, .32, 2], [3.01, .13, 1.1], [5.42, .05, .5]]) { const o = c.createOscillator(), e = gain(g, 0); o.frequency.value = f * k; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + .012); e.gain.exponentialRampToValueAtTime(a * .001, t + d); o.connect(e); o.start(t); o.stop(t + d + .05) }
  };

  /* ---- fonds continus : créés quand la scène les demande, puis réglés par elle ---- */
  const bruit = () => garde.bruit || (garde.bruit = tampon(9, (x, n) => { // bruit rose bouclé sans couture
    const m = n + sr, y = new Float32Array(m), b = [0, 0, 0];
    for (let i = 0; i < m; i++) { const w = hasard(-1, 1); b[0] = .99765 * b[0] + w * .099; b[1] = .963 * b[1] + w * .2965; b[2] = .57 * b[2] + w * 1.0527; y[i] = (b[0] + b[1] + b[2] + w * .1848) * .16 }
    for (let i = 0; i < n; i++) { const u = i / sr; x[i] = u < 1 ? y[i] * Math.sqrt(u) + y[n + i] * Math.sqrt(1 - u) : y[i] }
  }, 2));
  const fonds = {};
  const fond = (nom, niveau, t, creer) => {
    if (!fonds[nom]) { if (!niveau) return; const g = gain(nature, 0); creer(g); fonds[nom] = { g } }
    const f = fonds[nom]; if (f.v !== niveau) { f.v = niveau; f.g.gain.setTargetAtTime(niveau, t, 1.1) }
  };
  const insecte = (vers, periode, motif, t) => lire(tampon(periode, (x, n) => { for (let i = 0; i < n; i++) x[i] = motif(i / sr) }), vers, t, 1, true);
  const archet = (t, notes, ecart) => { // cordes frottées très bas, chacune respire à son rythme
    const g = gain(chant, 0), l = filtre(g, 'lowpass', 620, .5); envoi(g, .5);
    notes.forEach(([f, v], i) => {
      const e = gain(l, v), o = c.createOscillator(); o.frequency.value = .043 + .017 * i + ecart; o.connect(gain(e.gain, v * .45)); o.start(t);
      for (const [d, a] of [[0, 1], [5, .35]]) { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = d; s.connect(gain(e, a)); s.start(t) }
    });
    return g;
  };
  let vent, souffle, froid, chaud;
  const regle = t => {
    const s = scene, nuit = borne((-2 - s.alt) / 6), jour = 1 - nuit, chaleur = borne((s.ete - .38) * 5);
    fond('vent', .027 + .022 * (1 - s.ete), t, g => { vent = filtre(filtre(g, 'highpass', 90), 'bandpass', 330, .55); souffle = gain(vent, .5); lire(bruit(), souffle, t, .8, true) });
    fond('air', .018, t, g => lire(bruit(), filtre(filtre(g, 'highpass', 45), 'lowpass', 150, .4), t, .5, true)); // le souffle sourd de la pierre
    fond('grillons', nuit * chaleur * .032, t, g => {
      for (const [p, f, q, a] of [[.46, 4480, -.7, .8], [.53, 4710, .55, .55], [.61, 4290, .1, .35]])
        insecte(gain(cote(g, q), a), p, u => { const k = u / .034, w = k % 1; return k < 4 && w < .62 ? Math.sin(Math.PI * w / .62) ** 2 * Math.sin(6.2832 * f * u) * (.7 + .1 * (k | 0)) : 0 }, t);
      envoi(g, .15, brume);
    });
    fond('cigales', s.cigales ? borne((s.alt - 12) / 14) * .034 : 0, t, g => {
      for (const [p, q, f] of [[.1875, -.5, 5200], [.2113, .6, 6100]]) insecte(gain(filtre(cote(g, q), 'bandpass', f, 2.6), 1.6), p * 16, u => hasard(-1, 1) * (.18 + .82 * Math.sin(Math.PI * (u / p % 1)) ** 3), t);
    });
    /* le bourdon : ré et la, la nuit ; fa et do, le jour. Les mêmes notes changent alors d'humeur */
    if (musique && !froid) { froid = archet(t, [[73.42, .3], [146.83, .26], [220, .17]], 0); chaud = archet(t, [[87.31, .26], [174.61, .24], [261.63, .13]], .006) }
    if (froid) { froid.gain.setTargetAtTime(musique ? .055 * nuit : 0, t, musique ? 2.5 : .5); chaud.gain.setTargetAtTime(musique ? .045 * jour : 0, t, musique ? 2.5 : .5) }
  };

  /* une partition écrite d'avance, du début à la fin : le bourdon, puis chaque note */
  const partitionne = ({ notes, fond, fin, duree }) => {
    fond.forEach((jour, k) => { const g = archet(0, jour ? [[87.31, .26], [174.61, .24], [261.63, .13]] : [[73.42, .3], [146.83, .26], [220, .17]], k * .006).gain, v = .05 / fond.length; g.setValueAtTime(0, 0); g.linearRampToValueAtTime(v, 2.5); g.setValueAtTime(v, fin); g.linearRampToValueAtTime(0, duree - .5) });
    for (const n of notes) n.son === 'corde' ? pince(n.t, n.f, n.v, n.pan) : cloche(n.t, n.f, n.v * .5, n.pan);
  };

  /* ---- ce qui vit autour : des bêtes imaginées, à la manière des vraies ---- */
  const mesange = t => { // deux notes répétées
    const p = place(hasard(-.9, .9), hasard(.3, .8)), f = hasard(.92, 1.06);
    for (let i = 0, n = 3 + Math.random() * 4 | 0; i < n; i++) { siffle(p, t + i * .3, 4700 * f, 4500 * f, .09, .05); siffle(p, t + i * .3 + .13, 3500 * f, 3400 * f, .12, .055) }
  };
  const merle = t => { // une phrase flûtée, un gazouillis pour finir
    const p = place(hasard(-.9, .9), hasard(.3, .7)); let u = t;
    for (let i = 0, n = 4 + Math.random() * 4 | 0; i < n; i++) { const f = choix([1760, 1975, 2093, 2349, 2637]), d = hasard(.1, .26); siffle(p, u, f * hasard(.94, 1.05), f * hasard(.94, 1.06), d, .06); u += d + hasard(.02, .1) }
    for (let i = 0; i < 4; i++) { siffle(p, u, hasard(3800, 5200), hasard(4200, 6000), .045, .018); u += .06 }
  };
  const rougegorge = t => { // un filet de notes pressées, même en hiver
    const p = place(hasard(-.9, .9), hasard(.4, .8)); let u = t, f = hasard(4800, 6200);
    for (let i = 0, n = 9 + Math.random() * 9 | 0; i < n; i++) { const d = hasard(.04, .1); siffle(p, u, f, f * hasard(.8, 1.12), d, .032); f = borne(f * hasard(.8, 1.18), 2700, 6400); u += d + hasard(.004, .04) }
  };
  const chouette = t => { // un appel, un silence, une réponse tremblée, loin dans la nuit
    const p = place(hasard(-.8, .8), .85, .8), f = hasard(700, 800);
    for (const [d0, d, a, tremble] of [[0, .8, .09, 0], [3.1, .2, .05, 0], [3.7, 1.7, .1, .4]]) {
      const u = t + d0, o = c.createOscillator(), g = gain(p, 0), k = c.createOscillator(), kg = gain(g.gain, 0);
      o.frequency.setValueAtTime(f * .95, u); o.frequency.linearRampToValueAtTime(f * 1.03, u + d * .3); o.frequency.linearRampToValueAtTime(f * .96, u + d);
      enveloppe(g.gain, u, [[d * .2, a], [d * .75, a * .8], [d, 0]]); k.frequency.value = 7.5; k.connect(kg); kg.gain.setValueAtTime(0, u); kg.gain.linearRampToValueAtTime(tremble * a, u + d * .3); kg.gain.linearRampToValueAtTime(0, u + d);
      o.connect(g); o.start(u); k.start(u); o.stop(u + d + .02); k.stop(u + d + .02);
    }
  };

  /* ---- les voix du puits : branchées seulement si on les demande, sur un chemin à part ; le reste de l'ambiance n'en sait rien ---- */
  let esprits = false, chapitre = 0, monde = null, tait = 0;
  const caverne = () => monde || (monde = (() => { // un écho plus long et plus sombre que celui du puits, pour ce qui vient de loin
    const bus = gain(sortie, esprits ? 1 : 0), loin = c.createConvolver();
    loin.buffer = tampon(4.6, (x, n) => { let g = 0; for (let i = 0; i < n; i++) { const u = i / sr; g += (.5 * Math.exp(-u * .8) + .06) * (hasard(-1, 1) - g); x[i] = g * Math.exp(-u * 1.35) * borne((u - .02) / .06) * borne((4.6 - u) / .6) } }, 2);
    loin.connect(bus); return { bus, loin };
  })());
  /* une prise, d'un bord du puits et à une distance : de près on entend la bouche, de loin surtout l'écho. Rend sa durée */
  const prise = (t, bande, n, { pan = 0, v = 1, echo = .1, sourd = 7000, vitesse = 1 }) => {
    const { bus, loin } = caverne(), [a, d] = PRISES[bande][n], voie = filtre(gain(bus, v), 'lowpass', sourd, .4), s = c.createBufferSource();
    voie.connect(gain(loin, v * echo)); s.buffer = prises[bande]; s.playbackRate.value = vitesse; s.connect(cote(voie, pan)); s.start(t, a - .06, d + .16); return d / vitesse;
  };
  const LIGNES = VERS.flat().length, rang = n => VERS.slice(0, n).flat().length, REPRISES = VERS.map(l => l.length >> 1), reprise = n => LIGNES + REPRISES.slice(0, n).reduce((a, b) => a + b, 0);
  /* la voyante chuchote ses vers d'un bord à l'autre, une seconde femme les reprend tout bas ; si le chœur chante autre chose, elle pose la question du refrain */
  const murmure = (t, n, question = true) => {
    const bord = choix([-1, 1]); let u = t;
    VERS[n].forEach((_, i) => {
      const p = bord * (i % 2 ? -.5 : .5), d = prise(u, 'souffles', rang(n) + i, { pan: p, v: .13 });
      if (i % 2) prise(u + .4, 'souffles', reprise(n) + (i >> 1), { pan: -p * 1.6, v: .045, echo: .4, vitesse: .97 });
      u += d + hasard(.3, .7);
    });
    return u - t + (question ? .4 + prise(u + .4, 'souffles', reprise(VERS.length), { v: .11, echo: .16 }) : 0);
  };
  /* un chant de femmes, très loin, comme autour de Þorbjörg la voyante */
  const choeur = (t, n, { pan = 0 } = {}) => prise(t, 'chants', n, { pan, v: .074, echo: 1.6, sourd: 2600 });

  /* ---- la partition : écrite au fur et à mesure, jamais deux fois la même. Chaque voix rend l'attente avant son prochain tour ---- */
  const depart = c.currentTime + .15, quand = { regle: 0, vent: 0, goutte: depart + 2, oiseau: depart + 1.5, chouette: depart + hasard(9, 20), mot: depart + 3, esprits: depart + 5 };
  let suite = [];
  const voix = {
    regle: t => (regle(t), 1),
    vent: t => { const d = hasard(3, 7); souffle.gain.setTargetAtTime(hasard(.15, 1), t, d * .5); vent.frequency.setTargetAtTime(hasard(230, 520), t, d * .6); return d },
    goutte: t => (goutte(t, hasard(-.8, .8), hasard(.05, .3)), hasard(3.5, 11)), // les gouttes lointaines ; celles qu'on voit passent par Sons.goutte
    oiseau: t => {
      const s = scene, rare = 1 - s.ete; if (s.alt < -5 || s.eclipse > .5) return 2;
      choix(rare > .75 ? [mesange, rougegorge, rougegorge] : [mesange, merle, merle, rougegorge])(t);
      return s.montant && s.alt < 12 ? hasard(1.6, 5) : hasard(5, 11) * (1 + rare * .8); // l'aube est bavarde
    },
    chouette: t => { if (scene.alt > -8) return 3; chouette(t); return hasard(38, 85) },
    mot: t => {
      if (!runes) return 1;
      if (!suite.length) suite = Math.random() < .3 ? [0, 1, 2] : [choix([0, 0, 1, 2]), choix([1, 2])];
      const pas = (scene.alt > -2 ? .54 : .66) * (1 + .35 * scene.eclipse) * hasard(.94, 1.08);
      return mot(t, suite.shift(), { pas, v: hasard(.2, .28), octave: Math.random() < .22 ? 2 : 1, reponse: Math.random() < .3 }) + (suite.length ? hasard(1.6, 3) : hasard(5.5, 11));
    },
    esprits: t => { // une scène, puis le puits reprend toute la place
      if (!esprits) return 1; if (!prises) return chargeVoix(c), .5;
      const [vers, chant, avant] = SCENES[chapitre++ % SCENES.length], pan = hasard(-.4, .4), dit = u => murmure(u, vers, chant === 1 || chant === 3), chante = u => choeur(u, chant, { pan });
      let d = (avant ? chante : dit)(t) + hasard(1.2, 2.2); d += (avant ? dit : chante)(t + d);
      tait = t + d; return d + hasard(18, 34);
    },
  };
  return {
    sortie, goutte, cloche, mot, corde, partitionne, murmure, choeur,
    ecrire(jusque) { for (const k in voix) while (quand[k] < jusque) { const t = Math.max(quand[k], c.currentTime + .02); quand[k] = t + voix[k](t) } },
    scene(s) { scene = s; quand.regle = 0 },
    musique(oui) { musique = oui; quand.regle = 0 },
    runes(oui) { runes = oui; suite = []; quand.mot = c.currentTime + .6 },
    nature(oui) { const t = c.currentTime; for (const [g, v] of [[nature, 1.6], [brume, 1]]) if (oui || g.gain.value) { g.gain.cancelScheduledValues(t); t < depart ? g.gain.setValueAtTime(oui ? v : 0, t) : g.gain.setTargetAtTime(oui ? v : 0, t, .25) } }, // d'emblée si rien n'a encore sonné
    esprits(oui) { if (oui === esprits) return; esprits = oui; const t = c.currentTime; if (monde) { monde.bus.gain.cancelScheduledValues(t); monde.bus.gain.setTargetAtTime(oui ? 1 : 0, t, .25) } if (oui) quand.esprits = Math.max(t, tait) + .8 },
    repos(d) { quand.mot = Math.max(quand.mot, c.currentTime + d) },
  };
}

/* ---- la mélodie d'un ciel : calculée d'un bloc, puis jouée ou gardée ---- */
const HorsLigne = window.OfflineAudioContext || window.webkitOfflineAudioContext, TAUX = 44100;
let salle = null, tourne = null;
const compose = p => new Promise((ok, non) => {
  const o = new HorsLigne(2, Math.ceil(p.duree * TAUX), TAUX), j = instrument(o); j.sortie.gain.value = 1; j.partitionne(p);
  o.oncomplete = e => ok(e.renderedBuffer); try { o.startRendering()?.catch?.(non) } catch (e) { non(e) }
});
/* un fichier WAV, 16 bits, stéréo */
function wav(b) {
  const n = b.length, v = new DataView(new ArrayBuffer(44 + n * 4)), mot = (i, s) => [...s].forEach((l, k) => v.setUint8(i + k, l.charCodeAt(0))), g = b.getChannelData(0), d = b.getChannelData(1);
  mot(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); mot(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, b.sampleRate, true); v.setUint32(28, b.sampleRate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); mot(36, 'data'); v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, borne(g[i], -1, 1) * 32767, true); v.setInt16(46 + i * 4, borne(d[i], -1, 1) * 32767, true) }
  return new Blob([v.buffer], { type: 'audio/wav' });
}

/* ---- en direct ---- */
const VOLUME = 1;
let fond = 1;
let c = null, jeu = null, voulu = false, avecMusique = true, avecRunes = false, avecNature = true, avecVoix = false, derniere = null, horloge = 0, fin = 0, dernier = 0, surChant = () => {}, surEtat = () => {};
const pret = () => voulu && jeu && c.state === 'running';
const reprendre = () => { if (voulu && !document.hidden && c && c.state !== 'running') c.resume()?.catch?.(() => {}) };
const monte = (v, d) => { const p = jeu.sortie.gain, t = c.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, d) };
const ecrit = () => { if (pret()) jeu.ecrire(c.currentTime + 1.2) };
function reveil() { clearTimeout(fin); clearInterval(horloge); reprendre(); monte(VOLUME * fond, .5); ecrit(); horloge = setInterval(ecrit, 300) }
function sommeil(d) { monte(0, d); clearInterval(horloge); clearTimeout(fin); fin = setTimeout(() => c.suspend()?.catch?.(() => {}), d * 5000) }
window.Sons = {
  possible: !!Contexte, instrument,
  get sonne() { return !!pret() },
  allume() { // sans geste, le contexte reste en attente et le premier geste le réveille
    voulu = true;
    if (!c) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch {} // iPhone et iPad : se mêle à la musique déjà en cours au lieu de la couper
      c = new Contexte();
      jeu = instrument(c, (n, temps) => surChant(n, temps.map(t => performance.now() + (t - c.currentTime) * 1000)));
      if (derniere) jeu.scene(derniere);
      jeu.musique(avecMusique); jeu.runes(avecRunes); jeu.nature(avecNature); jeu.esprits(avecVoix); c.onstatechange = () => { ecrit(); surEtat() };
      document.addEventListener('visibilitychange', () => { if (voulu) document.hidden ? sommeil(.12) : reveil() });
      /* premier geste, ou retour d'un appel ou d'une alarme ; les boutons du son décident pour eux-mêmes */
      for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, x => x.target.closest?.('#listen') || reprendre(), { passive: true, capture: true });
    }
    reveil(); surEtat();
  },
  eteint() { voulu = false; if (jeu) sommeil(.25); surEtat() },
  musique(oui) { avecMusique = oui; jeu?.musique(oui) },
  runes(oui) { avecRunes = oui; jeu?.runes(oui) },
  nature(oui) { avecNature = oui; jeu?.nature(oui) }, // gouttes, vent et bêtes ; sans elle ni musique, il reste les voix seules
  voix(oui) { avecVoix = oui; jeu?.esprits(oui) }, // chuchotements et chants lointains
  fichiers: ['voix/souffles.mp3', 'voix/chants.mp3'], prepare: chargeVoix, VERS, CHANTS, REFRAIN, SCENES, PRISES,
  partition, compose, wav, bande,
  /* à appeler dans le geste, avant de composer : les navigateurs n'ouvrent le son que là */
  salle() { if (!salle) { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch {} salle = new Contexte() } salle.resume()?.catch?.(() => {}) },
  joue(son, fini = () => {}) {
    this.salle(); tourne?.stop(); const s = salle.createBufferSource(); s.buffer = son; s.connect(salle.destination); const t0 = salle.currentTime + .08; s.start(t0); tourne = s;
    s.onended = () => { if (tourne === s) { tourne = null; salle.suspend()?.catch?.(() => {}); fini() } };
    return { temps: () => salle.currentTime - t0 - (salle.outputLatency || salle.baseLatency || 0), arrete() { if (tourne === s) { tourne = null; s.onended = null; s.stop(); salle.suspend()?.catch?.(() => {}) } } };
  },
  baisse(oui, k = .18) { fond = oui ? k : 1; if (pret()) monte(VOLUME * fond, .4) }, // l'ambiance s'efface derrière une voix
  scene(s) { if (derniere && Object.keys(s).every(k => typeof s[k] === 'number' ? Math.abs(s[k] - derniere[k]) < .02 : s[k] === derniere[k])) return; derniere = s; jeu?.scene(s) },
  goutte(x, k) { if (!pret() || performance.now() - dernier < 80) return; dernier = performance.now(); jeu.goutte(c.currentTime + .01, x * 2 - 1, k) },
  etoile(ci) { if (pret() && avecRunes) jeu.cloche(c.currentTime + .03, CLOCHES[Math.round(borne((1.6 - ci) / 1.8) * (CLOCHES.length - 1))]) },
  mot(n) { if (!pret() || !avecRunes) return false; jeu.repos(6); jeu.mot(c.currentTime + .05, n, { pas: .34 }); return true },
  surChant(f) { surChant = f },
  surEtat(f) { surEtat = f },
};
}
