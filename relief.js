/* Des objets à imprimer, d'un seul tenant, étanches, prêts à trancher : un prénom en runes, et un cadran solaire réglé pour un lieu.
   Tout est calculé dans la page, rien n'est envoyé. Demande earcut.js et Prenoms.TRACES. SPDX-License-Identifier: CC-BY-SA-4.0 */
const Relief = (() => {
  /* cotes en millimètres, en multiples de couches de 0,2 mm ; u : demi-hauteur d'une rune */
  const FORMES = {
    cle: { u: 7, marge: 4, epais: 3, relief: 1, coin: 5, chanfrein: .6, trou: 2.3, max: 120 },
    plaque: { u: 18, marge: 9, epais: 4, relief: 1.6, coin: 9, chanfrein: 1, trou: 0, max: 200 },
  };
  /* bord des traits élargis, par la distance au trait le plus proche : des boucles fermées qui ne se croisent jamais */
  function contours(traits, r, pas) {
    const X = traits.flatMap(t => [t[0], t[2]]), Y = traits.flatMap(t => [t[1], t[3]]), m = r + 2 * pas;
    const x0 = Math.min(...X) - m + 1e-4, y0 = Math.min(...Y) - m + 1.3e-4, nx = Math.ceil((Math.max(...X) + m - x0) / pas) + 1, ny = Math.ceil((Math.max(...Y) + m - y0) / pas) + 1;
    const V = new Float64Array(nx * ny).fill(-9); /* positif dans la matière ; chaque trait ne touche que les cases voisines */
    for (const [a, b, c, e] of traits) {
      const vx = c - a, vy = e - b, vv = vx * vx + vy * vy || 1, bout = (v, o, n) => Math.max(0, Math.min(n - 1, Math.round((v - o) / pas))), k3 = r + 2 * pas;
      const i0 = bout(Math.min(a, c) - k3, x0, nx), i1 = bout(Math.max(a, c) + k3, x0, nx), j0 = bout(Math.min(b, e) - k3, y0, ny), j1 = bout(Math.max(b, e) + k3, y0, ny);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = x0 + i * pas, py = y0 + j * pas, k = Math.max(0, Math.min(1, ((px - a) * vx + (py - b) * vy) / vv)), d = r - Math.hypot(px - a - k * vx, py - b - k * vy) || 1e-9;
        if (d > V[j * nx + i]) V[j * nx + i] = d;
      }
    }
    const H = (i, j) => 2 * (j * nx + i), W = (i, j) => H(i, j) + 1, pt = new Map(), suite = new Map();
    const point = (k, i, j, a, b) => { if (!pt.has(k)) { const t = a / (a - b); pt.set(k, k % 2 ? [x0 + i * pas, y0 + (j + t) * pas] : [x0 + (i + t) * pas, y0 + j * pas]); } return k; };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = V[j * nx + i], b = V[j * nx + i + 1], c = V[(j + 1) * nx + i + 1], d = V[(j + 1) * nx + i], q = (a > 0) | (b > 0) << 1 | (c > 0) << 2 | (d > 0) << 3;
      if (!q || q === 15) continue;
      const S = () => point(H(i, j), i, j, a, b), E = () => point(W(i + 1, j), i + 1, j, b, c), N = () => point(H(i, j + 1), i, j + 1, d, c), O = () => point(W(i, j), i, j, a, d);
      /* l'intérieur reste à gauche du sens de marche */
      const lie = (p, s) => suite.set(p(), s());
      switch (q) {
        case 1: lie(S, O); break; case 2: lie(E, S); break; case 3: lie(E, O); break; case 4: lie(N, E); break; case 6: lie(N, S); break; case 7: lie(N, O); break;
        case 8: lie(O, N); break; case 9: lie(S, N); break; case 11: lie(E, N); break; case 12: lie(O, E); break; case 13: lie(S, E); break; case 14: lie(O, S); break;
        case 5: if (a + b + c + d > 0) { lie(S, E); lie(N, O); } else { lie(S, O); lie(N, E); } break;
        case 10: if (a + b + c + d > 0) { lie(O, S); lie(E, N); } else { lie(E, S); lie(O, N); } break;
      }
    }
    const boucles = [];
    while (suite.size) { const l = []; let k = suite.keys().next().value; while (suite.has(k)) { l.push(pt.get(k)); const s = suite.get(k); suite.delete(k); k = s; } boucles.push(affine(l, .02)); }
    return boucles.filter(l => l.length > 2 && Math.abs(aire(l)) > .05);
  }
  const aire = l => l.reduce((s, [x, y], i) => { const [a, b] = l[(i + 1) % l.length]; return s + x * b - a * y; }, 0) / 2;
  /* retire les points alignés à « tol » millimètre près */
  function affine(l, tol) {
    const garde = (a, b) => { /* Douglas-Peucker entre deux indices */
      const [x, y] = l[a], [z, w] = l[b % l.length], L = Math.hypot(z - x, w - y) || 1; let m = 0, k = -1;
      for (let i = a + 1; i < b; i++) { const d = Math.abs((l[i][0] - x) * (w - y) - (l[i][1] - y) * (z - x)) / L; if (d > m) { m = d; k = i; } }
      return m > tol ? [...garde(a, k), ...garde(k, b)] : [l[a]];
    };
    const n = l.length; let loin = 0, m = 0; l.forEach((p, i) => { const d = Math.hypot(p[0] - l[0][0], p[1] - l[0][1]); if (d > m) { m = d; loin = i; } });
    return [...garde(0, loin), ...garde(loin, n)];
  }
  const rond = (x, y, r, n = 48) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);
  /* rectangle aux coins ronds, rentré de « e » : toujours le même nombre de points, pour relier un étage à l'autre */
  const cadre = (L, H, r, e) => [[L - r, r, -90], [L - r, H - r, 0], [r, H - r, 90], [r, r, 180]].flatMap(([x, y, a]) => Array.from({ length: 13 }, (_, i) => { const b = (a + i * 7.5) * Math.PI / 180; return [x + (r - e) * Math.cos(b), y + (r - e) * Math.sin(b)]; }));

  const dedans = ([x, y], l) => { let k = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [c, d] = l[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) k = !k; } return k; };
  /* les outils communs : des faces planes trouées, des parois ; « part » dit à quoi appartient chaque triangle (0 socle, 1 relief, 2 aiguille) */
  function atelier() {
    const tri = [], part = [], pose = (x, p) => { tri.push(x); part.push(p); };
    const face = (dehors, trous, z, p, dessous) => {
      const P = [dehors, ...trous], pts = P.flat(), at = []; let n = 0; for (const l of P.slice(0, -1)) at.push(n += l.length);
      const x = earcut.default(pts.flat(), at);
      for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [x[i], x[i + 1], x[i + 2]].map(k => pts[k]), s = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), t = [a, b, c].map(q => [...q, z]); pose((s > 0) !== !!dessous ? t : [t[0], t[2], t[1]], p); }
    };
    /* paroi entre deux boucles semblables, matière à gauche */
    const paroi = (bas, z0, haut, z1, p) => bas.forEach((q, i) => { const j = (i + 1) % bas.length, a = [...q, z0], b = [...bas[j], z0], c = [...haut[j], z1], d = [...haut[i], z1]; pose([a, b, c], p); pose([a, c, d], p); });
    /* socle, puis relief posé dessus : chaque boucle est rangée dans la plus petite qui la contient, ce qui permet des anneaux et des lettres dans des anneaux */
    const piece = ({ pied, plein, fin, trous, T, c, Z, boucles, pieds = [] }) => {
      face(pied, trous, 0, 0, true); paroi(pied, 0, plein, .4, 0); paroi(plein, .4, plein, T - c, 0); paroi(plein, T - c, fin, T, 0); for (const l of trous) paroi(l, 0, l, T, 0);
      const L = [{ l: fin, s: 1e9 }, ...boucles.map(l => ({ l, s: Math.abs(aire(l)), plein: aire(l) > 0 }))].sort((a, b) => a.s - b.s), sous = new Map(L.map(o => [o, []]));
      L.forEach((o, i) => { if (o.s < 1e9) sous.get(L.find((q, j) => j > i && dedans(o.l[0], q.l))).push(o.l); });
      for (const l of [...trous, ...pieds]) sous.get(L.find(q => dedans(l[0], q.l))).push(l);
      for (const o of L) { face(o.l, sous.get(o), o.plein ? Z : T, o.plein ? 1 : 0); if (o.s < 1e9) paroi(o.l, T, o.l, Z, 1); }
    };
    return { tri, part, pose, face, paroi, piece };
  }
  /* runes : liste de clés de TRACES ; rend les triangles et les cotes */
  function piece(runes, forme) {
    const F = FORMES[forme], pasRune = 1.36, bord = F.trou ? 2 * F.trou + 6 : F.marge + 1;
    const u = Math.min(F.u, (F.max - bord - F.marge) / (runes.length * pasRune)), r = Math.max(.6, u * .125);
    const L = bord + runes.length * pasRune * u + F.marge, H = 2 * u + 2 * F.marge, coin = Math.min(F.coin, H / 2 - .1), T = F.epais, Z = T + F.relief;
    const traits = runes.map((k, i) => Prenoms.TRACES[k].map(([a, b, c, d]) => [bord + (i + .5) * pasRune * u + a * u * .92, H / 2 + b * (u - r), bord + (i + .5) * pasRune * u + c * u * .92, H / 2 + d * (u - r)]));
    const A = atelier(), trous = F.trou ? [rond(2 * F.trou + 1.2, H / 2, F.trou).reverse()] : [];
    A.piece({ pied: cadre(L, H, coin, .4), plein: cadre(L, H, coin, 0), fin: cadre(L, H, coin, F.chanfrein), trous, T, c: F.chanfrein, Z, boucles: traits.flatMap(t => contours(t, r, Math.max(.12, r / 7))) });
    return { tri: A.tri, part: A.part, long: L, haut: H, epais: Z, socle: T, trait: 2 * r };
  }

  /* ---------- le cadran solaire ---------- */
  /* chiffres et signes, en traits, dans une boîte de 0,8 sur 2 : comme les runes, le haut en positif */
  const ligne = (...p) => p.slice(1).map((q, i) => [...p[i], ...q]);
  const SIGNES = {
    0: ligne([-.15, 1], [.15, 1], [.4, .6], [.4, -.6], [.15, -1], [-.15, -1], [-.4, -.6], [-.4, .6], [-.15, 1]), 1: ligne([-.3, .55], [.05, 1], [.05, -1]), 2: ligne([-.4, .6], [-.15, 1], [.15, 1], [.4, .65], [.4, .3], [-.4, -1], [.42, -1]),
    3: ligne([-.4, .7], [-.12, 1], [.15, 1], [.4, .7], [.4, .35], [.12, .08], [.4, -.25], [.4, -.65], [.15, -1], [-.15, -1], [-.4, -.7]), 4: ligne([.2, -1], [.2, 1], [-.45, -.4], [.45, -.4]), 5: ligne([.38, 1], [-.33, 1], [-.38, .1], [.12, .2], [.4, -.1], [.4, -.65], [.12, -1], [-.15, -1], [-.4, -.75]),
    6: ligne([.3, 1], [-.2, .5], [-.4, -.1], [-.4, -.65], [-.15, -1], [.15, -1], [.4, -.65], [.4, -.3], [.15, 0], [-.15, 0], [-.4, -.3]), 7: ligne([-.4, 1], [.4, 1], [-.1, -1]), 8: ligne([-.12, .08], [-.36, .35], [-.36, .7], [-.12, 1], [.12, 1], [.36, .7], [.36, .35], [.12, .08], [.4, -.25], [.4, -.65], [.15, -1], [-.15, -1], [-.4, -.65], [-.4, -.25], [-.12, .08], [.12, .08]),
    9: ligne([-.3, -1], [.2, -.5], [.4, .1], [.4, .65], [.15, 1], [-.15, 1], [-.4, .65], [-.4, .3], [-.15, 0], [.15, 0], [.4, .3]), '°': ligne([-.05, 1], [.2, .75], [-.05, .5], [-.3, .75], [-.05, 1]), N: ligne([-.4, -1], [-.4, 1], [.4, -1], [.4, 1]), S: ligne([.4, .7], [.15, 1], [-.15, 1], [-.4, .7], [-.4, .35], [.4, -.3], [.4, -.7], [.15, -1], [-.15, -1], [-.4, -.7]),
    '^': ligne([0, -1], [0, 1], [-.4, .45]).concat([[0, 1, .4, .45]]), y: [[0, -1, 0, 1], [0, 0, -.6, -.9], [0, 0, .6, -.9]],
  };
  const signe = k => SIGNES[k] || Prenoms.TRACES[k];
  /* un mot écrit droit, centré en (x, y), de demi-hauteur u ; quelques centièmes de millimètre d'écart évitent les alignements parfaits, que le découpage en triangles digère mal */
  const mot = (s, x, y, u, pas = 1.14) => [...s].flatMap((k, i) => signe(k).map(([a, b, c, d]) => { const o = x + (i - (s.length - 1) / 2) * pas * u, v = y + o * o * 1e-5; return [o + a * u, v + b * u, o + c * u, v + d * u]; }));
  /* chaque arête doit servir une fois dans chaque sens : c'est ce qui rend la pièce étanche */
  function ferme(tri) {
    const n = new Map(), id = p => p.map(Math.fround).join(); for (const t of tri) for (let i = 0; i < 3; i++) { const k = id(t[i]) + '|' + id(t[(i + 1) % 3]); if (n.has(k)) return false; n.set(k, 1); }
    for (const k of n.keys()) { const [a, b] = k.split('|'); if (!n.has(b + '|' + a)) return false; } return true;
  }
  const ecart = (A, B) => { let m = 1e9; for (const [a, b, c, d] of A) for (const [e, f, g, h] of B) for (let i = 0; i <= 6; i++) { const x = a + (c - a) * i / 6, y = b + (d - b) * i / 6, vx = g - e, vy = h - f, k = Math.max(0, Math.min(1, ((x - e) * vx + (y - f) * vy) / (vx * vx + vy * vy || 1))); m = Math.min(m, Math.hypot(x - e - k * vx, y - f - k * vy)); } return m; };
  /* lat : latitude ; decal : ce que la montre a d'avance sur le Soleil moyen, en heures (0 pour un cadran d'heure solaire).
     Repère : y vers le pôle visible (le nord, ou le sud dans l'hémisphère sud), x à droite. Rend aussi les lignes d'heures, pour les vérifier. */
  const cadran = o => { let P; for (const pas of [.2, .19, .21, .17]) if (ferme((P = tailler(o, pas)).tri)) return P; throw Error('pièce ouverte'); };
  function tailler({ lat, decal = 0 }, pas) {
    const D = Math.PI / 180, f = Math.abs(lat), sud = lat < 0 ? -1 : 1, t = 3, T = 3.2, Z = T + .8, r = .6, polaire = f < 20, A = atelier(), traits = [], lignes = [], noms = [];
    /* angle horaire de chaque heure, tant que le Soleil peut être levé (au solstice d'été, moins trois degrés) */
    const c0 = -Math.tan(f * D) * Math.tan(23.44 * D), Hmax = c0 <= -1 ? 180 : Math.acos(c0) / D - 3, angle = h => 15 * (h - 12 - decal), demi = [];
    for (let i = -48; i < 96; i++) { const H = angle(i / 2); if (H > -180 && H <= 180 && Math.abs(H) <= Hmax) demi.push({ h: i / 2, H }); }
    const texte = h => String(((h % 24) + 24) % 24), libre = (l, d) => !noms.length || ecart(l, noms) > d;
    /* les noms d'heures, en partant de midi : si deux se gênent, le plus loin de midi s'efface */
    const nomme = (o, x, y) => { const l = mot(texte(o.h), x, y, 3.9); if (libre(l, 3.2)) noms.push(...l); };
    const midi = (a, b) => Math.abs(a.H) - Math.abs(b.H);
    let profil, y0, plaque;
    if (polaire) {
      /* près de l'équateur : la table est inclinée jusqu'à l'axe de la Terre, l'aiguille lui est parallèle, et les heures aussi */
      const p = 24, L = 150, H = 100; y0 = -26; plaque = [L, H];
      const x = o => sud * (Math.sign(o.H) * t / 2 + p * Math.tan(o.H * D));
      for (const o of demi.filter(o => Math.abs(o.H) < 84 && Math.abs(x(o)) < L / 2 - 9).sort(midi)) {
        const X = x(o), plein = o.h % 1 === 0, serre = Math.abs(X) < t / 2 + 1.5; if (!serre) { traits.push([X, plein ? -26 : 20, X, 26]); if (plein) lignes.push({ ...o, a: [X, -26], b: [X, 26] }); } if (plein) nomme(o, X, 36);
      }
      const g = p / Math.cos(f * D); profil = [[-26, 0], [-26, g - 2], [-24, g], [24, g], [26, g - 2], [26, 0]];
      noms.push(...mot(sud > 0 ? '^N' : '^S', 60, -38, 3.4), ...mot(Math.round(f) + '°', -60, -38, 3.4)); for (const l of [mot('mimiy', 0, -38, 3.6, 1.36)]) noms.push(...l);
      const q = (d, k) => cadre(L, H, 9, d).map(([a, b]) => [a - L / 2, b - H / 2]); plaque.push(q);
    } else {
      /* cadran horizontal : l'aiguille vise le pôle, inclinée de la latitude */
      const R = 70, N = 49, corr = Math.max(0, Math.min(1, (66 - f) / 12)); y0 = -21 * corr; plaque = [2 * R, 2 * R];
      const b = Math.min(38 - y0, 60 / Math.tan(f * D)), k = Math.tan(f * D), e = Math.min(2.5, b / 6);
      profil = [[y0, 0], [y0 + b - e, (b - e) * k], [y0 + b, (b - e) * k - Math.min(e, (b - e) * k / 2)], [y0 + b, 0]];
      const tour = (x, y, dx, dy, C) => { const m = x * dx + y * dy; return -m + Math.sqrt(m * m - (x * x + y * y - C * C)); }; /* distance jusqu'au cercle de rayon C */
      for (const o of demi.sort(midi)) {
        const q = Math.atan2(Math.sin(f * D) * Math.sin(o.H * D), Math.cos(o.H * D)), dx = sud * Math.sin(q), dy = Math.cos(q), x = sud * Math.sign(o.H) * (Math.abs(o.H) <= 90 ? 1 : -1) * t / 2, fin = tour(x, y0, dx, dy, N), plein = o.h % 1 === 0;
        let s = plein ? 9 : fin - 4.5; const gene = s => Math.abs(x + s * dx) < t / 2 + 1.5 && y0 + s * dy > y0 - 1.5 && y0 + s * dy < y0 + b + 1.5; while (s < fin && gene(s)) s += .5;
        if (s < fin - 1) { traits.push([x + s * dx, y0 + s * dy, x + fin * dx, y0 + fin * dy]); if (plein) lignes.push({ ...o, a: [x, y0], b: [x + fin * dx, y0 + fin * dy] }); }
        if (plein) { const u = tour(x, y0, dx, dy, 57); nomme(o, x + u * dx, y0 + u * dy); }
      }
      for (let i = 0; i < 96; i++) { const a = i * Math.PI / 48, c = a + Math.PI / 48; traits.push([N * Math.cos(a), N * Math.sin(a), N * Math.cos(c), N * Math.sin(c)]); }
      const orne = (l, d = 2.2) => { if (libre(l, d) && ecart(l, traits) > d) noms.push(...l); };
      orne([[-3, 63.4, 0, 66.6], [0, 66.6, 3, 63.4]], 1.1); orne(mot(Math.round(f) + (sud > 0 ? '°N' : '°S'), 0, y0 - 16, 3.6)); /* la flèche vise le pôle */
      orne([...'mimiy'].flatMap((k, i) => { const a = (-90 + (i - 2) * 9) * D; return mot(k, 57 * Math.cos(a), 57 * Math.sin(a), 4); }));
      plaque.push((d) => rond(0, 0, R - d, 144));
    }
    const [L, H, bord] = plaque, pied = [[-t / 2, profil[0][0]], [t / 2, profil[0][0]], [t / 2, profil.at(-1)[0]], [-t / 2, profil.at(-1)[0]]];
    A.piece({ pied: bord(.4), plein: bord(0), fin: bord(1), trous: [], T, c: 1, Z, boucles: contours([...traits, ...noms], r, pas), pieds: [pied] });
    /* l'aiguille : le profil, étiré sur son épaisseur ; chaque triangle regarde vers l'extérieur */
    const P = profil.map(([y, z]) => [y, z + T]), m = [0, P.reduce((s, q) => s + q[0], 0) / P.length, P.reduce((s, q) => s + q[1], 0) / P.length];
    const pose = (...v) => { const [a, b, c] = v, p = b.map((x, i) => x - a[i]), q = c.map((x, i) => x - a[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; A.pose(n.reduce((s, x, i) => s + x * (a[i] - m[i]), 0) > 0 ? v : [a, c, b], 2); };
    for (const x of [-t / 2, t / 2]) for (let i = 1; i < P.length - 1; i++) pose([x, ...P[0]], [x, ...P[i]], [x, ...P[i + 1]]);
    for (let i = 0; i < P.length - 1; i++) { const a = [-t / 2, ...P[i]], b = [t / 2, ...P[i]], c = [t / 2, ...P[i + 1]], d = [-t / 2, ...P[i + 1]]; pose(a, b, c); pose(a, c, d); }
    /* près de l'équateur, toute la table monte vers le pôle : le dessous reste à plat */
    const pente = polaire ? Math.tan(f * D) : 0, tri = pente ? A.tri.map(t => t.map(([x, y, z]) => [x, y, z > 0 ? z + (y + H / 2) * pente : 0])) : A.tri;
    const haut = tri.reduce((s, t) => Math.max(s, t[0][2], t[1][2], t[2][2]), 0);
    return { tri, part: A.part, long: L, haut: H, epais: haut, socle: T, relief: Z, trait: 2 * r, polaire, pente, lignes, heures: lignes.length, aiguille: { t, profil, T }, tourne: true };
  }
  /* STL binaire, en millimètres */
  function stl(tri) {
    const v = new DataView(new ArrayBuffer(84 + 50 * tri.length)); [..."Le puits de Mimir, runes a imprimer (mm)"].forEach((c, i) => v.setUint8(i, c.charCodeAt(0)));
    v.setUint32(80, tri.length, true);
    tri.forEach(([a, b, c], i) => {
      const p = b.map((x, k) => x - a[k]), q = c.map((x, k) => x - a[k]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1;
      [...n.map(x => x / l), ...a, ...b, ...c].forEach((x, k) => v.setFloat32(84 + 50 * i + 4 * k, x, true));
    });
    return new Blob([v], { type: 'model/stl' });
  }
  /* aperçu : vue de trois quarts, éclairée d'en haut à gauche ; deux teintes, celles du socle et du relief */
  function apercu(toile, P, socle, relief) {
    const x = toile.getContext('2d'), a = P.tourne ? .62 : 0, ca = Math.cos(a), sa = Math.sin(a), ky = P.tourne ? .62 : .72, kz = P.tourne ? .78 : 1.25, tour = ([p, q, z]) => [p * ca - q * sa, p * sa + q * ca, z], vue = p => { const [q, s, z] = tour(p); return [q, -s * ky - z * kz]; };
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of P.tri) for (const p of t) { const [u, v] = vue(p); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    const m = 26, e = Math.min((toile.width - 2 * m) / (x1 - x0), (toile.height - 2 * m) / (y1 - y0)), dx = toile.width / 2 - (x0 + x1) / 2 * e, dy = toile.height / 2 - (y0 + y1) / 2 * e;
    x.clearRect(0, 0, toile.width, toile.height); x.lineJoin = 'round';
    const l = P.tri.map((t, i) => { const [a, b, c] = t.map(tour), p = b.map((v, i) => v - a[i]), q = c.map((v, i) => v - a[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], L = Math.hypot(...n) || 1; return { t, part: P.part[i], n: n.map(v => v / L), loin: (a[1] + b[1] + c[1]) / 3, bas: Math.min(a[2], b[2], c[2]) }; })
      .filter(f => f.n[2] * ky - f.n[1] * .6 > .01).sort((f, g) => f.part - g.part || (P.tourne ? g.loin - f.loin : f.bas - g.bas || g.loin - f.loin));
    for (const f of l) {
      const lum = .42 + .58 * Math.max(0, f.n[2] * .8 - f.n[1] * .15 - f.n[0] * .45);
      x.fillStyle = x.strokeStyle = `rgb(${(f.part ? relief : socle).map(v => Math.round(v * lum))})`; x.lineWidth = 1.2;
      x.beginPath(); f.t.forEach((p, i) => { const [a, b] = vue(p); x[i ? 'lineTo' : 'moveTo'](dx + a * e, dy + b * e); }); x.closePath(); x.fill(); x.stroke();
    }
  }
  return { FORMES, piece, cadran, ferme, stl, apercu };
})();
if (typeof module !== 'undefined') module.exports = Relief;
