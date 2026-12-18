import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// Code standards (Spec 18, decision 34): components and pages take their colours from the design
// tokens of main.css or the Nuxt UI theme, never from a literal, so both themes and the high
// contrast mode follow them.
const folders = ['app/components', 'app/pages']
const literal = /#[0-9a-f]{3,8}\b|rgba?\(/gi

/**
 * Every Vue file under a folder, at any depth.
 * @param folder The folder to read.
 * @returns The files' paths.
 */
function vueFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? vueFiles(join(folder, entry.name)) : entry.name.endsWith('.vue') ? [join(folder, entry.name)] : [])
}

it('components and pages hold no hard-coded colour', () => {
  const found = folders.flatMap(vueFiles).flatMap(file =>
    readFileSync(file, 'utf8').split('\n').flatMap((line, index) =>
      (line.match(literal) ?? []).map(match => `${file}:${index + 1}: ${match}`)))
  expect(found).toEqual([])
})
