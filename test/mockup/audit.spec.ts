import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { audit } from './audit'
import { explain } from './compare'
import type { Difference } from './compare'
import { manifest } from './manifest'

// The audit only shrinks: what is fixed leaves it, so that it cannot come back unseen.
test('every row of the audit still explains a difference', () => {
  const found = new Set(manifest.flatMap(({ board }) => {
    const differences = JSON.parse(readFileSync(`.mockup/report/${board}.json`, 'utf8')) as Difference[]
    return differences.map(difference => `${explain(board, difference)?.id}, ${difference.pair}: ${difference.property}`)
  }))
  const declared = audit.flatMap(({ id, covers }) => Object.entries(covers)
    .flatMap(([pair, properties]) => properties.map(property => `${id}, ${pair}: ${property}`)))
  expect(declared.filter(line => !found.has(line)), 'Fixed: remove from test/mockup/audit.ts').toEqual([])
})

test('the document and the audit hold the same rows', () => {
  const document = readFileSync('docs/mockup/AUDIT-V1.md', 'utf8')
  const written = [...document.matchAll(/^\| ([WCPD]\d+) \|/gm)].map(([, id]) => id!)
  expect(written.sort()).toEqual(audit.map(({ id }) => id).sort())
})
