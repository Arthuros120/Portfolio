# Kit de marque

Visuels de présence en ligne, composés avec les formes et les couleurs de la scène du bateau.

- `build.py` : compose chaque visuel en SVG (textes en tracés, police Chewy, licence Apache 2.0). Les textes, tailles et placements s'y changent.
- `render.cjs` : en tire les PNG. Les bannières sortent en double densité.
- `logo/` : le logo, le voilier seul et l'avatar, en SVG.

Pour tout refaire, depuis ce dossier (il faut `pip install fonttools brotli` et Playwright) :

```sh
python3 build.py ../../node_modules/@fontsource/chewy/files/chewy-latin-400-normal.woff2 /tmp/kit
node render.cjs /tmp/kit
```

Les images de partage du site, `public/og/og-fr.png` et `og-en.png`, sont `partage-fr-clair.png` et `partage-en-clair.png`.
