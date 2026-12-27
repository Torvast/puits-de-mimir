/* Positions apparentes du Soleil, de la Lune, des planètes et des étoiles.
   Planètes : éléments képlériens de Standish (JPL, 1800-2050). Lune : séries de Meeus. */
const Astro = (() => {
  const D = Math.PI / 180, s = x => Math.sin(x * D), c = x => Math.cos(x * D), m = x => ((x % 360) + 360) % 360;
  const EL = {
    Mercure: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    Vénus: [0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    Terre: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
    Mars: [1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    Jupiter: [5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    Saturne: [9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
    /* invisibles à l'œil nu : seulement pour l'astrologie moderne */
    Uranus: [19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.9542763, 0.40805281, 74.01692503, 0.04240589],
    Neptune: [30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664],
    Pluton: [39.48211675, -0.00031596, 0.2488273, 0.0000517, 17.14001206, 0.00004818, 238.92903833, 145.20780515, 224.06891629, -0.04062942, 110.30393684, -0.01183482]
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
  /* inclinaison de l'axe de la Terre à la date (Meeus, 22.2) : elle a perdu 0,03° de 1800 à 2050 */
  const eps0 = T => 23.4392911 - 0.0130042 * T;
  const equ = (lon, lat, e) => ({
    ra: m(Math.atan2(s(lon) * c(e) - Math.tan(lat * D) * s(e), c(lon)) / D),
    dec: Math.asin(s(lat) * c(e) + c(lat) * s(e) * s(lon)) / D
  });
  /* Lune, Meeus chap. 47 : [D, M, M', F, longitude, distance] puis [D, M, M', F, latitude], en millionièmes de degré et en mètres */
  const ML = [[0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888],
    [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620],
    [1, 0, 0, 0, -34720, 108743], [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782],
    [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675],
    [2, -1, 1, 0, 4036, -12831], [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403], [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0],
    [2, -1, -2, 0, 2390, 10056], [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751], [0, 2, 0, 0, -2069, 0], [2, -2, -1, 0, 2048, -4950],
    [2, 0, 1, -2, -1773, 4130], [2, 0, 0, 2, -1595, 0], [4, -1, -1, 0, 1215, -3958], [0, 0, 2, 2, -1110, 0], [3, 0, -1, 0, -892, 3258], [2, 1, 1, 0, -810, 2616], [4, -1, -2, 0, 759, -1897],
    [0, 2, -1, 0, -713, -2117], [2, 2, -1, 0, -700, 2354], [2, 1, -2, 0, 691, 0], [2, -1, 0, -2, 596, 0], [4, 0, 1, 0, 549, -1423], [0, 0, 4, 0, 537, -1117], [4, -1, 0, 0, 520, -1571],
    [1, 0, -2, 0, -487, -1739], [2, 1, 0, -2, -399, 0], [0, 0, 2, -2, -381, -4421], [1, 1, 1, 0, 351, 0], [3, 0, -2, 0, -340, 0], [4, 0, -3, 0, 330, 0], [2, -1, 2, 0, 327, 0],
    [0, 2, 1, 0, -323, 1165], [1, 1, -1, 0, 299, 0], [2, 0, 3, 0, 294, 0], [2, 0, -1, -2, 0, 8752]];
  const MB = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
    [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211],
    [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794], [0, 0, 0, 3, -1749], [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475],
    [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335], [0, 0, 3, 1, 1107], [4, 0, 0, -1, 1021], [4, 0, -1, 1, 833], [0, 0, 1, -3, 777], [4, 0, -2, 1, 671],
    [2, 0, 0, -3, 607], [2, 0, 2, -1, 596], [2, -1, 1, -1, 491], [2, 0, -2, 1, -451], [0, 0, 3, -1, 439], [2, 0, 2, 1, 422], [2, 0, -3, -1, 421], [2, 1, -1, 1, -366],
    [2, 1, 0, 1, -351], [4, 0, 0, 1, 331], [2, -1, 1, 1, 315], [2, -2, 0, -1, 302], [0, 0, 1, 3, -283], [2, 1, 1, -1, -229], [1, 1, 0, -1, 223], [1, 1, 0, 1, 223],
    [0, 1, -2, -1, -220], [2, 1, -1, -1, -220], [1, 0, 1, 1, -185], [2, -1, -2, -1, 181], [0, 1, 2, 1, -177], [4, 0, -2, -1, 176], [4, -1, -1, -1, 166], [1, 0, 1, -1, -164],
    [4, 0, 1, -1, 132], [1, 0, -1, -1, -119], [4, -1, 0, -1, 115], [2, -2, 0, 1, 107]];
  /* temps terrestre moins temps universel, en secondes, tous les dix ans depuis 1800 (Morrison et ses collègues, 2021, puis l'IERS ; une estimation après 2026) */
  const DTS = [18.4, 15.7, 16.5, 10.8, 7.6, 9.3, 9, 2.4, -3.2, -3.9, -2, 11.1, 21.6, 24.4, 24.4, 28.9, 33.1, 39.9, 50.5, 56.9, 63.8, 66.1, 69.4, 69.1, 69.7, 71.4];
  const DT = T => { const x = Math.max(0, Math.min(24.999, T * 10 + 20)), i = Math.floor(x); return (DTS[i] + (DTS[i + 1] - DTS[i]) * (x - i)) / 86400 / 36525; };
  function moonEcl(T0) {
    const T = T0 + DT(T0), q = T * T, Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * q, d = 297.8501921 + 445267.1114034 * T - 0.0018819 * q, M = 357.5291092 + 35999.0502909 * T - 0.0001536 * q,
      Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * q, F = 93.272095 + 483202.0175233 * T - 0.0036539 * q, e = 1 - 0.002516 * T;
    let lon = 3958 * s(119.75 + 131.849 * T) + 1962 * s(Lp - F) + 318 * s(53.09 + 479264.29 * T), lat = -2235 * s(Lp) + 382 * s(313.45 + 481266.484 * T) + 175 * s(119.75 + 131.849 * T - F) + 175 * s(119.75 + 131.849 * T + F) + 127 * s(Lp - Mp) - 115 * s(Lp + Mp), dist = 385000560;
    for (const [a, b, g, f, l, r] of ML) { const x = a * d + b * M + g * Mp + f * F, k = e ** Math.abs(b); lon += l * k * s(x); dist += r * k * c(x); }
    for (const [a, b, g, f, l] of MB) lat += l * e ** Math.abs(b) * s(a * d + b * M + g * Mp + f * F);
    return { lon: m(Lp + lon / 1e6), lat: lat / 1e6, dist: dist / 1000 };
  }
  const jde = date => (date.getTime() / 864e5 + 2440587.5 - 2451545) / 36525;
  /* Soleil, Meeus chap. 25, avec les petites secousses que lui donnent Vénus, Jupiter et la Lune : longitude de la date et distance en unités astronomiques */
  function sunEcl(T0) {
    const T = T0 + DT(T0), q = T * T, M = 357.52911 + 35999.05029 * T - 0.0001537 * q, e = 0.016708634 - 0.000042037 * T;
    const C = (1.914602 - 0.004817 * T) * s(M) + (0.019993 - 0.000101 * T) * s(2 * M) + 0.000289 * s(3 * M), u = T + 1; /* u : siècles depuis 1900 */
    const P = 0.00134 * c(153.23 + 22518.7541 * u) + 0.00154 * c(216.57 + 45037.5082 * u) + 0.002 * c(312.69 + 32964.3577 * u) + 0.00179 * s(350.74 + 445267.1142 * u) + 0.00178 * s(231.19 + 20.2 * u);
    return { lon: m(280.46646 + 36000.76983 * T + 0.0003032 * q + C + P - 0.00569), dist: 1.000001018 * (1 - e * e) / (1 + e * c(M + C)) };
  }
  const sunLon = T => sunEcl(T).lon;
  /* ombre de la Terre à hauteur de la Lune : rayons en degrés, écart entre les centres, part du diamètre lunaire dans l'ombre.
     L'air de la Terre grossit cette ombre : rayon de 6 459 km, comme Astronomy Engine (la NASA prend 1 % de plus que la Terre, l'Astronomical Almanac 2 % de l'ombre) */
  function shadow(date) {
    const T = jde(date), M = moonEcl(T), S = sunEcl(T), lon = m(S.lon + 180), rs = 0.26656 / S.dist, ps = 0.00244 / S.dist, ombre = Math.asin(6459 / M.dist) / D, size = Math.asin(1737.4 / M.dist) / D;
    const sep = Math.acos(Math.min(1, c(M.lat) * c(M.lon - lon))) / D, umbra = ombre + ps - rs, penumbra = ombre + ps + rs;
    return { lon, sep, size, umbra, penumbra, mag: (umbra + size - sep) / (2 * size) };
  }
  /* ---- pleines lunes ---- */
  const LUNE = 29.530588861, enDate = jd => new Date((jd - 2440587.5) * 864e5), rang = d => Math.floor((d / 864e5 + 2440587.5 - 2451550.09766) / LUNE);
  /* la phase numéro k (0 : nouvelle lune, 0,5 : pleine lune) : l'instant où la Lune est à cet angle du Soleil */
  function phase(k) {
    const but = m(k * 360); let t = 2451550.09766 + LUNE * k;
    for (let i = 0; i < 6; i++) { const T = (t - 2451545) / 36525; t -= (m(moonEcl(T).lon - sunLon(T) - but + 180) - 180) / 12.1907; }
    return enDate(t);
  }
  /* pleines lunes entre deux dates : distance, éclipse éventuelle, et place entre l'apogée (0) et le périgée (1) les plus proches */
  function fullMoons(from, to) {
    const out = [];
    for (let k = rang(+from) - 1; ; k++) {
      const date = phase(k + .5); if (date >= to) return out; if (date < from) continue;
      const D0 = x => moonEcl(jde(new Date(+date + x * 36e5))).dist, dist = D0(0); let near = null, far = null;
      for (let x = 0; x < 400 && !(near && far); x += 6) for (const y of x ? [x, -x] : [0]) { const [a, b, z] = [D0(y - 6), D0(y), D0(y + 6)]; if (b <= a && b <= z) near ??= b; if (b >= a && b >= z) far ??= b; }
      let peak = +date, u = shadow(date);
      if (u.sep < 2) { for (let w = 36e5; w > 1e3; w /= 2) { const [a, b, z] = [peak - w, peak, peak + w].map(x => shadow(new Date(x)).sep); if (a < b && a <= z) peak -= w; else if (z < b) peak += w; } u = shadow(new Date(peak)); }
      out.push({ date, dist, close: (far - dist) / (far - near), mag: u.mag, pen: (u.penumbra + u.size - u.sep) / (2 * u.size), peak: new Date(peak) });
    }
  }
  /* le moment où regarder une pleine lune d'ici : l'éclipse à son plus profond si la Lune est levée, sinon une nuit bien noire, Lune haute, au plus près de la phase */
  function watch(f, LAT, LON) {
    let best = null;
    if (f.mag > .02) for (let o = -120; o <= 120; o += 5) { const date = new Date(+f.peak + o * 6e4), g = shadow(date).mag; if (g > .02 && (!best || g > best.mag + 1e-4) && at(date, LAT, LON).moon.alt > 4) best = { date, mag: g }; }
    if (best) return best;
    for (let o = 0; o <= 900; o += 20) for (const y of o ? [o, -o] : [0]) {
      const date = new Date(+f.date + y * 6e4), A = at(date, LAT, LON), note = Math.min(A.moon.alt, 25) - Math.max(0, A.sun.alt + 9) * 3 - o / 60;
      if (!best || note > best.note) best = { date, note, mag: 0 };
    }
    return best;
  }

  /* ---- zodiaque : longitudes comptées depuis l'équinoxe de la date, comme le font les signes ---- */
  function zodiac(date) {
    const lieu = d => { const T = jde(d), E = helio(EL.Terre, T + DT(T)), o = { Soleil: { lon: sunLon(T), lat: 0 }, Lune: moonEcl(T) };
      for (const n of ['Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton']) { const x = helio(EL[n], T + DT(T)).map((v, i) => v - E[i]); o[n] = { lon: m(Math.atan2(x[1], x[0]) / D + 1.39697 * T), lat: Math.asin(x[2] / Math.hypot(...x)) / D }; }
      return o; };
    const a = lieu(date), b = lieu(new Date(+date + 432e5));
    return Object.keys(a).map(name => ({ name, lon: a[name].lon, lat: a[name].lat, back: m(b[name].lon - a[name].lon) > 180 }));
  }
  /* l'ascendant, degré de l'écliptique qui se lève à l'est, et le milieu du ciel, celui qui passe au méridien */
  function angles(date, LAT, LON) {
    const jd = date.getTime() / 864e5 + 2440587.5, l = m(280.46061837 + 360.98564736629 * (jd - 2451545) + LON), EPS = eps0(jde(date));
    const asc = m(Math.atan2(c(l), -(s(l) * c(EPS) + Math.tan(LAT * D) * s(EPS))) / D);
    /* au-delà des cercles polaires, la formule rend parfois le point qui se couche : on garde toujours celui de l'est */
    return { asc: s(l - equ(asc, 0, EPS).ra) > 0 ? m(asc + 180) : asc, mc: m(Math.atan2(s(l), c(l) * c(EPS)) / D) };
  }
  /* longitude (de la date) et latitude écliptiques d'une étoile donnée en coordonnées J2000 */
  const E0 = eps0(0);
  const starLon = (ra, dec, date) => ({ lon: m(Math.atan2(s(ra) * c(E0) + Math.tan(dec * D) * s(E0), c(ra)) / D + J2000(date)), lat: Math.asin(s(dec) * c(E0) - c(dec) * s(E0) * s(ra)) / D });
  const J2000 = date => 1.39697 * jde(date); /* ce que la précession a ajouté aux longitudes depuis l'an 2000 */

  /* prochaine éclipse, partielle ou totale, dont la Lune est levée ici : l'instant où elle y est la plus profonde */
  function nextEclipse(from, LAT, LON) {
    let k = Math.floor((from.getTime() / 864e5 + 2440587.5 - 2451550.09766) / 29.530588861) - 1;
    for (let n = 0; n < 200; n++, k++) {
      let t = (2451550.09766 + 29.530588861 * (k + 0.5) - 2440587.5) * 864e5;
      for (let w = 432e5; w > 3e4; w /= 2) { const [a, b, z] = [t - w, t, t + w].map(x => shadow(new Date(x)).sep); if (a < b && a <= z) t -= w; else if (z < b) t += w; }
      if (t < +from || shadow(new Date(t)).mag < 0.02) continue;
      let best = null;
      for (let o = -120; o <= 120; o += 5) { const d = new Date(t + o * 6e4), g = shadow(d).mag; if (g > 0.02 && at(d, LAT, LON).moon.alt > 4 && (!best || g > best.mag + 1e-4)) best = { date: d, mag: g }; }
      if (best) return { ...best, peak: new Date(t), total: shadow(new Date(t)).mag >= 1 };
    }
    return null;
  }
  /* équation du temps, en minutes : ce que le vrai Soleil a d'avance sur le Soleil moyen, celui des montres */
  const equation = date => { const T = jde(date), S = equ(sunEcl(T).lon, 0, eps0(T)).ra; return 4 * (m(280.46646 + 36000.76983 * (T + DT(T)) - S + 180) - 180); };

  /* ---- éclipses de Soleil, vues d'un lieu : ici la parallaxe change tout ---- */
  /* part du diamètre du Soleil mordue (mag), part de sa surface cachée (obsc), écart entre les centres et demi-diamètres en degrés.
     Totale ou annulaire : avec la petite Lune de la NASA (ru, 0,272281 rayon terrestre), car le Soleil passe encore par les vallées du bord */
  function solar(date, LAT, LON) {
    const T = jde(date), S = sunEcl(T), M = moonEcl(T), jd = date.getTime() / 864e5 + 2440587.5, l = m(280.46061837 + 360.98564736629 * (jd - 2451545) + LON);
    const eps = eps0(T), ua = 149597870.7, f = 1 / 298.257, u = Math.atan((1 - f) * Math.tan(LAT * D)) / D;
    const vec = (lon, lat, d) => { const x = d * c(lat) * c(lon), y = d * c(lat) * s(lon), z = d * s(lat); return [x, y * c(eps) - z * s(eps), y * s(eps) + z * c(eps)]; };
    const moi = [6378.14 * c(u) * c(l), 6378.14 * c(u) * s(l), 6378.14 * (1 - f) * s(u)], ici = v => v.map((x, i) => x - moi[i]);
    const a = ici(vec(S.lon, 0, S.dist * ua)), b = ici(vec(M.lon, M.lat, M.dist)), A = Math.hypot(...a), B = Math.hypot(...b), dot = (p, q) => p.reduce((t, x, i) => t + x * q[i], 0);
    const cr = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sep = Math.atan2(Math.hypot(...cr), dot(a, b)) / D;
    const rs = Math.asin(695700 / A) / D, rm = Math.asin(1737.9 / B) / D, ru = Math.asin(1736.65 / B) / D, haut = [c(LAT) * c(l), c(LAT) * s(l), s(LAT)], est = [-s(l), c(l), 0], nord = [-s(LAT) * c(l), -s(LAT) * s(l), c(LAT)];
    const place = (v, n) => ({ alt: Math.asin(dot(v, haut) / n) / D, az: m(Math.atan2(dot(v, est), dot(v, nord)) / D) });
    const mag = Math.max(0, (rs + rm - sep) / (2 * rs));
    let obsc = 0;
    if (sep <= Math.abs(rm - rs)) obsc = Math.min(1, (rm / rs) ** 2);
    else if (sep < rs + rm) {
      const x = (sep * sep + rs * rs - rm * rm) / (2 * sep), y = sep - x, seg = (r, h) => r * r * Math.acos(Math.max(-1, Math.min(1, h / r))) - h * Math.sqrt(Math.max(0, r * r - h * h));
      obsc = (seg(rs, x) + seg(rm, y)) / (Math.PI * rs * rs);
    }
    return { mag, obsc, sep, rs, rm, sun: place(a, A), moon: place(b, B), total: ru >= rs && sep <= ru - rs, ring: ru < rs && sep <= rs - ru };
  }
  /* le déroulé local autour d'une nouvelle lune t (en ms), ou rien si le Soleil n'est pas touché d'ici */
  function solarHere(t, LAT, LON) {
    const f = x => { const q = solar(new Date(x), LAT, LON); return q.sep - q.rs - q.rm; };
    let peak = null; for (let o = -210; o <= 210; o += 10) { const v = f(t + o * 6e4); if (!peak || v < peak.v) peak = { x: t + o * 6e4, v }; }
    let a = peak.x - 6e5, b = peak.x + 6e5; for (let i = 0; i < 28; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (f(u) < f(v)) b = v; else a = u; }
    const max = (a + b) / 2; if (f(max) >= 0) return null;
    const bord = sens => { let x = max, y = max + sens * 126e5; for (let i = 0; i < 26; i++) { const z = (x + y) / 2; if (f(z) < 0) x = z; else y = z; } return x; };
    return { begin: bord(-1), max, end: bord(1) };
  }
  /* prochaine éclipse de Soleil visible d'ici, même partielle : l'instant où elle est la plus profonde, Soleil levé */
  function nextSolar(from, LAT, LON) {
    for (let k = rang(+from) - 1, n = 0; n < 400; n++, k++) {
      const nl = phase(k), lat = moonEcl(jde(nl)).lat; if (Math.abs(lat) > 1.65 || +nl < +from - 4 * 36e5) continue;
      const h = solarHere(+nl, LAT, LON); if (!h) continue;
      const vu = x => solar(new Date(x), LAT, LON); let best = null;
      for (let i = 0; i <= 120; i++) { const x = i === 120 ? h.max : h.begin + (h.end - h.begin) * i / 120, q = vu(x); if (x >= +from && q.sun.alt > 1 && (!best || q.mag > best.mag)) best = { x, ...q }; }
      if (!best || best.mag < .05) continue;
      const leve = x => vu(x).sun.alt > -.3;
      return { ...best, date: new Date(best.x), begin: new Date(h.begin), end: new Date(h.end), max: new Date(h.max), upBegin: leve(h.begin), upEnd: leve(h.end) };
    }
    return null;
  }
  function at(date, LAT, LON) {
    const jd = date.getTime() / 864e5 + 2440587.5, T = (jd - 2451545) / 36525;
    const lst = m(280.46061837 + 360.98564736629 * (jd - 2451545) + LON), prec = 1.39697 * T;
    const horiz = ({ ra, dec }) => {
      const H = lst - ra, alt = Math.asin(s(LAT) * s(dec) + c(LAT) * c(dec) * c(H)) / D;
      return { alt, az: m(Math.atan2(-c(dec) * s(H), s(dec) * c(LAT) - c(dec) * c(H) * s(LAT)) / D) };
    };
    /* étoiles : J2000 ramené à la date par les trois rotations de la précession (Meeus, 21.2 à 21.4), justes aussi près des pôles */
    const [ze, zz, th] = [[2306.2181, .30188, .017998], [2306.2181, 1.09468, .018203], [2004.3109, -.42665, -.041833]].map(([p, q, r]) => T * (p + T * (q + T * r)) / 3600), ct = c(th), st = s(th);
    const altaz = (ra, dec) => { const cd = c(dec), sd = s(dec), a = cd * s(ra + ze), k = cd * c(ra + ze), b = ct * k - st * sd; return horiz({ ra: Math.atan2(a, b) / D + zz, dec: Math.atan2(st * k + ct * sd, Math.hypot(a, b)) / D }); };
    /* les planètes et la Terre suivent le temps terrestre, comme la Lune et le Soleil */
    const TT = T + DT(T), eps = eps0(T), E = helio(EL.Terre, TT);
    const geo = p => { const x = p.map((v, i) => v - E[i]), dau = Math.hypot(...x); return { lon: m(Math.atan2(x[1], x[0]) / D + prec), lat: Math.asin(x[2] / dau) / D, dau }; };
    const S = sunEcl(T), sun = horiz(equ(S.lon, 0, eps));
    const planets = ['Mercure', 'Saturne', 'Mars', 'Vénus', 'Jupiter'].map(name => { const q = geo(helio(EL[name], TT)); return { name, dau: q.dau, ...horiz(equ(q.lon, q.lat, eps)) }; });
    const M = moonEcl(T), moon = horiz(equ(M.lon, M.lat, eps));
    moon.alt -= Math.asin(6378.14 / M.dist) / D * c(moon.alt); /* parallaxe */
    const el = Math.acos(c(M.lat) * c(M.lon - S.lon)) / D;
    moon.lit = (1 - c(el)) / 2; moon.waxing = m(M.lon - S.lon) < 180;
    const u = shadow(date);
    if (u.sep < u.penumbra + u.size) { const h = horiz(equ(u.lon, 0, eps)); h.alt -= Math.asin(6378.14 / M.dist) / D * c(h.alt); moon.shadow = { ...u, alt: h.alt, az: h.az }; }
    moon.dist = M.dist;
    if (el < 2.6) { const e = solar(date, LAT, LON); if (e.mag > 0 && e.sun.alt > -1) sun.eclipse = e; }
    const ecliptic = (lon, lat = 0) => horiz(equ(lon, lat, eps));
    return { sun, moon, planets, altaz, ecliptic };
  }
  return { at, shadow, equation, deltaT: date => DT(jde(date)) * 86400 * 36525, solar, nextSolar, nextEclipse, phase, fullMoons, watch, zodiac, angles, starLon, J2000 };
})();
if (typeof module !== 'undefined') module.exports = Astro;
