// Ce que la notice à l'écran et la notice PDF ont en commun.
window.NOTICE = (() => {
const { PARTS, SECTIONS, bricks, steps, base } = window.SCENE, sectionOf = [], at = []; steps.forEach((s, n) => s.b.forEach(i => { sectionOf[i] = s.s; at[i] = n; }));
const partName = b => b.p === 'base' ? base.n : b.p === 'fig' ? (b.look.santa ? 'Figurine du Père Noël' : 'Figurine') : b.p === 'roue' ? 'Roue (jante et pneu)' : PARTS[b.p].n;
const angle = s => SECTIONS[s].angle, rearAngle = s => { const a = angle(s); return [-a[0], a[1], -a[2]]; }, rear = n => !!steps[n].dos;
// parties visibles pendant une étape : la sienne, le sol, et celles qui la portent
const shown = (i, n) => at[i] <= n && (sectionOf[i] === steps[n].s || SECTIONS[sectionOf[i]].sol || SECTIONS[steps[n].s].sous.includes(sectionOf[i]));
function need(ids, n) { const m = new Map(); ids.forEach(i => { const b = bricks[i], k = b.p === 'fig' ? 'fig' + JSON.stringify(b.look) : b.p + b.c; m.has(k) ? m.get(k).n++ : m.set(k, { b, n: 1 }); }); const L = [...m.values()]; return n === 0 && base ? [{ b: { p: 'base', c: base.c }, n: base.nx * base.nz }].concat(L) : L; }
function hintOf(n) { const s = steps[n], B = s.b.map(i => bricks[i]), q = SECTIONS[s.s], has = f => B.some(f), first = steps.findIndex(z => z.s === s.s) === n, a = [];
  if (n === 0 && base) a.push(base.nx * base.nz > 1 ? 'Pose les plaques de base bord à bord, puis commence par les pièces de la photo.' : 'Pose d\'abord la plaque de base.');
  if (first && q.conseil) a.push(q.conseil);
  if (has(b => b.p === 'fig')) a.push('Assemble la figurine avant de la poser.'); if (has(b => b.p === 'roue')) a.push('Glisse chaque pneu sur sa jante, puis clipse la roue sur le porte-roues.');
  if (has(b => b.o && b.p !== 'roue')) a.push('Certaines pièces se clipsent sur le côté, sur les tenons de face.');
  if (has(b => PARTS[b.p].k === 'glass')) a.push('Glisse chaque vitre dans son cadre avant de le poser.'); if (has(b => PARTS[b.p].k === 'door')) a.push('Clipse la porte dans son cadre avant de le poser.');
  if (has(b => b.t >= 1 && Number.isInteger(b.t) && PARTS[b.p].h === 1 && PARTS[b.p].w * PARTS[b.p].d >= 4)) a.push('Assemble cet étage à part, à l\'endroit, puis pose-le.');
  return a.slice(0, 2).join(' '); }
return { rear, rearAngle, partName, sectionOf, at, angle, need, hintOf, shown };
})();
