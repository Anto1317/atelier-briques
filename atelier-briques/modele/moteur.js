// Moteur de construction LEGO : pièces, règles d'assemblage, contrôles, étapes. Rien ici ne dépend d'une scène.
// Unités : x (gauche → droite) et z (fond → devant) en tenons, y en plaques (1 brique = 3 plaques, 1 plaque = 0,4 tenon).
// Orientation r : 0 regarde vers l'avant (+z), 1 vers la droite (+x), 2 vers l'arrière (-z), 3 vers la gauche (-x).

// clé : [nom, teinte, transparente ?, numéro Rebrickable, numéro BrickLink]
const COLORS = {
  white: ['Blanc', '#f4f6f7', 0, 15, 1], lbg: ['Gris clair', '#a3a8ac', 0, 71, 86], dbg: ['Gris foncé', '#6b6f70', 0, 72, 85], black: ['Noir', '#20262c', 0, 0, 11], silver: ['Argent mat', '#898788', 0, 179, 95],
  red: ['Rouge', '#cc1f14', 0, 4, 5], dred: ['Rouge foncé', '#7c1416', 0, 320, 59], coral: ['Corail', '#ff6d69', 0, 1050, 220], orange: ['Orange', '#f58624', 0, 25, 4], dorange: ['Orange foncé', '#a0521c', 0, 484, 68],
  yellow: ['Jaune', '#f5c92c', 0, 14, 3], blorange: ['Orange clair', '#f8bb3d', 0, 191, 110], cream: ['Jaune clair', '#ffe681', 0, 226, 103], gold: ['Or perlé', '#b08a3c', 0, 297, 115],
  tan: ['Beige', '#dfc798', 0, 19, 2], dtan: ['Beige foncé', '#958a73', 0, 28, 69], lnougat: ['Nougat clair', '#f6d7b3', 0, 78, 90], nougatv: ['Nougat', '#d09168', 0, 92, 28], nougat: ['Nougat moyen', '#b07c50', 0, 84, 150], brown: ['Brun rougeâtre', '#64331a', 0, 70, 88], dbrown: ['Brun foncé', '#3b2417', 0, 308, 120],
  lime: ['Citron vert', '#a9cf2b', 0, 27, 34], bgreen: ['Vert vif', '#4b9f4a', 0, 10, 36], green: ['Vert', '#23803f', 0, 2, 6], dgreen: ['Vert foncé', '#1a4a35', 0, 288, 80], olive: ['Vert olive', '#8a8a52', 0, 326, 155], sgreen: ['Vert sable', '#91aea0', 0, 378, 48],
  dturq: ['Turquoise foncé', '#008f9b', 0, 3, 39], mazure: ['Azur moyen', '#36aebf', 0, 322, 156], dazure: ['Azur foncé', '#078bc9', 0, 321, 153], sky: ['Bleu clair', '#9cc4e8', 0, 212, 105], mblue: ['Bleu moyen', '#5a93db', 0, 73, 42], blue: ['Bleu', '#1259b8', 0, 1, 7], dblue: ['Bleu foncé', '#17345f', 0, 272, 63], sblue: ['Bleu sable', '#6074a1', 0, 379, 55],
  lavender: ['Lavande', '#d3c3e2', 0, 31, 154], mlavender: ['Lavande moyen', '#ac78ba', 0, 30, 157], dpurple: ['Violet foncé', '#3f3691', 0, 85, 89], magenta: ['Magenta', '#923978', 0, 26, 71], dpink: ['Rose foncé', '#c870a0', 0, 5, 47], bpink: ['Rose clair', '#e4adc8', 0, 29, 104],
  tclear: ['Transparent', '#e6f1f5', 1, 47, 12], tyellow: ['Jaune transparent', '#ffc93a', 1, 46, 19], torange: ['Orange transparent', '#f08f1c', 1, 182, 98], tred: ['Rouge transparent', '#e8302a', 1, 36, 17], tgreen: ['Vert transparent', '#4fae62', 1, 34, 20], tblue: ['Bleu clair transparent', '#84cdea', 1, 41, 15], tdblue: ['Bleu foncé transparent', '#1b3fa8', 1, 33, 14], tbrown: ['Fumé transparent', '#635f52', 1, 40, 13],
};

