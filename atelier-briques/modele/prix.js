// Note dans prix.json les prix lus sur LEGO Pick a Brick, puis relance build.js.
// node prix.js lus "302428:0.06 4211150:0.08"      prix par numéro d'élément
// node prix.js absents "4278193 6548257"           éléments plus en vente ; build.js essaie alors un autre numéro de la même pièce
// node prix.js autre "3008|cream" 0.45 BrickLink [référence]   prix trouvé ailleurs
// node prix.js candidats "3043 3037" ["red dbg"]   écrit fichiers/import-lego-candidats.csv : importe-le pour voir quelles couleurs sont en vente
const fs = require('fs'); process.chdir(__dirname); const f = 'prix.json', P = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : { lego: {}, indisponibles: [], autres: {} }, [, , quoi, a = '', px, src, ref] = process.argv;
if (quoi === 'candidats') { const cat = require('./catalogue.json'), T = []; for (const p of a.split(/\s+/)) for (const c of px ? px.split(/\s+/) : Object.keys(cat[p] || {})) (cat[p]?.[c] || []).slice(1, 5).forEach(e => { if (P.lego[e] === undefined && !P.indisponibles.includes(e)) T.push([e, p, c]); }); fs.mkdirSync('fichiers', { recursive: true }); fs.writeFileSync('fichiers/import-lego-candidats.csv', 'elementId,quantity\n' + T.slice(0, 200).map(q => q[0] + ',1').join('\n') + '\n'); console.log(T.length + ' numéros' + (T.length > 200 ? ', 200 gardés : restreins les couleurs' : '')); process.exit(0); }
P.date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const qui = {}; Object.entries(require('./catalogue.json')).forEach(([p, C]) => Object.entries(C).forEach(([c, e]) => e.slice(1).forEach(n => { qui[n] = p + ' ' + c; })));
const vus = []; if (quoi === 'lus') a.split(/[\s;]+/).filter(Boolean).forEach(t => { const [e, p] = t.split(':'), v = parseFloat(String(p).replace(',', '.')); if (/^\d+$/.test(e) && v > 0) { P.lego[e] = v; vus.push(`${qui[e] || e} ${v}`); } else console.error('Ignoré : ' + t); });
else if (quoi === 'absents') P.indisponibles = [...new Set([...P.indisponibles, ...(a.match(/\d{4,}/g) || []).map(Number)])];
else if (quoi === 'autre' && parseFloat(px) > 0) P.autres[a] = { px: parseFloat(px), src: src || 'BrickLink', ...(ref ? { ref } : {}) };
else { console.error('Usage : node prix.js lus|absents|autre … (voir en tête du fichier)'); process.exit(1); }
fs.writeFileSync(f, JSON.stringify(P, null, 1)); if (vus.length) console.log('En vente : ' + vus.join(' ; ')); console.log(Object.keys(P.lego).length, 'prix LEGO,', P.indisponibles.length, 'absents,', Object.keys(P.autres).length, 'prix ailleurs'); require('child_process').spawnSync(process.execPath, ['build.js'], { stdio: 'inherit' });
