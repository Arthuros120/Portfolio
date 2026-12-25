import type { Entry, Pair } from '../manifest'
import { pair } from './pair'

// The page of the objection link (Spec 22).

const shared: Pair[] = [
  pair('header', '.hd', '.objection__bar'),
  pair('wordmark', '.hd .wm', '.objection__bar .admin-wordmark'),
  pair('language', '.hd a.ub', '.objection__language'),
  pair('card', '.card', '.objection__card'),
  pair('title', 'h1', 'h1'),
  pair('text', '.card p >> nth=0', '.objection__text'),
  pair('note', '.card p.mu', '.objection__note'),
  pair('legal link', '.card p:last-child a', '.objection__legal a'),
  pair('sea', 'main svg:not(.ic)', '.objection__sea'),
  pair('footer', 'footer', '.objection__footer'),
  pair('footer wordmark', 'footer .wm', '.objection__footer .admin-wordmark'),
  pair('footer link', 'footer a', '.objection__footer-link'),
]

const TOKEN = 'A'.repeat(43)

export const objection: Entry[] = [
  { board: 'Opposition', url: `/opposition/${TOKEN}`, theme: 'light', maxDifference: 0.01, pairs: [
    ...shared,
    pair('confirm', '.ub.pri', '.objection__card button'),
    pair('cancel', '.card .ub.out', '.objection__card a.admin-button'),
  ] },
  { board: 'OppositionFaite', url: '/opposition/done', theme: 'light', maxDifference: 0.01, pairs: [
    ...shared,
    pair('site', '.card .ub.out', '.objection__card a.admin-button'),
  ] },
]
