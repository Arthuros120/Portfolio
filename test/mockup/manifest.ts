import type { Locator, Page } from '@playwright/test'
import { adminEntries } from './admin'
import { applicationEntries } from './admin/applications'
import type { Property } from './measure'

/** One element compared: where it is on the board and on the site. */
export interface Pair {
  /** Its name in the messages. */
  name: string
  /** CSS selector on the board. */
  board: string
  /** The same element on the site, by its role whenever it has one. */
  site: (page: Page) => Locator
  /** Name of the pair its position is counted from, when what comes before it holds other texts than the board. */
  within?: string
  /** Properties that cannot be the same, with the reason in a comment beside them. */
  ignored?: Property[]
}

/** Differences that do not fail: accepted by Arthur, or waiting for their issue. One that is gone must be removed. */
export interface KnownDifference {
  pair: string
  properties: Property[]
  /** The decision that accepts them, or the issue that will settle them. */
  reason: string
}

/** One board and the screen that must match it. */
export interface Entry {
  board: string
  url: string
  theme: 'light' | 'dark'
  /** Before the page loads: made-up data, stored settings. */
  prepare?: (page: Page) => Promise<void>
  /** Once the page is there: what opens the state of the board. */
  act?: (page: Page) => Promise<void>
  /** The date the board shows, when its texts depend on it. */
  date?: string
  /** Parts whose pixels say nothing (the scene in motion), hidden on both sides. */
  masks?: { board: string, site: string }[]
  /** Parts of the board that a later issue builds, taken out of it until then: the rest is compared as if they were not drawn. */
  later?: { board: string, issue: string }[]
  pairs: Pair[]
  known?: KnownDifference[]
  /** Highest share of pixels that may differ. It can only go down. */
  maxDifference: number
}

/** A centred line of text: the block around it may be wider on one side, the text stands at the same place. */
const CENTRED: Property[] = ['x', 'width']

/** The four error pages share one layout: the same elements are compared on each. */
const errorPairs: Pair[] = [
  { name: 'header', board: '.site-header', site: page => page.getByRole('banner') },
  { name: 'drawing', board: '.er-band', site: page => page.locator('.page-band') },
  { name: 'code', board: '.er-code', site: page => page.locator('.error-page__code'), ignored: CENTRED },
  { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }), ignored: CENTRED },
  { name: 'home button', board: '.ida a:last-of-type', site: page => page.getByRole('main').getByRole('link', { name: 'Retour à l’accueil' }) },
  { name: 'footer', board: 'footer', site: page => page.getByRole('contentinfo') },
]

/** What the first comparison found on the error pages; the audit of the site sorts it (issue 222), then it is fixed. */
const errorDifferences: KnownDifference[] = [
  { pair: 'code', properties: ['colour'], reason: 'Muted text is darker on purpose, for the AA contrast (Spec 12)' },
  { pair: 'code', properties: ['font', 'weight'], reason: 'Issues 222 and 223' },
  { pair: 'title', properties: ['y'], reason: 'Issues 222 and 223' },
  { pair: 'home button', properties: ['x', 'width', 'height', 'size', 'weight', 'line'], reason: 'Issues 222 and 223' },
  { pair: 'footer', properties: ['y', 'height'], reason: 'Issues 222 and 223' },
]

/** Every screen compared with its board. The boards without an entry are reported by `coverage.spec.ts`. */
export const manifest: Entry[] = [
  { board: 'Erreur', url: '/adresse-inconnue', theme: 'light', pairs: errorPairs, known: errorDifferences, maxDifference: 0.14 },
  ...adminEntries,
  ...applicationEntries,
]