// clé : { id, n: nom, w: largeur x, d: profondeur z, h: hauteur en plaques, k: forme }
const PARTS = {};
const def = (id, n, w, d, h, k) => (PARTS[id] = { id, n, w, d, h, k });
[['3005', 1], ['3004', 2], ['3622', 3], ['3010', 4], ['3009', 6], ['3008', 8], ['6112', 12], ['2465', 16]].forEach(([i, w]) => def(i, `Brique 1×${w}`, w, 1, 3, 'brick'));
[['3003', 2], ['3002', 3], ['3001', 4], ['2456', 6], ['3007', 8]].forEach(([i, w]) => def(i, `Brique 2×${w}`, w, 2, 3, 'brick'));
def('14716', 'Brique 1×1×3', 1, 1, 9, 'brick'); def('2453b', 'Brique 1×1×5', 1, 1, 15, 'brick'); def('3245c', 'Brique 1×2×2', 2, 1, 6, 'brick');
[['3024', 1], ['3023', 2], ['3623', 3], ['3710', 4], ['3666', 6], ['3460', 8], ['60479', 12]].forEach(([i, w]) => def(i, `Plaque 1×${w}`, w, 1, 1, 'plate'));
[['3022', 2], ['3021', 3], ['3020', 4], ['3795', 6], ['3034', 8], ['3832', 10], ['2445', 12], ['4282', 16]].forEach(([i, w]) => def(i, `Plaque 2×${w}`, w, 2, 1, 'plate'));
[['3031', 4, 4], ['3032', 6, 4], ['3035', 8, 4], ['3030', 10, 4], ['3958', 6, 6], ['3036', 8, 6], ['3033', 10, 6], ['3028', 12, 6], ['3027', 16, 6], ['41539', 8, 8], ['92438', 16, 8], ['91405', 16, 16]].forEach(([i, w, d]) => def(i, `Plaque ${d}×${w}`, w, d, 1, 'plate'));
[['3070b', 1], ['3069b', 2], ['63864', 3], ['2431', 4], ['6636', 6], ['4162', 8]].forEach(([i, w]) => def(i, `Tuile lisse 1×${w}`, w, 1, 1, 'tile'));
def('3068b', 'Tuile lisse 2×2', 2, 2, 1, 'tile'); def('87079', 'Tuile lisse 2×4', 4, 2, 1, 'tile'); def('2412b', 'Grille 1×2', 2, 1, 1, 'grille');
[['3040b', 1], ['3039', 2], ['3038', 3], ['3037', 4]].forEach(([i, w]) => def(i, `Pente 45° 2×${w}`, w, 2, 3, 'slope'));
def('3298', 'Pente 33° 3×2', 2, 3, 3, 'slope'); def('3297', 'Pente 33° 3×4', 4, 3, 3, 'slope'); def('4460b', 'Pente raide 2×1×3', 1, 2, 9, 'slope');
def('3665', 'Pente inversée 2×1', 1, 2, 3, 'inv'); def('3660', 'Pente inversée 2×2', 2, 2, 3, 'inv');
def('3043', 'Faîtage 45° 2×2', 2, 2, 3, 'ridge'); def('3041', 'Faîtage 45° 2×4', 4, 2, 3, 'ridge');
def('54200', 'Petite pente 1×1', 1, 1, 2, 'cheese'); def('85984', 'Petite pente 1×2', 2, 1, 2, 'cheese');
def('11477', 'Pente courbe 2×1', 1, 2, 2, 'curve'); def('15068', 'Pente courbe 2×2', 2, 2, 2, 'curve');
def('3659', 'Arche 1×4', 4, 1, 3, 'arch'); def('3455', 'Arche 1×6', 6, 1, 3, 'arch'); def('3307', 'Arche 1×6×2', 6, 1, 6, 'arch');
def('30136', 'Brique rondin 1×2', 2, 1, 3, 'log'); def('30137', 'Brique rondin 1×4', 4, 1, 3, 'log'); def('98283', 'Brique 1×2 effet pierre', 2, 1, 3, 'stone');
def('3062b', 'Brique ronde 1×1', 1, 1, 3, 'round'); def('3941', 'Brique ronde 2×2', 2, 2, 3, 'round'); def('87081', 'Brique ronde 4×4', 4, 4, 3, 'round');
def('6141', 'Plaque ronde 1×1', 1, 1, 1, 'round'); def('4032a', 'Plaque ronde 2×2', 2, 2, 1, 'round'); def('60474', 'Plaque ronde 4×4', 4, 4, 1, 'round'); def('11213', 'Plaque ronde 6×6', 6, 6, 1, 'round');
def('98138', 'Tuile ronde 1×1', 1, 1, 1, 'rtile'); def('14769', 'Tuile ronde 2×2', 2, 2, 1, 'rtile');
def('4589', 'Cône 1×1', 1, 1, 3, 'cone'); def('3942c', 'Cône 2×2×2', 2, 2, 6, 'cone'); def('3943b', 'Cône 4×4×2', 4, 4, 6, 'cone');
def('60592', 'Cadre de fenêtre 1×2×2', 2, 1, 6, 'frame'); def('60593', 'Cadre de fenêtre 1×2×3', 2, 1, 9, 'frame'); def('60594', 'Cadre de fenêtre 1×4×3', 4, 1, 9, 'frame');
def('60601', 'Vitre 1×2×2', 2, 1, 6, 'glass'); def('60602', 'Vitre 1×2×3', 2, 1, 9, 'glass'); def('60603', 'Vitre 1×4×3', 4, 1, 9, 'glass');
def('60596', 'Cadre de porte 1×4×6', 4, 1, 18, 'doorframe'); def('60623', 'Porte 1×4×6 à 4 carreaux', 4, 1, 18, 'door'); def('60616b', 'Porte pleine 1×4×6', 4, 1, 18, 'door');
def('3065', 'Brique 1×2 transparente', 2, 1, 3, 'brick'); def('3633', 'Barrière 1×4×1', 4, 1, 3, 'fence');
def('87580', 'Plaque 2×2 à tenon central', 2, 2, 1, 'jump'); def('15573', 'Plaque 1×2 à tenon central', 2, 1, 1, 'jump');
def('87087', 'Brique 1×1 avec tenon de côté', 1, 1, 3, 'brick'); def('11211', 'Brique 1×2 avec 2 tenons de côté', 2, 1, 3, 'brick'); def('30414', 'Brique 1×4 avec 4 tenons de côté', 4, 1, 3, 'brick');
def('24866', 'Fleur 1×1', 1, 1, 1, 'flower'); def('32607', 'Petite plante 1×1', 1, 1, 1, 'plant'); def('3957b', 'Antenne', 1, 1, 12, 'antenna');
def('4600', 'Plaque 2×2 porte-roues', 2, 2, 1, 'axle'); def('4624', 'Jante', 1, 1, 1, 'none'); def('3641', 'Pneu', 1, 1, 1, 'none');
def('roue', 'Roue', 1, 1, 2, 'wheel'); def('fig', 'Figurine', 2, 1, 14, 'fig');

const BASES = { '4186': [48, 'Plaque de base 48×48'], '3811': [32, 'Plaque de base 32×32'], '3867': [16, 'Plaque de base 16×16'] };
const TYPES = { fenetre: ['60592', '60601'], 'fenetre-haute': ['60593', '60602'], 'fenetre-large': ['60594', '60603'], porte: ['60596', '60623'], 'porte-pleine': ['60596', '60616b'] };
const SETS = {
  brick: { 1: '3005', 2: '3004', 3: '3622', 4: '3010', 6: '3009', 8: '3008' }, log: { 1: '3005', 2: '30136', 4: '30137' }, stone: { 1: '3005', 2: '98283' },
  plate: { 1: '3024', 2: '3023', 3: '3623', 4: '3710', 6: '3666', 8: '3460' }, tile: { 1: '3070b', 2: '3069b', 3: '63864', 4: '2431', 6: '6636' },
};
const PL = .4, N = r => [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][r], U = r => [[1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 0, 1]][r];
const rnd2 = v => Math.round(v * 100) / 100, key = (x, y, z) => rnd2(x) + ',' + rnd2(y) + ',' + rnd2(z);

