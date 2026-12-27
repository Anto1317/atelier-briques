// Moteur 3D : formes des pièces, scène, caméras. 1 unité = 1 tenon (8 mm).
{
const T = THREE, { COLORS, PARTS, bricks, base: BASE, box: BOX } = window.SCENE;
const HAUT = BOX.h * .4, CX = BOX.x + BOX.w / 2, CZ = BOX.z + BOX.d / 2, SOL = BASE ? 0 : (BOX.y0 || 0) * .4, RAYON = Math.max(6, .6 * Math.hypot(BOX.w, BOX.d, HAUT)), ECH = RAYON / 40; // tout l'éclairage suit la taille du modèle
const PL = .4, G = .012, dims = b => { const p = PARTS[b.p]; return b.r % 2 ? [p.d, p.w] : [p.w, p.d]; };
const lin = hex => new T.Color(hex).convertSRGBToLinear();

/* ---------- Formes ---------- */
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.color = null; }
  tri(a, b, c, na, nb, nc) { for (const v of [a, b, c]) this.p.push(...v); this.n.push(...na, ...(nb || na), ...(nc || na)); if (this.color) for (let i = 0; i < 3; i++) this.c.push(...this.color); }
  // facette plane orientée vers l'extérieur par rapport au centre o
  face(pts, o) { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(k => k / l);
    if (n[0] * (a[0] - o[0]) + n[1] * (a[1] - o[1]) + n[2] * (a[2] - o[2]) < 0) { pts = pts.slice().reverse(); n = n.map(k => -k); }
    for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], n); return this; }
  // boîte aux arêtes adoucies
  box(x0, y0, z0, x1, y1, z1, b = .025) { const o = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], lo = [x0, y0, z0], hi = [x1, y1, z1]; b = Math.min(b, (x1 - x0) / 3, (y1 - y0) / 3, (z1 - z0) / 3);
    const P = (s, f) => [0, 1, 2].map(i => s[i] ? hi[i] - (i === f ? 0 : b) : lo[i] + (i === f ? 0 : b));
    for (let f = 0; f < 3; f++) for (const e of [0, 1]) { const [i, j] = [(f + 1) % 3, (f + 2) % 3], q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => { const s = []; s[f] = e; s[i] = u; s[j] = v; return P(s, f); }); this.face(q, o); }
    for (let a = 0; a < 3; a++) { const [i, j] = [(a + 1) % 3, (a + 2) % 3]; for (const u of [0, 1]) for (const v of [0, 1]) { const s = []; s[i] = u; s[j] = v; const s0 = s.slice(), s1 = s.slice(); s0[a] = 0; s1[a] = 1; this.face([P(s0, i), P(s1, i), P(s1, j), P(s0, j)], o); } }
    for (let k = 0; k < 8; k++) { const s = [k & 1, k >> 1 & 1, k >> 2]; this.face([P(s, 0), P(s, 1), P(s, 2)], o); } return this; }
  // solide de révolution ; profil = [rayon, hauteur] de bas en haut
  lathe(cx, cz, prof, seg = 20) { const N = []; for (let i = 0; i < prof.length - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; N.push([dy / l, -dr / l]); }
    // lissage entre deux tronçons presque alignés
    const mid = (i, j) => { const a = N[i], b = N[j]; if (!b || a[0] * b[0] + a[1] * b[1] < .74) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], lo = mid(i, i - 1), hi = mid(i, i + 1);
      for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, b = (k + 1) / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), at = (r, y, c, q) => [cx + r * c, y, cz + r * q], nn = (m, c, q) => [m[0] * c, m[1], m[0] * q], A = at(r0, y0, ca, sa), B = at(r0, y0, cb, sb), C = at(r1, y1, cb, sb), D = at(r1, y1, ca, sa);
        if (r1 > 0) this.tri(A, D, C, nn(lo, ca, sa), nn(hi, ca, sa), nn(hi, cb, sb)); if (r0 > 0) this.tri(A, C, B, nn(lo, ca, sa), nn(hi, cb, sb), nn(lo, cb, sb)); } } return this; }
  stud(x, y, z) { return this.lathe(x, z, [[.3, y], [.3, y + .17], [.275, y + .2], [0, y + .2]], 18); }
  // prisme : polygone convexe (z,y) étiré selon x
  prism(x0, x1, pts) { const o = [(x0 + x1) / 2, pts.reduce((s, p) => s + p[1], 0) / pts.length, pts.reduce((s, p) => s + p[0], 0) / pts.length]; for (const x of [x0, x1]) this.face(pts.map(([z, y]) => [x, y, z]), o); pts.forEach(([z, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; this.face([[x0, y, z], [x1, y, z], [x1, v, u], [x0, v, u]], o); }); return this; }
  move(from, f) { for (let i = from; i < this.p.length; i += 3) { const q = f([this.p[i], this.p[i + 1], this.p[i + 2]], 0), m = f([this.n[i], this.n[i + 1], this.n[i + 2]], 1); [this.p[i], this.p[i + 1], this.p[i + 2]] = q; [this.n[i], this.n[i + 1], this.n[i + 2]] = m; } return this; }
  build() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); if (this.c.length) g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
