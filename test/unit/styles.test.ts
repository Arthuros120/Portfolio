import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// In a scoped style, Vue compiles `:global(.dark) .card` to `.dark` alone: the rule then lands on the whole page
// (issue 230). `.dark .card` is what is meant: only its last element is scoped.
it('no scoped style puts a selector after :global()', () => {
  const found = globSync('app/**/*.{vue,scss}').flatMap(file =>
    readFileSync(file, 'utf8').split('\n').flatMap((line, index) =>
      /:global\([^)]*\)\s+[^\s{,]/.test(line) ? [`${file}:${index + 1}: ${line.trim()}`] : []))
  expect(found).toEqual([])
})