function creer(meta, cat) {
  const bricks = [], errors = [], occ = new Map(), roots = new Set(), hollows = [], sections = [], banned = new Set(meta.exclure || []);
  const base = meta.base ? { nx: 1, nz: 1, ...meta.base } : null, S = base && BASES[base.p] ? BASES[base.p][0] : 0;
  if (base && !S) throw Error('Plaque de base inconnue : ' + base.p + '. Choix : ' + Object.keys(BASES).join(', '));
  const W = base ? S * base.nx : 0, D = base ? S * base.nz : 0;
  let sec = -1, group = '', unit = 0, stage, lift = [0, 0, 0], free0 = null;

  const dims = b => { const p = PARTS[b.p]; return b.r % 2 ? [p.d, p.w] : [p.w, p.d]; };
  const existe = (p, c) => { if (banned.has(p + '|' + c) || banned.has(p)) return false; return !cat || p === 'fig' || p === 'roue' || !!(cat[p] && cat[p][c]); };
  const couleursDe = p => cat && cat[p] ? Object.keys(cat[p]) : Object.keys(COLORS);
  const round = p => ['round', 'cone', 'rtile'].includes(p.k) && p.w >= 4, inDisc = (p, i, j) => (i + .5 - p.w / 2) ** 2 + (j + .5 - p.d / 2) ** 2 <= (p.w / 2) ** 2;
  // cellules occupées, au demi-tenon ; une arche laisse le passage libre dessous
  function cells(b, f) {
    const p = PARTS[b.p], [w, d] = dims(b), y0 = Math.floor(b.y + 1e-6), y1 = y0 + p.h;
    for (let a = 0; a < 2 * w; a++) for (let e = 0; e < 2 * d; e++) {
      if (round(p) && !inDisc(p, a / 2 - .25, e / 2 - .25)) continue;
      const long = b.r % 2 ? e : a, mid = p.k === 'arch' && long >= 2 && long < 2 * p.w - 2;
      for (let y = mid ? y1 - 1 : y0; y < y1; y++) f(b.x + a / 2, y, b.z + e / 2);
    }
  }
  const at0 = (x, y, z) => occ.get(key(x, y, z));

  function add(p, c, x, y, z, r = 0, extra) {
    if (!PARTS[p]) throw Error('Pièce inconnue ' + p + ' : ajoute-la dans PARTS (moteur.js) et dans le catalogue.');
    if (p !== 'fig' && !COLORS[c]) throw Error('Couleur inconnue ' + c + '. Choix : ' + Object.keys(COLORS).join(', '));
    if (sec < 0) throw Error("Commence par L.partie('Nom') avant de poser une pièce.");
    if (!existe(p, c)) errors.push(`${PARTS[p].n} (${p}) n'existe pas en ${COLORS[c] ? COLORS[c][0] : c}${banned.has(p + '|' + c) ? ' (exclue)' : ''} [${group}]. Possible : ${couleursDe(p).slice(0, 14).join(', ')}`);
    const b = Object.assign({ p, c, x: x + lift[0], y: y + lift[1], z: z + lift[2], r, g: group, s: sec, u: unit }, stage === undefined ? {} : { t: stage }, extra), i = bricks.push(b) - 1, [w, d] = dims(b);
    if (free0 === 'attente') { roots.add(i); free0 = 'fait'; }
    if (b.on !== undefined) return i;
    if (base && (b.x < 0 || b.z < 0 || b.x + w > W || b.z + d > D)) errors.push(`Hors de la plaque de base : ${PARTS[p].n} en ${b.x},${b.z} [${group}]`);
    if (b.y < 0 && base) errors.push(`Sous la plaque de base : ${PARTS[p].n} [${group}]`);
    let hit; cells(b, (a, e, q) => { const k = key(a, e, q); if (occ.has(k)) hit ??= [occ.get(k), k]; occ.set(k, i); });
    if (hit) errors.push(`Collision : ${PARTS[p].n} [${group}] et ${PARTS[bricks[hit[0]].p].n} [${bricks[hit[0]].g}] en ${hit[1]}`);
    return i;
  }
  const free = (x, y, z) => ![0, .5].some(a => [0, .5].some(e => occ.has(key(x + a + lift[0], y + lift[1], z + e + lift[2]))));

  /* ---------- Organisation ---------- */
  // Une partie = un chapitre de la notice. options : sol (toujours visible), angle [x, y, z] de la caméra, conseil
  function partie(nom, o = {}) { const k = sections.findIndex(q => q.nom === nom); if (k >= 0) sec = k; else { sections.push({ nom, ...o }); sec = sections.length - 1; } group = nom; unit++; stage = undefined; }
  // Un morceau se monte à part, dans la même partie (son nom apparaît au survol)
  function morceau(nom) { unit++; group = nom || group; }
  // Tout ce qui est posé dans fn se monte dans la même étape (étage de sapin, toit plat en deux couches…)
  function ensemble(y, fn) { const s = stage; stage = y + lift[1]; fn(); stage = s; }
  // Objet simplement posé, non clipsé au décor : voiture, bateau, objet déplaçable. Sa première pièce sert d'appui.
  function libre(nom, x, y, z, fn) { const l = lift, g = group; lift = [l[0] + x, l[1] + y, l[2] + z]; free0 = 'attente'; morceau(nom); fn(); free0 = null; lift = l; unit++; group = g; }
  function decale(x, y, z, fn) { const l = lift; lift = [l[0] + x, l[1] + y, l[2] + z]; fn(); lift = l; }
  // Volume qui doit être clos (maison) : le contrôle part de ce point et cherche une fuite
  const ferme = (nom, x, y, z) => hollows.push([nom, x + lift[0], y + lift[1], z + lift[2]]);

  /* ---------- Rangées, surfaces ---------- */
  const joints = new Map();
  // Rangée d'épaisseur 1 : découpe en pièces qui existent dans la couleur, joints décalés d'une rangée à l'autre
  function row(kind, c, x, y, z, len, dir = 'x') {
    if (len <= 0) return;
    const T = SETS[kind], ok = Object.keys(T).map(Number).filter(s => existe(T[s], c)), start = dir === 'x' ? x : z, line = [dir, dir === 'x' ? z : x, ...lift].join(), under = joints.get(line + ':' + y) || new Set();
    const best = Array(len + 1).fill(null); best[0] = [0, 0];
    for (let i = 1; i <= len; i++) for (const s of ok) if (i >= s && best[i - s]) { const cost = best[i - s][0] + 10 + (s === 1 ? 5 : 0) + (i < len && under.has(start + i) ? 14 : 0); if (!best[i] || cost < best[i][0]) best[i] = [cost, s]; }
    if (!best[len]) return errors.push(`Rangée ${kind} de ${len} impossible en ${COLORS[c][0]} [${group}] : change de couleur ou de longueur.`);
    const cuts = []; for (let i = len; i > 0; i -= best[i][1]) cuts.unshift([i - best[i][1], best[i][1]]);
    const top = line + ':' + (y + PARTS[T[2]].h), js = joints.get(top) || new Set();
    for (const [o, s] of cuts) { dir === 'x' ? add(T[s], c, x + o, y, z, 0) : add(T[s], c, x, y, z + o, 1); js.add(start + o); js.add(start + o + s); }
    joints.set(top, js);
  }
  const FLAT = ['91405', '92438', '3027', '3028', '41539', '3033', '3036', '3030', '3958', '3035', '4282', '3032', '2445', '3832', '3031', '3034', '3795', '3020', '3460', '3021', '3666', '3022', '3710', '3623', '3023', '3024'], TILES = ['87079', '4162', '6636', '3068b', '2431', '63864', '3069b', '3070b'];
  // Couvre des cases [x, z] avec les plus grandes pièces possible. flip change le sens d'une couche à l'autre ; max = surface maximale d'une pièce
  function pave(ids, cellsIn, y, c, flip = 0, max = 64) {
    const left = new Set(cellsIn.map(([x, z]) => x + ',' + z)), xs = [...new Set(cellsIn.map(a => a[0]))].sort((a, b) => flip ? b - a : a - b), zs = [...new Set(cellsIn.map(a => a[1]))].sort((a, b) => flip ? b - a : a - b);
    for (const id of ids) { const p = PARTS[id]; if (p.w * p.d > max || !existe(id, c)) continue;
      for (const r of flip ? [1, 0] : [0, 1]) { if (r !== (flip ? 1 : 0) && p.w === p.d) continue; const w = r ? p.d : p.w, d = r ? p.w : p.d;
        for (const z0 of zs) for (const x0 of xs) { const x = flip ? x0 - w + 1 : x0, z = flip ? z0 - d + 1 : z0; let ok = true;
          for (let a = 0; a < w && ok; a++) for (let e = 0; e < d; e++) if (!left.has((x + a) + ',' + (z + e))) { ok = false; break; }
          if (!ok) continue; for (let a = 0; a < w; a++) for (let e = 0; e < d; e++) left.delete((x + a) + ',' + (z + e)); add(id, c, x, y, z, r); } } }
    if (left.size) errors.push(`${left.size} case(s) non couverte(s) en ${COLORS[c][0]} [${group}] : la petite pièce 1×1 n'existe pas dans cette couleur.`);
  }
  const fill = (q, y, c, flip, max) => pave(FLAT, q, y, c, flip, max), tiles = (q, y, c, flip, max) => pave(TILES, q, y, c, flip, max);
  const rect = (x, z, w, d) => { const a = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) a.push([x + i, z + j]); return a; };
  const cutOf = s => s >= 16 ? 4 : s >= 10 ? 3 : s >= 6 ? 2 : 0;
  const disc = (x, z, s) => rect(x, z, s, s).filter(([a, b]) => Math.min(a - x, x + s - 1 - a) + Math.min(b - z, z + s - 1 - b) >= cutOf(s)); // octogone de côté s, coin en x,z
  const inner = (x, z, s) => disc(x, z, s).filter(([a, b]) => { const i = Math.min(a - x, x + s - 1 - a), j = Math.min(b - z, z + s - 1 - b); return i > 0 && j > 0 && i + j >= cutOf(s); });
  // Cercle plein ou anneau : centre et rayon en tenons
  const cercle = (cx, cz, R, r0 = 0) => { const a = []; for (let x = Math.floor(cx - R); x < cx + R; x++) for (let z = Math.floor(cz - R); z < cz + R; z++) { const q = Math.hypot(x + .5 - cx, z + .5 - cz); if (q <= R && q >= r0) a.push([x, z]); } return a; };
  // Relief en couches de plaques : haut(x, z) = nombre de plaques ; c = couleur ou fonction(niveau)
  function relief(q, haut, c, y = 0) { const m = Math.max(0, ...q.map(([a, b]) => haut(a, b))); for (let l = 0; l < m; l++) { const L = q.filter(([a, b]) => haut(a, b) > l && free(a, y + l, b)); if (L.length) fill(L, y + l, typeof c === 'function' ? c(l) : c, l % 2); } }

  /* ---------- Murs, ouvertures, toits ---------- */
  function baie(type, c, vitre, x, y, z, r = 0) { const [f, g] = TYPES[type] || []; if (!f) throw Error('Ouverture inconnue ' + type + '. Choix : ' + Object.keys(TYPES).join(', ')); const i = add(f, c, x, y, z, r, { vers: r }); add(g, vitre, x, y, z, r, { on: i, vers: r }); return i; }
  // Quatre murs aux angles croisés. ouvertures : [{ mur: 'avant'|'arriere'|'gauche'|'droite', pos, rang, type, n, c, v }]
  // pos = décalage depuis le coin gauche (avant, arrière) ou depuis le fond (gauche, droite) ; rang = premier rang de briques ; n = fenêtres empilées ; type 'trou' + l, h pour un passage
  function walls(kind, c, x, y, z, w, d, rangs, ouvertures = []) {
    const col = k => typeof c === 'function' ? c(k) : c, R = { avant: 0, droite: 1, arriere: 2, gauche: 3 }, H = { avant: [], droite: [], arriere: [], gauche: [] };
    for (const o of ouvertures) { const p = o.type === 'trou' ? { w: o.l, h: 3 * o.h } : PARTS[(TYPES[o.type] || [])[0]]; if (!p || !(o.mur in R)) throw Error('Ouverture mal décrite : ' + JSON.stringify(o)); const n = o.n || 1, rang = o.rang || 0, L = R[o.mur] % 2 ? d : w;
      if (o.pos < 1 || o.pos + p.w > L - 1) errors.push(`Ouverture trop près d'un angle [${group}] : ${JSON.stringify(o)}, garde au moins 1 tenon de mur de chaque côté.`);
      if (rang + n * p.h / 3 > rangs) errors.push(`Ouverture plus haute que le mur [${group}] : ${JSON.stringify(o)}`);
      H[o.mur].push([o.pos, p.w, rang, n * p.h / 3]);
      if (o.type !== 'trou') for (let k = 0; k < n; k++) { const r = R[o.mur], yy = y + 3 * rang + p.h * k, door = p.k === 'doorframe'; baie(o.type, o.c || 'white', o.v || (door ? 'brown' : 'tclear'), r === 1 ? x + w - 1 : r === 3 ? x : x + o.pos, yy, r === 0 ? z + d - 1 : r === 2 ? z : z + o.pos, r); } }
    const wall = (list, k, a, b, put) => { let s = a; for (const [q, l] of list.filter(h => k >= h[2] && k < h[2] + h[3]).sort((p, q) => p[0] - q[0])) { put(s, q - s); s = q + l; } put(s, b - s); };
    for (let k = 0; k < rangs; k++) { const e = k % 2 === 0, yy = y + 3 * k, cc = col(k);
      wall(H.avant, k, e ? 0 : 1, e ? w : w - 1, (o, l) => row(kind, cc, x + o, yy, z + d - 1, l)); wall(H.arriere, k, e ? 0 : 1, e ? w : w - 1, (o, l) => row(kind, cc, x + o, yy, z, l));
      wall(H.gauche, k, e ? 1 : 0, e ? d - 1 : d, (o, l) => row(kind, cc, x, yy, z + o, l, 'z')); wall(H.droite, k, e ? 1 : 0, e ? d - 1 : d, (o, l) => row(kind, cc, x + w - 1, yy, z + o, l, 'z')); }
  }
  const SL = { 1: '3040b', 2: '3039', 3: '3038', 4: '3037' };
  // Rangée de pentes à 45° ; r = côté vers lequel elle descend ; odd décale les joints
  function slopes(c, x, y, z, len, r, odd = 0) { const ok = [4, 3, 2, 1].filter(s => existe(SL[s], c)); let o = 0; if (!ok.length) return errors.push('Aucune pente 45° en ' + COLORS[c][0]);
    while (o < len) { let s = ok.find(q => q <= len - o); if (odd && o === 0 && len > 4 && ok.includes(2)) s = 2; if (!s) return errors.push(`Pentes : longueur ${len} impossible en ${COLORS[c][0]}`); r % 2 ? add(SL[s], c, x, y, z + o, r) : add(SL[s], c, x + o, y, z, r); o += s; } }
  // Toit à deux pans avec pignons fermés. axe = sens du faîtage ('x' ou 'z') ; x, z, w, d = les murs ; avant, arriere = débords en bout
  function toit(c, x, y, z, w, d, { axe = 'x', avant = 0, arriere = 0, kind = 'brick', pignon = 'white', trous = [] } = {}) {
    const span = axe === 'x' ? d : w, long = (axe === 'x' ? w : d) + avant + arriere, n = span / 2; if (span % 2) return errors.push(`Toit [${group}] : la largeur à couvrir doit être paire (${span}).`); if (long % 2) return errors.push(`Toit [${group}] : longueur ${long} impaire, ajoute un débord de 1.`);
    for (let k = 0; k < n; k++) { const yy = y + 3 * k;
      if (axe === 'x') { slopes(c, x - arriere, yy, z + d - 1 - k, long, 0, k % 2); slopes(c, x - arriere, yy, z - 1 + k, long, 2, k % 2); } else { slopes(c, x + w - 1 - k, yy, z - arriere, long, 1, k % 2); slopes(c, x - 1 + k, yy, z - arriere, long, 3, k % 2); }
      const l = span - 2 - 2 * k; if (l > 0) for (const bout of [0, 1]) { const p = typeof pignon === 'function' ? pignon(k) : pignon; if (axe === 'x') row(kind, p, bout ? x + w - 1 : x, yy, z + 1 + k, l, 'z'); else row(kind, p, x + 1 + k, yy, bout ? z + d - 1 : z, l); } }
    for (let o = 0; o < long;) { const s = long - o >= 4 && existe('3041', c) ? 4 : 2, id = s === 4 ? '3041' : '3043'; axe === 'x' ? add(id, c, x - arriere + o, y + 3 * n, z + n - 1, 0) : add(id, c, x + n - 1, y + 3 * n, z - arriere + o, 1); o += s; }
    return y + 3 * n + 3;
  }
  // Toit plat : deux couches de plaques croisées, montées ensemble ; rend la hauteur du dessus
  function toitPlat(c, x, y, z, w, d) { ensemble(y, () => { fill(rect(x, z, w, d), y, c); fill(rect(x, z, w, d), y + 1, c, 1); }); return y + 2; }

  /* ---------- Végétation ---------- */
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function layout(q0, anchor, max, c) {
    const A = new Set(anchor.map(String)), left = new Set(q0.map(String)), out = [], ids = FLAT.filter(i => PARTS[i].w * PARTS[i].d <= max && existe(i, c)), X = q0.map(q => q[0]), Z = q0.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
    const order = q0.map(q => [q, Math.min(q[0] - x0, x1 - q[0], q[1] - z0, z1 - q[1]) + (A.has(String(q)) ? 1 : 0) + rnd() * .9]).sort((p, q) => p[1] - q[1]).map(q => q[0]), edge = q0.filter(q => !A.has(String(q)));
    for (const [cx, cz] of order) { if (!left.has(cx + ',' + cz)) continue; let pick = null, score = -1;
      for (const id of ids) for (const r of [0, 1]) { const p = PARTS[id], w = r ? p.d : p.w, d = r ? p.w : p.d;
        for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { let ok = true, an = 0, lone = 0;
          for (let a = 0; a < w && ok; a++) for (let e = 0; e < d; e++) { const q = (cx - i + a) + ',' + (cz - j + e); if (!left.has(q)) { ok = false; break; } if (A.has(q)) an++; }
          if (ok) { const inP = (a, b) => a >= cx - i && a < cx - i + w && b >= cz - j && b < cz - j + d; for (const [a, b] of edge) if (left.has(a + ',' + b) && !inP(a, b) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([m, n]) => { const q = (a + m) + ',' + (b + n); return A.has(q) && left.has(q) && !inP(a + m, b + n); })) lone++; }
          const v = ok ? 1000 + (an ? 100 : 0) - 60 * lone + w * d + rnd() * 6 : -1; if (v > score) { score = v; pick = [id, r, cx - i, cz - j, w, d]; } } }
      if (!pick) return null; const [, , x, z, w, d] = pick, own = []; for (let a = 0; a < w; a++) for (let e = 0; e < d; e++) { const q = (x + a) + ',' + (z + e); left.delete(q); own.push(q); } pick.own = own; out.push(pick); }
    return out;
  }
  function tier(low, up, below, above, y, c1, c2, max) { let best = null; // deux couches cherchées ensemble pour que tout tienne au tronc
    for (let t = 0; t < 1500 && !(t > 40 && best && best.cost < 1000); t++) { const L = layout(low, up, max, c1), V = layout(up, up, max, c2); if (!L || !V) return errors.push(`Feuillage impossible en ${COLORS[c1][0]} [${group}]`);
      const at = new Map(), core = L.length + V.length, dad = [...Array(core + 1).keys()], find = i => dad[i] === i ? i : (dad[i] = find(dad[i]));
      L.forEach((q, i) => q.own.forEach(k => { at.set(k, i); if (below.has(k)) dad[find(i)] = find(core); })); V.forEach((q, i) => q.own.forEach(k => { dad[find(L.length + i)] = find(at.get(k)); if (above.has(k)) dad[find(L.length + i)] = find(core); }));
      let bad = 0; for (let i = 0; i < core; i++) if (find(i) !== find(core)) bad++; const cost = bad * 1000 + core; if (!best || cost < best.cost) best = { cost, L, U: V }; }
    best.L.forEach(([id, r, x, z]) => add(id, c1, x, y, z, r)); best.U.forEach(([id, r, x, z]) => add(id, c2, x, y + 1, z, r)); }
  // Arbre en étages de plaques. tailles = côtés pairs du bas vers le haut : décroissantes pour un sapin, [4, 6, 8, 6, 4] pour un feuillu.
  // tronc = hauteur en briques ; c2 = couleur du dessus (neige) ; deco(x, z, taille, y, étage) pose des boules sur le bord libre
  function arbre(x, z, tailles, { y: y0 = 0, tronc = 2, c = 'green', c2 = c, bois = 'brown', deco } = {}) {
    const B = Math.max(...tailles), cx = x + B / 2, cz = z + B / 2; let y = y0; morceau(); const gros = tailles[0] > 8, keep = stage; stage = 0;
    for (let k = 0; k < tronc; k++) { if (gros) { k % 2 ? (add('3001', bois, cx - 2, y, cz - 2, 1), add('3001', bois, cx, y, cz - 2, 1)) : (add('3001', bois, cx - 2, y, cz - 2), add('3001', bois, cx - 2, y, cz)); } else add('3003', bois, cx - 1, y, cz - 1); y += 3; }
    tailles.forEach((s, i) => { stage = i + 1; const a = cx - s / 2, b = cz - s / 2, last = i === tailles.length - 1, coeur = q => q >= 8 ? 4 : 2, next = last ? 2 : coeur(Math.min(s, tailles[i + 1])), under = i === 0 ? (gros ? 4 : 2) : coeur(Math.min(s, tailles[i - 1])), sq = n => new Set(rect(cx - n / 2, cz - n / 2, n, n).map(String));
      if (s >= 4) tier(disc(a, b, s), inner(a, b, s), sq(under), last ? new Set() : sq(next), y, c, c2, s > 8 ? 32 : s > 4 ? 12 : 16); else fill(disc(a, b, s), y, c2);
      stage = i + 1.5; if (deco) deco(a, b, s, y + 1, i); y += s >= 4 ? 2 : 1;
      if (!last) { next === 4 ? add('3031', c, cx - 2, y, cz - 2) : add('3022', c, cx - 1, y, cz - 1); y += 1; } });
    stage = keep; morceau(); return y;
  }
  // Tenons libres du bord d'un étage, dans l'ordre du tour : à utiliser dans deco
  function bord(a, b, s) { const top = new Set(inner(a, b, s).map(String)), m = s / 2 - .5; return s < 4 ? [] : disc(a, b, s).filter(c => !top.has(String(c))).sort((p, q) => Math.atan2(p[1] - b - m, p[0] - a - m) - Math.atan2(q[1] - b - m, q[0] - a - m)); }

  /* ---------- Pièces posées de côté, roues, figurines ---------- */
  const T3 = (o, n, k) => o.map((v, i) => v + n[i] * k);
  // Clipse une pièce sur les tenons de côté de l'hôte (87087, 11211, 30414, ou une autre pièce déjà posée de côté).
  // u = décalage vers la droite de la face, v = vers le haut, en tenons, du centre de la face au centre de la pièce ; tour = quart de tour
  function cote(hote, p, c, u = 0, v = 0, tour = 0) {
    const h = bricks[hote], hp = PARTS[h.p], side = h.o !== undefined, r = side ? h.dir : h.r, n = N(r), ux = U(r), q = PARTS[p]; let o, S0;
    if (side) { o = T3(h.o, n, hp.h * PL); S0 = []; const [w, d] = h.r % 2 ? [hp.d, hp.w] : [hp.w, hp.d]; if (['tile', 'rtile', 'grille'].includes(hp.k)) S0 = []; else if (hp.k === 'jump') S0 = [[0, 0]]; else for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) S0.push([i - w / 2 + .5, j - d / 2 + .5]); }
    else { const k = { '87087': 1, '11211': 2, '30414': 4 }[h.p]; if (!k) { errors.push(`${hp.n} n'a pas de tenon de côté [${group}]`); return -1; } const [w, d] = dims(h); o = T3([h.x + w / 2, h.y * PL + .6, h.z + d / 2], n, hp.d / 2); S0 = Array.from({ length: k }, (_, i) => [i - k / 2 + .5, 0]); }
    const [w, d] = tour % 2 ? [q.d, q.w] : [q.w, q.d]; let ok = false; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if (S0.some(([a, b]) => Math.abs(a - (u + i - w / 2 + .5)) < .01 && Math.abs(b - (v + j - d / 2 + .5)) < .01)) ok = true;
    if (!ok) errors.push(`${q.n} [${group}] ne tombe sur aucun tenon de côté : ajuste u et v (u=${u}, v=${v}).`);
    o = T3(T3(o, ux, u), [0, 1, 0], v); const l = lift; lift = [0, 0, 0]; const i = add(p, c, rnd2(o[0] - .5), rnd2((o[1] - .5) / PL), rnd2(o[2] - .5), tour, { on: hote, o: o.map(rnd2), dir: r, vers: r }); lift = l; return i;
  }
  // Deux roues de part et d'autre d'une plaque porte-roues 4600 (vers ±z si r = 0, vers ±x si r = 1). Les pneus descendent 2,35 plaques sous le bas de la plaque
  function roues(essieu, jante = 'lbg') { const h = bricks[essieu], [w, d] = dims(h), l = lift; lift = [0, 0, 0]; for (const k of [0, 2]) { const r = (h.r + k) % 4, n = N(r), o = T3([h.x + w / 2, h.y * PL, h.z + d / 2], n, 1.06); add('roue', jante, rnd2(o[0] - .5), rnd2(o[1] / PL - 2.3), rnd2(o[2] - .5), 0, { on: essieu, o: o.map(rnd2), dir: r, vers: r }); } lift = l; }
  // Figurine : { c: haut, legs: jambes, hat: couleur de la coiffe, coiffe: 'bonnet'|'casquette'|'cheveux'|'cheveux-longs'|'casque'|'aucune' }. Occupe 2×1 tenons, 14 plaques de haut
  const fig = (x, y, z, r, look) => { const q = { c: 'blue', legs: 'black', hat: 'brown', coiffe: 'cheveux', ...look }, veut = q.santa ? [['fig-jambes', q.legs]] : [['fig-torse', q.c], ['fig-jambes', q.legs], ...(q.coiffe === 'aucune' ? [] : [['fig-' + q.coiffe, q.hat]])];
    for (const [k, c] of veut) if (cat && !(cat[k] && cat[k][c])) errors.push(`Figurine [${group}] : ${k} n'existe pas en ${c}. Possible : ${Object.keys(cat[k] || {}).join(', ')}`);
    return add('fig', q.c, x, y, z, r, { look: q }); };

  /* ---------- Contrôles ---------- */
  function studs(b) { const p = PARTS[b.p], [w, d] = dims(b), a = []; if (b.o || ['tile', 'rtile', 'grille', 'ridge', 'cheese', 'curve', 'glass', 'door', 'fig', 'antenna', 'wheel'].includes(p.k)) return a;
    if (p.k === 'jump' || b.p === '3942c') return [[b.x + (w - 1) / 2, b.z + (d - 1) / 2]]; if (b.p === '3943b') return rect(b.x + 1, b.z + 1, 2, 2);
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { if (p.k === 'slope' && !((b.r === 0 && j === 0) || (b.r === 1 && i === 0) || (b.r === 2 && j === d - 1) || (b.r === 3 && i === w - 1))) continue; if (round(p) && !inDisc(p, i, j)) continue; a.push([b.x + i, b.z + j]); } return a; }
  function under(b) { const p = PARTS[b.p], [w, d] = dims(b), a = []; if (p.k === 'wheel') return a; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const long = b.r % 2 ? j : i; if (p.k === 'arch' && long > 0 && long < p.w - 1) continue; if (p.k === 'inv' && !((b.r === 0 && j === 0) || (b.r === 1 && i === 0) || (b.r === 2 && j === d - 1) || (b.r === 3 && i === w - 1))) continue; if (round(p) && !inDisc(p, i, j)) continue; a.push([b.x + i, b.z + j]); } return a; }
  function graph() { const bottom = new Map(), up = bricks.map(() => []), link = bricks.map(() => []), join = (i, j) => { link[i].push(j); link[j].push(i); };
    bricks.forEach((b, i) => { if (b.on !== undefined) { join(i, b.on); up[b.on].push(i); } else for (const [x, z] of under(b)) bottom.set(key(x, b.y, z), i); });
    bricks.forEach((b, i) => { for (const [x, z] of studs(b)) { const j = bottom.get(key(x, b.y + PARTS[b.p].h, z)); if (j !== undefined) { join(i, j); up[i].push(j); } } }); return { link, up }; }
  const start = () => { const a = bricks.map((b, i) => i).filter(i => roots.has(i) || (base && bricks[i].y === 0 && bricks[i].on === undefined)); return a.length || !bricks.length ? a : [0]; };
  function reach(link, ok) { const seen = new Set(start().filter(ok)), todo = [...seen]; while (todo.length) for (const j of link[todo.pop()]) if (ok(j) && !seen.has(j)) { seen.add(j); todo.push(j); } return seen; }
  function check() { const seen = reach(graph().link, () => true); return bricks.map((b, i) => i).filter(i => !seen.has(i)); }
  function floating(st) { const at = []; st.forEach((s, n) => s.b.forEach(i => { at[i] = n; })); const { link } = graph(), bad = []; st.forEach((s, n) => { const seen = reach(link, i => at[i] <= n); s.b.forEach(i => { if (!seen.has(i)) bad.push([n, i]); }); }); return bad; }
  // Pièces posées de côté qui traversent une autre pièce
  function sideClash() { const bad = []; bricks.forEach((b, i) => { if (!b.o || b.p === 'roue') return; const p = PARTS[b.p], n = N(b.dir), ux = U(b.dir), [w, d] = b.r % 2 ? [p.d, p.w] : [p.w, p.d]; for (let a = 0; a < w; a++) for (let e = 0; e < d; e++) { const q = T3(T3(T3(b.o, n, p.h * PL / 2), ux, a - w / 2 + .5), [0, 1, 0], e - d / 2 + .5), j = at0(Math.floor(q[0] * 2) / 2, Math.floor(q[1] / PL), Math.floor(q[2] * 2) / 2); if (j !== undefined) return bad.push([i, j]); } }); return bad; }
  function box() { let a = [1e9, 1e9, 1e9], b = [-1e9, 0, -1e9]; bricks.forEach(q => { const [w, d] = dims(q), h = PARTS[q.p].h; if (q.p === 'roue') { a[1] = Math.min(a[1], q.y); return; } a = [Math.min(a[0], q.x), Math.min(a[1], q.y), Math.min(a[2], q.z)]; b = [Math.max(b[0], q.x + w), Math.max(b[1], q.y + h), Math.max(b[2], q.z + d)]; }); return base ? { x: 0, z: 0, w: W, d: D, h: b[1] } : { x: Math.floor(a[0]), z: Math.floor(a[2]), w: Math.ceil(b[0]) - Math.floor(a[0]), d: Math.ceil(b[2]) - Math.floor(a[2]), h: b[1], y0: a[1] }; }
  function leaks() { const B = box(); return hollows.map(([nom, x, y, z]) => { const k0 = key(x, y, z); if (occ.has(k0)) return { nom, fuite: 'le point de contrôle est dans une pièce : ' + k0 }; const seen = new Map([[k0, null]]), todo = [[x, y, z]]; for (let n = 0; n < todo.length; n++) { const p = todo[n]; for (const v of [[.5, 0, 0], [-.5, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, .5], [0, 0, -.5]]) { const q = p.map((t, i) => t + v[i]); if (q[1] < 0) continue; if (q[0] < B.x || q[0] > B.x + B.w || q[2] < B.z || q[2] > B.z + B.d || q[1] > B.h + 1) { const way = []; for (let k = key(...p); k; k = seen.get(k)) way.unshift(k); const pas = Math.max(1, Math.floor(way.length / 7)); return { nom, fuite: 'on en sort en passant par x,y,z = ' + way.filter((_, i) => i % pas === 0).join(' → ') }; } const k = key(...q); if (occ.has(k) || seen.has(k)) continue; seen.set(k, key(...p)); todo.push(q); } } return { nom, volume: seen.size / 4 }; }); }

  /* ---------- Étapes de montage ---------- */
  function steps() { const cap = { facile: 8, normal: 16, expert: 24 }[meta.niveau || 'normal'] || 16, out = [];
    sections.forEach((q, si) => { const lvl = b => { let q = b; while (q.on !== undefined) q = bricks[q.on]; return 10000 * b.u + 100 + (b.t !== undefined ? b.t : q.t !== undefined ? q.t : q.y); }, L = new Map(); bricks.forEach((b, i) => { if (b.s === si) { const k = rnd2(lvl(b)); L.has(k) ? L.get(k).push(i) : L.set(k, [i]); } });
      let cur = null, u = -1; const flush = () => { if (cur) out.push({ s: si, b: cur }); cur = null; };
      for (const k of [...L.keys()].sort((a, b) => a - b)) { const list = L.get(k), un = Math.floor(k / 10000); if (un !== u) { flush(); u = un; }
        if (list.length > cap * 1.6 && bricks[list[0]].t === undefined) { flush(); list.sort((a, b) => Math.floor(bricks[a].z / 8) - Math.floor(bricks[b].z / 8) || bricks[a].x - bricks[b].x); // grande couche : par zones, du fond vers l'avant
          const own = list.filter(i => bricks[i].on === undefined), n = Math.ceil(list.length / (cap + 2)), w = Math.ceil(own.length / n); for (let i = 0; i < own.length; i += w) { const a = own.slice(i, i + w); let g = a, more; do { more = list.filter(j => bricks[j].on !== undefined && g.includes(bricks[j].on) && !g.includes(j)); g = g.concat(more); } while (more.length); out.push({ s: si, b: g }); } continue; }
        if (cur && cur.length + list.length > cap) flush(); cur = (cur || []).concat(list); }
      flush(); }); return out; }
  // Parties qui en portent une autre : la notice les garde visibles dessous
  function supports() { const { up } = graph(), dep = sections.map(() => new Set()); up.forEach((L, i) => L.forEach(j => { if (bricks[i].s !== bricks[j].s) dep[bricks[j].s].add(bricks[i].s); })); let more = true; while (more) { more = false; dep.forEach((d, s) => [...d].forEach(k => dep[k].forEach(q => { if (q !== s && !d.has(q)) { d.add(q); more = true; } }))); } return dep.map(d => [...d]); }
  const angleOf = s => sections[s].angle || [.5, .6, 1];
  // Étapes dont des pièces neuves sont cachées de face : la notice y ajoute une vue arrière
  function hidden(st, sous) { const at = []; st.forEach((s, n) => s.b.forEach(i => { at[i] = n; })); const top = box().h, sol = sections.findIndex(q => q.sol);
    const seen = (i, n, dir) => { const b = bricks[i], [w, d] = dims(b), h = PARTS[b.p].h * PL, l = Math.hypot(...dir), v = dir.map(k => k / l * .3), s = bricks[i].s, c = b.o ? T3(b.o, N(b.dir), .5) : null, P = c ? [c] : [[b.x + w / 2, b.y * PL + h + .05, b.z + d / 2], [b.x + w + .06, b.y * PL + h / 2, b.z + d / 2], [b.x - .06, b.y * PL + h / 2, b.z + d / 2], [b.x + w / 2, b.y * PL + h / 2, b.z + d + .06], [b.x + w / 2, b.y * PL + h / 2, b.z - .06]]; if (b.vers !== undefined && !b.o && N(b.vers).reduce((a, k, q) => a + k * dir[q], 0) < 0) return false;
      return P.some(p => { for (let q = p; q[1] / PL < top + 1; q = T3(q, v, 1)) { const j = at0(Math.floor(q[0] * 2) / 2, Math.floor(q[1] / PL), Math.floor(q[2] * 2) / 2); if (j !== undefined && j !== i && j !== b.on && at[j] <= n && (bricks[j].s === s || bricks[j].s === sol || sous[s].includes(bricks[j].s))) return false; } return true; }); };
    let blind = 0; st.forEach((s, n) => { const a = angleOf(s.s), dos = [-a[0], a[1], -a[2]], bad = s.b.filter(i => !seen(i, n, a)), back = bad.filter(i => seen(i, n, dos)); blind += bad.length - back.length; if (back.length && back.length >= .15 * s.b.length) s.dos = 1; }); return blind; }
  // Noms posés sur les plans : pour chaque vue, un point visible de chaque partie
  function labels() { const B = box(), V = { face: [], droite: [], arriere: [], dessus: [] }, see = { face: new Map(), droite: new Map(), arriere: new Map(), dessus: new Map() }, put = (m, k, d, q) => { const o = m.get(k); if (!o || d > o.d) m.set(k, { d, ...q }); };
    occ.forEach((i, k) => { const [x, y, z] = k.split(',').map(Number), q = { s: bricks[i].s, x: x + .25, y: (y + .5) * PL, z: z + .25 }; put(see.face, x + ',' + y, z, q); put(see.droite, z + ',' + y, x, q); put(see.arriere, x + ',' + y, -z, q); put(see.dessus, x + ',' + z, y, q); });
    for (const v in V) { const by = sections.map(() => []); see[v].forEach(q => by[q.s].push(q)); by.map((L, s) => [L, s]).filter(([L, s]) => L.length >= 5 && !sections[s].sol).sort((a, b) => b[0].length - a[0].length).slice(0, 12).forEach(([L, s]) => { const m = ['x', 'y', 'z'].map(k => L.reduce((a, q) => a + q[k], 0) / L.length), h = v === 'dessus' ? 0 : Math.max(...L.map(q => q.y)), goal = v === 'dessus' ? m : [m[0], m[1] + (h - m[1]) * .5, m[2]], q = L.slice().sort((a, b) => Math.hypot(a.x - goal[0], v === 'dessus' ? 0 : a.y - goal[1], a.z - goal[2]) - Math.hypot(b.x - goal[0], v === 'dessus' ? 0 : b.y - goal[1], b.z - goal[2]))[0]; V[v].push([sections[s].nom, rnd2(q.x), rnd2(q.y), rnd2(q.z)]); }); }
    return V; }

  return { meta, base, bricks, errors, sections, COLORS, PARTS, dims, box, check, floating, leaks, sideClash, steps, supports, hidden, labels, angleOf, W, D,
    partie, morceau, ensemble, libre, decale, ferme, add, free, existe, couleursDe, row, fill, tiles, rect, disc, cercle, relief, baie, walls, slopes, toit, toitPlat, arbre, bord, cote, roues, fig, rnd };
}
module.exports = { creer, COLORS, PARTS, BASES };
