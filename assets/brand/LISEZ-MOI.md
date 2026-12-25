# Kit de marque

Visuels de présence en ligne, composés avec les formes et les couleurs de la scène du bateau.

- `build.py` : compose chaque visuel en SVG (textes en tracés : Chewy, licence Apache 2.0, et Figtree, licence OFL, pour les contacts de la carte de visite). Les textes, tailles et placements s'y changent.
- `render.cjs` : en tire les PNG. Les bannières sortent en double densité.
- `trim.py` : marque la ligne de coupe dans le PDF de la carte de visite.
- `mode-d-emploi.html` : la feuille A4 qui dit quel fichier va où, imprimée par `render.cjs`.
- `kit/` : les fichiers obtenus, tels que l'écran « Ressources » de l'espace privé les donne (Spec 30), et leurs vignettes (`apercus/`, avec celles de `assets/illustrations`).
- `resources.yaml` : l'ordre et les titres de cet écran. Un visuel ajouté au kit y prend une ligne, sinon la construction du site s'arrête.
- `logo/` : le logo, le voilier seul et l'avatar, en SVG.

Pour tout refaire, depuis ce dossier (il faut `pip install fonttools brotli pyyaml segno pypdf` et Playwright) :

```sh
npm pack @fontsource/figtree && tar xzf fontsource-figtree-*.tgz -C /tmp
python3 build.py ../../node_modules/@fontsource/chewy/files/chewy-latin-400-normal.woff2 /tmp/package/files/figtree-latin-500-normal.woff2 /tmp/kit
node render.cjs /tmp/kit
python3 trim.py /tmp/kit/pdf
```

Pour mettre à jour le kit du site, sans les images de projets, qui ont leur place dans `public/og/` :

```sh
rm -r /tmp/kit/svg/og /tmp/kit/png/og kit && cp -r /tmp/kit kit
```

La carte de visite, une seule pour le français et l'anglais, sort dans `pdf/` : recto et verso, 85 × 55 mm une fois coupée, 3 mm de fond perdu, vectoriel, en RVB. Le numéro de téléphone n'est jamais écrit dans ce dépôt public : pour l'imprimer au verso, lancer `build.py` avec la variable `CARD_PHONE`, et ne pas ajouter au dépôt les fichiers obtenus. Jamais d'adresse postale.

Les images de partage du site, `public/og/og-fr.png` et `og-en.png`, sont `partage-fr-clair.png` et `partage-en-clair.png`.

Chaque projet de `content/projects.yaml` a la sienne, par langue, dans `public/og/` (Spec 29). **Après avoir ajouté un projet, ou changé un titre ou une nature**, relancer `build.py` comme ci-dessus, puis :

```sh
node render.cjs /tmp/kit og && cp /tmp/kit/png/og/*.png ../../public/og/
```

Un texte trop long pour sa place rétrécit ; s'il ne tient toujours pas, `build.py` s'arrête et le nomme. Le titre et la nature sont aussi écrits dans le PNG : les tests et la construction de production échouent tant que l'image ne correspond plus au contenu.
