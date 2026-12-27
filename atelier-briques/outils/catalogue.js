// Refait modele/catalogue.json à partir des fichiers Rebrickable (colors, parts, elements, part_relationships en .csv.gz).
// Usage : node outils/catalogue.js <dossier des 4 fichiers> [sortie]. Utile seulement après l'ajout de pièces ou de couleurs dans moteur.js.
const fs = require('fs'), z = require('zlib'), path = require('path'), D = process.argv[2], M = path.join(__dirname, '..', 'modele'), { COLORS, PARTS, BASES } = require(M + '/moteur.js');
if (!D) { console.error('Donne le dossier qui contient colors.csv.gz, parts.csv.gz, elements.csv.gz et part_relationships.csv.gz'); process.exit(1); }
const rd = f => z.gunzipSync(fs.readFileSync(path.join(D, f + '.csv.gz'))).toString().trim().split(/\r?\n/).slice(1);
const col = {}, names = {}, el = {}, rel = {};
rd('colors').forEach(l => { const a = l.split(','); col[a[0]] = a[1]; });
rd('parts').forEach(l => { const m = l.match(/^([^,]+),(?:"((?:[^"]|"")*)"|([^,]*)),/); if (m) names[m[1]] = m[2] || m[3]; });
rd('elements').forEach(l => { const a = l.split(','); ((el[a[1]] ??= {})[a[2]] ??= []).push(+a[0]); });
rd('part_relationships').forEach(l => { const [t, a, b] = l.split(','); if ('MA'.includes(t)) { (rel[a] ??= new Set).add(b); (rel[b] ??= new Set).add(a); } });
const out = {}, miss = [];
const note = (k, p, cs = Object.keys(COLORS)) => { const alias = [p, ...(rel[p] || [])]; if (!alias.some(q => el[q])) miss.push(k + ' (' + (names[p] || 'inconnue') + ')');
  for (const c of cs) { const rb = COLORS[c][3], use = alias.find(q => el[q]?.[rb]); if (!use) continue; (out[k] ??= {})[c] = [use, ...alias.filter(q => el[q]?.[rb]).sort((a, b) => (a !== use) - (b !== use)).flatMap(q => el[q][rb].slice().sort((a, b) => b - a)).slice(0, 8)]; } };
Object.keys(PARTS).filter(p => !['fig', 'roue'].includes(p)).forEach(p => note(p, p)); Object.keys(BASES).forEach(p => note(p, p));
note('fig-tete', '3626cpr0001', ['yellow']); note('fig-bonnet', '41334'); note('fig-casquette', '11303'); note('fig-cheveux', '62810'); note('fig-cheveux-longs', '87990'); note('fig-casque', '3833');
note('fig-barbe', '6132', ['white']); note('fig-bonnet-noel', '10164pr0001', ['white']); note('fig-torse-noel', '973c22h27pr2112', ['red']);
for (const c in COLORS) { const n = col[COLORS[c][3]], T = Object.keys(names).filter(k => /^973c\d+h01$/.test(k) && el[k]?.[COLORS[c][3]]), t = T.find(k => names[k].includes(', ' + n + ' Arms')) || T.find(k => !/Sleeve/.test(names[k])), J = Object.keys(names).find(k => /^970c\d+$/.test(k) && names[k] === `Hips and ${n} Legs` && el[k]?.[COLORS[c][3]]);
  if (t) note('fig-torse', t, [c]); if (J) note('fig-jambes', J, [c]); }
const f = process.argv[3] || M + '/catalogue.json'; fs.writeFileSync(f, '{\n' + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n');
console.log(Object.keys(out).length, 'pièces,', Object.values(out).reduce((a, v) => a + Object.keys(v).length, 0), 'couples pièce et couleur,', Math.round(fs.statSync(f).size / 1024), 'Ko. Introuvables :', miss.join(', ') || 'aucune');
