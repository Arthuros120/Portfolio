import { expect, test } from '@playwright/test'
import { findBoard, openBoard } from '../../scripts/mockup/boards'
import { describe, findDifferences } from './compare'
import type { Entry } from './manifest'

// The gate proved on purpose-made drifts (issue 220): the sign-in board against itself, one thing changed at a time.
const entry: Entry = {
  board: 'Connexion',
  url: '',
  theme: 'light',
  pairs: [
    { name: 'button', board: '.ub.pri', site: page => page.locator('.ub.pri') },
    { name: 'card', board: 'h1 >> xpath=..', site: page => page.locator('h1 >> xpath=..') },
  ],
  maxDifference: 0,
}

const drifts = [
  { name: 'nothing changed', style: '', expected: [] },
  { name: 'a button 4 px too tall', style: '.ub.pri{height:52px}', expected: ['button: height is 52px on the site, 48px on the board', 'card: height'] },
  { name: 'a colour one step off', style: '.ub.pri{background:#0084d1!important}', expected: ['button: ground is #0084d1 on the site, #0069a8 on the board'] },
  { name: 'the same blue written in oklch, more vivid', style: '.ub.pri{background:oklch(50% 0.134 242.749)!important}', expected: ['button: ground is #0069a8, more vivid on a wide screen on the site'] },
  { name: 'a missing border', style: '[data-drift]{border:0!important}', expected: ['card: border is none on the site'] },
]

for (const { name, style, expected } of drifts) {
  test(name, async ({ context }) => {
    const [board, site] = [await context.newPage(), await context.newPage()]
    await openBoard(board, findBoard(entry.board))
    await openBoard(site, findBoard(entry.board))
    await entry.pairs[1]!.site(site).evaluate(card => card.setAttribute('data-drift', ''))
    await site.addStyleTag({ content: style || '/**/' })
    const found = (await findDifferences({ board, site }, entry)).map(describe)
    for (const sentence of expected) expect(found.join('\n')).toContain(sentence)
    if (expected.length === 0) expect(found).toEqual([])
  })
}
