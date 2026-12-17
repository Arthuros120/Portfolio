# Illustrations du portfolio

Export du 17 décembre 2026, depuis la maquette du site (planche « Illustrations » du système de design).

30 dessins, chacun en deux thèmes et en deux formats :

- `svg/clair/` et `svg/sombre/` : fichiers SVG autonomes et « à plat » (couleurs écrites en dur, pas de classe ni de variable CSS, pas d'animation). Ils s'ouvrent tels quels dans un navigateur, Figma, Illustrator ou Inkscape.
- `png/clair/` et `png/sombre/` : les mêmes dessins en PNG, à double densité, fond transparent pour les pièces de la scène.

## Les dessins

Bandeaux de page (1280 de large) :

- `erreur-404-cap-perdu` : le soleil s'est fait boussole, le sillage tourne en rond, la bouée ne sait plus son numéro.
- `erreur-500-avarie-a-bord` : l'orage, le voilier qui gîte, voiles déchirées, une bouée de sauvetage à l'eau.
- `erreur-403-eaux-reservees` : une ligne de flotteurs barre la route, un sens interdit sur sa bouée.
- `erreur-503-en-cale-seche` : le voilier au sec sur ses bers, la carène en peinture.
- `mentions-legales-capitainerie` : le voilier amarré devant la capitainerie, les papiers du bord.
- `contact-port-d-arrivee` : le port de la section Contact.

Centres d'intérêt : `interet-voile`, `interet-sports-de-combat`, `interet-escalade`, `interet-entrepreneuriat`, `interet-platines`.

Projets (illustrations d'attente, tant que les vrais visuels ne sont pas là) : `projet-monorga-presentation`, `projet-monorga-annuaire`, `projet-monorga-suivi`, `projet-monorga-livraison`, `projet-portfolio-scene`, `projet-portfolio-mini-carte`, `projet-portfolio-themes`, `projet-portfolio-mesures`, `projet-reservation`, `projet-visuel-a-venir`.

Pièces de la scène : `scene-voilier`, `scene-marin` (la casquette, c'est Arthur), `scene-equipier`, `scene-bouteille`, `scene-bouee-stage`, `scene-bouee-formation`, `scene-bouee-poste`, `scene-phare`, `scene-port`.

## À savoir

- La couleur d'appoint (la lumière : soleil, feux, éclair) est le jaune `#ffc233` de la maquette.
- Sur le site, ces dessins sont animés et suivent le thème : les sources sont dans la maquette (`patches/illus/` pour les bandeaux d'erreur et des mentions légales, `patches/frag/` pour les autres). Ces fichiers-ci en sont une copie figée.
- La scène d'ouverture du site est dessinée en direct par le navigateur : elle n'a pas de fichier, ses pièces sont ici.
- Version 8 de la maquette (17 décembre, 20 h 45) : les bandeaux, le port du contact et les cinq centres d'intérêt ont été refaits avec des textures dessinées (traits d'écume sous les crêtes, hachures sur les versants à l'ombre, anneaux pâles autour du soleil, brume sur l'horizon). Les cinq centres d'intérêt sont maintenant des fenêtres sur la mer de la scène (sources : `patches/illus/scenes.py`). Le grain, lui, est ajouté par le site en CSS : il n'est pas dans ces fichiers.
- Version 9 de la maquette (17 décembre, 21 h 27) : les cinq centres d'intérêt sont refaits en tampons d'escale, à l'encre : une seule couleur d'encre, la couleur d'appoint en touche, le nom en capitales Chewy tracées en contours (aucune police à installer ; Chewy est sous licence Apache 2.0), et les vagues de l'oblitération à droite. Fond transparent, format 400 × 150 : dans une carte étroite le site n'en montre que la gauche (le tampon et le début des vagues). La version sombre a une encre claire, à poser sur un fond sombre. Le grain de la version 8 est retiré du site ; les autres fichiers n'ont pas changé.
- Version 10 de la maquette (17 décembre, 21 h 58) : les cinq centres d'intérêt deviennent chacun un seul objet simple, dessiné comme le voilier de la scène : aplats aux couleurs du bateau (grand-voile, foc, coque, hublot), aucun contour, aucun texte, aucun décor ; la couleur d'appoint seulement là où il y a de la lumière (la vitrine de la boutique, le voyant de la platine). Les objets : le voilier, un gant de boxe, un mousqueton, une petite boutique, une platine (redessinée à 22 h 15, vue de dessus : socle, disque, bras, voyant). Fond transparent, format 160 × 166 (le même cadre que le voilier, pour que les cinq aient la même taille) ; le site les pose sur un lavis bleu pâle. Les tampons de la version 9 sont abandonnés ; les autres fichiers n'ont pas changé.
- Pour refaire l'export : `bash build.sh`, puis `node patches/illus/flatten.js <dossier>`.
