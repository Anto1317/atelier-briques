{
const { meta, COLORS, PARTS, SECTIONS, bricks, steps, bom, box: BOX, labels, total, cost } = window.SCENE, $ = id => document.getElementById(id), BAS = window.SCENE.base ? 0 : BOX.y0 * .4, H = BOX.h * .4 - BAS, X0 = BOX.x, X1 = BOX.x + BOX.w, Z0 = BOX.z, Z1 = BOX.z + BOX.d, XM = (X0 + X1) / 2, ZM = (Z0 + Z1) / 2, SOL = SECTIONS.findIndex(q => q.sol), narrow = () => innerWidth <= 760, mid = () => innerWidth <= 860 || innerHeight <= 620;
const cm = v => (v * .8).toFixed(1).replace('.', ',') + ' cm', nf = n => n.toLocaleString('fr-FR'), eur = n => n.toFixed(2).replace('.', ',') + ' €', make = (t, x, c) => { const e = document.createElement(t); if (x !== undefined) e.textContent = x; if (c) e.className = c; return e; };
const icon = (box, name) => box.querySelector('use').setAttribute('href', '#i-' + name), glyph = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + name); s.append(u); return s; };
const { partName, sectionOf, angle, need, hintOf, at, rear, rearAngle, shown } = window.NOTICE, RED = meta.accent, INK = '#211a1a', PAPER = '#ecebe8';
let S, tab = '', plan = 'face', only = -1, picked = -1, step = 0, sec = -1, around = false, behind = false, names = true, playing = 0, rising = null;
const front = () => S.light(-38, 46, 34), back = () => S.light(-10, 46, -82), press = (box, v) => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));

/* ---------- Vue 3D ---------- */
const VIEWS = { Ensemble: [-.42, .5, 1], Face: [0, .12, 1], Droite: [1, .2, .12], Arrière: [.25, .35, -1], Gauche: [-1, .2, .12], Dessus: [0, 1, .03] };
const allIds = bricks.map((b, i) => i), inView = i => only < 0 || sectionOf[i] === only, target = () => S.bounds(allIds.filter(inView));
const intro = () => document.body.hasAttribute('data-intro'), room = () => narrow() ? 1.04 : intro() ? .95 : 1;
const refresh = () => { rising = null; S.show(inView, picked >= 0 ? new Set([picked]) : null); };
const edges = () => S.edgeOf(tab === 'notice' ? { t: narrow() ? 10 : 70, b: 40 } : intro() ? { t: narrow() ? 150 : innerHeight * .135, b: narrow() ? 180 : 46, l: narrow() ? 0 : 130 } : mid() ? { t: 60, b: 130 } : { t: 76, b: 84, l: 190, r: 60 });
function view(k, ms) { k === 'Arrière' ? back() : front(); press($('views'), k); S.fit(target(), VIEWS[k], ms, room()); }
function leave(move = true) { document.body.removeAttribute('data-intro'); edges(); refresh(); if (move) view('Ensemble', 1100); else press($('views'), ''); }
function arrive() { only = -1; press($('parts'), -1); card(-1); document.body.setAttribute('data-intro', ''); edges(); view('Ensemble', 900); }
function isolate(v) { only = v; press($('parts'), v); card(-1); front(); press($('views'), v < 0 ? 'Ensemble' : ''); S.fit(target(), v < 0 ? VIEWS.Ensemble : angle(v), 900, room()); }
function rise() { // à l'ouverture, la maquette se construit du sol vers le haut
  const me = rising = Symbol(), t0 = performance.now(), top = Math.max(...bricks.map(b => b.y)) + 1; let last = -2;
  (function f() { if (rising !== me) return; const t = Math.min(1, (performance.now() - t0) / 1900), y = Math.floor((1 - (1 - t) ** 2) * top); if (y !== last) { last = y; S.show(i => bricks[i].y <= y); } t < 1 ? requestAnimationFrame(f) : refresh(); })();
  setTimeout(() => { if (rising === me) refresh(); }, 2600);
}
function card(i) { picked = i; const c = $('card'); c.textContent = ''; c.hidden = i < 0; if (i >= 0) { const b = bricks[i], d = make('div'), x = make('button', undefined, 'x'), go = make('button', "Voir l'étape " + (at[i] + 1), 'see'); c.append(LEGO3D.icon(b.p, b.c, b.look, 232)); d.append(make('b', partName(b)), b.g); if (b.p !== 'fig') d.append(make('br'), COLORS[b.c][0] + (b.p === 'roue' ? '' : ', réf. ' + b.p)); x.append(glyph('close')); x.setAttribute('aria-label', 'Fermer'); x.onclick = () => card(-1); go.append(glyph('next')); go.onclick = () => { step = at[i]; location.hash = 'notice'; }; c.append(d, go, x); } if (tab === 'vue') refresh(); }

