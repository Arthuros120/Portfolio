import { appendFileSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { listBoards } from '../../scripts/mockup/boards'
import { manifest } from './manifest'

// Every board of the coverage table of the plan ends up with its comparison. Until its issue is done a missing one is
// only listed; the release of the V2 (issue 263) sets MOCKUP_COVERAGE=strict, which makes it fail.
test('boards still without a comparison', () => {
  const plan = readFileSync('docs/plan/PLAN-V2.md', 'utf8')
  const table = plan.slice(plan.indexOf('## Coverage of the mockup'))
  const planned = [...table.matchAll(/^\| [^|]+ \| `(\w+)`([^|]*)\| ([^|]+) \|$/gm)]
    .filter(([, , note]) => !note?.includes('nothing to build'))
    .map(([, board, , issue]) => ({ board: board!, issue: issue!.trim() }))
  expect(planned.length).toBeGreaterThan(50)

  const known = new Set(listBoards().map(board => board.name))
  for (const { board } of manifest) expect(known, `The manifest names ${board}, which is no board`).toContain(board)

  // `MailTexte` is words alone: test/server/mails.test.ts compares them.
  const compared = new Set(['MailTexte', ...manifest.map(entry => entry.board)])
  const missing = planned.filter(({ board }) => !compared.has(board)).map(({ board, issue }) => `${board} (${issue})`)
  const report = `${missing.length} of ${planned.length} boards of the plan have no comparison yet: ${missing.join(', ')}`
  console.log(report)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${report}\n\n`)
  if (process.env.MOCKUP_COVERAGE === 'strict') expect(missing).toEqual([])
})
