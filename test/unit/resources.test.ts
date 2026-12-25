import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse } from 'yaml'
import { describe, expect, it } from 'vitest'
import { packResources } from '../../modules/resources/list'
import { DRAWING_GROUPS, matching } from '../../shared/admin/resources'

// The list of the screen "Ressources" (Specs 27 and 30), made from the files of the repository.
const { list, files } = packResources('.')
const kit = list.resources.filter(({ group }) => group === 'kit' || group === 'card')

describe('the list of the resources', () => {
  it('has a file and a picture for each language and theme of every resource', () => {
    for (const { key, files: own, previews } of list.resources) {
      for (const language of ['fr', 'en'] as const) {
        for (const theme of ['light', 'dark'] as const) {
          const chosen = { language, theme, hasAddress: false }
          const formats = matching(own, chosen).map(({ format }) => format)
          expect(formats.length, `${key} ${language} ${theme}`).toBeGreaterThan(0)
          expect(new Set(formats).size, `${key}: one button per format`).toBe(formats.length)
          expect(matching(previews, chosen), `${key} ${language} ${theme}`).toHaveLength(key === 'carte-de-visite' ? 2 : 1)
        }
      }
    }
  })

  it('holds the thirty drawings of the site, in their four groups', () => {
    expect(DRAWING_GROUPS.map(group => list.resources.filter(resource => resource.group === group).length)).toEqual([9, 5, 6, 10])
  })

  it('names every file it gives, and each only once', () => {
    const ids = [...list.resources.flatMap(({ files: own, previews }) => [...own, ...previews]).map(({ id }) => id), list.archive.id]
    expect(new Set(ids).size).toBe(ids.length)
    expect([...files.keys()].sort()).toEqual(ids.sort())
    for (const { name } of files.values()) expect(name).toMatch(/^[a-z\d-]+\.[a-z]+$/)
  })
})

describe('the brand kit', () => {
  it('has the size it says, under 1 MB each', () => {
    for (const { size, files: own } of kit) {
      for (const { id, name, format } of own) {
        const { content } = files.get(id)!
        expect(content.length, name).toBeLessThan(1_000_000)
        const [, width, height] = /^(\d+) × (\d+) px$/.exec(size ?? '') ?? []
        if (format !== 'png' || !width) continue
        // The banners are drawn twice as dense, for the sharp screens.
        const density = name.startsWith('banniere') ? 2 : 1
        expect([content.readUInt32BE(16), content.readUInt32BE(20)], name).toEqual([Number(width) * density, Number(height) * density])
      }
    }
  })

  it('says the role and the city of the content, and was drawn without the phone number', () => {
    const { role, location } = parse(readFileSync('content/profile.yaml', 'utf8')) as Record<string, Record<string, string>>
    // Different? Draw the kit again: assets/brand/LISEZ-MOI.md.
    expect(JSON.parse(readFileSync('assets/brand/kit/textes.json', 'utf8'))).toEqual({ role, location, hasPhone: false })
  })

  it('gives no phone number and no postal address in its texts', () => {
    const texts = [...files.values()].filter(({ name }) => /\.(?:html|txt)$/.test(name)).map(({ content }) => content.toString())
    expect(texts).toHaveLength(4)
    for (const text of texts) expect(text).not.toMatch(/\+33|\b0\d(?:[ .]?\d\d){4}\b|\b\d{5}\b|\brue\b/)
  })

  it('goes in one archive that any tool opens', () => {
    const path = join(mkdtempSync(join(tmpdir(), 'kit-')), 'kit.zip')
    writeFileSync(path, files.get('kit-zip')!.content)
    const read = JSON.parse(execFileSync('python3', ['-Ic', 'import json,sys,zipfile; kit = zipfile.ZipFile(sys.argv[1]); print(json.dumps([kit.testzip(), kit.namelist()]))', path], { encoding: 'utf8' })) as [string | null, string[]]
    expect(read[0]).toBeNull()
    expect(read[1]).toContain('pdf/carte-de-visite.pdf')
    expect(read[1]).toContain('png/linkedin/banniere-fr-clair.png')
  })
})