function partGeo(id, tint) {
  const { w, d, h: hp, k } = PARTS[id], h = hp * PL, g = new Geo(), X = w / 2 - G, Z = d / 2 - G, grid = (y = h) => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) g.stud(i - w / 2 + .5, y, j - d / 2 + .5); };
  if (k === 'slope') { g.prism(-X, X, [[-Z, 0], [Z, 0], [Z, .16], [G, h], [-Z, h]]); for (let i = 0; i < w; i++) g.stud(i - w / 2 + .5, h, -.5); }
  else if (k === 'ridge') g.prism(-X, X, [[-Z, 0], [Z, 0], [Z, .16], [0, h], [-Z, .16]]);
  else if (k === 'log') { g.prism(-X, X, [[-.4, 0], [.4, 0], [.47, .18], [Z, .42], [Z, .78], [.47, 1.02], [.4, h], [-.4, h], [-.47, 1.02], [-Z, .78], [-Z, .42], [-.47, .18]]); grid(); }
  else if (k === 'inv') { g.prism(-X, X, [[-Z, 0], [-G, 0], [Z, h - .16], [Z, h], [-Z, h]]); grid(); }
  else if (k === 'cheese') g.prism(-X, X, [[-Z, 0], [Z, 0], [Z, .12], [-Z + .06, h], [-Z, h]]);
  else if (k === 'curve') { const N = 8, y = z => .4 + (h - .4) * Math.sqrt(Math.max(0, 1 - ((z + Z) / (2 * Z)) ** 2)), P = i => -Z + 2 * Z * Math.sin(i / N * Math.PI / 2); for (let i = 0; i < N; i++) g.prism(-X, X, [[P(i), 0], [P(i + 1), 0], [P(i + 1), Math.max(.1, y(P(i + 1)) - (i === N - 1 ? .28 : 0))], [P(i), y(P(i))]]); }
  else if (k === 'arch') { const a = X - 1, top = h - .4, N = 14, pt = i => { const q = Math.PI * i / N; return [-Math.cos(q) * a, Math.sin(q) * Math.min(a, top)]; }; g.box(-X, 0, -Z, -a, h, Z); g.box(a, 0, -Z, X, h, Z); for (let i = 0; i < N; i++) { const [x0, y0] = pt(i), [x1, y1] = pt(i + 1), n = g.p.length; g.prism(-Z, Z, [[x0, y0], [x1, y1], [x1, h], [x0, h]]); g.move(n, ([x, y, z]) => [z, y, -x]); } grid(); }
  else if (k === 'stone') { for (const [y0, y1, cut] of [[0, h / 2 - .02, 0], [h / 2 + .02, h, 1]]) for (const [a, b] of cut ? [[-X, -.52], [-.48, .48], [.52, X]] : [[-X, -.02], [.02, X]]) g.box(a, y0, -Z, b, y1, Z, .045); g.box(-X + .04, .02, -Z + .05, X - .04, h - .02, Z - .05); grid(); }
  else if (k === 'rtile') { const R = w / 2 - G; g.lathe(0, 0, [[0, 0], [R - .04, 0], [R, .04], [R, h - .03], [R - .03, h], [0, h]], w === 1 ? 28 : 40); }
  else if (k === 'grille') { g.box(-X, 0, -Z, X, .2, Z); g.box(-X, .2, -Z, X, h, -Z + .12); g.box(-X, .2, Z - .12, X, h, Z); for (const z of [-.17, .17]) g.box(-X, .2, z - .06, X, h, z + .06, .015); }
  else if (k === 'flower') { g.lathe(0, 0, [[0, 0], [.24, 0], [.24, .1], [0, .1]], 16); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.lathe(Math.cos(a) * .3, Math.sin(a) * .3, [[0, .1], [.2, .1], [.22, .16], [.2, h - .02], [0, h - .02]], 14); } g.stud(0, h - .05, 0); }
  else if (k === 'plant') { g.lathe(0, 0, [[0, 0], [.26, 0], [.26, .12], [.16, .2], [.16, h], [0, h]], 16); for (let l = 0; l < 3; l++) for (let i = 0; i < 5; i++) { const n = g.p.length, a = (i + l * .5) / 5 * Math.PI * 2, L = .5 - l * .1, y = .08 + l * .13, c = Math.cos(a), q = Math.sin(a); g.prism(-.1, .1, [[.06, y], [L, y + .1], [L, y + .15], [.06, y + .09]]); g.move(n, ([x, Y, z]) => [x * c + z * q, Y, -x * q + z * c]); } }
  else if (k === 'antenna') g.lathe(0, 0, [[0, 0], [.4, 0], [.4, .2], [.3, .24], [.3, .55], [.2, .62], [.2, h - .04], [.17, h], [0, h]], 20);
  else if (k === 'axle') { g.box(-X, 0, -Z, X, h, Z); grid(); const n = g.p.length; g.lathe(0, 0, [[.2, -1.3], [.2, 1.3]], 14); g.move(n, ([x, y, z]) => [x, z, y]); g.box(-.4, -.3, -.9, .4, .04, .9); }
  else if (id === '4624' || id === '3641' || k === 'wheel') { const rim = [[0, .62], [.2, .62], [.24, .56], [.42, .56], [.48, .66], [.55, .66], [.55, .02], [0, .02]], tyre = [[.55, 0], [.86, 0], [.94, .08], [.94, .62], [.86, .7], [.6, .7], [.55, .64]], C = c => { if (k === 'wheel') g.color = lin(c).toArray(); }; if (id !== '3641') { if (tint) C(COLORS[tint][1]); g.lathe(0, 0, rim.reverse(), 30); } if (id !== '4624') { C('#1c1f22'); g.lathe(0, 0, tyre, 34); g.lathe(0, 0, [[.552, .64], [.552, 0]], 30); } }
  else if (k === 'round') { const R = w / 2 - G, e = .04; if (w === 1) g.lathe(0, 0, hp > 1 ? [[0, 0], [.38, 0], [.38, .2], [R - e, .2], [R, .24], [R, h - e], [R - e, h], [0, h]] : [[0, 0], [.38, 0], [.38, .13], [R - .02, .13], [R, .15], [R, h - .03], [R - .03, h], [0, h]], 28); else g.lathe(0, 0, [[0, 0], [R - e, 0], [R, e], [R, h - e], [R - e, h], [0, h]], w > 2 ? 64 : 40); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if (w < 4 || (i + .5 - w / 2) ** 2 + (j + .5 - d / 2) ** 2 <= (w / 2) ** 2) g.stud(i - w / 2 + .5, h, j - d / 2 + .5); }
  else if (k === 'cone' && w > 1) { const R = w / 2 - G, q = w === 2 ? .42 : .98; g.lathe(0, 0, [[0, 0], [R - .03, 0], [R, .03], [R, .22], [q, h - .16], [q, h], [0, h]], w === 2 ? 40 : 60); w === 2 ? g.stud(0, h, 0) : [-.5, .5].forEach(a => [-.5, .5].forEach(e => g.stud(a, h, e))); }
  else if (k === 'cone') { g.lathe(0, 0, [[0, 0], [.4, 0], [.4, .18], [.488, .18], [.488, .3], [.31, h - .03], [.28, h], [0, h]], 28); g.stud(0, h, 0); }
  else if (k === 'frame' || k === 'doorframe') { const t = k === 'frame' ? .16 : .2, zz = .5 - G; g.box(-X, 0, -Z, X, t, zz); g.box(-X, h - t, -Z, X, h, zz); g.box(-X, t, -Z, -X + t, h - t, zz); g.box(X - t, t, -Z, X, h - t, zz); grid(); }
  else if (k === 'glass') g.box(-X + .17, .17, .12, X - .17, h - .17, .24, .02);
  else if (id === '60616b') { const a = X - .22; g.box(-a, .22, .1, a, h - .22, .3, .03); g.box(-a + .35, .7, .28, a - .35, h / 2 - .2, .35, .03); g.box(-a + .35, h / 2 + .2, .28, a - .35, h - .7, .35, .03); const n = g.p.length; g.lathe(0, 0, [[.16, 0], [.16, .18], [.13, .2], [0, .2]], 14); g.move(n, ([x, y, z], dir) => dir ? [x, -z, y] : [x + a - .2, -z + h / 2, y + .3]); }
  else if (k === 'door') { const a = X - .22, y0 = .22, y1 = h - .22, z0 = .12, z1 = .32, bar = (p, q, r, s) => g.box(p, q, z0, r, s, z1, .03), m = (y0 + y1) / 2; bar(-a, y0, a, y0 + .7); bar(-a, y1 - .4, a, y1); bar(-a, y0 + .7, -a + .4, y1 - .4); bar(a - .4, y0 + .7, a, y1 - .4); bar(-.12, y0 + .7, .12, y1 - .4); bar(-a + .4, m - .12, -.12, m + .12); bar(.12, m - .12, a - .4, m + .12);
    const n = g.p.length; g.lathe(0, 0, [[.16, 0], [.16, .18], [.13, .2], [0, .2]], 14); g.move(n, ([x, y, z], dir) => dir ? [x, -z, y] : [x + a - .2, -z + 2.6, y + z1]); }
  else if (k === 'fence') { g.box(-X, 0, -.16, X, .2, .16); g.box(-X, h - .22, -.4, X, h, .4); g.box(-X, .2, -.16, -X + .2, h - .22, .16); g.box(X - .2, .2, -.16, X, h - .22, .16); for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const c = i - 1.5, n = g.p.length; g.box(-.62, -.06, -.07, .62, .06, .07, .015); const q = Math.PI / 4 * s * .95, co = Math.cos(q), si = Math.sin(q); g.move(n, ([x, y, z], dir) => dir ? [x * co - y * si, x * si + y * co, z] : [x * co - y * si + c, (x * si + y * co) * .9 + .58, z + s * .05]); } grid(); }
  else { g.box(-X, 0, -Z, X, h, Z, k === 'tile' ? .035 : .025); if (k === 'jump') g.stud(0, h, 0); else if (k !== 'tile') grid();
    for (const x of { '87087': [0], '11211': [-.5, .5], '30414': [-1.5, -.5, .5, 1.5] }[id] || []) { const n = g.p.length; g.stud(0, 0, 0); g.move(n, ([a, b, c], dir) => dir ? [a, -c, b] : [a + x, -c + .6, b + Z]); } }
  return g.build();
}
function figGeo(look) { // figurine complète, tournée vers l'avant
  const g = new Geo(), C = k => (g.color = lin(COLORS[k] ? COLORS[k][1] : k).toArray()), skin = '#f5cd2f';
  C(look.legs); for (const s of [-1, 1]) { const a = s < 0 ? -.97 : .03; g.box(a, 0, -.45, a + .94, .32, .52, .04); g.box(a, .3, -.45, a + .94, 1.55, .38, .05); } g.box(-.97, 1.5, -.42, .97, 1.95, .38, .05);
  C(look.c); { const o = [0, 2.7, 0], y0 = 1.96, y1 = 3.52, q = (x, y, z) => [x, y, z], b = .96, t = .74, z = .45, F = (...p) => g.face(p, o); F(q(-b, y0, z), q(b, y0, z), q(t, y1, z), q(-t, y1, z)); F(q(-b, y0, -z), q(b, y0, -z), q(t, y1, -z), q(-t, y1, -z)); for (const s of [-1, 1]) F(q(s * b, y0, z), q(s * b, y0, -z), q(s * t, y1, -z), q(s * t, y1, z)); F(q(-t, y1, z), q(t, y1, z), q(t, y1, -z), q(-t, y1, -z)); F(q(-b, y0, z), q(b, y0, z), q(b, y0, -z), q(-b, y0, -z)); }
  for (const s of [-1, 1]) { const limb = (len, r, f, col) => { C(col); const n = g.p.length; g.lathe(0, 0, [[0, 0], [r * .8, .03], [r, .12], [r, len - .12], [r * .7, len], [0, len]], 14); g.move(n, f); };
    const rot = (a, dx, dy, dz) => ([x, y, z], dir) => { const c = Math.cos(a), q = Math.sin(a), Y = y * c - z * q, Z = y * q + z * c, tl = .14 * s; const X2 = x * Math.cos(tl) - Y * Math.sin(tl), Y2 = x * Math.sin(tl) + Y * Math.cos(tl); return dir ? [X2, Y2, Z] : [X2 + dx * s, Y2 + dy, Z + dz]; };
    limb(.85, .25, rot(Math.PI, .9, 3.4, 0), look.c); limb(.85, .22, rot(Math.PI * .72, 1, 2.72, .02), look.c); limb(.38, .19, rot(Math.PI * .72, 1.06, 2.2, .56), look.santa ? 'white' : skin); }
  C(skin); g.lathe(0, 0, [[0, 3.5], [.3, 3.5], [.3, 3.6], [.52, 3.62], [.63, 3.74], [.63, 4.5], [.52, 4.62], [.3, 4.64], [.3, 4.82], [0, 4.82]], 28);
  C('#1b1b1b'); for (const s of [-1, 1]) g.box(s * .22 - .06, 4.16, .56, s * .22 + .06, 4.31, .625, .02);
  if (look.santa) { C('white'); g.lathe(0, .1, [[0, 3.15], [.38, 3.18], [.6, 3.45], [.7, 3.8], [.69, 4.02], [.6, 4.03]], 24); g.lathe(0, 0, [[.6, 4.34], [.74, 4.36], [.76, 4.46], [.74, 4.58], [.6, 4.62]], 28); C('red'); g.lathe(0, 0, [[.68, 4.6], [.62, 4.85], [.46, 5.15], [.24, 5.38], [0, 5.45]], 26); C('white'); g.lathe(.3, -.34, [[0, 4.98], [.15, 5.02], [.2, 5.16], [.15, 5.3], [0, 5.34]], 14); }
  else { const Q = look.coiffe || 'bonnet'; C('#1b1b1b'); for (let i = -3; i <= 3; i++) { const a = i * .13; g.box(Math.sin(a) * .6 - .045, 3.93 + a * a * .55, Math.cos(a) * .6 - .03, Math.sin(a) * .6 + .045, 3.98 + a * a * .55, Math.cos(a) * .6 + .035, .01); }
    C(look.hat); const calotte = (z, a) => { const n = g.p.length; g.lathe(0, 0, [[.6, 4.44], [.73, 4.46], [.75, 4.72], [.7, 4.98], [.54, 5.18], [.3, 5.28], [0, 5.3]], 28); g.move(n, ([x, y, Z], dir) => { const c = Math.cos(a), q = Math.sin(a); return dir ? [x, y * c - Z * q, y * q + Z * c] : [x, (y - 4.6) * c - Z * q + 4.6, (y - 4.6) * q + Z * c + z]; }); };
    if (Q === 'bonnet') g.lathe(0, 0, [[.6, 4.36], [.73, 4.38], [.74, 4.6], [.68, 4.63], [.7, 4.85], [.6, 5.08], [.38, 5.25], [0, 5.31]], 28);
    else if (Q === 'casquette') { g.lathe(0, 0, [[.6, 4.42], [.7, 4.44], [.7, 4.75], [.58, 5.02], [.34, 5.16], [0, 5.2]], 28); g.box(-.46, 4.42, .5, .46, 4.52, 1.12, .05); }
    else if (Q === 'casque') { g.lathe(0, 0, [[.62, 4.4], [.92, 4.42], [.92, 4.5], [.74, 4.54], [.73, 4.85], [.58, 5.12], [.32, 5.26], [0, 5.3]], 30); g.box(-.1, 4.9, -.62, .1, 5.36, .62, .06); }
    else if (Q !== 'aucune') { calotte(-.04, -.3); g.box(-.72, 3.95, -.5, -.6, 4.7, .16, .05); g.box(.6, 3.95, -.5, .72, 4.7, .16, .05); g.box(-.62, 3.75, -.74, .62, 4.7, -.5, .08); if (Q === 'cheveux-longs') { g.box(-.6, 2.75, -.86, .6, 4.3, -.56, .1); for (const s of [-1, 1]) g.box(s * .68 - .1, 3.3, -.6, s * .68 + .1, 4.5, .02, .07); } } }
  return g.build();
}

