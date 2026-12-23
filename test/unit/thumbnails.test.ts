import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { thumbnailOf } from '../../app/utils/thumbnail'

// Decision 78: the modal's tiles and the cards load a small copy of each project image and poster.
describe('project thumbnails', () => {
  it('every image and poster of the projects has its thumbnail beside it (run scripts/media-thumbs.sh)', () => {
    const sources = [...readFileSync('content/projects.yaml', 'utf8').matchAll(/\/projects\/[\w/-]+\.webp/g)].map(match => match[0])
    expect(sources.length).toBeGreaterThan(0)
    const missing = sources.filter(source => !existsSync(`public${thumbnailOf(source)}`))
    expect(missing).toEqual([])
  })

  it('names the thumbnail beside its source', () => {
    expect(thumbnailOf('/projects/cashba/tour-poster.webp')).toBe('/projects/cashba/tour-poster.thumb.webp')
  })
})