/* ---------- Plans ---------- */
const split = L => { const Q = L.slice().sort((a, b) => b[2] - a[2]), n = L.length > 6 ? Math.ceil(L.length * .55) : L.length; return { top: Q.slice(0, n), bottom: Q.slice(n) }; }, sides = L => { const Q = L.slice().sort((a, b) => a[1] - b[1]), n = Math.ceil(Q.length / 2); return { left: Q.slice(0, n), right: Q.slice(n) }; };
const PLANS = {
  face: { n: 'Vue de face', at: [XM, BAS + H / 2, ZM], dir: [0, 0, 1], w: BOX.w, h: H, ...split(labels.face) },
  dessus: { n: 'Vue de dessus', at: [XM, 0, ZM], dir: [0, 1, 0], up: [0, 0, -1], w: BOX.w, h: BOX.d, ...sides(labels.dessus) },
  droite: { n: 'Côté droit', at: [XM, BAS + H / 2, ZM], dir: [1, 0, 0], w: BOX.d, h: H, ...split(labels.droite) },
  arriere: { n: 'Vue arrière', at: [XM, BAS + H / 2, ZM], dir: [0, 0, -1], w: BOX.w, h: H, ...split(labels.arriere) },
};
const SUN = { face: [-20, 26, 66, .66], dessus: [-12, 86, 18, .74, .42], droite: [66, 26, 20], arriere: [20, 26, -66] };
function setPlan() { const p = PLANS[plan], n = narrow(), top = !!p.up; S.light(...SUN[plan]); S.setPlan({ ...p, pad: n ? { l: 18, r: 50, t: 60, b: 110 } : p.left ? { l: 200, r: 230, t: 80, b: 160 } : { l: 60, r: innerWidth > 1080 ? 290 : 130, t: 136, b: 170 } }); press($('planviews'), plan);
  $('sheet').textContent = ''; [['Plan', p.n], [p.dir[0] ? 'Profondeur' : 'Largeur', cm(p.w)], [top ? 'Profondeur' : 'Hauteur', cm(p.h)], ['Projection', 'orthogonale']].forEach(([a, b]) => { const d = make('div'); d.append(make('dt', a), make('dd', b)); $('sheet').append(d); }); }