/* ---------- Placement ---------- */
const place = b => { const [w, d] = dims(b), m = new T.Matrix4();
  if (b.o) return m.makeRotationY(b.dir * Math.PI / 2).multiply(new T.Matrix4().makeRotationX(Math.PI / 2)).multiply(new T.Matrix4().makeRotationY(b.r * Math.PI / 2)).setPosition(...b.o); // pièce clipsée de côté
  return m.makeRotationY(b.r * Math.PI / 2).setPosition(b.x + w / 2, b.y * PL, b.z + d / 2); };
const mats = bricks.map(place);
const bounds = ids => { const B = new T.Box3(); if (BASE && ids.length === bricks.length) { B.expandByPoint(new T.Vector3(0, -.2, 0)); B.expandByPoint(new T.Vector3(BOX.w, 0, BOX.d)); } ids.forEach(i => { const b = bricks[i], [w, d] = dims(b); if (b.o) { const R = Math.max(w, d) / 2 + (b.p === 'roue' ? .44 : 0); B.expandByPoint(new T.Vector3(b.o[0] - R, b.o[1] - R, b.o[2] - R)); B.expandByPoint(new T.Vector3(b.o[0] + R, b.o[1] + R, b.o[2] + R)); return; } B.expandByPoint(new T.Vector3(b.x, b.y * PL, b.z)); B.expandByPoint(new T.Vector3(b.x + w, (b.y + PARTS[b.p].h) * PL, b.z + d)); }); return B; };

