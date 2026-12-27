// Ville de Noël magique, 48 × 48 : l'exemple complet (maisons fermées, chalet, marché, patinoire, traîneau). Environ 1 800 pièces.
module.exports = {
meta: { titre: 'Ville de Noël magique', accroche: "Un village d'hiver à construire soi-même, du marché de Noël au traîneau du Père Noël.", recherche: "Maquette 3D interactive d'une ville de Noël en briques, avec plans, notice et liste des pièces.", base: { p: '4186', c: 'lbg' }, niveau: 'normal',
  exclure: ['3008|sky', '3008|cream', '3008|dred', '3008|dgreen', '3009|sky', '3009|dgreen'] }, // pièces absentes de la boutique LEGO le jour du relevé
construire(L) {
  const { add, row, fill, rect, slopes, free, fig } = L;
  L.partie('Sol enneigé', { sol: true, angle: [-.3, .9, 1] }); // déclaré en premier pour ouvrir la notice, rempli à la fin avec les cases restées libres
  // Ouvertures : [décalage depuis le coin gauche, largeur, rang bas, hauteur en briques]
  const walls = (kind, c, x, y, z, w, d, n, av = [], ar = []) => L.walls(kind, c, x, y, z, w, d, n, [...av.map(h => ['avant', h]), ...ar.map(h => ['arriere', h])].map(([mur, h]) => ({ mur, type: 'trou', pos: h[0] - x, l: h[1], rang: h[2], h: h[3] })));
  const win = (x, y, z, n = 1, r = 0) => { for (let k = 0; k < n; k++) L.baie('fenetre', 'white', 'tyellow', x, y + 6 * k, z, r); }, winBack = (x, y, z, n) => win(x, y, z, n, 2), tagBack = f => f(), door = (x, y, z, c) => L.baie('porte', 'white', c, x, y, z);
  // Corniche en saillie d'un tenon, garnie d'une guirlande
  function band(x, y, z, w, d, c = 'white', l = ['tyellow', 'tred']) { const zf = z + d - 1; fill(rect(x, zf, w, 2), y, c); row('plate', c, x, y, z, d - 1, 'z'); row('plate', c, x + w - 1, y, z, d - 1, 'z'); row('plate', c, x + 1, y, z, w - 2); for (let i = 0; i < w; i += 2) add('6141', l[(i / 2) % l.length], x + i, y + 1, zf + 1); }

  // ---------- Maisons du fond ----------
  L.partie('Maison jaune'); L.ferme('Maison jaune', 3, 6, 3);
  { const x = 1, z = 1, w = 12, d = 6, zf = 6;
    walls('brick', 'cream', x, 0, z, w, d, 6, [[x + 4, 4, 0, 6], [x + 1, 2, 1, 4], [x + 9, 2, 1, 4]], [[x + 2, 2, 1, 4], [x + 8, 2, 1, 4]]);
    winBack(x + 2, 3, z, 2); winBack(x + 8, 3, z, 2); door(x + 4, 0, zf, 'dgreen'); win(x + 1, 3, zf, 2); win(x + 9, 3, zf, 2);
    band(x, 18, z, w, d);
    walls('brick', 'cream', x, 19, z, w, d, 5, [[x + 1, 2, 1, 4], [x + 5, 2, 1, 4], [x + 9, 2, 1, 4]], [[x + 1, 2, 1, 4], [x + 5, 2, 1, 4], [x + 9, 2, 1, 4]]);
    [1, 5, 9].forEach(o => winBack(x + o, 22, z, 2));
    [1, 5, 9].forEach(o => win(x + o, 22, zf, 2));
    band(x, 34, z, w, d);
    for (let k = 0; k < 4; k++) { slopes('white', x, 35 + 3 * k, zf - 1 - k, w, 0, k % 2);
      row('brick', 'cream', x, 35 + 3 * k, z, zf - 1 - k - z, 'z'); row('brick', 'cream', x + w - 1, 35 + 3 * k, z, zf - 1 - k - z, 'z'); tagBack(() => row('brick', 'cream', x + 1, 35 + 3 * k, z, w - 2)); }
    add('3001', 'white', x, 47, z); add('3001', 'white', x + 4, 47, z); add('3003', 'dred', x + 8, 47, z); add('3003', 'dred', x + 8, 50, z); add('3022', 'white', x + 8, 53, z); add('3003', 'white', x + 10, 47, z); // faîtage posé à cheval sur le toit et le mur arrière
  }
  L.partie('Maison rouge'); L.ferme('Maison rouge', 15, 6, 3);
  { const x = 13, z = 1, w = 10, d = 6, zf = 6;
    walls('brick', 'dred', x, 0, z, w, d, 6, [[x + 1, 4, 0, 6], [x + 6, 2, 1, 4]], [[x + 2, 2, 1, 4], [x + 6, 2, 1, 4]]);
    winBack(x + 2, 3, z, 2); winBack(x + 6, 3, z, 2);
    door(x + 1, 0, zf, 'green'); win(x + 6, 3, zf, 2);
    band(x, 18, z, w, d);
    walls('brick', 'dred', x, 19, z, w, d, 7, [[x + 1, 2, 2, 4], [x + 4, 2, 2, 4], [x + 7, 2, 2, 4]], [[x + 1, 2, 2, 4], [x + 4, 2, 2, 4], [x + 7, 2, 2, 4]]);
    [1, 4, 7].forEach(o => winBack(x + o, 25, z, 2));
    [1, 4, 7].forEach(o => win(x + o, 25, zf, 2));
    const y = 40;
    for (let k = 0; k < 4; k++) { slopes('white', x + k, y + 3 * k, z, d, 3, k % 2); slopes('white', x + w - 2 - k, y + 3 * k, z, d, 1, k % 2); }
    const gable = (zz, r) => { row('brick', 'dred', x + 2, y, zz, 2); row('brick', 'dred', x + 6, y, zz, 2); win(x + 4, y, zz, 1, r);
      row('brick', 'dred', x + 3, y + 3, zz, 1); row('brick', 'dred', x + 6, y + 3, zz, 1); row('brick', 'dred', x + 4, y + 6, zz, 2); };
    gable(zf, 0); tagBack(() => gable(z, 2));
    add('3041', 'white', x + 4, y + 12, z, 1); add('3043', 'white', x + 4, y + 12, z + 4, 1);
  }
  L.partie('Maison bleue', { angle: [.5, .55, 1] }); L.ferme('Maison bleue', 25, 6, 3);
  { const x = 23, z = 1, w = 12, d = 6, zf = 6;
    walls('brick', 'sky', x, 0, z, w, d, 6, [[x + 7, 4, 0, 6], [x + 1, 2, 1, 4], [x + 4, 2, 1, 4]], [[x + 2, 2, 1, 4], [x + 8, 2, 1, 4]]);
    winBack(x + 2, 3, z, 2); winBack(x + 8, 3, z, 2);
    door(x + 7, 0, zf, 'dblue'); win(x + 1, 3, zf, 2); win(x + 4, 3, zf, 2);
    band(x, 18, z, w, d);
    walls('brick', 'sky', x, 19, z, w, d, 5, [[x + 1, 2, 1, 4], [x + 5, 2, 1, 4], [x + 9, 2, 1, 4]], [[x + 1, 2, 1, 4], [x + 5, 2, 1, 4], [x + 9, 2, 1, 4]]);
    [1, 5, 9].forEach(o => winBack(x + o, 22, z, 2));
    [1, 5, 9].forEach(o => win(x + o, 22, zf, 2));
    fill(rect(x, z, w, d), 34, 'white');
    for (let k = 0; k < 5; k++) { // pignon à redents
      const a = x + k, n = w - 2 * k, y = 35 + 4 * k;
      if (k === 1) { row('brick', 'sky', a, y, zf, 4); row('brick', 'sky', a + 6, y, zf, 4); add('3065', 'tyellow', a + 4, y, zf); }
      else row('brick', 'sky', a, y, zf, n);
      add('3070b', 'white', a, y + 3, zf); add('3070b', 'white', a + n - 1, y + 3, zf); row('plate', 'white', a + 1, y + 3, zf, n - 2);
    }
    add('3069b', 'white', x + 5, 55, zf);
    fill(rect(x + 2, z, 8, 3), 35, 'white', 1);
  }

  // ---------- Chalet ----------
  L.partie('Chalet', { angle: [-.5, .55, 1] }); L.ferme('Chalet', 37, 3, 14);
  { const x = 34, z = 12, w = 12, d = 7, zf = 18;
    walls('log', 'brown', x, 0, z, w, d, 6, [[x + 4, 4, 0, 6], [x + 1, 2, 2, 2], [x + 9, 2, 2, 2]], [[x + 2, 2, 2, 2], [x + 8, 2, 2, 2]]);
    winBack(x + 2, 6, z); winBack(x + 8, 6, z);
    door(x + 4, 0, zf, 'dgreen'); win(x + 1, 6, zf); win(x + 9, 6, zf);
    const y = 18;
    for (let k = 0; k < 6; k++) { slopes('white', x - 1 + k, y + 3 * k, z, 8, 3, k % 2); slopes('white', x + w - 1 - k, y + 3 * k, z, 8, 1, k % 2); }
    for (let k = 0; k < 5; k++) {
      const a = x + 1 + k, n = w - 2 - 2 * k, m = x + 5;
      if (k === 0) { row('log', 'brown', a, y, zf, 4); const h = add('11211', 'brown', m, y, zf), q = L.cote(h, '4032a', 'green', 0, .5); [[0, 0, 'red'], [1, 0, 'yellow'], [0, 1, 'yellow'], [1, 1, 'red']].forEach(([i, j, k]) => L.cote(q, '6141', k, i - .5, j - .5));  row('log', 'brown', a + 6, y, zf, 4); }
      else if (k === 1 || k === 2) { row('brick', 'nougat', a, y + 3 * k, zf, m - a); if (k === 1) win(m, y + 3, zf); row('brick', 'nougat', m + 2, y + 3 * k, zf, m - a); }
      else row('brick', 'nougat', a, y + 3 * k, zf, n);
      tagBack(() => { // pignon arrière
        if (k === 0) row('log', 'brown', a, y, z, n);
        else if (k <= 2) { row('brick', 'nougat', a, y + 3 * k, z, m - a); if (k === 1) winBack(m, y + 3, z); row('brick', 'nougat', m + 2, y + 3 * k, z, m - a); }
        else row('brick', 'nougat', a, y + 3 * k, z, n);
      });
    }
    add('3041', 'white', x + 5, y + 18, z, 1); add('3041', 'white', x + 5, y + 18, z + 4, 1);
    L.morceau('Barrière du chalet');
    [32, 43].forEach(a => { add('3633', 'black', a, 1, 23); add('2431', 'white', a, 4, 23); });
  }

  // ---------- Sapins ----------
  L.partie('Grand sapin');
  { const lights = (a, b, s, y, i) => { if (s < 4) return; // tenons libres du bord de l'étage
      const edge = L.bord(a, b, s);
      edge.forEach(([x, z], n) => { if ((n + i) % 3 === 0) add('6141', (n * 2 + i * 5) % 7 < 3 ? 'red' : 'tyellow', x, y, z); });
    };
    const y = L.arbre(13, 13, [16, 14, 14, 14, 12, 12, 12, 10, 10, 10, 8, 8, 8, 6, 6, 6, 4, 4, 2, 2], { tronc: 2, deco: lights });
    add('4032a', 'yellow', 20, y, 20); add('87580', 'yellow', 20, y + 1, 20); add('3062b', 'tyellow', 20.5, y + 2, 20.5); add('4589', 'yellow', 20.5, y + 5, 20.5);
  }
  L.partie('Sapins enneigés');
  L.arbre(35, 4, [8, 6, 6, 6, 4, 4, 2, 2], { tronc: 1, c2: 'white' }); L.arbre(42, 0, [6, 6, 6, 6, 6, 4, 4, 4, 2, 2], { tronc: 2, c2: 'white' });

  // ---------- Marché ----------
  function stall(x, z, c, goods, look, n) {
    L.partie('Stand ' + n);
    const w = 8, d = 6, zf = z + 5;
    for (let k = 0; k < 5; k++) {
      const y = 3 * k, e = k % 2 === 0;
      row('brick', 'nougat', e ? x : x + 1, y, z, e ? w : w - 2);
      if (k < 2) { row('brick', c, e ? x : x + 1, y, zf, e ? w : w - 2); [x, x + w - 1].forEach(a => row('brick', 'nougat', a, y, e ? z + 1 : z, e ? d - 2 : d, 'z')); }
      else { [x, x + w - 1].forEach(a => { if (!e) row('brick', 'nougat', a, y, z, 2, 'z'); else row('brick', 'nougat', a, y, z + 1, 1, 'z'); add('3062b', 'brown', a, y, zf); }); }
    }
    goods.forEach((g, i) => g && add(g[0], g[1], x + 1 + i, 6, zf));
    fill(rect(x, z, w, d + 1), 15, 'brown', 1);
    for (let i = 0; i < w; i += 1) if (i % 2 === 0) add('6141', i % 4 ? 'tred' : 'tyellow', x + i, 16, zf + 1);
    for (let k = 0; k < 2; k++) {
      slopes('white', x, 16 + 3 * k, zf - 1 - k, w, 0, k); slopes('white', x, 16 + 3 * k, z + k, w, 2, k);
    }
    [x, x + w - 1].forEach(a => add('3004', 'nougat', a, 16, z + 2, 1));
    add('3041', 'white', x, 22, z + 2); add('3041', 'white', x + 4, 22, z + 2);
    if (look) fig(x + 3, 0, z + 3, 0, look);
  }
  stall(1, 11, 'red', [['4589', 'red'], ['6141', 'orange'], , , ['6141', 'red'], ['4589', 'green']], { c: 'yellow', legs: 'black', hat: 'red', coiffe: 'bonnet' }, 1);
  stall(1, 21, 'dgreen', [['3062b', 'tred'], ['6141', 'yellow'], ['6141', 'red'], , ['3062b', 'tyellow'], ['4589', 'white']], null, 2);
  stall(1, 31, 'red', [['6141', 'nougat'], ['3062b', 'white'], , , ['6141', 'nougat'], ['3062b', 'red']], { c: 'blue', legs: 'black', hat: 'green', coiffe: 'bonnet' }, 3);

  // ---------- Patinoire ----------
  L.partie('Patinoire et bonhomme de neige'); L.morceau('Patinoire');
  { const x = 32, z = 28, all = rect(x, z, 14, 12).filter(([a, b]) => Math.min(a - x, x + 13 - a) + Math.min(b - z, z + 11 - b) >= 2);
    const set = new Set(all.map(String)), inside = all.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].every(([i, j]) => set.has(String([a + i, b + j]))));
    const ins = new Set(inside.map(String)), rim = new Set(all.filter(c => !ins.has(String(c))).map(String));
    fill(all, 0, 'white');
    [[35, 32], [40, 35]].forEach(([a, b]) => { add('3023', 'tblue', a, 1, b); ins.delete(a + ',' + b); ins.delete((a + 1) + ',' + b); });
    fig(35, 2, 32, 0, { c: 'red', legs: 'dblue', hat: 'green', coiffe: 'bonnet' }); fig(40, 2, 35, 0, { c: 'yellow', legs: 'black', hat: 'dred', coiffe: 'bonnet' });
    const has = (a, b) => ins.has(a + ',' + b), del = (a, b) => ins.delete(a + ',' + b);
    for (const [a, b] of inside) if ([0, 1, 2, 3].every(i => has(a + i, b))) { add('2431', 'tblue', a, 1, b); [0, 1, 2, 3].forEach(i => del(a + i, b)); }
    for (const [a, b] of inside) if (has(a, b)) { if (has(a + 1, b)) { add('3069b', 'tblue', a, 1, b); del(a, b); del(a + 1, b); } else if (has(a, b + 1)) { add('3069b', 'tblue', a, 1, b, 1); del(a, b); del(a, b + 1); } else { add('3070b', 'tblue', a, 1, b); del(a, b); } }
    // muret de neige, ouvert devant
    [37, 38, 39, 40].forEach(a => rim.delete(a + ',39'));
    for (let b = z; b < z + 12; b++) { let a = x; while (a < x + 14) { let n = 0; while (rim.has((a + n) + ',' + b)) n++; if (n > 1) { row('brick', 'white', a, 1, b, n); for (let i = 0; i < n; i++) rim.delete((a + i) + ',' + b); } a += Math.max(1, n); } }
    for (let a = x; a < x + 14; a++) { let b = z; while (b < z + 12) { let n = 0; while (rim.has(a + ',' + (b + n))) n++; if (n) row('brick', 'white', a, 1, b, n, 'z'); b += Math.max(1, n); } }
    for (let a = 35; a < 44; a += 2) add('6141', 'tyellow', a, 4, 28);
    [37, 38, 39, 40].forEach(a => add('3070b', 'white', a, 1, 39));
  }
  L.morceau('Bonhomme de neige');
  { const x = 42, z = 43;
    add('3941', 'white', x, 1, z); add('4032a', 'white', x, 4, z); add('3941', 'white', x, 5, z); add('4032a', 'red', x, 8, z);
    add('3004', 'white', x, 9, z); const h = add('11211', 'white', x, 9, z + 1), j = L.cote(h, '15573', 'white'); L.cote(j, '6141', 'orange');
    add('3004', 'white', x, 12, z); const e = add('11211', 'white', x, 12, z + 1); [0, 1].forEach(o => L.cote(e, '6141', 'black', o - .5));
    add('4032a', 'black', x, 15, z); add('3941', 'black', x, 16, z);
  }

  // ---------- Traîneau et rennes (tournés vers la gauche) ----------
  function deer(x, z, red) {
    [[2, 0], [2, 1], [5, 0], [5, 1]].forEach(([a, b]) => add('3062b', 'nougat', x + a, 1, z + b));
    add('3001', 'nougat', x + 2, 4, z); add('3004', 'nougat', x + 2, 7, z, 1);
    add('3069b', 'red', x + 4, 7, z, 1); add('6141', 'white', x + 5, 7, z);
    add('3021', 'nougat', x, 10, z); add('3022', 'nougat', x + 1, 11, z);
    if (red) { add('6141', 'red', x, 11, z); add('6141', 'red', x, 11, z + 1); } else add('3069b', 'brown', x, 11, z, 1);
    add('3710', 'brown', x + 2, 12, z - 1, 1);
    [z - 1, z + 2].forEach(b => { add('3023', 'brown', x + 2, 13, b); add('6141', 'brown', x + 2, 14, b); add('4589', 'brown', x + 3, 14, b); });
  }
  L.partie('Rennes et traîneau', { angle: [-.55, .55, 1] }); L.morceau('Rennes');
  deer(8, 40, 1); deer(8, 44); deer(15, 40); deer(15, 44);
  L.morceau('Traîneau');
  add('3666', 'black', 11, 7, 40, 1); add('3666', 'black', 18, 7, 40, 1); add('60479', 'black', 11, 8, 42);
  { const x = 22, z = 41;
    [z, z + 3].forEach(b => { add('3460', 'yellow', x, 1, b); add('3023', 'red', x + 1, 2, b); add('3023', 'red', x + 5, 2, b); });
    add('3035', 'red', x, 3, z);
    add('3010', 'red', x, 4, z, 1); add('3710', 'red', x, 7, z, 1);
    [z, z + 3].forEach(b => { row('brick', 'red', x + 1, 4, b, 7); row('tile', 'yellow', x + 1, 7, b, 3); row('brick', 'red', x + 4, 7, b, 4); });
    row('brick', 'red', x + 7, 4, z + 1, 2, 'z'); row('brick', 'red', x + 7, 7, z + 1, 2, 'z');
    fig(x + 2, 4, z + 1, 3, { c: 'red', legs: 'red', hat: 'red', santa: 1 });
    add('3003', 'green', x + 4, 4, z + 1); add('3003', 'blue', x + 4, 7, z + 1);
    [['green', 4, 0], ['white', 4, 2], ['dblue', 6, 0], ['blue', 6, 2]].forEach(([c, a, b]) => add('3003', c, x + a, 10, z + b));
    add('3003', 'red', x + 5, 13, z + 1); add('6141', 'yellow', x + 5, 16, z + 1); add('6141', 'yellow', x + 6, 16, z + 2);
    add('6141', 'red', x + 4, 13, z); add('6141', 'red', x + 7, 13, z + 3); add('6141', 'white', x + 7, 13, z); add('6141', 'green', x + 4, 13, z + 3);
  }

  // ---------- Place ----------
  L.partie('Lampadaires et visiteurs'); L.morceau('Lampadaires');
  [[11, 12], [30, 12], [11, 30], [29, 31]].forEach(([x, z]) => { for (let k = 0; k < 5; k++) add('3062b', 'black', x, 3 * k, z); add('6141', 'black', x, 15, z); add('3062b', 'tyellow', x, 16, z); add('4589', 'black', x, 19, z); });
  L.partie('Grand sapin'); L.morceau('Cadeaux');
  [[14, 28, 'red', 'yellow'], [17, 30, 'blue', 'white'], [22, 30, 'green', 'red'], [26, 28, 'white', 'red']].forEach(([x, z, c, t]) => { add('3003', c, x, 0, z); add('6141', t, x, 3, z); add('6141', t, x + 1, 3, z + 1); });
  L.partie('Lampadaires et visiteurs'); L.morceau('Visiteurs');
  fig(30, 0, 20, 0, { c: 'white', legs: 'dblue', hat: 'black', coiffe: 'bonnet' }); fig(10, 0, 25, 0, { c: 'blue', legs: 'black', hat: 'dred', coiffe: 'bonnet' });

  const plaza = (x, z) => ((x - 20.5) / 12) ** 2 + ((z - 20.5) / 11.5) ** 2 <= 1 || (z >= 7 && z <= 9 && x >= 1 && x <= 34) || (x >= 38 && x <= 41 && z >= 19 && z <= 25) || (z >= 24 && z <= 25 && x >= 28 && x <= 41) || (x >= 28 && x <= 33 && z >= 19 && z <= 21);
  const inDoor = (x, z) => (z < 7 && x >= 1 && x <= 34) || (x >= 35 && x <= 44 && z >= 12 && z < 18) || (x >= 1 && x <= 8 && [11, 21, 31].some(s => z >= s && z < s + 6));
  L.partie('Sol enneigé'); L.morceau('Neige au sol');
  { const cells = []; for (let x = 0; x < 48; x++) for (let z = 0; z < 48; z++) if (!plaza(x, z) && !inDoor(x, z) && free(x, 0, z)) cells.push([x, z]);
    fill(cells, 0, 'white'); }
  L.morceau('Pavés');
  { let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let x = 1; x < 46; x++) for (let z = 7; z < 32; z++) if (plaza(x, z) && free(x, 0, z) && rnd() < .16) {
      const c = rnd() < .6 ? 'dbg' : 'lbg'; if (plaza(x + 1, z) && free(x + 1, 0, z)) add('3069b', c, x, 0, z); else add('3070b', c, x, 0, z); } }
  L.partie('Sapins enneigés'); L.arbre(33, 43, [4, 4, 4, 2, 2], { y: 1, tronc: 1, c2: 'white' });
},
};
