/* Le zodiaque du puits : les douze signes (parts égales de 30° comptées depuis l'équinoxe) et les vraies constellations derrière eux.
   © 2026 Torvast. SPDX-License-Identifier: CC-BY-SA-4.0 */
{
/* les douze symboles traditionnels, dessinés pour cette page dans un carré de 24 : les téléphones les remplacent sinon par des images en couleur */
const TRAITS = [
  'M12 21V9.5C12 5 10 3 7.5 3S3.5 5 3.5 7.5 5 11 6.5 11M12 9.5C12 5 14 3 16.5 3s4 2 4 4.5S19 11 17.5 11',
  'M4 3c1 4 4 5.5 8 5.5S19 7 20 3M12 8.5a6.2 6.2 0 1 0 .01 0',
  'M4 3.5c5 2.3 11 2.3 16 0M4 20.5c5-2.3 11-2.3 16 0M8.5 5v14M15.5 5v14',
  'M3.5 9.5C6 5.5 15 4 20.5 7M7.5 7a2.8 2.8 0 1 0 .01 0M20.5 14.5C18 18.5 9 20 3.5 17M16.5 11.5a2.8 2.8 0 1 0 .01 0',
  'M7 11.5a2.7 2.7 0 1 0 .01 0M9.5 13.5C8.5 10 6.5 8.5 7 6c.5-2.3 3-3.2 5.5-3 3 .3 5 2.5 4.5 5.5-.5 3.5-3.5 6.5-3 10 .3 2.2 3 3 5 1',
  'M3 5c1.5-1 2.5 0 2.5 2v11M5.5 7.5C7 4 10 4 10 7.5V18M10 7.5C11.5 4 14.5 4 14.5 7.5V17c0 2 1.5 3.5 4 4M14.5 10c2-2.5 6-2 5.5 1.5-.5 3.5-4 6.5-8 8.5',
  'M3.5 20h17M3.5 15.5h6C7 14 6 12 6.2 9.7 6.5 6.5 9 4.5 12 4.5s5.5 2 5.8 5.2C18 12 17 14 14.5 15.5h6',
  'M3 5c1.5-1 2.5 0 2.5 2v11M5.5 7.5C7 4 10 4 10 7.5V18M10 7.5C11.5 4 14.5 4 14.5 7.5V17c0 3 2.5 3.5 6 2M18 16.5l2.8 2.3-2 2.9',
  'M4 20.5L20 4M11.5 3.5H20.5v9M6.5 11l7 7',
  'M3 5c2 0 3 1.5 3 4v7M6 9c.5-3.5 2.5-5 4.5-4.5S13 7 13 10v6c0 3-1.5 5-4 5M13 14.5a3.3 3.3 0 1 1 1 3.8',
  'M3 10l3.5-3 3.5 3 3.5-3 3.5 3L20.5 7M3 17l3.5-3 3.5 3 3.5-3 3.5 3 3.5-3',
  'M6 3c4 5 4 13 0 18M18 3c-4 5-4 13 0 18M4 12h16',
];
/* début de chaque constellation, tous les demi-degrés de latitude, de -9 à 9 : outils/generer-zodiaque.py */
const VRAI = `Cet0 Psc28.8 Cet30.6 Tau51 Ori71.3 Tau85.9 Ori88.3 Gem96.3 CMi114 Cnc118.6 Hya139.3 Sex146.2 Leo165.1 Crt176.1 Vir183 Crv188.7 Vir199.2 Hya217.8 Lib221 Hya225.4 Lib230.7 Sco241.2 Lup244.4 Sco245.7 Sgr269.6 Mic302.3 Cap305.7 Aqr324.2 Cet355.1
Cet0 Psc27.4 Cet30.8 Tau51.1 Ori71.4 Tau85.9 Ori88.3 Gem96.3 CMi113.9 Cnc118.5 Leo140.7 Hya140.9 Sex146 Leo164.9 Crt177.2 Vir182.7 Crv189.8 Vir198.9 Hya219.2 Lib220.8 Hya226.9 Lib230.5 Sco241 Sgr269.6 Mic302.5 Cap303.7 Aqr324.4 Cet355.3
Cet0 Psc2.6 Cet3.7 Psc26.1 Cet31 Tau51.3 Ori71.4 Tau85.9 Ori88.3 Gem96.2 CMi115.3 Cnc118.4 Leo140.6 Hya142.4 Sex145.8 Leo164.7 Vir177.3 Crt178.4 Vir182.5 Crv191 Vir198.7 Lib220.6 Hya228.5 Lib230.4 Sco240.9 Sgr269.6 Cap301.6 Aqr324.6 Cet355.5
Cet0 Psc1.4 Cet3.9 Psc24.8 Cet31.2 Ari49.5 Tau51.4 Ori71.5 Tau82 Ori88.4 Gem96.2 CMi118.2 Cnc118.3 Leo140.4 Hya144 Sex145.7 Leo164.5 Vir177.1 Crt179.5 Vir182.3 Crv192.1 Vir198.5 Lib220.5 Sco240.8 Oph255.4 Sco256.4 Sgr269.6 Cap299.3 Aqr324.8 Cet355.8
Cet0 Psc0.3 Cet4.2 Psc23.6 Cet31.3 Ari47.8 Tau51.5 Ori71.6 Tau75.5 Ori76.7 Tau80.7 Ori88.4 Gem96.2 Cnc118.2 Leo140.2 Sex145.5 Leo164.3 Vir176.9 Crt180.7 Vir182.1 Crv193.3 Vir198.3 Lib220.3 Sco240.7 Oph255.4 Sco261.2 Sgr269.6 Cap298.2 Aqr325 Cet356
Psc0 Cet4.4 Psc22.3 Cet31.5 Ari46.1 Tau51.7 Ori88.4 Gem96.2 Cnc118.1 Leo140.1 Sex146.9 Leo164.1 Vir176.7 Crv194.5 Vir198.1 Lib220.1 Sco240.6 Oph255.3 Sgr266.5 Cap298.3 Aqr325.1 Cet356.2 Psc359.1
Psc0 Cet4.6 Psc21.1 Cet31.7 Ari44.4 Tau51.8 Ori88.4 Gem96.2 Cnc118 Leo139.9 Sex148.3 Leo163.9 Vir176.4 Crv195.6 Vir197.9 Lib219.9 Sco240.4 Oph255.2 Sgr266.5 Cap298.4 Aqr325.3 Cet356.4 Psc358
Psc0 Cet4.8 Psc19.8 Cet31.9 Ari42.8 Tau51.9 Ori88.4 Gem94.9 Cnc117.9 Leo139.8 Sex149.8 Leo163.7 Vir176.2 Crv196.8 Vir197.7 Lib219.7 Sco240.3 Oph255.2 Sgr266.5 Cap298.5 Aqr325.5 Cet356.6 Psc356.8
Psc0 Cet5 Psc18.6 Cet32.1 Ari41.3 Tau52.1 Ori87.5 Gem94.8 Cnc117.8 Leo139.6 Sex151.1 Leo163.5 Vir176 Lib219.6 Sco240.2 Oph255.1 Sgr266.4 Cap298.6 Aqr325.7 Psc356.8
Psc0 Cet5.2 Psc17.4 Cet32.3 Ari39.8 Tau52.2 Ori87.5 Gem94.8 Cnc117.8 Leo139.5 Sex152.5 Leo163.3 Vir175.8 Lib219.4 Sco240.1 Oph255 Sgr266.4 Cap298.7 Aqr325.9 Psc357.1
Psc0 Cet5.5 Psc16.2 Cet32.5 Ari38.3 Tau52.3 Ori87.5 Gem94.8 Cnc117.7 Leo139.3 Sex153.8 Leo163.1 Vir175.6 Lib219.2 Sco240 Oph255 Sgr266.4 Cap298.8 Aqr326.1 Psc357.3
Psc0 Cet5.7 Psc15 Cet32.6 Ari36.8 Tau52.5 Ori87.5 Gem94.8 Cnc117.6 Leo139.1 Sex155.1 Leo162.9 Vir175.4 Lib219 Sco239.8 Oph254.9 Sgr266.4 Cap298.9 Aqr326.2 Psc357.5
Psc0 Cet5.9 Psc13.8 Cet32.8 Ari35.4 Tau52.6 Ori87.5 Gem94.8 Cnc117.5 Leo139 Sex156.4 Leo162.7 Vir175.1 Lib218.9 Sco239.7 Oph248.2 Sco249.6 Oph254.8 Sgr266.4 Cap299 Aqr326.4 Psc357.7
Psc0 Cet6.1 Psc12.6 Cet33 Ari34 Tau52.7 Ori87.5 Gem94.8 Cnc117.4 Leo138.8 Sex157.7 Leo162.5 Vir174.9 Lib218.7 Sco239.6 Oph248.1 Sco252.9 Oph254.8 Sgr266.3 Cap299.1 Aqr326.6 Psc357.5
Psc0 Cet6.3 Psc11.4 Ari32.7 Tau52.9 Ori87.6 Gem94.8 Cnc117.3 Leo138.7 Sex159 Leo162.3 Vir174.7 Lib218.5 Sco239.5 Oph248 Sgr266.3 Cap299.3 Aqr326.8 Psc356.3
Psc0 Cet6.5 Psc10.3 Ari31.3 Tau53 Ori87.6 Gem90.1 Cnc117.2 Leo138.5 Sex160.2 Leo162.1 Vir174.5 Lib218.3 Sco239.4 Oph247.9 Sgr266.3 Cap299.4 Aqr326.9 Psc355.1
Psc0 Cet6.8 Psc9.1 Ari30 Tau53.1 Ori87.6 Gem90.1 Cnc117.6 Leo138.4 Sex161.5 Leo161.8 Vir174.3 Lib218.2 Sco239.3 Oph247.8 Sgr266.3 Cap299.5 Aqr327.1 Psc354
Psc0 Cet7 Psc7.9 Ari28.7 Tau53.3 Gem90.1 Cnc118.1 Leo138.2 Vir174.1 Lib218 Sco239.1 Oph247.7 Sgr266.3 Cap299.6 Aqr327.3 Psc352.8
Psc0 Ari28.7 Tau53.4 Gem90.1 Cnc118 Leo138 Vir173.9 Lib217.8 Sco241 Oph247.6 Sgr266.2 Cap299.7 Aqr327.5 Psc351.7
Psc0 Ari28.9 Tau53.6 Ari54.7 Tau54.8 Gem90.1 Cnc117.9 Leo137.9 Vir173.6 Lib217.6 Sco242.5 Oph247.5 Sgr266.2 Cap299.8 Aqr327.7 Psc350.5
Psc0 Ari29.1 Tau54.9 Gem90.2 Cnc117.8 Leo137.7 Vir173.4 Lib217.5 Sco242.4 Oph247.5 Sgr266.2 Cap299.9 Aqr318 Cap319.6 Aqr327.8 Psc349.3
Psc0 Ari29.3 Tau55 Gem90.2 Cnc117.7 Leo137.6 Vir173.2 Lib217.3 Sco242.3 Oph247.4 Sgr266.2 Cap300 Aqr316.4 Cap319.8 Aqr328 Psc348.1
Psc0 Ari29.5 Tau55.2 Gem90.2 Cnc117.6 Leo137.4 Vir173 Lib217.1 Sco242.2 Oph247.3 Sgr266.2 Cap300.1 Aqr314.7 Cap319.9 Aqr328.2 Psc346.9
Psc0 Ari29.7 Tau55.3 Gem90.2 Cnc117.5 Leo137.3 Vir172.8 Lib216.9 Sco242.1 Oph248.8 Sgr266.1 Cap300.2 Aqr313 Cap320.1 Aqr328.4 Psc345.7
Psc0 Ari29.8 Tau55.4 Gem90.2 Cnc117.4 Leo137.1 Vir172.6 Lib216.8 Sco242 Oph247.1 Sco247.2 Oph248.7 Sgr266.1 Cap300.3 Aqr311.2 Cap320.3 Aqr328.6 Psc344.5
Psc0 Ari30 Tau55.6 Gem90.2 Cnc117.3 Leo136.9 Vir172.3 Lib216.6 Sco241.9 Oph247 Sgr266.1 Cap300.4 Aqr309.3 Cap320.4 Aqr328.7 Psc343.3
Psc0 Ari30.2 Tau55.7 Gem90.2 Cnc117.2 Leo136.8 Vir172.1 Lib216.4 Sco241.8 Oph246.9 Sgr266.1 Cap300.5 Aqr308.4 Cap320.6 Aqr328 Psc343.1
Psc0 Ari30.4 Tau55.8 Gem90.2 Cnc117.1 Leo136.6 Vir171.9 Lib216.2 Sco241.7 Oph246.8 Sgr266 Cap300.6 Aqr308.5 Cap320.7 Aqr326.6 Psc343.3
Psc0 Ari30.6 Tau56 Aur90.2 Gem98.8 Cnc117 Leo136.5 Vir171.7 Lib216.1 Sco241.6 Oph246.7 Sgr266 Cap300.7 Aqr308.6 Cap320.9 Aqr325.1 Psc343.5
Psc0 Ari30.8 Tau56.1 Aur81.2 Gem98.8 Cnc116.9 Leo136.3 Vir171.5 Lib216.8 Sco241.5 Oph246.7 Sgr266 Cap300.8 Aqr308.8 Cap321.1 Aqr323.6 Psc343.7
Psc0 Ari31 Tau56.2 Aur76.3 Gem98.8 Cnc116.8 Leo136.2 Vir171.3 Lib218.2 Sco241.4 Oph246.6 Sgr266 Cap300.9 Aqr308.9 Cap321.2 Aqr322.1 Psc343.9
Psc0 Ari31.2 Tau56.4 Aur75.3 Gem98.7 Cnc116.7 Leo136 Vir171 Lib219.7 Sco241.3 Oph246.5 Sgr266 Cap301 Aqr309 Psc344.1
Psc0 Ari31.4 Tau56.5 Aur75.4 Gem98.7 Cnc116.8 Leo135.8 Vir170.8 Lib221.2 Sco241.2 Oph246.4 Se2259.6 Oph260.7 Sgr265.9 Sct282.8 Sgr284.3 Cap301.1 Aqr309.2 Psc344.3
Psc0 Ari31.6 Tau56.6 Aur75.4 Gem98.7 Cnc118.1 Leo135.7 Vir171.4 Lib221.8 Sco241 Oph246.3 Se2259.6 Sct275.4 Sgr284.4 Cap301.2 Aqr309.3 Psc344.5
Psc0 Peg2.2 Psc2.5 Ari31.8 Tau56.8 Aur72.7 Gem98.6 Cnc118 Leo135.5 Vir172.5 Lib221.6 Sco240.9 Oph246.2 Se2259.6 Sct275.4 Sgr284.4 Cap301.3 Aqr309.4 Psc344.7
Psc0 Peg1 Psc2.7 Ari32 Tau56.9 Aur72.3 Gem98.6 Cnc117.9 Leo135.4 Vir173.7 Lib221.4 Sco240.8 Oph246.1 Se2259.5 Sct275.4 Sgr284.5 Aql300.7 Cap301.4 Aqr309.5 Psc344.9
Peg0 Psc3 Ari32.2 Tau57 Per70.6 Aur72.3 Gem98.6 Cnc117.8 Leo135.2 Vir174.8 Lib221.3 Sco240.7 Oph246 Se2259.5 Sct275.4 Sgr284.5 Aql298.1 Cap301.5 Aqr309.7 Psc345.1 Peg359.9`;
const RANGS = VRAI.split('\n').map(l => l.split(' ').map(x => [x.slice(0, 3), +x.slice(3)]));
/* les astres et les quatre angles, dessinés dans le même carré */
const ASTRES = {
  Soleil: 'M12 4a8 8 0 1 0 .01 0M12 11.2a.8 .8 0 1 0 .01 0', Lune: 'M15.5 3.5a9 9 0 1 0 0 17a10.5 10.5 0 0 1 0-17',
  Mercure: 'M7.5 2.5c.5 2.8 2.2 3.5 4.5 3.5s4-.7 4.5-3.5M12 6a4.2 4.2 0 1 0 .01 0M12 14.4V22M8.5 18.5h7', Vénus: 'M12 3a5 5 0 1 0 .01 0M12 13v8.5M8 17.5h8',
  Mars: 'M10 9a5.5 5.5 0 1 0 .01 0M14 10.5L20 4.5M14.5 4h6v6', Jupiter: 'M5 6.5C6.5 3 12 3 12 7.5c0 4-4 7-7.5 8H20M16 4v17',
  Saturne: 'M8 3v14M4.5 6.5h7.5M8 11c2-3.5 8.5-3 8.5 1.5 0 3-3 4-3 6.5 0 2 2 2.5 3.5 1.2', Uranus: 'M5.5 3v9.5M18.5 3v9.5M5.5 8h13M12 3v11.5M12 14.5a3.2 3.2 0 1 0 .01 0',
  Neptune: 'M5 4c0 7 2 9 7 9s7-2 7-9M12 3v18M8.5 17.5h7', Pluton: 'M12 2.5a3.2 3.2 0 1 0 .01 0M6 5c0 6 2 8 6 8s6-2 6-8M12 13v8.5M8.5 17.5h7',
};
window.Zodiaque = {
  TRAITS, ASTRES,
  /* signe et degré dans le signe */
  signe: lon => [Math.floor(lon / 30) % 12, lon % 30],
  /* la vraie constellation : longitude J2000 et latitude en degrés */
  vraie(lon, lat = 0) { const l = (lon % 360 + 360) % 360, r = RANGS[Math.min(36, Math.max(0, Math.round((lat + 9) * 2)))]; return r.filter(x => x[1] <= l).pop()[0] },
  /* les aspects majeurs, à 6° près : accord (60°, 120°) ou tension (90°, 180°) */
  aspect(a, b) { const d = Math.abs((a - b + 540) % 360 - 180); for (const k of [60, 90, 120, 180]) if (Math.abs(d - k) <= 6) return k % 120 && k !== 60 ? 'tension' : 'accord'; return null },
  /* feu, terre, air, eau reviennent tous les quatre signes */
  element: i => i % 4,
};
}
