# Le moteur : ce qu'on écrit dans scene.js

Sommaire : mesures, squelette, meta, organisation, poser, surfaces, bâtiments, nature, de côté, roues, figurines, pièces, couleurs, messages d'erreur.

## Mesures

- `x` de gauche à droite et `z` du fond vers l'avant, en tenons (8 mm). Le coin arrière gauche est 0,0.
- `y` vers le haut, en **plaques** (3,2 mm). Une brique = 3 plaques. 5 briques de haut ont à peu près la même mesure que 6 tenons.
- Une pièce se repère par son coin arrière gauche bas.
- Orientation `r` : 0 regarde devant, 1 à droite, 2 derrière, 3 à gauche. Pour une pièce longue, `r = 1` la tourne dans la profondeur.

## Squelette

```js
module.exports = {
meta: { titre: 'La cabane', accroche: 'Une phrase qui donne envie, avec un point.', recherche: 'Description de la page.',
  accent: '#1d6b45', base: { p: '3811', c: 'green' }, niveau: 'normal', budget: 80, exclure: [] },
construire(L) {
  const { add, row, fill, tiles, rect } = L;
  L.partie('Terrain', { sol: true, angle: [-.3, .9, 1] });
  // …
  L.partie('Cabane', { angle: [.5, .6, 1], conseil: 'Monte les murs avant de poser le toit.' });
  // …
}, };
```

## meta

| Champ | Rôle |
|---|---|
| `base` | `{ p, c, nx, nz }`. `p` : `4186` (48×48), `3811` (32×32), `3867` (16×16). `nx`, `nz` : nombre de plaques côte à côte. Sans `base`, l'objet est seul et doit tenir d'un bloc à partir de y = 0 |
| `niveau` | `facile` (8 pièces par étape environ), `normal` (16), `expert` (24) |
| `budget` | en euros ; build.js signale un dépassement |
| `exclure` | `['3008|sky']` : pièce et couleur à ne pas utiliser, par exemple hors vente. `row`, `fill` et `toit` prennent alors d'autres tailles |
| `accent` | couleur vive de la page, lisible sur blanc |

## Organisation : elle fait la notice

