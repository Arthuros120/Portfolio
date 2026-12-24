import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { measureCv } from '../../shared/content/cv'

/**
 * A `public/` folder holding the given CV files, for the tests.
 * @param files Each file's path and size in bytes.
 * @returns The folder.
 */
function publicWith(files: Record<string, number>) {
  const folder = mkdtempSync(join(tmpdir(), 'cv-'))
  mkdirSync(join(folder, 'cv'))
  for (const [file, size] of Object.entries(files)) writeFileSync(join(folder, file), Buffer.alloc(size))
  return folder
}

/**
 * The CV entries of `cv.yaml`, for the tests.
 * @returns A fresh copy.
 */
const entries = () => ({ fr: { file: '/cv/cv-fr.pdf', updated: '2027-01-01' }, en: { file: '/cv/cv-en.pdf', updated: '2027-01-01' } })

describe('CV size and language at build (Spec 16)', () => {
  it('reads each file’s size', () => {
    const cv = entries()
    measureCv(cv, publicWith({ '/cv/cv-fr.pdf': 1200, '/cv/cv-en.pdf': 900 }))
    expect(cv.fr).toMatchObject({ size: 1200, language: 'fr' })
    expect(cv.en).toMatchObject({ size: 900, language: 'en' })
  })

  it('lends the only file to the other locale, which says its language', () => {
    const cv = entries()
    measureCv(cv, publicWith({ '/cv/cv-fr.pdf': 1200 }))
    expect(cv.en).toMatchObject({ file: '/cv/cv-fr.pdf', size: 1200, language: 'fr' })
  })

  it('leaves the size empty while no file exists (the production guard blocks it)', () => {
    const cv = entries()
    measureCv(cv, publicWith({}))
    expect(cv.fr).toMatchObject({ size: null, language: 'fr' })
  })
})
