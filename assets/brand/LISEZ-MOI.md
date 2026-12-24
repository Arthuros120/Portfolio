# Kit de marque

Visuels de présence en ligne, composés avec les formes et les couleurs de la scène du bateau.

- `build.py` : compose chaque visuel en SVG (textes en tracés, police Chewy, licence Apache 2.0). Les textes, tailles et placements s'y changent.
- `render.cjs` : en tire les PNG. Les bannières sortent en double densité.
- `trim.py` : marque la ligne de coupe dans les PDF des cartes de visite.
- `logo/` : le logo, le voilier seul et l'avatar, en SVG.

Pour tout refaire, depuis ce dossier (il faut `pip install fonttools brotli segno pypdf` et Playwright) :

```sh
python3 build.py ../../node_modules/@fontsource/chewy/files/chewy-latin-400-normal.woff2 /tmp/kit
node render.cjs /tmp/kit
python3 trim.py /tmp/kit/pdf
```

Les cartes de visite sortent dans `pdf/` : recto et verso, 85 × 55 mm une fois coupées, 3 mm de fond perdu, vectoriel, en RVB. Le numéro de téléphone n'est jamais écrit dans ce dépôt public : pour l'imprimer au verso, lancer `build.py` avec la variable `CARD_PHONE`, et ne pas ajouter au dépôt les fichiers obtenus. Jamais d'adresse postale.

Les images de partage du site, `public/og/og-fr.png` et `og-en.png`, sont `partage-fr-clair.png` et `partage-en-clair.png`.
