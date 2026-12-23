/* Positions apparentes du Soleil, de la Lune, des planètes et des étoiles.
   Planètes : éléments képlériens de Standish (JPL, 1800-2050). Lune : termes principaux de Meeus. */
const Astro = (() => {
  const D = Math.PI / 180, s = x => Math.sin(x * D), c = x => Math.cos(x * D), m = x => ((x % 360) + 360) % 360;
  const EL = {
    Mercure: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    Vénus: [0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    Terre: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
    Mars: [1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    Jupiter: [5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    Saturne: [9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794]
  };
  function helio(e, T) {
    const [a, ec, I, L, w, O] = [0, 2, 4, 6, 8, 10].map(i => e[i] + e[i + 1] * T);
    const M = m(L - w), om = w - O; let E = M + ec / D * s(M);
    for (let i = 0; i < 8; i++) E -= (E - ec / D * s(E) - M) / (1 - ec * c(E));
    const x = a * (c(E) - ec), y = a * Math.sqrt(1 - ec * ec) * s(E);
    return [
      (c(om) * c(O) - s(om) * s(O) * c(I)) * x + (-s(om) * c(O) - c(om) * s(O) * c(I)) * y,
      (c(om) * s(O) + s(om) * c(O) * c(I)) * x + (-s(om) * s(O) + c(om) * c(O) * c(I)) * y,
      s(om) * s(I) * x + c(om) * s(I) * y
    ];
  }
  const EPS = 23.4365;
  const equ = (lon, lat) => ({
    ra: m(Math.atan2(s(lon) * c(EPS) - Math.tan(lat * D) * s(EPS), c(lon)) / D),
    dec: Math.asin(s(lat) * c(EPS) + c(lat) * s(EPS) * s(lon)) / D
  });
  function moonEcl(T) {
    const Lp = 218.3164477 + 481267.88123421 * T, d = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T,
      Mp = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    const lon = Lp + 6.288774 * s(Mp) + 1.274027 * s(2 * d - Mp) + 0.658314 * s(2 * d) + 0.213618 * s(2 * Mp) - 0.185116 * s(M) - 0.114332 * s(2 * F)
      + 0.058793 * s(2 * d - 2 * Mp) + 0.057066 * s(2 * d - M - Mp) + 0.053322 * s(2 * d + Mp) + 0.045758 * s(2 * d - M) - 0.040923 * s(M - Mp) - 0.03472 * s(d) - 0.030383 * s(M + Mp);
    const lat = 5.128122 * s(F) + 0.280602 * s(Mp + F) + 0.277693 * s(Mp - F) + 0.173237 * s(2 * d - F) + 0.055413 * s(2 * d - Mp + F) + 0.046271 * s(2 * d - Mp - F) + 0.032573 * s(2 * d + F);
    const dist = 385000.56 - 20905.355 * c(Mp) - 3699.111 * c(2 * d - Mp) - 2955.968 * c(2 * d) - 569.925 * c(2 * Mp);
    return { lon: m(lon), lat, dist };
  }
  function at(date, LAT, LON) {
    const jd = date.getTime() / 864e5 + 2440587.5, T = (jd - 2451545) / 36525;
    const lst = m(280.46061837 + 360.98564736629 * (jd - 2451545) + LON), yr = T * 100, prec = 1.39697 * T;
    const horiz = ({ ra, dec }) => {
      const H = lst - ra, alt = Math.asin(s(LAT) * s(dec) + c(LAT) * c(dec) * c(H)) / D;
      return { alt, az: m(Math.atan2(-c(dec) * s(H), s(dec) * c(LAT) - c(dec) * c(H) * s(LAT)) / D) };
    };
    /* étoiles : J2000 ramené à la date par une précession simple */
    const altaz = (ra, dec) => horiz({ ra: ra + yr * (46.12 + 20.04 * s(ra) * Math.tan(Math.max(-88, Math.min(88, dec)) * D)) / 3600, dec: dec + yr * 20.04 * c(ra) / 3600 });
    const E = helio(EL.Terre, T);
    const geo = p => { const x = p.map((v, i) => v - E[i]), dau = Math.hypot(...x); return { lon: m(Math.atan2(x[1], x[0]) / D + prec), lat: Math.asin(x[2] / dau) / D, dau }; };
    const S = geo([0, 0, 0]), sun = horiz(equ(S.lon, 0));
    const planets = ['Mercure', 'Saturne', 'Mars', 'Vénus', 'Jupiter'].map(name => { const q = geo(helio(EL[name], T)); return { name, dau: q.dau, ...horiz(equ(q.lon, q.lat)) }; });
    const M = moonEcl(T), moon = horiz(equ(M.lon, M.lat));
    moon.alt -= Math.asin(6378.14 / M.dist) / D * c(moon.alt); /* parallaxe */
    const el = Math.acos(c(M.lat) * c(M.lon - S.lon)) / D;
    moon.lit = (1 - c(el)) / 2; moon.waxing = m(M.lon - S.lon) < 180;
    return { sun, moon, planets, altaz };
  }
  return { at };
})();
if (typeof module !== 'undefined') module.exports = Astro;
