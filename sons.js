/* L'ambiance du puits, entièrement calculée (Web Audio) : aucun enregistrement, aucun échantillon, aucun fichier audio.
   La mélodie, ce sont les runes de la margelle : huit runes différentes, huit notes. Les trois mots gravés se chantent donc.
   L'ambiance démarre au premier geste sur la page : les navigateurs refusent plus tôt. Le chant des runes et des étoiles attend qu'on le demande, les voix du puits aussi.
   Sons.possible, .allume(), .eteint(), .sonne, .musique(oui), .runes(oui), .voix(oui), .baisse(oui), .scene({…}), .goutte(x, k), .etoile(ci), .mot(n), .surChant(f), .surEtat(f)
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
   Des vers en vieux norrois, tels que les donne l'édition de Guðni Jónsson : la voyante de la Völuspá, qui parle à Odin du puits de Mímir, et les runes des Hávamál.
   Aucune mélodie viking ne nous est parvenue : l'air est inventé, sur les notes du puits. Une note par syllabe ; R, C, m… sont celles de VOIX. */
const VERS = [
  ['Allt veit ek, Óðinn,', 'hvar þú auga falt,', 'í inum mæra', 'Mímisbrunni.'],
  ['Rúnar munt þú finna', 'ok ráðna stafi,', 'mjök stóra stafi,', 'mjök stinna stafi.'],
  ['Ask veit ek standa,', 'heitir Yggdrasill,', 'stendr æ yfir grænn', 'Urðarbrunni.'],
  ['Drekkr mjöð Mímir', 'morgun hverjan', 'af veði Valföðrs.'],
  ['Veistu, hvé rísta skal?', 'Veistu, hvé ráða skal?'],
];
const REFRAIN = 'Vituð ér enn, eða hvat?';
const CHANTS = [
  [['Ask veit ek standa,', 'R R m u m'], ['heitir Yggdrasill,', 'g g u e R']],
  [['Hljóðs bið ek allar', 'R u g m g'], ['helgar kindir.', 'u g e R']],
  [[REFRAIN, 'm m g u g e R']],
];
const VOIX = { C: 130.81, R: 146.83, e: 164.81, u: 174.61, g: 196, m: 220 };
/* résonances des voyelles chuchotées par des hommes : i, æ, a et u viennent des mesures de W. F. Smith (1973), les autres sont placées entre elles */
const BOUCHE = { i: [385, 2400, 2984], y: [390, 1850, 2500], e: [560, 2100, 2750], æ: [815, 1903, 2601], a: [802, 1150, 2500], ö: [600, 1500, 2400], o: [600, 960, 2420], u: [406, 1000, 2297] };
/* consonnes : [durée, part de voyelle, souffle, hauteur du souffle, résonances] ; une occlusive ferme la bouche, puis éclate */
const LEVRES = {
  s: [.13, 0, 1.15, 5600], f: [.09, 0, .4, 3000], þ: [.1, 0, .42, 4300], ð: [.055, .3, .2, 3900], h: [.07, .5, .12, 1800], v: [.05, .3, .1, 1500, 'u'], x: [.09, .15, .45, 1500], j: [.05, .7, 0, 2500, 'i'],
  l: [.065, .5, 0, 2500, [420, 1250, 2650]], r: [.085, .6, .05, 1700, [480, 1350, 1850]], m: [.075, .2, 0, 1000, [320, 1100, 2200]], n: [.07, .25, 0, 1000, [330, 1500, 2500]],
  p: [.09, 0, .5, 900], b: [.075, 0, .3, 800], t: [.09, 0, .75, 4000], d: [.07, 0, .45, 3400], k: [.095, 0, .65, 1900], g: [.075, 0, .4, 1700],
};
/* du vers aux sons : l'accent aigu allonge, le premier son du mot porte l'accent, une consonne double dure */
function dicte(vers) {
  const sons = [], simple = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y' };
  for (const mot of vers.toLowerCase().match(/[a-záéíóúýæöøþð]+|[,.?]/g) || []) {
    if (/[,.?]/.test(mot)) { sons.push({ pause: mot === ',' ? .22 : .4 }); continue }
    let syllabe = 0;
    for (let i = 0; i < mot.length; i++) {
      const l = mot[i], avant = mot[i - 1], apres = mot[i + 1], v = simple[l] || l;
      if (BOUCHE[v]) {
        const glisse = avant && ((l === 'i' || l === 'y') && avant === 'e' || l === 'u' && avant === 'a'); // ei, ey, au : une seule syllabe
        if (!glisse) syllabe++;
        sons.push({ v, long: simple[l] || l === 'æ' ? 1.7 : 1, fort: syllabe === 1 ? 1 : .72, glisse });
      } else if (l === apres && LEVRES[l]) { sons.push({ c: l, long: 1.6 }); i++ }
      else if (l === 'h' && apres === 'v') { sons.push({ c: 'x', long: 1 }, { c: 'v', long: 1 }); i++ }
      else if (l === 'f' && i && apres && !'ts'.includes(apres)) sons.push({ c: 'v', long: 1 });
      else if (l === 'g' && i && avant !== 'n') sons.push({ c: 'x', long: .8 });
      else if (LEVRES[l]) sons.push({ c: l, long: 1 });
    }
    sons.push({ mot: 1 });
  }
  return sons;
}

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
  limite.threshold.value = -16; limite.knee.value = 12; limite.ratio.value = 5; limite.attack.value = .006; limite.release.value = .3; limite.connect(sortie);
  const nature = gain(limite, 1.6), chant = gain(limite, 1.15);
  /* l'écho du puits : quelques rebonds serrés sur la pierre, puis une queue sombre */
  const echo = c.createConvolver();
  echo.buffer = tampon(2.8, (x, n) => {
    let g = 0; for (let i = 0; i < n; i++) { const u = i / sr, k = .55 * Math.exp(-u * 1.1) + .05; g += k * (hasard(-1, 1) - g); x[i] = g * Math.exp(-u * 2.3) * borne(u / .012) * borne((2.8 - u) / .3) }
    for (const d of [.011, .019, .027, .041]) x[Math.round((d + hasard(0, .003)) * sr)] += hasard(.5, .9);
  }, 2);
  echo.connect(limite);
  const envoi = (n, v) => n.connect(gain(echo, v));

  /* ---- sons courts ---- */
  const enveloppe = (p, t, pts) => { p.setValueAtTime(0, t); for (const [d, v] of pts) p.linearRampToValueAtTime(v, t + d) };
  const siffle = (vers, t, f0, f1, d, v) => { // une note d'oiseau : un sinus qui glisse
    const o = c.createOscillator(), g = gain(vers, 0); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    enveloppe(g.gain, t, [[Math.min(.012, d * .25), v], [d * .7, v * .7], [d, 0]]); o.connect(g); o.start(t); o.stop(t + d + .02);
  };
  const place = (p, loin, v = 1) => { const g = gain(nature, v * (1 - loin * .7)); envoi(g, .25 + loin * .6); return cote(g, p) };
  const bulle = (vers, t, f, d, v) => { // une goutte sonne surtout par la bulle qu'elle enferme : un son bref qui monte
    const o = c.createOscillator(), g = gain(vers, 0); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.75, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(v * .001, t + d); o.connect(g); o.start(t); o.stop(t + d + .02);
  };
  const goutte = (t, pan = 0, k = .4) => {
    const g = gain(nature, .55), p = cote(g, pan * .7), f = hasard(620, 1150) / (1 + k * .55); envoi(g, .9);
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
      envoi(g, .15);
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

  /* ---- les voix du puits : créées seulement si on les demande, sur un chemin à part ; le reste de l'ambiance n'en sait rien ----
     Chuchoter, c'est souffler à travers la bouche : du bruit, et les résonances de chaque voyelle. Chanter au loin : les mêmes résonances, sur quelques gorges mal accordées. */
  let esprits = false, chapitre = 0, monde = null, tait = 0;
  const caverne = () => monde || (monde = (() => { // un écho plus long et plus sombre que celui du puits, pour ce qui vient de loin
    const bus = gain(sortie, esprits ? 1 : 0), loin = c.createConvolver();
    loin.buffer = tampon(4.6, (x, n) => { let g = 0; for (let i = 0; i < n; i++) { const u = i / sr; g += (.5 * Math.exp(-u * .8) + .06) * (hasard(-1, 1) - g); x[i] = g * Math.exp(-u * 1.35) * borne((u - .02) / .06) * borne((4.6 - u) / .6) } }, 2);
    loin.connect(bus); return { bus, loin };
  })());
  const vise = (p, v, t, d = .014) => p.setTargetAtTime(v, t, d);
  const bouche = (vers, larges, forces) => larges.map((q, i) => { const f = filtre(gain(vers, forces[i]), 'bandpass', [600, 1400, 2500, 3700][i], q); return f });
  const forme = (tubes, r, t, k, d) => r.forEach((f, i) => vise(tubes[i].frequency, f * k[i], t, d));
  /* une voix chuchotée : quatre résonances pour les voyelles, une bande de souffle pour les consonnes. Rend sa durée */
  const chuchote = (t, vers, { pan = 0, v = .5, debit = 1, taille = 1 } = {}) => {
    const { bus, loin } = caverne(), voie = filtre(gain(bus, v * .42), 'lowpass', 6800, .4), place = cote(voie, pan), s = c.createBufferSource(), k = [taille, taille, taille];
    voie.connect(gain(loin, v * .22));
    const e = gain(place, 0), tubes = bouche(e, [4, 9, 11, 10], [.7, 1.4, 1.4, .6]), souffle = gain(place, 0), dents = filtre(souffle, 'bandpass', 4000, 1.1);
    s.buffer = bruit(); s.loop = true; for (const n of [...tubes, dents]) s.connect(n);
    let u = t; const liste = dicte(vers), elan = i => 1 - .35 * i / liste.length; // la fin du vers retombe
    liste.forEach((x, i) => {
      if (x.mot) { u += .03 * debit; return }
      if (x.pause) { vise(e.gain, 0, u, .05); vise(souffle.gain, 0, u, .03); u += x.pause * debit; return }
      if (x.v) { const d = (x.glisse ? .1 : .115) * x.long * debit * hasard(.9, 1.15); forme(tubes, BOUCHE[x.v], u, k, x.glisse ? .035 : .018); vise(e.gain, x.fort * elan(i), u, .022); vise(souffle.gain, .03, u); u += d; return }
      const [d0, voyelle, air, haut, r] = LEVRES[x.c], d = d0 * x.long * debit;
      if (r) forme(tubes, typeof r === 'string' ? BOUCHE[r] : r, u, k, .016); else { const suite = liste.slice(i + 1).find(y => y.v); if (suite) forme(tubes, BOUCHE[suite.v], u, k, .03) }
      vise(dents.frequency, haut, u, .006);
      if ('pbtdkg'.includes(x.c)) { vise(e.gain, 0, u, .008); vise(souffle.gain, 0, u, .006); vise(souffle.gain, air, u + d * .62, .003); vise(souffle.gain, .02, u + d * .62 + .02, .012) }
      else if (x.c === 'r') { for (let j = 0; j < 2 * x.long; j++) { vise(e.gain, voyelle, u + j * d / 2 / x.long, .006); vise(e.gain, .12, u + (j + .55) * d / 2 / x.long, .006) } vise(souffle.gain, air, u) } // la langue bat
      else { vise(e.gain, voyelle, u); vise(souffle.gain, air, u, .02) }
      u += d;
    });
    vise(e.gain, 0, u, .05); vise(souffle.gain, 0, u, .05); s.start(t, hasard(0, 8)); s.stop(u + .5);
    return u - t;
  };
  /* un chœur lointain : quatre voix presque à l'unisson, une syllabe par note ; aigu, ce sont des femmes, comme autour de Þorbjörg la voyante. Rend sa durée */
  const choeur = (t, lignes, { v = .5, aigu = false, pan = 0, pas = .95 } = {}) => {
    const { bus, loin } = caverne(), voie = filtre(gain(bus, (v *= aigu ? .66 : 1) * .04), 'lowpass', aigu ? 2300 : 1500, .4), place = cote(voie, pan), k = aigu ? [.86, 1.03, 1.1, 1] : [.74, .9, .98, 1]; // une voix chantée résonne plus bas qu'un chuchotement
    voie.connect(gain(loin, v * .28));
    const e = gain(place, 0), tubes = bouche(e, [5, 9, 11, 12], [1, .55, .28, .1]), gorges = [], sol = aigu ? 2 : 1;
    [[1, 0], [1, .03], [1, -.05], [aigu ? 1 : .5, .06]].forEach(([o, tard], i) => {
      const s = c.createOscillator(), a = gain(tubes[0], i === 3 ? .6 : 1), l = c.createOscillator(); s.type = 'sawtooth'; s.detune.value = [-7, 6, 11, -3][i] + hasard(-3, 3);
      for (const n of tubes.slice(1)) a.connect(n); l.frequency.value = hasard(4.3, 5.4); l.connect(gain(s.detune, hasard(9, 15))); s.connect(a); s.start(t); l.start(t); gorges.push([s, l, o * sol, Math.max(0, tard)]);
    });
    let u = t + .05, premier = true;
    for (const [texte, air] of lignes) {
      const notes = air.split(' '), sons = dicte(texte).filter(x => x.v || x.c), total = notes.length; let n = -1;
      sons.forEach((x, i) => {
        if (x.v && !x.glisse) {
          n++; const f = VOIX[notes[Math.min(n, total - 1)]], fin = n === total - 1, suite = sons.slice(i + 1).findIndex(y => y.v && !y.glisse), reste = sons.slice(i + 1, suite < 0 ? undefined : i + 1 + suite);
          for (const [s, , o, tard] of gorges) premier ? s.frequency.setValueAtTime(f * o, t) : vise(s.frequency, f * o, u + tard, .05); premier = false;
          const d = pas * (fin ? 2.1 : x.long > 1 ? 1.25 : .9) * hasard(.95, 1.06), prises = reste.filter(y => y.c).reduce((a, y) => a + LEVRES[y.c][0], 0);
          forme(tubes, BOUCHE[x.v], u, k, .05); vise(e.gain, (n ? .85 : 1) * (fin ? .8 : 1), u, .13);
          const g = reste.find(y => y.glisse); if (g) forme(tubes, BOUCHE[g.v], u + d * .55, k, .12);
          if (fin) vise(e.gain, .25, u + d * .5, .5);
          u += Math.max(.25, d - prises);
        } else if (x.c) { // les consonnes ne sont plus que des creux, tant le chant vient de loin
          const [d, voyelle, , , r] = LEVRES[x.c]; if (r) forme(tubes, typeof r === 'string' ? BOUCHE[r] : r, u, k, .03);
          vise(e.gain, premier ? 0 : r ? .3 + voyelle * .4 : .08, u, .03); u += premier ? 0 : d;
        }
      });
      vise(e.gain, 0, u, .16); u += .75;
    }
    for (const [s, l] of gorges) { s.stop(u + 1.2); l.stop(u + 1.2) }
    return u - t;
  };
  /* un moment de voix : deux souffles qui se suivent d'un bord à l'autre, ou un chant, très loin */
  const murmure = (t, n) => {
    let u = t; const cote_ = choix([-1, 1]), vers = VERS[n];
    vers.forEach((l, i) => { const p = cote_ * (i % 2 ? -.55 : .55), d = chuchote(u, l, { pan: p, v: .5, debit: 1.3 }); if (i % 2) chuchote(u + .34, l, { pan: -p * 1.5, v: .2, debit: 1.38, taille: 1.15 }); u += d + hasard(.35, .8) });
    if (n !== 4 || Math.random() < .5) u += .5 + chuchote(u + .5, REFRAIN, { pan: 0, v: .42, debit: 1.45, taille: 1.08 });
    return u - t;
  };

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
    esprits: t => { // un chuchotement, un chant, un ou deux chuchotements ; entre eux, le puits reprend toute la place
      if (!esprits) return 1;
      const n = chapitre++, d = n % 3 === 1 ? choeur(t, CHANTS[(n / 3 | 0) % CHANTS.length], { aigu: n % 6 === 4, pan: hasard(-.4, .4) }) : murmure(t, (n - ((n + 1) / 3 | 0)) % VERS.length);
      tait = t + d; return d + hasard(14, 28);
    },
  };
  return {
    sortie, goutte, cloche, mot, corde, partitionne, murmure, choeur,
    ecrire(jusque) { for (const k in voix) while (quand[k] < jusque) { const t = Math.max(quand[k], c.currentTime + .02); quand[k] = t + voix[k](t) } },
    scene(s) { scene = s; quand.regle = 0 },
    musique(oui) { musique = oui; quand.regle = 0 },
    runes(oui) { runes = oui; suite = []; quand.mot = c.currentTime + .6 },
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
let c = null, jeu = null, voulu = false, avecMusique = true, avecRunes = false, avecVoix = false, derniere = null, horloge = 0, fin = 0, dernier = 0, surChant = () => {}, surEtat = () => {};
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
      jeu.musique(avecMusique); jeu.runes(avecRunes); jeu.esprits(avecVoix); c.onstatechange = () => { ecrit(); surEtat() };
      document.addEventListener('visibilitychange', () => { if (voulu) document.hidden ? sommeil(.12) : reveil() });
      /* premier geste, ou retour d'un appel ou d'une alarme ; les boutons du son décident pour eux-mêmes */
      for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, x => x.target.closest?.('#listen') || reprendre(), { passive: true, capture: true });
    }
    reveil(); surEtat();
  },
  eteint() { voulu = false; if (jeu) sommeil(.25); surEtat() },
  musique(oui) { avecMusique = oui; jeu?.musique(oui) },
  runes(oui) { avecRunes = oui; jeu?.runes(oui) },
  voix(oui) { avecVoix = oui; jeu?.esprits(oui) }, // chuchotements et chants lointains
  partition, compose, wav, bande, dicte, VERS, CHANTS, REFRAIN,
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
