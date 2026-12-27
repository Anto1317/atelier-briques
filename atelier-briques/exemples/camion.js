// Petit camion de glacier, sans plaque de base : le châssis est à y = 0 et les roues descendent dessous.
module.exports = {
meta: { titre: 'Le camion du glacier', accroche: 'Un petit camion rose et blanc, avec son auvent rayé et sa glace géante sur le toit.', accent: '#a8437c', niveau: 'facile', budget: 30 },
construire(L) {
  const { add, row, fill, rect } = L;
  L.partie('Châssis et roues', { angle: [.6, .5, 1], conseil: 'Croise bien les deux couches de plaques : ce sont elles qui rendent le camion solide.' });
  fill(rect(0, 0, 12, 4), 0, 'dbg'); fill(rect(0, 0, 12, 4), 1, 'white', 1);
  L.morceau('Roues'); L.roues(add('4600', 'lbg', 1, -1, 1), 'white'); L.roues(add('4600', 'lbg', 8, -1, 1), 'white');

  L.partie('Boutique', { angle: [-.4, .5, 1] });
  L.walls('brick', k => k < 1 ? 'white' : 'bpink', 0, 2, 0, 8, 4, 5, [{ mur: 'avant', type: 'fenetre-large', pos: 2, rang: 1, v: 'tclear' }]);

  L.partie('Cabine', { angle: [.8, .5, 1] });
  for (const k of [0, 1]) { const c = k ? 'bpink' : 'white'; row('brick', c, 8, 2 + 3 * k, 0, k ? 3 : 2); row('brick', c, 8, 2 + 3 * k, 3, k ? 3 : 2); row('brick', c, 10, 2 + 3 * k, k ? 1 : 0, k ? 2 : 4, 'z'); }
  L.baie('fenetre-haute', 'white', 'tclear', 8, 8, 3, 0); L.baie('fenetre-haute', 'white', 'tclear', 8, 8, 0, 2); L.baie('fenetre-large', 'white', 'tclear', 10, 8, 0, 1);
  { const n = add('30414', 'white', 11, 2, 0, 1); add('2431', 'bpink', 11, 5, 0, 1); for (const u of [-1.5, 1.5]) L.cote(n, '98138', 'tyellow', u); L.cote(n, '2412b', 'dbg'); }

  L.partie('Toit et glace géante', { angle: [-.4, .7, 1] });
  L.ensemble(17, () => { fill(rect(0, 0, 11, 4), 17, 'white'); fill(rect(0, 3, 8, 2), 18, 'white'); fill([...rect(0, 0, 11, 3), ...rect(8, 3, 3, 1)], 18, 'white', 1); }); // la bande z = 3 à 4 porte l'auvent : ses plaques larges de 2 mordent sur le toit
  [0, 2, 4, 6].forEach((x, i) => add('85984', i % 2 ? 'white' : 'bpink', x, 19, 4)); // auvent rayé
  add('3941', 'tan', 3, 19, 1); add('3941', 'tan', 3, 22, 1); add('60474', 'bpink', 2, 25, 0); add('3943b', 'white', 2, 26, 0); add('4032a', 'bpink', 3, 32, 1); add('3942c', 'white', 3, 33, 1); add('6141', 'red', 3.5, 39, 1.5);
}, };