function ink() { // cotes et noms reliés par un trait
  const g = $('ink'); g.textContent = ''; if (tab !== 'plans' || !names || S.zoom > 1.15) return; const p = PLANS[plan], W = $('stage').clientWidth, n = narrow(), el = (t, a, x) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (x) e.textContent = x; g.append(e); return e; };
  const line = (x1, y1, x2, y2, o = 1) => el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 1.3, opacity: o }), top = p.up, A = top ? S.screenOf(X0, 0, Z0) : null, B = top ? S.screenOf(X1, 0, Z1) : null, e1 = p.dir[0] ? S.screenOf(XM, BAS, Z1) : S.screenOf(X0, BAS, ZM), e2 = p.dir[0] ? S.screenOf(XM, BAS, Z0) : S.screenOf(X1, BAS, ZM);
  const x0 = top ? A[0] : Math.min(e1[0], e2[0]), x1 = top ? B[0] : Math.max(e1[0], e2[0]), yb = top ? B[1] : e1[1] + 2, yt = top ? A[1] : S.screenOf(XM, BAS + H, ZM)[1];
  const dy = yb + (top ? 16 : 22), dx = x1 + 20; line(x0, dy, x1, dy); line(x0, dy - 6, x0, dy + 6); line(x1, dy - 6, x1, dy + 6); el('text', { x: x0 + (x1 - x0) * (p.bottom && p.bottom.length ? .66 : .5), y: dy + 19, fill: INK, 'text-anchor': 'middle' }, cm(p.w));
  if (!top) { line(dx, yt, dx, yb); line(dx - 6, yt, dx + 6, yt); line(dx - 6, yb, dx + 6, yb); el('text', { x: 0, y: 0, fill: INK, 'text-anchor': 'middle', transform: `translate(${dx + 18} ${(yt + yb) / 2}) rotate(90)` }, cm(H)); }
  if (n) return; const mark = q => { el('circle', { cx: q[0], cy: q[1], r: 4.5, fill: RED, stroke: PAPER, 'stroke-width': 1.5 }); }, halo = pts => { for (const [c, w] of [[PAPER, 3.6], [INK, 1.3]]) el('polyline', { points: pts, fill: 'none', stroke: c, 'stroke-width': w }); }, wide = t => t.length * 8.2 + 8;
  const rowOf = (L, y, d) => { const Q = L.map(([t, x, yy, z]) => ({ t, q: S.screenOf(x, yy, z) })).sort((a, b) => a.q[0] - b.q[0]); let end = 10; Q.forEach(o => { const w = wide(o.t); o.x = Math.max(end + w / 2, o.q[0]); end = o.x + w / 2 + 12; }); let lim = W - 14; for (const o of Q.slice().reverse()) { const w = wide(o.t); if (o.x + w / 2 > lim) o.x = lim - w / 2; lim = o.x - w / 2 - 12; }
    Q.forEach(o => { halo(`${o.x},${y + d * 7} ${o.x},${y + d * 18} ${o.q[0]},${o.q[1]}`); mark(o.q); el('text', { x: o.x, y: y + (d > 0 ? 0 : 6), fill: INK, 'text-anchor': 'middle' }, o.t); }); };
  const colOf = (L, x, d) => { const Q = L.map(([t, a, yy, z]) => ({ t, q: S.screenOf(a, yy, z) })).sort((a, b) => a.q[1] - b.q[1]); let end = 40; Q.forEach(o => { o.y = Math.max(end, o.q[1]); end = o.y + 30; }); Q.forEach(o => { halo(`${x + d * 8},${o.y - 5} ${x + d * 24},${o.y - 5} ${o.q[0]},${o.q[1]}`); mark(o.q); el('text', { x, y: o.y, fill: INK, 'text-anchor': d > 0 ? 'end' : 'start' }, o.t); }); };
  if (top) { colOf(p.left, x0 - 34, 1); colOf(p.right, x1 + 34, -1); } else { rowOf(p.top, Math.max(24, yt - 40), 1); if (p.bottom.length) rowOf(p.bottom, dy + 48, -1); }
}