/* ---------- Matières ---------- */
const matCache = {};
const material = c => matCache[c] ??= (() => { if (c === 'fig' || c === 'roue') return new T.MeshStandardMaterial({ vertexColors: true, roughness: .34, envMapIntensity: .3 }); const [, hex, tr] = COLORS[c];
  return new T.MeshStandardMaterial({ color: lin(hex).multiplyScalar(c === 'white' ? .86 : 1), roughness: tr ? .08 : .32, envMapIntensity: tr ? .55 : .3, transparent: !!tr, opacity: tr ? .84 : 1 }); })();
const geoCache = {}; const geometry = b => b.p === 'fig' ? (geoCache['fig' + JSON.stringify(b.look)] ??= figGeo(b.look)) : b.p === 'roue' ? (geoCache['roue' + b.c] ??= partGeo('roue', b.c)) : (geoCache[b.p] ??= partGeo(b.p));
const skinOf = b => b.p === 'fig' || b.p === 'roue' ? b.p : b.c;

function lights(scene, renderer, size = 4096) {
  const env = new T.Scene(); env.background = lin('#aeb9cc'); const pan = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  pan('#ffffff', 5, 0, 12, 2, 12, 9); pan('#fff1da', 4, -12, 7, 8, 7, 8); pan('#dfeaff', 2.5, 12, 5, 4, 6, 9); pan('#5b6680', 1, 0, -10, 0, 40, 40);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
  scene.add(new T.HemisphereLight(0xffffff, lin('#5f6d92'), .2));
  const sun = new T.DirectionalLight(lin('#fff1dc'), .74); sun.position.set(CX - 38 * ECH, 46 * ECH + 4 * ECH, CZ + 34 * ECH); sun.target.position.set(CX, 4 * ECH, CZ); sun.castShadow = true; sun.shadow.mapSize.set(size, size); Object.assign(sun.shadow.camera, { left: -RAYON, right: RAYON, top: RAYON, bottom: -RAYON, near: 1, far: 170 * ECH }); sun.shadow.normalBias = .035; sun.shadow.bias = -.0004; sun.shadow.radius = 2.5; scene.add(sun, sun.target); return sun;
}

