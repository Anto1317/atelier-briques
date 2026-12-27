# Prix et achat

Les prix et les pièces en vente changent : donne toujours la date du relevé et la part estimée. Les chiffres de cette page datent du **23 décembre 2026**, pour la France.

## Ce que fait build.js

`reperes.json` contient des prix moyens relevés chez LEGO : ils donnent une estimation. Dès que tu notes des prix lus, ils la remplacent. Une pièce sans numéro en vente passe sur BrickLink. Le bilan affiche total, part estimée, écart au budget, lots les plus chers.

## Lire les vrais prix chez LEGO

Avec un navigateur que tu peux piloter. Aucun compte n'est nécessaire et rien n'est mis au panier.

1. Ouvre `https://www.lego.com/fr-fr/pick-and-build/pick-a-brick` (adapte le pays). Refuse les cookies non essentiels.
2. Clique sur le bouton d'import de liste, à droite de la recherche, puis envoie `fichiers/import-lego.csv` dans le champ de fichier.
3. Attends 6 secondes, puis lis les résultats dans la page :

```js
const a = [...document.querySelectorAll('a')].find(a => /elementId%2Cquantity%2Cerror/.test(a.href));
const absents = a ? [...decodeURIComponent(a.href).matchAll(/\n(\d+),/g)].map(m => m[1]).join(' ') : '';
[...document.querySelectorAll('button')].find(b => /Voir toutes les pièces/.test(b.textContent))?.click();
await new Promise(r => setTimeout(r, 3000));
const lus = [...document.querySelectorAll('[data-test=pab-list-item]')].map(l => l.querySelector('[data-test=pab-list-item-elementId]').textContent.replace(/\D/g, '') + ':' + l.querySelector('[data-test=pab-list-item-price]').textContent.replace(/[^\d,]/g, '').replace(',', '.')).join(' ');
JSON.stringify({ absents, lus })
```

4. Note le résultat :

```bash
node prix.js lus "302428:0.06 4211150:0.08"
node prix.js absents "4278193 6548257"
```

5. Une même pièce a souvent plusieurs numéros : `build.js` propose le suivant dans `fichiers/import-lego-prix-a-lire.csv`. Recommence avec ce fichier, deux ou trois tours suffisent.
6. Pour ce qui reste introuvable, change de pièce ou de couleur. `node prix.js candidats "3043 3037" "red dbg black"` prépare une liste à importer pour savoir quelles couleurs sont en vente ; ajoute ensuite les couples absents à `meta.exclure`.
7. Compare le « Coût total » affiché par LEGO au total « LEGO » du projet : ils doivent être égaux.

Si la page a changé, lis-la telle qu'elle est. Si le site refuse l'accès, n'insiste pas : garde l'estimation et dis-le. Sans navigateur, livre l'estimation et explique à l'utilisateur comment importer lui-même le fichier.

Livraison LEGO Pick a Brick : gratuite dès 55 €, sinon 5,95 €, avec 6 € de frais sous 12 €. Délai jusqu'à 40 jours ouvrés. Préviens si c'est un cadeau daté.

## Plaques de base

Vendues en boîte, pas à la pièce : 48×48 grise (11024) 14,99 € ; 32×32 verte (11023) et blanche (11026) 8,99 €. La bleue 32×32 (11025) n'est plus vendue par LEGO. Bleu et autres couleurs : BrickLink ou un revendeur.

## Payer moins

| Solution | Ordre de grandeur | À savoir |
|---|---|---|
| LEGO neuf à la pièce | 0,15 € la pièce (grand modèle), 0,25 € (petit) | Le plus simple |
| BrickLink neuf | environ 0,68 × LEGO | Plusieurs vendeurs, donc plusieurs ports |
| BrickLink occasion | environ 0,49 × LEGO | Teintes et état variables |
| Briques compatibles | environ 0,54 × LEGO, en dollars | Pas du LEGO. Port, TVA et droits de douane en plus hors d'Europe |
| Boîte toute prête | environ 0,08 € la pièce | Bien moins cher, mais ce n'est plus sa création. Bonne source de pièces si les couleurs collent |

Les rapports BrickLink viennent d'un échantillon de 15 lots : ordre de grandeur, pas devis. Ceux qui créent beaucoup achètent des boîtes en promotion ou du vrac, trient et réutilisent. Demande ce que l'utilisateur possède : c'est la vraie économie.

`fichiers/import-bricklink-tout.xml` s'importe dans une liste BrickLink (Want, Upload), avec un compte : l'utilisateur le fait lui-même. `import-bricklink-complement.xml` ne contient que ce que LEGO ne vend pas. `import-rebrickable.csv` sert à comparer avec sa collection. Certains torses n'ont pas de référence BrickLink connue : le bilan les cite.

Si l'utilisateur demande de commander : non, donne-lui le fichier et les étapes.
