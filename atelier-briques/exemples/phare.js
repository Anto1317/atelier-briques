// Un phare en bord de mer, 32 × 32 : tour ronde, maison du gardien, ponton, barque.
// Toit gris, casque rouge et faîtages courts : couleurs choisies parce qu'elles étaient en vente à la pièce chez LEGO le 23 décembre 2026.
module.exports = {
meta: { titre: 'Le phare de la pointe', accroche: 'Un phare rouge et blanc, la maison du gardien et sa barque, sur un rocher au bord de l\'eau.', recherche: "Maquette 3D interactive d'un phare en bord de mer en briques, avec plans, notice et liste des pièces.", accent: '#c2181f', base: { p: '3811', c: 'blue' }, niveau: 'normal', budget: 120, exclure: ['3041|dbg'] },
construire(L) {
  const { add, row, fill, tiles, rect, cercle, fig, free } = L;

  // Rocher : trois terrasses de plaques, plus hautes vers le fond à gauche. Le relief est à plat sous la maison et le phare.
  const dans = (x, z, a, b, w, d) => x >= a && x < a + w && z >= b && z < b + d;
  const h = (x, z) => { if (dans(x, z, 3, 3, 8, 8) || dans(x, z, 11, 3, 13, 11)) return 3; const q = Math.hypot((x - 12) / 14, (z - 9) / 12) + .06 * Math.sin(x * 1.1) + .05 * Math.cos(z * 1.5); return q < .8 ? 3 : q < .97 ? 2 : q < 1.13 ? 1 : 0; };
  L.partie('Rocher', { sol: true, angle: [-.3, .8, 1], conseil: 'Les zones laissées vides restent bleues : c\'est la mer.' });
  L.relief(rect(0, 0, 32, 32), h, k => ['dtan', 'dbg', 'lbg'][k]);

  // Phare : anneaux de briques rondes 4×4, bandes rouges et blanches
  const X = 5, Z = 5; let y = 3;
  L.partie('Phare', { angle: [-.5, .35, 1] });
  add('11213', 'dbg', X - 1, y, Z - 1); y += 1;
  ['white', 'white', 'white', 'red', 'red', 'white', 'white', 'white', 'red', 'red', 'white', 'white'].forEach(c => { add('87081', c, X, y, Z); y += 3; });
  L.morceau('Lanterne du phare');
  add('11213', 'black', X - 1, y, Z - 1); y += 1; // galerie et garde-corps
  add('3633', 'black', X, y, Z - 1); add('3633', 'black', X, y, Z + 4); add('3633', 'black', X - 1, y, Z, 1); add('3633', 'black', X + 4, y, Z, 1);
  add('60474', 'white', X, y, Z); y += 1;
  add('3941', 'tyellow', X + 1, y, Z + 1); add('3941', 'tyellow', X + 1, y + 3, Z + 1);
  [[0, 1], [3, 2], [1, 3], [2, 0]].forEach(([a, b]) => { add('3062b', 'white', X + a, y, Z + b); add('3062b', 'white', X + a, y + 3, Z + b); }); y += 6;
  add('60474', 'red', X, y, Z); add('3943b', 'red', X, y + 1, Z); add('3942c', 'red', X + 1, y + 7, Z + 1); add('3957b', 'white', X + 1.5, y + 13, Z + 1.5);

  // Maison du gardien
  L.partie('Maison du gardien', { angle: [.5, .5, 1] });
  { const x = 12, z = 5, w = 10, d = 6;
    L.walls('brick', 'white', x, 3, z, w, d, 6, [{ mur: 'avant', type: 'porte-pleine', pos: 5, v: 'blue' }, { mur: 'avant', type: 'fenetre', pos: 2, rang: 2, c: 'blue' }, { mur: 'arriere', type: 'fenetre', pos: 2, rang: 2, c: 'blue' }, { mur: 'arriere', type: 'fenetre', pos: 6, rang: 2, c: 'blue' }, { mur: 'droite', type: 'fenetre', pos: 2, rang: 2, c: 'blue' }]);
    L.toit('dbg', x, 21, z, w, d, { axe: 'x', avant: 1, arriere: 1, pignon: 'white' });
    L.ferme('Maison du gardien', x + 4, 9, z + 2); }

  // Ponton et barque
  L.partie('Ponton et barque', { angle: [.4, .7, 1] });
  { const P = [[13, 21], [16, 21], [13, 28], [16, 28]], t = 3 + Math.max(...P.map(q => h(...q)));
    P.forEach(([x, z]) => { for (let k = h(x, z); k < t - 3; k++) add('6141', 'brown', x, k, z); add('3062b', 'brown', x, t - 3, z); });
    fill(rect(13, 20, 4, 9), t, 'brown'); tiles(rect(13, 20, 4, 8), t + 1, 'nougat', 1); add('3062b', 'brown', 13, t + 1, 28); add('3062b', 'brown', 16, t + 1, 28); }
  L.morceau('Barque');
  { const x = 20, z = 25; add('3034', 'red', x, 0, z + 1); fill(rect(x, z, 8, 4).filter(([a, b]) => !((a === x || a === x + 7) && (b === z || b === z + 3))), 1, 'red');
    row('brick', 'white', x + 1, 2, z, 6); row('brick', 'white', x + 1, 2, z + 3, 6); row('brick', 'white', x, 2, z + 1, 2, 'z'); row('brick', 'white', x + 7, 2, z + 1, 2, 'z');
    add('3022', 'brown', x + 2, 2, z + 1); add('3068b', 'brown', x + 2, 3, z + 1); row('tile', 'red', x + 1, 5, z, 6); row('tile', 'red', x + 1, 5, z + 3, 6); }

  // Vie autour : gardien, herbes, fleurs, écume
  L.partie('Détails du rivage', { angle: [-.2, .8, 1] });
  fig(15, 3, 13, 0, { c: 'blue', legs: 'dblue', hat: 'red', coiffe: 'casque' });
  const pose = (p, c, x, z) => { const k = h(x, z); if (free(x, k, z)) add(p, c, x, k, z); };
  [[11, 13], [22, 13], [3, 13], [20, 12], [9, 16], [2, 9]].forEach(([x, z], i) => pose(i % 2 ? '24866' : '32607', i % 2 ? 'yellow' : 'green', x, z));
  [[27, 6], [28, 10], [27, 17], [24, 21], [8, 24], [4, 23], [29, 13]].forEach(([x, z]) => pose('98138', 'white', x, z));
}, };
