import type { Locator, Page } from '@playwright/test'
import { adminEntries } from './admin'
import { cvEntries } from './cv'
import { applicationEntries } from './admin/applications'
import { contactEntries } from './admin/contacts'
import { letterEntries } from './admin/letters'
import { composerEntries } from './admin/mails'
import { mailEntries } from './mails'
import { dashboardEntries } from './admin/dashboard'
import { resourceEntries } from './admin/resources'
import type { Property, Pseudo } from './measure'
import { home, loading } from './entries/home'
import { objection } from './entries/objection'
import { pages } from './entries/pages'
import { scrollbar } from './entries/scrollbar'
import { windows } from './entries/windows'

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
  /** The pseudo-element that draws the line on the site, where the board has a path. */
  line?: Pseudo
}

/**
 * Differences of a screen of the private area that do not fail: accepted by Arthur, or waiting for their issue. One that
 * is gone must be removed. Those of the public site are in audit.ts.
 */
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
  /** The first visit of someone: the cookie notice shows. */
  firstVisit?: boolean
  /** Once the page is there: what opens the state of the board. */
  act?: (page: Page) => Promise<void>
  /** Name of the pair the page is scrolled to, at the height it has on the board. */
  aligned?: string
  /** The date the board shows, when its texts depend on it. */
  date?: string
  /** The scene moves: its drawing and its ground are hidden on both sides, and compared by eye (docs/mockup/AUDIT-V1.md). */
  sceneHidden?: boolean
  /** Parts whose pixels say nothing, hidden on both sides. */
  masks?: { board: string, site: string }[]
  /** Parts of the board that a later issue builds, taken out of it until then: the rest is compared as if they were not drawn. */
  later?: { board: string, issue: string }[]
  /** The part that is the screen, when the rest of the board is not the site's (the frame of a mail app). `boardStyle` settles what depends on the fonts of the machine. */
  part?: { board: string, site: string, boardStyle?: string }
  pairs: Pair[]
  known?: KnownDifference[]
  /** Highest share of pixels that may differ. It can only go down. */
  maxDifference: number
}

/** Every screen compared with its board. The boards without an entry are reported by `coverage.spec.ts`. */
export const manifest: Entry[] = [...pages, ...objection, ...home, ...loading, ...windows, ...scrollbar, ...adminEntries, ...cvEntries, ...applicationEntries, ...contactEntries, ...letterEntries, ...dashboardEntries, ...resourceEntries, ...composerEntries, ...mailEntries]
