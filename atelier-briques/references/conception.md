# Recettes et pièges

## Composer

- **Un sujet principal**, plus haut ou plus coloré que le reste, décalé du centre. Le grand au fond, le petit devant.
- **Trois à cinq couleurs fortes** plus des neutres. Deux tons proches (`dtan` et `tan`, `green` et `bgreen`) donnent plus de vie que des couleurs au hasard.
- **Mets les pièces là où on regarde.** Un quart des pièces dans le sol, la moitié dans le sujet, le reste en détails. La plaque de base peut rester visible : eau bleue, herbe verte, rue grise.
- **Du vide** : des chemins, une place, la mer. Une plaque couverte partout coûte cher et fatigue l'œil.
- Laisse au moins 2 tenons entre deux bâtiments pour passer les doigts.

## Tenir

- Croise les joints : jamais deux coupes au même endroit sur deux couches. `row` et `walls` le font ; pour `fill`, alterne `sens`.
- Une plaque qui dépasse est tenue par au moins deux tenons, avec une pièce au-dessus.
- Une tour étroite se relie à une plaque plus large tous les 10 cm environ.
- Les contrôles vérifient que tout est relié, pas la solidité sous le poids : évite les porte-à-faux de plus de 4 tenons et les grands modèles portés par un seul tenon.

## Bâtiments

- Une maison est **fermée** : quatre murs, pignons, toit. C'est la première chose qu'on remarque en tournant autour. Mets `L.ferme` dans chacune.
- Terrain plat sous les murs, sinon l'air passe dessous : fixe la hauteur du relief sur l'emprise plus une case.
- À l'échelle des figurines : porte de 4 tenons, étage de 6 rangs, façade de 10 à 14 tenons.
- Ce qui rend une façade vivante : une corniche qui dépasse d'une plaque, un soubassement d'une autre couleur, des cadres colorés, une enseigne ou une lampe de côté, un toit qui déborde.
- Une ouverture à 1 tenon au moins des angles. Au-dessus d'un `trou`, pose une arche ou une plaque, pas une rangée coupée au milieu.
- Vitres `tyellow` : maison éclairée, sans lampe.
- Tour ronde : `87081` empilées ; élargis avec `11213` ; toit `3943b` puis `3942c`. Tour carrée : `L.walls` avec créneaux d'une brique sur deux.

## Nature

- Relief : `L.relief` avec une distance au centre plus un peu de sinus donne un bord naturel. Trois niveaux suffisent.
- Eau : la plaque de base bleue, ou des tuiles `tblue` sur du blanc ou du bleu. Écume : `98138` blanches.
- Neige : dessus blanc (`c2`), plaques blanches en taches, pas partout.
- Un grand arbre est cher (475 pièces pour un sapin de 13 cm de large et 22 cm de haut). Deux petits font souvent aussi bien.

## Véhicules et objets

- Pars d'un châssis de deux couches croisées ; largeur 4 pour une petite voiture, 6 pour un camion.
- Phares, calandre, plaque : pièces de côté sur `30414` ou `87087`.
- Objet seul : pas de `base`. Tout doit former un seul bloc.

## Animaux, personnages, objets ronds

- Construis par tranches horizontales : une liste de cases par couche avec `L.cercle` ou un filtre d'ellipse, puis `fill`. Quand une couche est plus large que celle du dessous, ses bords ne reposent sur rien : élargis d'un tenon au plus et réunis les deux couches croisées avec `L.ensemble`. Creuse l'intérieur des gros volumes : murs de 2 tenons et une couche pleine toutes les 4.
- Le regard et la silhouette font tout : yeux en pièces de côté, oreilles et queue bien nettes.
- Annonce que le rendu sera anguleux. Sous 10 cm, un visage reconnaissable n'est pas réaliste.

## Notice claire

- Un chapitre par objet, de 30 à 200 pièces. Au-delà, coupe : « Rez-de-chaussée », « Étage », « Toit ».
- Le terrain d'abord, avec `sol: true`. Les petits détails et les figurines à la fin.
- Choisis `angle` pour voir la face travaillée. La notice ajoute seule une vue de l'arrière quand des pièces neuves sont cachées.
- `build.js` compte les pièces invisibles de face et de dos : normal à l'intérieur d'une maison, anormal pour un détail.

## Ce qui fait baisser le prix

- Les grandes plaques (0,40 à 1,13 €) et les cadres de fenêtres (0,20 à 0,43 €) pèsent plus que les petites pièces. Une couche de terrain en moins sur 32×32 économise 5 à 8 €.
- Les pièces communes en couleurs communes sont les plus faciles à trouver : `white lbg dbg black red blue yellow green tan`.
- Une façade arrière sans fenêtre, ou des fenêtres identiques partout.