/* ---------- Notice ---------- */
const vis = (i, n) => around ? at[i] <= n : shown(i, n), spans = SECTIONS.map((t, s) => { const L = steps.map((q, i) => i).filter(i => steps[i].s === s); return [L[0], L.length]; });
function goStep(n, anim) { const turned = behind; behind = false; step = Math.max(0, Math.min(steps.length - 1, n)); const s = steps[step], [first, len] = spans[s.s], mine = steps.map((q, i) => i).filter(i => steps[i].s === s.s), fresh = new Set(s.b), pred = i => vis(i, step);
  $('num').textContent = step + 1; $('num').append(make('small', 'sur ' + steps.length)); $('range').value = step + 1; $('range').setAttribute('aria-valuetext', `Étape ${step + 1}, ${SECTIONS[s.s].nom}`); $('sec').value = s.s; $('hint').textContent = hintOf(step); $('prev').disabled = !step; $('next').disabled = step === steps.length - 1;
  [...$('segs').children].forEach((e, k) => { e.className = k === s.s ? 'on' : ''; e.style.setProperty('--f', (k < s.s ? 100 : k > s.s ? 0 : (step - first + 1) / len * 100) + '%'); });
  $('rear').disabled = !rear(step); $('rear').setAttribute('aria-pressed', false); if (turned) { front(); sec = -2; }
  const list = need(s.b, step), q = list.reduce((a, x) => a + x.n, 0); $('needT').textContent = q + (q > 1 ? ' pièces à poser' : ' pièce à poser'); $('need').textContent = '';
  list.forEach(({ b, n }) => { const li = make('li'); li.append(LEGO3D.icon(b.p, b.c, b.look, 168), make('b', n + '×'), partName(b) + (b.p === 'fig' ? '' : ', ' + COLORS[b.c][0].toLowerCase())); $('need').append(li); });
  rising = null; anim ? S.falling(pred, fresh) : (S.stopFall(), S.show(pred, fresh)); const until = first + 6 * Math.ceil((step - first + 1) / 6), box = S.bounds(s.s === SOL ? allIds.filter(i => sectionOf[i] === SOL) : mine.filter(i => i < until).flatMap(i => steps[i].b)), key = s.s + ':' + until; if (sec !== s.s || goStep.key !== key) S.fit(box, sec !== s.s ? angle(s.s) : null, sec === -1 ? 0 : 650, narrow() ? 1.12 : 1.18); sec = s.s; goStep.key = key; }
function flip() { stop(); if (behind) return goStep(step); behind = true; back(); $('rear').setAttribute('aria-pressed', true); const s = steps[step].s; S.fit(S.bounds(steps.flatMap((q, k) => q.s === s && k <= step ? q.b : [])), rearAngle(s), 650, narrow() ? 1.12 : 1.18); }
const stop = () => { clearInterval(playing); playing = 0; icon($('play'), 'play'); $('play').setAttribute('aria-label', 'Lecture automatique'); };

/* ---------- Pièces ---------- */
let hue = ''; const rows = [];
function lots() { const box = $('lots'), by = new Map(); bom.forEach(x => by.has(x.g) ? by.get(x.g).push(x) : by.set(x.g, [x]));
  for (const [g, L] of by) { const d = make('div', undefined, 'lot'), h = make('h3', g), n = make('span'), ul = make('ul'); h.append(n);
    L.forEach(x => { const li = make('li'), t = make('div'); if (x.p === 'fig') { const s = make('canvas'); s.width = s.height = 144; const c = s.getContext('2d'); c.fillStyle = COLORS[x.c][1]; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(72, 72, 38, 0, 7); c.fill(); c.stroke(); li.append(s); } else li.append(LEGO3D.icon(x.p, x.c, null, 144)); t.append(make('b', x.n), x.cn, make('br'), make('small', `${x.src === 'LEGO' || x.src === 'estimation' ? 'Élément ' + x.el : x.src + (x.src === 'BrickLink' && x.blid ? ', réf. ' + x.blid : '')}, ${x.src === 'estimation' ? 'environ ' : ''}${eur(x.px)}`)); li.append(t, make('strong', x.q + '×')); ul.append(li); rows.push({ x, li, d, n, t: (x.n + ' ' + x.cn + ' ' + x.ref + ' ' + x.el).toLowerCase() }); });
    d.append(h, ul); box.append(d); }
  const none = make('p', 'Aucune pièce ne correspond. Essaie un autre mot ou retire le filtre de couleur.'); none.id = 'none'; box.append(none); sift(); }
function sift() { const q = $('find').value.trim().toLowerCase(), sum = new Map(); let any = 0; rows.forEach(r => { const ok = (!hue || r.x.c === hue) && r.t.includes(q); r.li.hidden = !ok; sum.set(r.d, (sum.get(r.d) || 0) + (ok ? r.x.q : 0)); if (ok) any += r.x.q; }); rows.forEach(r => { const n = sum.get(r.d); r.d.hidden = !n; r.n.textContent = nf(n) + (n > 1 ? ' pièces' : ' pièce'); }); $('none').hidden = any > 0; if (hue || q) $('said').textContent = any ? `${nf(any)} ${any > 1 ? 'pièces' : 'pièce'}${hue ? ' en ' + COLORS[hue][0].toLowerCase() : ''}` : ''; else $('said').textContent = ''; }
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); $('said').textContent = m; } catch { $('said').textContent = 'La copie a été refusée par le navigateur.'; } };

