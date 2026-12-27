# atelier-briques : un skill pour Claude

Décris une idée ou envoie des photos : Claude en fait une création en briques qui se construit vraiment.

Tu obtiens une vue 3D à tourner et à zoomer, des plans cotés, une notice pas à pas (écran et PDF), la liste des pièces, une estimation du prix et des fichiers à importer chez LEGO, BrickLink et Rebrickable.

## Ce qu'il faut

- Claude Code (application de bureau ou terminal).
- Node.js, pour calculer la maquette.
- Google Chrome, Chromium ou Edge, pour le PDF et les aperçus.
- Python 3, pour ouvrir la page en local (un autre serveur statique convient aussi).
- Internet n'est pas indispensable pour afficher la maquette : la bibliothèque 3D est incluse. La page demande seulement deux polices à Google Fonts, et s'affiche aussi sans elles.

## Installer

1. Télécharge [atelier-briques.zip](https://github.com/Anto1317/atelier-briques/raw/main/atelier-briques.zip), puis décompresse-le. Le même contenu est lisible ici, dans le dossier [atelier-briques](atelier-briques).
2. Place le dossier `atelier-briques` dans `~/.claude/skills/` (sous Windows : `C:\Users\ton-nom\.claude\skills\`). Le fichier doit se trouver ici : `~/.claude/skills/atelier-briques/SKILL.md`.
3. Ouvre une nouvelle session Claude Code.

## Essayer

- « Fais-moi un phare en LEGO, avec la maison du gardien et une barque. »
- « Reproduis cette pièce en LEGO », avec quelques photos.

Claude pose d'abord quelques questions : usage, taille, budget, niveau de détail. Depuis une description, il dessine un croquis à valider avant de construire. Depuis des photos, il fait valider un résumé.

Trois exemples sont fournis : un camion de glacier (78 pièces), un phare (250) et une ville de Noël (environ 1 800).

## Sécurité

- Les scripts sont lisibles dans le dossier. Ils créent leurs fichiers dans le dossier du projet, un dossier temporaire et `.claude/launch.json`.
- Ils n'envoient aucune donnée, ne demandent aucun mot de passe ni aucune clé, et n'installent rien.
- Claude Code demande ton accord avant de lancer des commandes, selon tes réglages. Tes photos sont traitées par Claude, comme dans toute conversation.

## À savoir

- Les prix de référence ont été relevés en France le 23 décembre 2026. Ce sont des estimations : vérifie avant d'acheter.
- Claude ne commande rien : tu passes ta commande toi-même.
- La 3D utilise three.js (licence MIT, incluse). Les références de pièces viennent de Rebrickable.
- Projet non officiel. LEGO® est une marque du groupe LEGO, qui ne parraine pas ce projet et n'y est pas associé.

## Licence

MIT, © 2026 Antony Harlaux. Tu peux utiliser, modifier et partager ce skill, y compris pour un usage commercial, en gardant la mention d'auteur et le texte du fichier `LICENSE`.