- `L.partie(nom, { sol, angle, conseil })` ouvre un chapitre. L'**ordre des premiers appels** est l'ordre de montage : une partie qui en porte une autre vient avant. Rappeler un nom existant y retourne. `sol: true` : partie toujours visible dans la notice (terrain). `angle` : direction de la caméra `[x, y, z]`, par défaut `[.5, .6, 1]`.
- `L.morceau(nom)` : sous-ensemble monté à part dans le chapitre, avec ses propres étapes.
- `L.ensemble(y, fn)` : tout ce que `fn` pose va dans la même étape (deux couches croisées qui ne tiennent qu'ensemble).
- `L.decale(dx, dy, dz, fn)` : déplace tout ce que `fn` pose. Pratique pour répéter un élément.
- `L.libre(nom, x, y, z, fn)` : objet posé sans être clipsé (voiture sur une route lisse). Sa première pièce sert d'appui.
- `L.ferme(nom, x, y, z)` : contrôle qu'on ne peut pas sortir de ce volume. À mettre dans chaque bâtiment, sur une case vide à l'intérieur.

## Poser

- `add(piece, couleur, x, y, z, r = 0)` : une pièce ; rend son numéro.
- `row(genre, couleur, x, y, z, longueur, 'x' ou 'z')` : rangée large de 1, coupée en pièces qui existent, joints décalés avec la rangée du dessous. Genres : `brick`, `plate`, `tile`, `log` (rondin), `stone` (pierre).
- `free(x, y, z)` : la case est-elle libre ? Pour semer des détails sans collision.

## Surfaces : listes de cases `[x, z]`

- `rect(x, z, l, p)`, `L.disc(x, z, côté)` (octogone), `L.cercle(cx, cz, rayon, rayonIntérieur = 0)` ; filtre-les avec `.filter(([x, z]) => …)`.
- `fill(cases, y, couleur, sens = 0, maxi = 64)` : couvre de plaques. `tiles(…)` : pareil en tuiles lisses. `sens = 1` croise les joints avec la couche du dessous.
- `L.relief(cases, (x, z) => hauteurEnPlaques, couleur ou niveau => couleur)` : terrain en couches.

## Bâtiments

- `L.walls(genre, couleur, x, y, z, largeur, profondeur, rangs, ouvertures)` : quatre murs liés aux angles. `couleur` peut être `rang => couleur`.
  Ouverture : `{ mur: 'avant'|'arriere'|'gauche'|'droite', pos, rang, type, n, c, v }`. `pos` : décalage depuis le coin gauche (murs avant et arrière) ou depuis le fond (gauche et droite), au moins 1. `rang` : premier rang de briques. `n` : fenêtres empilées. `c` : cadre. `v` : vitre ou porte. `{ type: 'trou', l, h }` : passage, `h` en rangs ; prévois un linteau (arche ou plaque) au-dessus.
- Types : `fenetre` 2 tenons × 2 briques, `fenetre-haute` 2 × 3, `fenetre-large` 4 × 3, `porte` (vitrée) et `porte-pleine` 4 × 6.
- `L.baie(type, cadre, vitre, x, y, z, r)` : la même chose, seule.
- `L.toit(couleur, x, y, z, largeur, profondeur, { axe, avant, arriere, pignon, kind })` : deux pans à 45°, pignons fermés, posé sur des murs de mêmes `x, z, largeur, profondeur`. `axe` : sens du faîtage. La dimension à couvrir est paire ; les pans débordent de 1 de chaque côté ; `avant` et `arriere` ajoutent un débord en bout. Rend la hauteur du sommet.
- `L.toitPlat(couleur, x, y, z, l, p)` : deux couches croisées, rend la hauteur du dessus.
- `L.slopes(couleur, x, y, z, longueur, r, décalage)` : une rangée de pentes à 45°, pour les toits sur mesure.

## Nature

- `L.arbre(x, z, tailles, { y, tronc, c, c2, bois, deco })` : `x, z` est le coin du plus grand étage. Sapin : `[8, 6, 6, 4, 4, 2, 2]`. Feuillu : `[4, 6, 8, 6, 4]`, `tronc: 4`. `c2` : dessus des étages (neige, fleurs). Dans `deco(a, b, taille, y, étage)`, `L.bord(a, b, taille)` donne les tenons libres du tour.
- Petites pièces : `32607` plante, `24866` fleur, `98138` tuile ronde (écume, lumière), `4589` cône.

## De côté

Hôtes avec tenons de face : `87087` (1), `11211` (2), `30414` (4), tournés par leur `r`. Puis `L.cote(hôte, pièce, couleur, u, v, tour)` : `u` vers la droite de la face, `v` vers le haut, en tenons, entre le centre de la face et le centre de la pièce. Sur `11211`, les tenons sont en `u = ±0.5` ; sur `30414`, en ±0,5 et ±1,5. `cote` rend un numéro : on peut clipser une autre pièce dessus. Exemples : phares et calandre dans `camion.js`, couronne et nez dans `ville-noel.js`.

## Roues

`L.roues(add('4600', 'lbg', x, y, z), couleurJante)` : une plaque porte-roues 2×2 et deux roues de 15 mm, vers l'avant et l'arrière si `r = 0`, vers la gauche et la droite si `r = 1`. Les pneus descendent de 2,35 plaques sous la plaque. Objet seul : châssis à `y = 0`, porte-roues à `y = -1`. Sur un décor : pose tout avec `L.libre(nom, x, sol + 3.35, z, fn)`, le châssis en premier.

## Figurines

`L.fig(x, y, z, r, { c, legs, hat, coiffe })` : torse, jambes, couleur de la coiffe ; `coiffe` : `cheveux`, `cheveux-longs`, `bonnet`, `casquette`, `casque`, `aucune`. Occupe 2×1 tenons (elle se tourne d'un quart comme une pièce) et 14 plaques de haut : laisse ce vide. `santa: 1` : Père Noël.

## Pièces disponibles

- Briques 1×n : `3005` 1, `3004` 2, `3622` 3, `3010` 4, `3009` 6, `3008` 8, `6112` 12, `2465` 16. Briques 2×n : `3003` 2, `3002` 3, `3001` 4, `2456` 6, `3007` 8. Hautes : `14716` 1×1×3, `2453b` 1×1×5, `3245c` 1×2×2. Effet : `30136`, `30137` rondin, `98283` pierre, `3065` 1×2 transparente.
- Plaques 1×n : `3024`, `3023`, `3623`, `3710`, `3666`, `3460`, `60479` (12). 2×n : `3022`, `3021`, `3020`, `3795`, `3034`, `3832` (10), `2445` (12), `4282` (16). Grandes : `3031` 4×4, `3032` 4×6, `3035` 4×8, `3030` 4×10, `3958` 6×6, `3036` 6×8, `3033` 6×10, `3028` 6×12, `3027` 6×16, `41539` 8×8, `92438` 8×16, `91405` 16×16.
- Tuiles : `3070b`, `3069b`, `63864`, `2431`, `6636` (6), `4162` (8), `3068b` 2×2, `87079` 2×4, `2412b` grille. Tenon central : `15573` 1×2, `87580` 2×2 (décale d'un demi-tenon).
- Pentes : `3040b`, `3039`, `3038`, `3037` (45°, 1 à 4 de large), `3298`, `3297` (33°), `4460b` (raide), `3665`, `3660` (inversées), `3043`, `3041` (faîtage), `54200`, `85984` (petites), `11477`, `15068` (courbes). Arches : `3659` 1×4, `3455` 1×6, `3307` 1×6×2.
- Rondes : `3062b` 1×1, `3941` 2×2, `87081` 4×4, plaques `6141`, `4032a`, `60474` 4×4, `11213` 6×6, tuiles `98138`, `14769`, cônes `4589`, `3942c` 2×2×2, `3943b` 4×4×2.
- Autres : `3633` barrière, `3957b` antenne, cadres `60592`, `60593`, `60594`, `60596`.

Le demi-tenon est permis en `x` et `z` au-dessus d'un tenon central ou d'un cône `3942c`.

## Couleurs

Neutres `white lbg dbg black silver` ; rouges et orangés `red dred coral orange dorange` ; jaunes `yellow blorange cream gold` ; bruns `tan dtan lnougat nougatv nougat brown dbrown` ; verts `lime bgreen green dgreen olive sgreen` ; bleus `dturq mazure dazure sky mblue blue dblue sblue` ; violets et roses `lavender mlavender dpurple magenta dpink bpink` ; transparents `tclear tyellow torange tred tgreen tblue tdblue tbrown`.

Toutes les pièces n'existent pas dans toutes les couleurs : l'erreur donne la liste possible.

## Messages d'erreur

| Message | Que faire |
|---|---|
| Collision | Deux pièces au même endroit : souvent un mur et un toit, ou un détail sur une case prise. Teste avec `free` |
| Ne tiennent à rien | La pièce ne recouvre aucun tenon. Une tuile, un faîtage ou une petite pente n'ont pas de tenon dessus. Croise les couches |
| Flottent au moment où on les pose | L'ordre est mauvais : partie déclarée trop tôt, ou couches à réunir avec `L.ensemble` |
| N'est pas fermé | Le chemin de sortie est donné. Cherche un trou sous le mur, au pignon ou au-dessus d'une ouverture |
| Pièce de côté qui traverse | Avance l'hôte ou change `u` et `v` |
| N'existe pas en | Prends une couleur de la liste |
