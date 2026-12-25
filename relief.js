/* Des objets à imprimer, d'un seul tenant, étanches, prêts à trancher : un prénom en runes, et un cadran solaire réglé pour un lieu.
   Tout est calculé dans la page, rien n'est envoyé. Demande earcut.js et Prenoms.TRACES. SPDX-License-Identifier: CC-BY-SA-4.0 */
const Relief = (() => {
  /* cotes en millimètres, en multiples de couches de 0,2 mm ; u : demi-hauteur d'une rune */
  const FORMES = {
    cle: { u: 7, marge: 4, epais: 3, relief: 1, coin: 5, chanfrein: .6, trou: 2.3, max: 120 },
    plaque: { u: 18, marge: 9, epais: 4, relief: 1.6, coin: 9, chanfrein: 1, trou: 0, max: 200 },
  };
  /* bord des traits élargis, par la distance au trait le plus proche : des boucles fermées qui ne se croisent jamais */
  function contours(traits, r, pas) { /* un trait peut avoir sa propre demi-largeur, en cinquième */
    const X = traits.flatMap(t => [t[0], t[2]]), Y = traits.flatMap(t => [t[1], t[3]]), m = traits.reduce((s, t) => Math.max(s, t[4] || r), 0) + 2 * pas;
    const x0 = Math.min(...X) - m + 1e-4, y0 = Math.min(...Y) - m + 1.3e-4, nx = Math.ceil((Math.max(...X) + m - x0) / pas) + 1, ny = Math.ceil((Math.max(...Y) + m - y0) / pas) + 1;
    const V = new Float64Array(nx * ny).fill(-9); /* positif dans la matière ; chaque trait ne touche que les cases voisines */
    for (const [a, b, c, e, q = r] of traits) {
      const vx = c - a, vy = e - b, vv = vx * vx + vy * vy || 1, bout = (v, o, n) => Math.max(0, Math.min(n - 1, Math.round((v - o) / pas))), k3 = q + 2 * pas;
      const i0 = bout(Math.min(a, c) - k3, x0, nx), i1 = bout(Math.max(a, c) + k3, x0, nx), j0 = bout(Math.min(b, e) - k3, y0, ny), j1 = bout(Math.max(b, e) + k3, y0, ny);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = x0 + i * pas, py = y0 + j * pas, k = Math.max(0, Math.min(1, ((px - a) * vx + (py - b) * vy) / vv)), d = q - Math.hypot(px - a - k * vx, py - b - k * vy) || 1e-9;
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
    /* « creux » : les boucles sont évidées dans la couche du dessus, au lieu d'être posées en relief */
    const piece = ({ pied, plein, fin, trous, T, c, Z, boucles, pieds = [], creux = false }) => {
      face(pied, trous, 0, 0, true); paroi(pied, 0, plein, .4, 0); for (const l of trous) paroi(l, 0, l, T, 0);
      if (creux) { paroi(plein, .4, plein, T, 0); paroi(plein, T, plein, Z - c, 1); paroi(plein, Z - c, fin, Z, 1); } else { paroi(plein, .4, plein, T - c, 0); paroi(plein, T - c, fin, T, 0); }
      const L = [{ l: fin, s: 1e9 }, ...boucles.map(l => ({ l, s: Math.abs(aire(l)), plein: aire(l) > 0 }))].sort((a, b) => a.s - b.s), sous = new Map(L.map(o => [o, []]));
      L.forEach((o, i) => { if (o.s < 1e9) sous.get(L.find((q, j) => j > i && dedans(o.l[0], q.l))).push(o.l); });
      for (const l of [...trous, ...pieds]) sous.get(L.find(q => dedans(l[0], q.l))).push(l);
      for (const o of L) { const h = !!o.plein !== creux; face(o.l, sous.get(o), h ? Z : T, h ? 1 : 0); if (o.s < 1e9) { const l = creux ? [...o.l].reverse() : o.l; paroi(l, T, l, Z, 1); } }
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
  /* pose l'aiguille sur la plaque : le profil (distance le long de l'aiguille, hauteur), étiré sur son épaisseur t, depuis le point O dans la direction u */
  function monte(A, { bord, T, Z, boucles, trous, profil, t, O = [0, 0], u = [0, 1] }) {
    const w = [u[1], -u[0]], lieu = (s, a) => [O[0] + a * u[0] + s * w[0], O[1] + a * u[1] + s * w[1]], a0 = profil[0][0], a1 = profil.at(-1)[0];
    A.piece({ pied: bord(.4), plein: bord(0), fin: bord(1), trous, T, c: 1, Z, boucles, pieds: [[lieu(-t / 2, a0), lieu(t / 2, a0), lieu(t / 2, a1), lieu(-t / 2, a1)]] });
    const P = profil.map(([a, z]) => s => [...lieu(s, a), z + T]), moy = k => profil.reduce((s, q) => s + q[k], 0) / profil.length, m = [...lieu(0, moy(0)), moy(1) + T], e = t / 2;
    /* chaque triangle regarde vers l'extérieur */
    const pose = (...v) => { const [a, b, c] = v, p = b.map((x, i) => x - a[i]), q = c.map((x, i) => x - a[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; A.pose(n.reduce((s, x, i) => s + x * (a[i] - m[i]), 0) > 0 ? v : [a, c, b], 2); };
    for (const s of [-e, e]) for (let i = 1; i < P.length - 1; i++) pose(P[0](s), P[i](s), P[i + 1](s));
    for (let i = 0; i < P.length - 1; i++) { const a = P[i](-e), b = P[i](e), c = P[i + 1](e), d = P[i + 1](-e); pose(a, b, c); pose(a, c, d); }
  }
  /* lat : latitude ; decal : ce que la montre a d'avance sur le Soleil moyen, en heures (0 pour un cadran d'heure solaire).
     Repère : y vers le pôle visible (le nord, ou le sud dans l'hémisphère sud), x à droite. Rend aussi les lignes d'heures, pour les vérifier. */
  const essaie = f => o => { for (const pas of [.2, .19, .21, .17]) { const P = f(o, pas); if (P.lignes.length < 3 || ferme(P.tri)) return P; } throw Error('pièce ouverte'); };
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
    const [L, H, bord] = plaque; monte(A, { bord, T, Z, boucles: contours([...traits, ...noms], r, pas), trous: [], profil, t });
    /* près de l'équateur, toute la table monte vers le pôle : le dessous reste à plat */
    const pente = polaire ? Math.tan(f * D) : 0, tri = pente ? A.tri.map(t => t.map(([x, y, z]) => [x, y, z > 0 ? z + (y + H / 2) * pente : 0])) : A.tri;
    const haut = tri.reduce((s, t) => Math.max(s, t[0][2], t[1][2], t[2][2]), 0);
    return { tri, part: A.part, long: L, haut: H, epais: haut, socle: T, relief: Z, trait: 2 * r, polaire, pente, lignes, heures: lignes.length, aiguille: { t, profil, T }, tourne: true };
  }
  /* ---------- le cadran mural ---------- */
  /* mur : la direction que regarde la façade, en degrés depuis le nord vers l'est. Repère : x à droite et y en haut pour qui regarde le mur, z vers lui.
     L'aiguille reste parallèle à l'axe de la Terre ; quand le mur l'est presque aussi (plein est, plein ouest), elle flotte à hauteur fixe et les heures deviennent parallèles. */
  function taillerMur({ lat, decal = 0, mur }, pas) {
    const D = Math.PI / 180, s = x => Math.sin(x * D), c = x => Math.cos(x * D), R = 75, N = 49, t = 3, T = 3.2, Z = T + .8, r = .6, A = atelier(), traits = [], noms = [], lignes = [];
    const droite = [-c(mur), s(mur), 0], face = [s(mur), c(mur), 0], plat = ([e, n, h]) => [e * droite[0] + n * droite[1], h, e * face[0] + n * face[1]]; /* est, nord, haut : vers le repère du mur */
    let axe = plat([0, c(lat), s(lat)]); if (axe[2] < 0) axe = axe.map(v => -v);
    const long = Math.hypot(axe[0], axe[1]), u = long > 1e-6 ? [axe[0] / long, axe[1] / long] : [0, -1], w = [u[1], -u[0]], k = axe[2] / Math.max(long, 1e-6), loin = k < .21, h = loin ? 22 : 0;
    const O = loin ? [0, 0] : [-21 * u[0], -21 * u[1]], b = loin ? 0 : Math.min(59, 60 / k), e = Math.min(2.5, b / 6);
    const profil = loin ? [[-36, 0], [-36, h - 36 * k - 2], [-34, h - 34 * k], [34, h + 34 * k], [36, h + 34 * k - 2], [36, 0]] : [[0, 0], [b - e, (b - e) * k], [b, (b - e) * k - Math.min(e, (b - e) * k / 2)], [b, 0]];
    const cote = ([x, y]) => [(x - O[0]) * u[0] + (y - O[1]) * u[1], (x - O[0]) * w[0] + (y - O[1]) * w[1]], gene = p => { const [a, q] = cote(p); return Math.abs(q) < t / 2 + 1.5 && a > profil[0][0] - 1.5 && a < profil.at(-1)[0] + 1.5; };
    /* le Soleil à cette heure-là, s'il peut éclairer la façade à un moment de l'année */
    const soleil = H => { for (const d of [0, 6, -6, 12, -12, 18, -18, 23, -23]) { const v = plat([-c(d) * s(H), c(lat) * s(d) - s(lat) * c(d) * c(H), s(lat) * s(d) + c(lat) * c(d) * c(H)]); if (v[1] > .05 && v[2] > .08) return v; } return null; };
    const cercle = (p, q, C) => { const m = p[0] * q[0] + p[1] * q[1], g = m * m - (p[0] * p[0] + p[1] * p[1] - C * C); return g > 0 ? [-m - Math.sqrt(g), -m + Math.sqrt(g)] : null; };
    const toutes = []; for (let i = -48; i < 96; i++) { const H = 15 * (i / 2 - 12 - decal), v = H > -180 && H <= 180 && soleil(H); if (v) toutes.push({ h: i / 2, H, v }); }
    for (const o of toutes) {
      /* l'ombre de l'aiguille : une droite, portée par le plan qui contient l'aiguille et le Soleil */
      const { v } = o; let q = [axe[0] - v[0] * axe[2] / v[2], axe[1] - v[1] * axe[2] / v[2]]; const n = Math.hypot(...q); q = [q[0] / n, q[1] / n];
      const base = [O[0] - v[0] * h / v[2], O[1] - v[1] * h / v[2]], vers = loin ? cote(base)[1] : q[0] * w[0] + q[1] * w[1], avant = loin || q[0] * u[0] + q[1] * u[1] >= 0, x = Math.sign(vers) * (avant ? 1 : -1) * t / 2;
      o.p = [base[0] + x * w[0], base[1] + x * w[1]]; o.q = q; o.ecart = Math.abs(vers); o.plein = o.h % 1 === 0;
    }
    const libre = (l, d) => !noms.length || ecart(l, noms) > d;
    for (const o of toutes.sort((a, b) => a.ecart - b.ecart)) {
      const { p, q } = o, I = cercle(p, q, N), J = cercle(p, q, 57); if (!I || !J) continue;
      let a = loin ? I[0] : 9, fin = I[1]; const at = x => [p[0] + x * q[0], p[1] + x * q[1]]; if (!o.plein) a = Math.max(a, fin - 4.5);
      /* le plus long morceau que l'aiguille ne recouvre pas */
      let m = [0, 0], d = null; for (let x = a; x <= fin + 1e-9; x += .5) { if (gene(at(x))) d = null; else { d ??= x; if (x - d > m[1] - m[0]) m = [d, x]; } } if (m[1] - m[0] < (o.plein ? 6 : 2)) continue; if (fin - m[1] < .6) m[1] = fin;
      traits.push([...at(m[0]), ...at(m[1])]); if (!o.plein) continue;
      lignes.push({ h: o.h, H: o.H, a: loin ? at(m[0]) : p, b: at(m[1]) }); const l = mot(String(((o.h % 24) + 24) % 24), ...at(J[1]), 3.9); if (libre(l, 3.2)) noms.push(...l);
    }
    for (let i = 0; i < 96; i++) { const a = i * Math.PI / 48, d = a + Math.PI / 48; traits.push([N * Math.cos(a), N * Math.sin(a), N * Math.cos(d), N * Math.sin(d)]); }
    const orne = (l, d = 2.2) => libre(l, d) && ecart(l, traits) > d && l.every(q => !gene([q[0], q[1]]) && !gene([q[2], q[3]])) && noms.push(...l), S = sens => [...'mimiy'].flatMap((g, i) => { const a = sens * 90 + (i - 2) * -9 * sens; return mot(g, 57 * c(a), 57 * s(a), 4); });
    orne([[-3, 69.4, 0, 72.4], [0, 72.4, 3, 69.4]], 1.1); /* la flèche vise le haut */
    for (const [x, y] of [[0, 37], [0, -37], [-33, 0], [33, 0], [-28, 24], [28, 24]]) if (orne(mot(Math.round(Math.abs(lat)) + (lat < 0 ? '°S' : '°N'), x, y, 3.2))) break;
    orne(S(1)) || orne(S(-1));
    const trous = [55, 125].map(a => rond(68 * c(a), 68 * s(a), 2.2, 32).reverse()); /* deux trous pour des vis de 4 mm */
    monte(A, { bord: d => rond(0, 0, R - d, 144), T, Z, boucles: contours([...traits, ...noms], r, pas), trous, profil, t, O, u });
    return { tri: A.tri, part: A.part, long: 2 * R, haut: 2 * R, epais: T + Math.max(...profil.map(q => q[1])), socle: T, relief: Z, trait: 2 * r, mur, plat, lignes, heures: lignes.length, tourne: true, debout: true };
  }
  const cadran = essaie((o, pas) => o.mur === undefined ? tailler(o, pas) : taillerMur(o, pas));
  /* ---------- la pierre runique ----------
     traits et bords viennent du dessin de la page, en points ; « large » : la largeur voulue en millimètres. Le pied, sans relief, s'enfonce dans un socle à part. */
  const PIERRE = { epais: 6, relief: 1.2, biseau: 1.6, jeu: .35, socle: 10 };
  function assise(L) { /* le socle : un galet plat, percé d'une fente à la mesure du pied */
    const F = PIERRE, l = L + 2 * F.jeu, e = F.epais + 2 * F.jeu, W = l + 22, H = e + 26, x = (W - l) / 2, y = (H - e) / 2, A = atelier(), c = 2, r = H / 2 - .1;
    A.piece({ pied: cadre(W, H, r, .4), plein: cadre(W, H, r, 0), fin: cadre(W, H, r, c), trous: [[[x, y], [x, y + e], [x + l, y + e], [x + l, y]]], T: F.socle, c, Z: F.socle, boucles: [] });
    return { tri: A.tri, part: A.part, long: W, haut: H, epais: F.socle, socle: F.socle, trait: 9, tourne: true };
  }
  function tailleDe(bords, large) { const X = bords[0].map(p => p[0]), Y = bords[0].map(p => p[1]), x0 = Math.min(...X), y1 = Math.max(...Y), k = large / (Math.max(...X) - x0); return { k, x0, y1, haut: (y1 - Math.min(...Y)) * k }; }
  const etanche = f => (...o) => { for (const pas of [.2, .19, .21, .17, .23]) { const P = f(pas, ...o); if (ferme(P.tri)) return P; } throw Error('pièce ouverte'); };
  const pierre = etanche((pas, { traits, bords, large }) => {
    const F = PIERRE, T = F.epais, { k, x0, y1, haut } = tailleDe(bords, large), lieu = (x, y) => [(x - x0) * k, (y1 - y) * k], A = atelier();
    const boucle = l => l.map(p => lieu(...p)), tourne = l => aire(l) < 0 ? l.map((_, i) => l[l.length - 1 - i]) : l, plein = tourne(boucle(bords[0])), fin = tourne(boucle(bords[1]));
    const pied = plein.map(([x, y], i) => { const [a, b] = fin[i], d = Math.hypot(a - x, b - y) || 1; return [x + (a - x) / d * .4, y + (b - y) / d * .4]; });
    /* un trait imprimé fait au moins 1,1 mm : deux passages d'une buse de 0,4 */
    const l = traits.map(([a, b, c, d, e], i) => { const [p, q] = lieu(a, b), [s, t] = lieu(c, d), z = (i % 7) * 1e-4; return [p + z, q + z, s + z, t + z, Math.max(.55, e * k * .62)]; });
    A.piece({ pied, plein, fin, trous: [], T, c: F.biseau, Z: T + F.relief, boucles: contours(l, .55, pas) });
    return { tri: A.tri, part: A.part, long: large, haut, epais: T + F.relief, socle: T, trait: 2 * Math.min(...l.map(t => t[4])), tourne: false, debout: false, dalle: true };
  });
  const socle = (bords, large) => { const { k } = tailleDe(bords, large), Y = Math.max(...bords[0].map(p => p[1])), bas = bords[0].filter(p => p[1] > Y - 34).map(p => p[0]); return assise((Math.max(...bas) - Math.min(...bas)) * k); };
  /* ---------- le huit : deux puits reliés, chacun avec les étoiles de son ciel ----------
     noms : deux listes de runes ; astres : pour chaque ciel, des points { x, y } dans le cercle de rayon 1 (le nord en haut), leur éclat « r » de 0 à 1, « lune » (un anneau) ou « soleil » (un disque).
     Tout le relief est à une seule hauteur : un seul changement de filament donne deux couleurs. */
  const HUIT = { h: 78, rho: 60, w: 14, epais: 4, relief: 1, biseau: 1, ciel: 41 };
  /* le tour du huit et ses traits, en millimètres : la plaque les pose en relief, la veilleuse les évide */
  function tour8(large) {
    const { h, rho, w } = HUIT, k = large / (2 * (h + rho + w)), be = Math.acos(rho / h), phi = Math.PI / 2 - be, L = large, H = 2 * (rho + w) * k;
    const lieu = (x, y) => [L / 2 + x * k, H / 2 + y * k], arc = (cx, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [cx + r * Math.cos(q), r * Math.sin(q)]; });
    /* le tour : deux grands arcs et les deux creux du croisement ; rentré de « d » millimètres, il garde le même nombre de points */
    const tour = d => { const e = w - d / k, R = rho + e, c = e / Math.cos(phi); return [[0, -c], ...arc(h, R, be - Math.PI, Math.PI - be, 90), [0, c], ...arc(-h, R, be, 2 * Math.PI - be, 90)].map(p => lieu(...p)); };
    return { h, rho, w, k, be, phi, L, H, lieu, arc, tour };
  }
  function traits8({ noms, astres, large }) {
    const F = HUIT, { h, rho, w, k, be, phi, lieu, arc } = tour8(large);
    const l = [], fil = .55, trait = (a, b, c, d, r = fil) => l.push([...lieu(a, b), ...lieu(c, d), r]), suite = p => p.slice(1).forEach((q, i) => trait(...p[i], ...q));
    /* les deux filets du ruban ; le brin du dessous s'arrête au bord du brin du dessus */
    const bord = w - 2.1 / k, cx = Math.cos(phi), sy = Math.sin(phi), brin = (s, d, t) => [t * cx - s * d * sy, s * t * sy + d * cx], bout = Math.sqrt(h * h - rho * rho), sous = (w + bord * Math.cos(2 * phi)) / Math.sin(2 * phi), autre = (w - bord * Math.cos(2 * phi)) / Math.sin(2 * phi);
    for (const r of [rho - bord, rho + bord]) { suite(arc(h, r, be - Math.PI, Math.PI - be, 80)); suite(arc(-h, r, be, 2 * Math.PI - be, 80)); }
    for (const d of [-bord, bord]) {
      trait(...brin(1, d, -bout), ...brin(1, d, bout));
      const [m, n] = d > 0 ? [autre, sous] : [sous, autre]; trait(...brin(-1, d, -bout), ...brin(-1, d, -Math.max(m, w))); trait(...brin(-1, d, Math.max(n, w)), ...brin(-1, d, bout));
    }
    /* les runes, la tête vers le dehors ; sur l'autre boucle comme sur la première, on lit dans le sens des aiguilles d'une montre */
    const rune = (q, x, y, a, u) => { for (const [e, f, g, i] of q === 'x' ? [[-.2, -.2, .2, .2], [-.2, .2, .2, -.2]] : signe(q === 'R' ? 'y' : q)) { const P = (m, n) => [x + u * (m * .92 * Math.cos(a) - n * Math.sin(a)), y + u * (m * .92 * Math.sin(a) + n * Math.cos(a))]; trait(...P(e, f), ...P(g, i), Math.max(fil, u * k * .115)); } };
    const long = (2 * (Math.PI - be) - .16) * rho; let min = 1e9;
    noms.forEach((mot, i) => {
      const grand = w * .60, u = Math.min(grand, long / (mot.length * 1.3)), fois = Math.max(1, Math.floor(long / ((mot.length + 1) * u * 1.42))), t = Array.from({ length: fois }, () => [...mot, 'x']).flat().slice(0, -1), e = Math.min(long / t.length, u * 1.75); min = Math.min(min, u * k);
      t.forEach((q, j) => { const a = (i ? 0 : Math.PI) - (j - (t.length - 1) / 2) * e / rho; if (q !== ' ') rune(q, (i ? h : -h) + rho * Math.cos(a), rho * Math.sin(a), a - Math.PI / 2, u); });
    });
    if (min < 2.6) throw Error('trop long');
    ['a', 'u', 'k'].forEach((q, j) => rune(q, (j - 1) * w * .8 * cx, (j - 1) * w * .8 * sy, phi, w * .60));
    /* les étoiles : les plus vives d'abord, jamais collées ; la Lune est un anneau */
    astres.forEach((c, i) => { const pris = []; for (const o of c) {
      const [x, y] = lieu((i ? h : -h) + o.x * F.ciel, o.y * F.ciel), r = o.lune || o.soleil ? 2.6 : .65 + .75 * o.r, seuil = q => q.r + r + .9; if (Math.hypot(o.x, o.y) > 1 || pris.some(q => Math.hypot(q.x - x, q.y - y) < seuil(q))) continue; pris.push({ x, y, r });
      if (o.lune) for (let a = 0; a < 24; a++) { const p = a * Math.PI / 12, q = p + Math.PI / 12; l.push([x + 2 * Math.cos(p), y + 2 * Math.sin(p), x + 2 * Math.cos(q), y + 2 * Math.sin(q), .6]); } else l.push([x, y, x, y, r]);
      if (pris.length > 44) break; } });
    return l.map((q, i) => { const z = (i % 7) * 1e-4; return [q[0] + z, q[1] + z, q[2] + z, q[3] + z, q[4]]; });
  }
  const huit = etanche((pas, o) => {
    const F = HUIT, { w, phi, L, H, lieu, tour } = tour8(o.large), T = F.epais, A = atelier(), fil = .55;
    /* deux trous près du croisement, pour une vis ou un cordon */
    const trous = [-1, 1].map(s => rond(...lieu(s * (w / Math.sin(phi) + 8), 0), 1.7, 28).reverse());
    A.piece({ pied: tour(.4), plein: tour(0), fin: tour(F.biseau), trous, T, c: F.biseau, Z: T + F.relief, boucles: contours(traits8(o), fil, pas) });
    return { tri: A.tri, part: A.part, long: L, haut: H, epais: T + F.relief, socle: T, trait: 2 * fil };
  });
  /* ---------- le huit en veilleuse : trois pièces, sans support ----------
     façade : un fond clair d'un millimètre, puis une couche foncée où les runes et les étoiles sont évidées ; la lumière ne passe que par là.
     coque : une boîte à la forme du huit, une feuillure pour la façade, une fente pour le fil, des trous pour l'air et deux trous de serrure pour un mur.
     pied : un berceau où la coque se pose debout. */
  const LAMPE = { clair: 1, fonce: 1.4, fond: 2, prof: 28, bord: 2, jeu: .25, appui: 1.2 };
  const facade = etanche((pas, o) => {
    const F = LAMPE, { L, H, tour } = tour8(o.large), A = atelier(), T = F.clair, Z = T + F.fonce;
    A.piece({ pied: tour(.4), plein: tour(0), fin: tour(.4), trous: [], T, c: .4, Z, creux: true, boucles: contours(traits8(o), .55, pas) });
    return { tri: A.tri, part: A.part, long: L, haut: H, epais: Z, socle: T, trait: 1.1, creux: true };
  });
  function coque(large) {
    const F = LAMPE, { h, rho, w, k, L, H, lieu, tour } = tour8(large), A = atelier(), { face, paroi } = A, envers = l => [...l].reverse(), D = F.prof, R = (rho + w) * k;
    const dehors = tour(-F.bord), dedans = tour(F.appui), feuillure = tour(-F.jeu), z = D - F.clair - F.fonce, trous = [];
    const serrure = (x, y) => [...Array.from({ length: 25 }, (_, i) => { const a = (122 + i * 296 / 24) * Math.PI / 180; return [x + 4.2 * Math.cos(a), y + 4.2 * Math.sin(a)]; }), ...Array.from({ length: 13 }, (_, i) => { const a = i * Math.PI / 12; return [x + 2.2 * Math.cos(a), y + 10 + 2.2 * Math.sin(a)]; })];
    for (const s of [-1, 1]) {
      const [x, y] = lieu(s * h, 0); trous.push(serrure(x, y + R * .25));
      for (const q of [-1, 1]) for (let i = -2; i <= 2; i++) { const a = q * Math.PI / 2 + i * .2; if (s > 0 && q < 0) continue; trous.push(rond(x + R * .8 * Math.cos(a), y + R * .8 * Math.sin(a), 2, 24)); }
    }
    { const [x, y] = lieu(h, 0); trous.push(cadre(20, 10, 3, 0).map(([a, b]) => [a + x - 10, b + y - R * .8 - 5])); } /* la fente laisse passer une prise USB */
    const pied = tour(.4 - F.bord), creux = trous.map(envers);
    face(pied, creux, 0, 0, true); paroi(pied, 0, dehors, .4, 0); paroi(dehors, .4, dehors, D, 0); for (const l of creux) paroi(l, 0, l, F.fond, 0);
    face(dedans, creux, F.fond, 0); paroi(envers(dedans), F.fond, envers(dedans), z, 0); face(feuillure, [envers(dedans)], z, 0); paroi(envers(feuillure), z, envers(feuillure), D, 0); face(dehors, [envers(feuillure)], D, 0);
    return { tri: A.tri, part: A.part, long: L + 2 * F.bord, haut: H + 2 * F.bord, epais: D, socle: D, trait: F.bord + F.appui, dalle: true };
  }
  function pied(large) { /* des hauteurs au-dessus d'une grille : rien ne surplombe */
    const F = LAMPE, { h, rho, w, k } = tour8(large), A = atelier(), R = (rho + w) * k + F.bord + .3, c = h * k, a = R * Math.sin(40 * Math.PI / 180), bas = 5, creux = 6, bout = +(c + a + 9).toFixed(4), sommet = creux + R - Math.sqrt(R * R - a * a);
    const X = [...new Set([0, c - a, ...Array.from({ length: 41 }, (_, i) => c - a + 2 * a * i / 40), c + a + 4, bout].map(v => +v.toFixed(4)))], xs = [...X.slice(1).reverse().map(v => -v), ...X];
    const forme = (r, haut) => x => { const d = Math.abs(x) - c; return Math.abs(d) <= a + 1e-3 ? haut + r - Math.sqrt(Math.max(0, r * r - d * d)) : d < 0 ? null : bas; };
    const berceau = forme(R, creux), bute = forme(R - 5, creux + 5), H = [() => bas, x => bute(x) ?? bute(c - a), x => berceau(x) ?? sommet, () => bas];
    const ys = [0, 14, 17, 17 + F.prof + .8, 31 + F.prof + .8], P = (x, y, z) => [x + bout, y, z], quad = (p, q, r, s) => { for (const t of [[p, q, r], [p, r, s]]) if (!t.some((v, i) => Math.hypot(...v.map((n, j) => n - t[(i + 1) % 3][j])) < 1e-6)) A.pose(t, 0); };
    for (let i = 0; i < xs.length - 1; i++) { const x = xs[i], u = xs[i + 1];
      H.forEach((f, j) => { const y = ys[j], v = ys[j + 1]; quad(P(x, y, f(x)), P(u, y, f(u)), P(u, v, f(u)), P(x, v, f(x))); quad(P(x, v, 0), P(u, v, 0), P(u, y, 0), P(x, y, 0)); });
      for (let j = 0; j <= H.length; j++) { const f = H[j - 1] || (() => 0), g = H[j] || (() => 0), y = ys[j], hautF = f(x) > g(x) || f(u) > g(u); if (hautF) quad(P(u, y, g(u)), P(x, y, g(x)), P(x, y, f(x)), P(u, y, f(u))); else quad(P(x, y, f(x)), P(u, y, f(u)), P(u, y, g(u)), P(x, y, g(x))); }
    }
    H.forEach((f, j) => { const y = ys[j], v = ys[j + 1]; quad(P(-bout, v, 0), P(-bout, y, 0), P(-bout, y, bas), P(-bout, v, bas)); quad(P(bout, y, 0), P(bout, v, 0), P(bout, v, bas), P(bout, y, bas)); });
    return { tri: A.tri, part: A.part, long: 2 * bout, haut: ys.at(-1), epais: Math.max(...xs.map(H[1])), socle: bas, trait: 3, tourne: true };
  }
  const veilleuse = (quoi, o) => { if (quoi === 'facade') return facade(o); const P = quoi === 'coque' ? coque(o.large) : pied(o.large); if (!ferme(P.tri)) throw Error('pièce ouverte'); return P; };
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
    const x = toile.getContext('2d'), a = P.tourne ? .62 : 0, ca = Math.cos(a), sa = Math.sin(a), ky = P.tourne ? .62 : P.dalle ? .94 : P.creux ? 1 : .72, kz = P.tourne ? .78 : P.dalle ? .8 : P.creux ? 0 : 1.25, tour = ([p, q, z]) => [p * ca - q * sa, p * sa + q * ca, z], vue = P.debout ? ([q, s, z]) => [q + z * .55, -s + z * .4] : p => { const [q, s, z] = tour(p); return [q, -s * ky - z * kz]; };
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of P.tri) for (const p of t) { const [u, v] = vue(p); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    const m = 26, e = Math.min((toile.width - 2 * m) / (x1 - x0), (toile.height - 2 * m) / (y1 - y0)), dx = toile.width / 2 - (x0 + x1) / 2 * e, dy = toile.height / 2 - (y0 + y1) / 2 * e;
    x.clearRect(0, 0, toile.width, toile.height); x.lineJoin = 'round';
    const l = P.tri.map((t, i) => { const [a, b, c] = P.debout ? t : t.map(tour), p = b.map((v, i) => v - a[i]), q = c.map((v, i) => v - a[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], L = Math.hypot(...n) || 1; return { t, part: P.part[i], n: n.map(v => v / L), loin: P.debout ? -(a[2] + b[2] + c[2]) / 3 : (a[1] + b[1] + c[1]) / 3, bas: Math.min(a[2], b[2], c[2]) }; })
      .filter(f => (P.debout ? f.n[2] - f.n[0] * .55 + f.n[1] * .4 : f.n[2] * ky - f.n[1] * .6) > .01).sort((f, g) => f.part - g.part || (P.tourne ? g.loin - f.loin : f.bas - g.bas || g.loin - f.loin));
    for (const f of l) {
      const lum = .42 + .58 * Math.max(0, f.n[2] * .8 - f.n[1] * .15 - f.n[0] * .45);
      x.fillStyle = x.strokeStyle = `rgb(${(f.part ? relief : socle).map(v => Math.round(v * lum))})`; x.lineWidth = 1.2;
      x.beginPath(); f.t.forEach((p, i) => { const [a, b] = vue(p); x[i ? 'lineTo' : 'moveTo'](dx + a * e, dy + b * e); }); x.closePath(); x.fill(); x.stroke();
    }
  }
  return { FORMES, piece, cadran, pierre, socle, huit, veilleuse, ferme, stl, apercu };
})();
if (typeof module !== 'undefined') module.exports = Relief;