/* ---------- Navigation ---------- */
function open(t) { if (!['vue', 'plans', 'notice', 'pieces'].includes(t)) t = 'vue'; const was = tab; tab = t; document.body.dataset.tab = t; if (t !== 'vue') document.body.removeAttribute('data-intro'); document.querySelectorAll('nav a').forEach(a => a.hash === '#' + t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); stop(); $('tip').style.display = 'none'; if (t !== 'vue') card(-1); if (t === 'pieces') { if (!rows.length) lots(); return; }
  S.stopFall(); S.size($('stage').clientWidth, $('stage').clientHeight); S.shade(t === 'vue' ? '#000000' : '#1c1a22', t === 'vue' ? .45 : .24); edges();
  if (t === 'plans') { rising = null; S.show(() => true); setPlan(); return S.ask(); }
  S.setPlan(null); front(); behind = false;
  if (t === 'vue') { if (!was && intro() && !S.reduce) { S.fit(target(), [-1.1, .75, 1], 0, 1.25); rise(); view('Ensemble', 2300); } else { refresh(); only < 0 ? view('Ensemble', was ? 650 : 0) : isolate(only); } }
  if (t === 'notice') { sec = was ? -2 : -1; goStep(step); } S.ask(); }
function start() {
  try { S = LEGO3D.create($('cv'), { clear: true }); } catch (e) { $('wait').textContent = 'La 3D n\'a pas pu démarrer : ce navigateur ne propose pas WebGL.'; return; }
  S.onframe = ink; $('wait').remove();
  const btn = (box, l, f, k) => { const b = make('button', l); b.onclick = f; b.dataset.k = k; b.setAttribute('aria-pressed', false); $(box).append(b); };
  for (const k in VIEWS) btn('views', k, () => view(k), k); for (const k in PLANS) btn('planviews', PLANS[k].n.replace(/^Vue (de |)/, '').replace(/^./, c => c.toUpperCase()), () => { plan = k; setPlan(); }, k);
  btn('parts', 'Tout voir', () => isolate(-1), -1); SECTIONS.forEach(({ nom: t, sol }, i) => { if (!sol) btn('parts', t, () => isolate(i), i); const o = make('option', t); o.value = i; $('sec').append(o); const e = make('i'); e.style.flexGrow = spans[i][1]; $('segs').append(e); }); press($('parts'), -1);
  $('enter').onclick = () => leave(); $('home').onclick = e => { if (tab === 'vue') { e.preventDefault(); arrive(); } else document.body.setAttribute('data-intro', ''); };
  $('sec').onchange = e => { stop(); goStep(spans[+e.target.value][0]); }; $('range').max = steps.length; $('range').oninput = e => { stop(); goStep(e.target.value - 1); }; $('prev').onclick = () => { stop(); goStep(step - 1); }; $('next').onclick = () => { stop(); goStep(step + 1, true); }; $('rear').onclick = flip;
  $('play').onclick = () => { if (playing) return stop(); icon($('play'), 'pause'); $('play').setAttribute('aria-label', 'Pause'); playing = setInterval(() => step < steps.length - 1 ? goStep(step + 1, true) : stop(), 1700); };
  $('zi').onclick = () => S.dolly(.7); $('zo').onclick = () => S.dolly(1 / .7); $('zr').onclick = () => tab === 'plans' ? setPlan() : tab === 'notice' ? (sec = -2, goStep(step)) : isolate(only);
  $('names').setAttribute('aria-pressed', names); $('names').onclick = () => { names = !names; $('names').setAttribute('aria-pressed', names); S.ask(); }; $('around').onclick = () => { around = !around; $('around').setAttribute('aria-pressed', around); goStep(step); };
  if (!document.fullscreenEnabled) $('fs').remove(); else $('fs').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.querySelector('main').requestFullscreen()).catch(() => {});
  const cv = $('cv'); let down = null, queued = null; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (intro()) leave(false); $('tip').style.display = 'none'; });
  cv.addEventListener('pointerup', e => { const c = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6; down = null; if (c && tab === 'vue') { const h = S.hit(...pos(e)); card(h && h.i >= 0 && h.i !== picked ? h.i : -1); } });
  cv.addEventListener('wheel', () => { if (intro()) leave(false); }, { passive: true });
  cv.addEventListener('dblclick', e => S.dolly(.45, ...pos(e)));
  cv.addEventListener('pointermove', e => { if (down || e.pointerType !== 'mouse') return; const first = !queued; queued = pos(e); if (first) requestAnimationFrame(() => { const [x, y] = queued; queued = null; if (down) return; const h = S.hit(x, y), t = $('tip'); if (!h || h.i < 0) { t.style.display = 'none'; return; } const b = bricks[h.i]; t.textContent = ''; t.append(make('b', b.g), partName(b) + (b.p === 'fig' ? '' : ', ' + COLORS[b.c][0].toLowerCase())); t.style.display = 'block'; const W = $('stage').clientWidth; t.style.left = Math.min(W - t.offsetWidth - 8, x + 16) + 'px'; t.style.top = Math.max(4, y - t.offsetHeight - 10) + 'px'; }); });
  cv.addEventListener('pointerleave', () => { $('tip').style.display = 'none'; });
  addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; if (tab === 'notice') { if (e.key === 'ArrowRight') $('next').click(); if (e.key === 'ArrowLeft') $('prev').click(); } if (tab !== 'pieces') { if (e.key === '+') S.dolly(.8); if (e.key === '-') S.dolly(1.25); } });
  const dim = v => (v * .8).toFixed(v < 25 ? 1 : 0).replace('.', ','); $('pitch').textContent = `${meta.accroche} ${nf(total)} pièces, ${steps.length} étapes.`;
  $('sumT').textContent = nf(total) + ' pièces à réunir'; $('sumP').textContent = `Environ ${Math.round(cost.total)} € de pièces neuves, hors livraison${cost.estime >= cost.total ? ' (prix estimés)' : cost.estime >= .5 ? `, dont ${Math.round(cost.estime)} € estimés` : ''}. La liste compte ${bom.length} lots, pour un modèle de ${dim(BOX.w)} × ${dim(BOX.d)} × ${dim(H)} cm. Touche une couleur pour la filtrer.`; $('fine').textContent = meta.notePrix;
  const by = new Map(); bom.forEach(x => by.set(x.c, (by.get(x.c) || 0) + x.q)); [...by].sort((a, b) => b[1] - a[1]).forEach(([c, n]) => { const b = make('button'); b.dataset.k = c; b.title = `${COLORS[c][0]}, ${nf(n)}`; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', false); b.style.cssText = `background:${COLORS[c][1]};flex-grow:${n}`; b.onclick = () => { hue = hue === c ? '' : c; press($('hues'), hue); sift(); }; $('hues').append(b); });
  $('find').oninput = sift; $('cpR').onclick = () => copy('Part,Color,Quantity\n' + bom.map(x => [x.ref, x.rb, x.q].join(',')).join('\n'), 'Liste copiée. Colle-la dans un fichier CSV, puis importe-le dans Rebrickable.'); $('cpL').onclick = () => copy('elementId,quantity\n' + bom.filter(x => x.src === 'LEGO' || x.src === 'estimation').map(x => x.el + ',' + x.q).join('\n'), 'Liste copiée. Colle-la dans un fichier CSV, puis importe-le dans Pick a Brick sur LEGO.com.');
  new ResizeObserver(() => { if (tab === 'pieces') return; S.size($('stage').clientWidth, $('stage').clientHeight); edges(); if (tab === 'plans') setPlan(); }).observe($('stage'));
  addEventListener('hashchange', () => open(location.hash.slice(1))); open(location.hash.slice(1)); window.APP = { S: () => S, goStep };
}
if (!window.THREE || !THREE.OrbitControls) $('wait').textContent = 'La bibliothèque 3D n\'a pas pu être chargée. Recharge la page.'; else requestAnimationFrame(() => setTimeout(start, 20));
}