/* ---------- Scène ---------- */
function create(canvas, o = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: !!o.clear, preserveDrawingBuffer: !!o.keep }), small = Math.min(screen.width, screen.height) < 700;
  renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.setPixelRatio(o.ratio || Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), sun = lights(scene, renderer, small ? 2048 : 4096), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dirty = true, shadow = true, drop = null; const ask = () => { dirty = true; };
  const bg = c => { if (o.clear) return; scene.background = new T.Color(c); dirty = true; };
  const table = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ color: 0x030a22, opacity: .42 })); table.rotation.x = -Math.PI / 2; table.position.set(CX, SOL - (BASE ? .24 : .02), CZ); table.receiveShadow = true; scene.add(table);
  const base = new T.Group(); scene.add(base); if (BASE) { const { s, nx, nz, c } = BASE, N = s * nx * s * nz, M = new T.Matrix4(); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const m = new T.Mesh(new Geo().box(i * s + .01, -.2, j * s + .01, (i + 1) * s - .01, 0, (j + 1) * s - .01, .05).build(), material(c)); m.receiveShadow = true; base.add(m); }
    const studs = new T.InstancedMesh(new Geo().stud(0, 0, 0).build(), material(c), N); for (let i = 0; i < N; i++) studs.setMatrixAt(i, M.makeTranslation(i % (s * nx) + .5, 0, Math.floor(i / (s * nx)) + .5)); studs.receiveShadow = true; studs.frustumCulled = false; scene.add(studs); }
  const batch = new Map(); bricks.forEach((b, i) => { const g = geometry(b), k = g.uuid + skinOf(b); batch.has(k) ? batch.get(k).ids.push(i) : batch.set(k, { g, c: skinOf(b), ids: [i] }); });
  const meshes = [...batch.values()].map(q => { const m = new T.InstancedMesh(q.g, material(q.c), q.ids.length); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = !(COLORS[q.c] && COLORS[q.c][2]); m.userData = { ids: q.ids, live: [] }; scene.add(m); return m; });
  // contour jaune des pièces de l'étape
  const glow = new T.Group(); scene.add(glow); const edge = new T.MeshBasicMaterial({ color: lin('#ffc400'), side: T.BackSide }); edge.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + sign(position) * vec3(.07, .0, .07) + vec3(0., position.y > .05 ? .07 : -.05, 0.);'); };
  function show(pred, fresh) {
    const up = new T.Matrix4();
    for (const m of meshes) { const live = m.userData.live = []; for (const i of m.userData.ids) if (pred(i)) { m.setMatrixAt(live.length, drop && fresh && fresh.has(i) ? up.makeTranslation(0, drop, 0).multiply(mats[i]) : mats[i]); live.push(i); } m.count = live.length; m.visible = live.length > 0; m.instanceMatrix.needsUpdate = true; }
    glow.children.slice().forEach(c => { glow.remove(c); c.dispose(); });
    if (fresh && !drop) { const by = new Map(); for (const i of fresh) { const g = geometry(bricks[i]); by.has(g) ? by.get(g).push(i) : by.set(g, [i]); } for (const [g, ids] of by) { const m = new T.InstancedMesh(g, edge, ids.length); ids.forEach((i, n) => m.setMatrixAt(n, mats[i])); m.frustumCulled = false; glow.add(m); } }
    shadow = true; ask();
  }
  function falling(pred, fresh) { if (reduce) return show(pred, fresh); const t0 = performance.now(), me = falling.id = Symbol(); (function f() { if (falling.id !== me) return; const t = Math.min(1, (performance.now() - t0) / 420); drop = t < 1 ? 4 * (1 - t) ** 3 : null; show(pred, fresh); if (t < 1) requestAnimationFrame(f); })(); }

  const persp = new T.PerspectiveCamera(28, 1, .1, 600), ortho = new T.OrthographicCamera(-30, 30, 30, -30, .1, RAYON * 9); persp.position.set(CX - 46 * ECH, 40 * ECH, CZ + 80 * ECH);
  const free = new T.OrbitControls(persp, canvas), flat = new T.OrbitControls(ortho, canvas);
  Object.assign(free, { enableDamping: !reduce, dampingFactor: .12, minDistance: 1.2, maxDistance: 11 * RAYON, maxPolarAngle: Math.PI * .495, zoomSpeed: 1.1, panSpeed: .9 }); free.target.set(CX, HAUT / 2, CZ);
  Object.assign(flat, { enableRotate: false, minZoom: .9, maxZoom: 24, screenSpacePanning: true }); flat.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN }; flat.touches = { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_PAN };
  free.addEventListener('change', ask); flat.addEventListener('change', ask); flat.enabled = false;
  let cam = persp, W = 1, H = 1, pad = { l: 0, r: 0, t: 0, b: 0 }, onframe = null, fly = null, plan = null, shift = 0;
  const ray = new T.Raycaster(), hit = (x, y) => { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); const h = ray.intersectObjects([...meshes.filter(m => m.visible), ...base.children], false)[0]; return h ? { p: h.point, i: h.object.parent === base ? -1 : h.object.userData.live[h.instanceId] } : null; };
  function size(w, h) { if (w < 2 || h < 2) return; W = w; H = h; renderer.setSize(w, h, false); persp.aspect = w / h; persp.updateProjectionMatrix(); if (plan) flatFit(); ask(); }
  function flatFit() { const u = Math.max(plan.w / Math.max(60, W - pad.l - pad.r), plan.h / Math.max(60, H - pad.t - pad.b)), cx = (pad.l - pad.r) / 2 * u, cy = (pad.b - pad.t) / 2 * u; Object.assign(ortho, { left: -W / 2 * u - cx, right: W / 2 * u - cx, top: H / 2 * u - cy, bottom: -H / 2 * u - cy }); ortho.updateProjectionMatrix(); }
  // zoom vers le point visé par la souris
  function dolly(k, x = W / 2, y = H / 2) { fly = null; if (cam === ortho) { const a = new T.Vector3(x / W * 2 - 1, 1 - y / H * 2, 0), p = a.clone().unproject(ortho); ortho.zoom = Math.max(flat.minZoom, Math.min(flat.maxZoom, ortho.zoom / k)); ortho.updateProjectionMatrix(); const q = a.unproject(ortho), d = p.sub(q); ortho.position.add(d); flat.target.add(d); flat.update(); return ask(); }
    const d0 = persp.position.distanceTo(free.target); if (k > 1 && d0 * k > free.maxDistance) k = free.maxDistance / d0; const h = hit(x, y), p = h && k < 1 ? h.p : free.target.clone(); if (k < 1 && persp.position.distanceTo(p) * k < 1.6) return;
    persp.position.sub(p).multiplyScalar(k).add(p); free.target.sub(p).multiplyScalar(k).add(p); if (persp.position.distanceTo(free.target) < 1.3) { const v = persp.getWorldDirection(new T.Vector3()); free.target.copy(persp.position).addScaledVector(v, 1.3); } free.update(); ask(); }
  canvas.parentElement.addEventListener('wheel', e => { if (e.target !== canvas) return; e.preventDefault(); e.stopPropagation(); const r = canvas.getBoundingClientRect(); dolly(Math.exp(Math.max(-80, Math.min(80, e.deltaY * (e.deltaMode ? 20 : 1))) * (e.ctrlKey ? .01 : .0032)), e.clientX - r.left, e.clientY - r.top); }, { passive: false, capture: true });
  canvas.addEventListener('pointerdown', () => { fly = null; });
  function go(pos, tar, ms = 650) { if (reduce || !ms) { persp.position.copy(pos); free.target.copy(tar); free.update(); return ask(); } fly = { a: persp.position.clone(), b: pos, c: free.target.clone(), d: tar, t: performance.now(), ms }; ask(); }
  // cadre une zone dans la vue, depuis une direction donnée, en tenant compte des bandeaux
  const light = (x, y, z, k = .74, env = 1) => { sun.intensity = k; scene.traverse(m => { const q = m.material; if (q && q.envMapIntensity !== undefined) { q.userData.env ??= q.envMapIntensity; q.envMapIntensity = q.userData.env * env; } }); sun.position.set(CX + x * ECH, (4 + y) * ECH, CZ + z * ECH); shadow = true; ask(); };
  let inset = { t: 0, b: 0 }; const edgeOf = c => { inset = c; dirty = true; }, shade = (c, k) => { table.material.color = new T.Color(c); table.material.opacity = k; dirty = true; };
  function fit(B, dir, ms, room = 1.06) {
    const v = (dir ? new T.Vector3(...dir) : persp.position.clone().sub(free.target)).normalize(), side = new T.Vector3(0, 1, 0).cross(v).normalize(), up = v.clone().cross(side), ty = Math.tan(persp.fov * Math.PI / 360), tx = ty * persp.aspect, c = B.getCenter(new T.Vector3()), o = c.clone(), pts = [], free0 = 1 - (inset.t + inset.b) / H, freeX = 1 - ((inset.l || 0) + (inset.r || 0)) / W;
    for (let i = 0; i < 8; i++) pts.push(new T.Vector3(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z).sub(o)); let D = RAYON * 1.5, sx = 0, sy = 0;
    for (let k = 0; k < 30; k++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { const z = Math.max(.5, D - p.dot(v)), x = (p.dot(side) - sx) / z / tx, y = (p.dot(up) - sy) / z / ty; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      sx += (x0 + x1) / 2 * D * tx * .8; sy += (y0 + y1) / 2 * D * ty * .8; D *= .35 + .65 * Math.max((x1 - x0) / 2 / freeX, (y1 - y0) / 2 / free0) * room; D = Math.max(3.5, D); }
    c.addScaledVector(side, sx).addScaledVector(up, sy - (inset.b - inset.t) / H * D * ty); go(c.clone().addScaledVector(v, D), c, ms); }
  function setPlan(q) { plan = q; if (!q) { cam = persp; free.enabled = true; flat.enabled = false; return ask(); } fly = null; cam = ortho; free.enabled = false; flat.enabled = true; pad = q.pad; ortho.zoom = 1; const c = new T.Vector3(...q.at); flat.target.copy(c); ortho.up.set(...(q.up || [0, 1, 0])); ortho.position.copy(c).add(new T.Vector3(...q.dir).multiplyScalar(RAYON * 4)); ortho.lookAt(c); flatFit(); flat.update(); ortho.up.set(...(q.up || [0, 1, 0])); ortho.lookAt(c); ortho.updateMatrixWorld(); ask(); }
  const screenOf = (x, y, z) => { cam.updateMatrixWorld(); const p = new T.Vector3(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  function draw() { if (cam === persp) { const d = persp.position.distanceTo(free.target); persp.near = Math.max(.05, Math.min(4, d * .03)); persp.far = d + 10.5 * RAYON; persp.updateProjectionMatrix(); } if (shadow) { renderer.shadowMap.needsUpdate = true; shadow = false; } renderer.render(scene, cam); onframe && onframe(); }
  // décale l'image quand une liste occupe un côté, sans déplacer le centre de rotation
  function slide() { const goal = ((inset.l || 0) - (inset.r || 0)) / 2; if (Math.abs(goal - shift) < .5 ? shift === goal : false) return; shift = reduce || Math.abs(goal - shift) < .5 ? goal : shift + (goal - shift) * .14; dirty = true; }
  function loop() { requestAnimationFrame(loop); slide(); persp.setViewOffset(W, H, -shift, 0, W, H); if (fly) { const t = Math.min(1, (performance.now() - fly.t) / fly.ms), e = 1 - (1 - t) ** 3; persp.position.lerpVectors(fly.a, fly.b, e); free.target.lerpVectors(fly.c, fly.d, e); if (t === 1) fly = null; free.update(); dirty = true; } else if (free.enabled) free.update(); if (dirty) { dirty = false; draw(); } }
  if (!o.manual) loop();
  bg(o.bg || '#17398c');
  return { edgeOf, shade, reduce, light, renderer, scene, table, persp, show, falling, stopFall() { falling.id = null; drop = null; }, fit, go, dolly, hit, size, setPlan, screenOf, draw, bg, ask, bounds, get flat() { return cam === ortho; }, set onframe(f) { onframe = f; }, get zoom() { return ortho.zoom; } };
}
/* ---------- Vignettes des pièces ---------- */
let ic = null;
function icon(p, c, look, px = 112) {
  if (!ic) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputEncoding = T.sRGBEncoding; const s = new T.Scene(); lights(s, r, 512); ic = { r, s, cam: new T.OrthographicCamera(-1, 1, 1, -1, .1, 200) }; }
  const g = p === 'fig' ? geometry({ p, look }) : p === 'roue' ? geometry({ p, c }) : p === 'base' ? (geoCache.base ??= (() => { const q = new Geo().box(-4, -.2, -4, 4, 0, 4); for (let i = 0; i < 64; i++) q.stud(i % 8 - 3.5, 0, Math.floor(i / 8) - 3.5); return q.build(); })()) : geometry({ p }), m = new T.Mesh(g, material(p === 'fig' || p === 'roue' ? p : c)), S = g.boundingSphere, v = new T.Vector3(-.62, .72, 1).normalize(); ic.r.setSize(px, px, false); ic.s.add(m); const R = S.radius * 1.03; Object.assign(ic.cam, { left: -R, right: R, top: R, bottom: -R }); ic.cam.updateProjectionMatrix(); ic.cam.position.copy(S.center).addScaledVector(v, 60); ic.cam.lookAt(S.center); ic.r.render(ic.s, ic.cam); ic.s.remove(m);
  const cv = document.createElement('canvas'); cv.width = cv.height = px; cv.getContext('2d').drawImage(ic.r.domElement, 0, 0); return cv;
}
window.LEGO3D = { create, icon, bounds, dims };
}
