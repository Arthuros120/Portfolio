import type { Entry, Pair } from '../manifest'
import { CENTRED, OTHER_WORDS, pair } from './pair'

// The error pages and the legal notice (Specs 15 and 17).

/** What the four error pages share. */
const errorPairs: Pair[] = [
  pair('drawing', '.er-band', '.page-band', { ignored: ['font', 'size', 'weight', 'line', 'colour'] }),
  pair('code', '.er-code', '.error-page__code', { ignored: CENTRED }),
  pair('title', 'h1', 'h1', { ignored: CENTRED }),
  // Its number of lines depends on the fonts of the machine.
  pair('text', '.site-main .lead', '.error-page__text, h1 + p', { ignored: [...CENTRED, 'height'] }),
  pair('home button', '.ida a:last-of-type', '.error-page__actions a:last-of-type'),
]

const legalPairs: Pair[] = [
  pair('drawing', '.ml-band', '.legal .page-band'),
  pair('title', '#t-legal', '#legal-title'),
  pair('lead', '.ml-hd .lead', '.legal__lead'),
  pair('update', '.ml-hd .smeta', '.legal__updated', { ignored: OTHER_WORDS }),
  pair('facts', '.ml-br', '.legal__facts'),
  pair('fact', '.ml-br li', '.legal__facts li', { within: 'facts' }),
  pair('fact name', '.ml-br strong', '.legal__facts strong', { within: 'facts' }),
  pair('fact text', '.ml-br li div > span', '.legal__facts li div > span', { within: 'facts' }),
  pair('contents', '.ml-toc', '.legal__toc', { ignored: ['height'] }),
  pair('contents title', '.ml-toc-t', '.legal__toc-title', { within: 'contents' }),
  pair('contents link', '.ml-toc a', '.legal__toc a', { within: 'contents' }),
  pair('card', '.ml-c', '.legal__card', { ignored: ['height'] }),
  pair('card title', '#lg-1', '#publisher', { within: 'card' }),
  pair('term', '.ml-c dt', '.legal__card dt', { within: 'card' }),
  pair('value', '.ml-c dd', '.legal__card dd', { within: 'card', ignored: OTHER_WORDS }),
  pair('section title', '#lg-3', '#rights', { within: 'card', ignored: ['y'] }),
  pair('row', '.ml-li > div', '.legal__rights > div', { within: 'section title', ignored: ['height'] }),
  pair('row term', '.ml-li dt', '.legal__rights dt', { within: 'section title' }),
  pair('row text', '.ml-li dd', '.legal__rights dd', { within: 'section title', ignored: ['height'] }),
  pair('tag', '.ml-tag', '.legal__tag', { ignored: ['x', 'y', ...OTHER_WORDS] }),
]

export const pages: Entry[] = [
  { board: 'Erreur', url: '/adresse-inconnue', theme: 'light', pairs: [
    ...errorPairs,
    pair('header', '.site-header', '.site-header'),
    pair('footer', 'footer', 'footer'),
  ], maxDifference: 0.04 },
  { board: 'Erreur403', url: '/errors/fr/403.html', theme: 'dark', pairs: errorPairs, maxDifference: 0.1 },
  { board: 'Erreur500', url: '/errors/fr/500.html', theme: 'light', pairs: [
    ...errorPairs,
    pair('retry button', '.ida .pri', '.error-page__actions a:first-of-type'),
  ], maxDifference: 0.37 },
  { board: 'Erreur503', url: '/errors/fr/503.html', theme: 'light', pairs: [
    ...errorPairs,
    pair('retry button', '.ida .pri', '.error-page__actions a:first-of-type'),
  ], maxDifference: 0.29 },
  { board: 'MobileErreur', url: '/errors/fr/500.html', theme: 'dark', pairs: errorPairs, maxDifference: 0.14 },
  { board: 'Legal', url: '/mentions-legales', theme: 'light', pairs: legalPairs, maxDifference: 0.05 },
]
