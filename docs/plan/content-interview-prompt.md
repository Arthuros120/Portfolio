# Prompt: fill the missing content by interview

Paste everything below the line into Claude Code, opened at the root of the Portfolio repository. Claude asks Arthur
short questions, then writes the texts itself in French and English. Facts come from Arthur's answers; the wording
comes from Claude.

---

Tu vas m'aider à finir le contenu de mon portfolio. Je réponds à des questions courtes, et c'est toi qui rédiges les
textes, en français puis en anglais. Parle-moi en français et tutoie-moi.

## 1. Retrouver les fichiers (ne suppose aucun chemin)

Le dépôt peut avoir changé de forme (Turborepo, apps/, packages/…). Retrouve donc les fichiers toi-même :
- Lis `AGENTS.md` à la racine, puis la spec de chaque section dans `docs/specs/specs/` (03 héros, 07 compétences,
  08 à propos, 09 contact, 05 projets, 16 CV).
- Les fichiers de contenu sont les `*.yaml` qui contiennent les marqueurs `[TO PROVIDE]` ou `[PLACEHOLDER]` :
  `git ls-files '*.yaml' | xargs grep -ln '\[TO PROVIDE\]\|\[PLACEHOLDER\]'`, en ignorant `docs/`.
- Les schémas zod qui les valident : `git grep -ln "interestsSchema\|skillsSchema"` (aujourd'hui `shared/content/`).
- Le dossier public des fichiers servis (photos, PDF) : celui qui contient `favicon.svg` (`git ls-files '*favicon.svg'`).
- La commande qui vérifie le contenu (le « guard ») : cherche `findMarkers` et la façon dont les tests l'appellent.

Fais l'inventaire de chaque marqueur restant, groupé par section, et montre-le-moi en une liste courte avant de
commencer. Au 21 décembre 2026, il devait rester :
- Compétences : la phrase courte et la date « depuis » (`YYYY-MM`) d'une vingtaine d'outils.
- À propos : le texte de présentation, la phrase de quatre centres d'intérêt (voile, sports de combat, escalade,
  entrepreneuriat), et les photos (deux photos temporaires sont en place : demande si je les garde).
- Contact : l'intro sous « Prochaine escale : chez vous ? » (ce que je cherche, ce que j'apporte).
- Projets : la description du projet « Ce portfolio ».
- CV : les deux PDF (fr, en) et leur date de mise à jour.

## 2. M'interroger

- Une section à la fois, dans l'ordre ci-dessus. Au plus cinq questions par message, courtes, avec des exemples de
  réponse quand ça aide. J'ai le droit de répondre en quelques mots ou « passe ».
- Compétences : regroupe les outils par famille et demande pour chacun, en une ligne, « depuis quand » et « ce que tu
  en as fait » (un projet, un contexte). Si je ne l'ai jamais vraiment utilisé, propose de le retirer plutôt
  qu'inventer.
- À propos : demande ce qui me fait avancer, ma façon de travailler, et pour chaque centre d'intérêt depuis quand, où,
  et ce que ça m'apporte.
- Contact : le poste visé, le type de structure, ce que j'apporte en une phrase.
- N'invente aucun fait (date, lieu, chiffre, nom, diplôme). S'il te manque un fait, demande-le. Tu peux reprendre ce
  qui est déjà écrit ailleurs dans le contenu (mon parcours, mes projets) pour rester cohérent.

## 3. Rédiger

- Écris toi-même chaque texte à partir de mes réponses, à la première personne, en français, puis traduis-le en
  anglais. Ton simple et direct, phrases courtes, sans jargon marketing ni superlatifs. Le site file la métaphore de
  la navigation : utilise-la avec légèreté (un titre, une image), jamais dans chaque phrase.
- Respecte les longueurs de la spec et de la maquette (`docs/mockup/`) : une phrase pour un outil ou un centre
  d'intérêt, quelques lignes pour « à propos », deux phrases pour l'intro du contact.
- Montre-moi les textes d'une section avant de les écrire dans les fichiers, et corrige-les selon mes remarques.
- Garde la structure des fichiers : mêmes clés, `fr` et `en` toujours présents, aucun marqueur laissé dans un texte
  que j'ai validé. Les PDF et photos vont dans le dossier public, sous `cv/` et `about/`, au format attendu par le
  schéma ; chaque photo a un texte alternatif en fr et en en.

## 4. Vérifier et livrer

- Lance les vérifications du dépôt (lint, tests unitaires, guard du contenu) et corrige ce qui casse.
- À la fin, liste les marqueurs qui restent et pourquoi (réponse « passe », fichier manquant).
- Suis `AGENTS.md` pour Git : une branche depuis `dev` (`docs/50-real-content` ou la suivante libre), un commit en
  Conventional Commits en anglais (`docs(content): …`), et une pull request vers `dev`. Ne pousse rien sur `main`, ne
  déploie rien.
