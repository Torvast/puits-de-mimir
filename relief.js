/* Un prénom en runes, en volume : une plaque aux coins ronds et des runes en relief, d'un seul tenant, étanche, prête à trancher.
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
    const V = new Float64Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const px = x0 + i * pas, py = y0 + j * pas; let d = 1e9;
      for (const [a, b, c, e] of traits) { const vx = c - a, vy = e - b, k = Math.max(0, Math.min(1, ((px - a) * vx + (py - b) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(px - a - k * vx, py - b - k * vy)); }
      V[j * nx + i] = r - d || 1e-9; /* positif dans la rune */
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

  /* runes : liste de clés de TRACES ; rend les triangles et les cotes */
  function piece(runes, forme) {
    const F = FORMES[forme], pasRune = 1.36, bord = F.trou ? 2 * F.trou + 6 : F.marge + 1;
    const u = Math.min(F.u, (F.max - bord - F.marge) / (runes.length * pasRune)), r = Math.max(.6, u * .125);
    const L = bord + runes.length * pasRune * u + F.marge, H = 2 * u + 2 * F.marge, coin = Math.min(F.coin, H / 2 - .1), T = F.epais, Z = T + F.relief;
    const traits = runes.map((k, i) => Prenoms.TRACES[k].map(([a, b, c, d]) => [bord + (i + .5) * pasRune * u + a * u * .92, H / 2 + b * (u - r), bord + (i + .5) * pasRune * u + c * u * .92, H / 2 + d * (u - r)]));
    const lettres = traits.map(t => contours(t, r, Math.max(.12, r / 7))), tri = [];
    const face = (dehors, trous, z, dessous) => {
      const P = [dehors, ...trous], pts = P.flat(), at = []; let n = 0; for (const l of P.slice(0, -1)) at.push(n += l.length);
      const x = earcut.default(pts.flat(), at);
      for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [x[i], x[i + 1], x[i + 2]].map(k => pts[k]), s = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), t = [a, b, c].map(p => [...p, z]); tri.push((s > 0) !== !!dessous ? t : [t[0], t[2], t[1]]); }
    };
    /* paroi entre deux boucles semblables, matière à gauche */
    const paroi = (bas, z0, haut, z1) => bas.forEach((p, i) => { const j = (i + 1) % bas.length, a = [...p, z0], b = [...bas[j], z0], c = [...haut[j], z1], d = [...haut[i], z1]; tri.push([a, b, c], [a, c, d]); });
    const c = F.chanfrein, plein = cadre(L, H, coin, 0), fin = cadre(L, H, coin, c), pied = cadre(L, H, coin, .4), trou = F.trou ? [rond(2 * F.trou + 1.2, H / 2, F.trou).reverse()] : [];
    face(pied, trou, 0, true); paroi(pied, 0, plein, .4); paroi(plein, .4, plein, T - c); paroi(plein, T - c, fin, T); for (const t of trou) paroi(t, 0, t, T);
    const tout = lettres.flat(), pleins = tout.filter(l => aire(l) > 0), creux = tout.filter(l => aire(l) < 0);
    face(fin, [...trou, ...pleins], T); for (const l of creux) face(l, [], T);
    for (const l of tout) paroi(l, T, l, Z);
    for (const l of lettres) { const o = l.filter(b => aire(b) > 0), t = l.filter(b => aire(b) < 0); for (const b of o) face(b, t, Z); }
    return { tri, long: L, haut: H, epais: Z, socle: T, trait: 2 * r };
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
  /* aperçu : vue de trois quarts, éclairée d'en haut à gauche ; deux teintes, celles du socle et des runes */
  function apercu(toile, P, socle, relief) {
    const x = toile.getContext('2d'), k = [.93, .3], vue = ([a, b, c]) => [a, -b * .72 - c * 1.25], coins = [[0, 0, 0], [P.long, P.haut, P.epais]].map(vue), m = 26;
    const e = Math.min((toile.width - 2 * m) / P.long, (toile.height - 2 * m) / (coins[0][1] - coins[1][1])), dx = (toile.width - P.long * e) / 2, dy = toile.height / 2 - (coins[0][1] + coins[1][1]) / 2 * e;
    x.clearRect(0, 0, toile.width, toile.height); x.lineJoin = 'round';
    const l = P.tri.map(t => { const [a, b, c] = t, p = b.map((v, i) => v - a[i]), q = c.map((v, i) => v - a[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], L = Math.hypot(...n) || 1; return { t, n: n.map(v => v / L), z: Math.max(a[2], b[2], c[2]), bas: Math.min(a[2], b[2], c[2]) }; })
      .filter(f => f.n[2] * 1 - f.n[1] * .6 > .01).sort((f, g) => (f.bas >= P.socle - 1e-6) - (g.bas >= P.socle - 1e-6) || f.bas - g.bas || g.t[0][1] - f.t[0][1]);
    for (const f of l) {
      const lum = .42 + .58 * Math.max(0, f.n[2] * .8 - f.n[1] * .15 - f.n[0] * .45), rune = f.z > P.socle + 1e-6;
      x.fillStyle = x.strokeStyle = `rgb(${(rune ? relief : socle).map(v => Math.round(v * lum))})`; x.lineWidth = 1.2;
      x.beginPath(); f.t.forEach((p, i) => { const [a, b] = vue(p); x[i ? 'lineTo' : 'moveTo'](dx + a * e, dy + b * e); }); x.closePath(); x.fill(); x.stroke();
    }
  }
  return { FORMES, piece, stl, apercu };
})();
if (typeof module !== 'undefined') module.exports = Relief;
