import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readContent } from '../../modules/content-guard/guard'
import { findShareImageProblems, readPicture } from '../../modules/content-guard/shareImages'

const { projects } = readContent(process.cwd()).content.projects
const drawn = readFileSync('public/og/project-monorga-fr.png')

/**
 * Checks a folder that holds the images of the first project only, that image replaced.
 * @param png The image of the first project in French.
 * @returns The problems found.
 */
function problemsWith(png: Buffer) {
  const root = mkdtempSync(join(tmpdir(), 'images-'))
  mkdirSync(join(root, 'public/og'), { recursive: true })
  for (const file of ['og-fr', 'og-en', 'project-monorga-en']) writeFileSync(join(root, `public/og/${file}.png`), readFileSync(`public/og/${file}.png`))
  writeFileSync(join(root, 'public/og/project-monorga-fr.png'), png)
  return findShareImageProblems([projects.find(({ id }) => id === 'monorga')!], root)
}

describe('the sharing images (Spec 29)', () => {
  it('match the content: draw them again after a change of title or kind (assets/brand/LISEZ-MOI.md)', () => {
    expect(findShareImageProblems(projects, process.cwd())).toEqual([])
  })

  it('hold the title and the kind they were drawn from', () => {
    expect(readPicture(drawn)).toEqual({ width: 1200, height: 630, title: 'MonOrga — Application web interne' })
    expect(readPicture(Buffer.from('not a picture'))).toBeNull()
  })

  it('are refused when missing, outdated, too heavy or of another size', () => {
    const renamed = projects.map(project => project.id === 'monorga' ? { ...project, title: { ...project.title, fr: 'Autre' } } : project)
    expect(findShareImageProblems(renamed, process.cwd())).toEqual([expect.stringContaining('was drawn for "MonOrga — Application web interne"')])
    expect(findShareImageProblems(projects, '/nowhere')).toHaveLength(2 + 2 * projects.length)
    expect(problemsWith(drawn)).toEqual([])
    expect(problemsWith(Buffer.concat([drawn, Buffer.alloc(200 * 1024)]))).toEqual([expect.stringContaining('over 300 KB')])
    expect(problemsWith(readFileSync('public/favicon.svg'))).toEqual([expect.stringContaining('1200×630 pixels')])
  })
})
