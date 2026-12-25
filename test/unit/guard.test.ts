import { describe, expect, it } from 'vitest'
import type { Content } from '../../shared/content/schemas'
import { findMarkers, findMissingFiles } from '../../modules/content-guard/guard'

describe('findMarkers', () => {
  it('names each marker by file and field, and skips hidden steps', () => {
    const content = {
      profile: { name: 'A', summary: { fr: '[TO PROVIDE]', en: 'Done' } },
      path: { path: [{ id: 'kept', title: { fr: '[PLACEHOLDER]' } }, { id: 'gone', hidden: true, title: { fr: '[PLACEHOLDER]' } }] },
      posts: { posts: [] },
    } as unknown as Content
    expect(findMarkers(content, '/nowhere')).toEqual([
      'content/profile.yaml: summary.fr',
      'content/path.yaml: path.0.title.fr',
    ])
  })
})

describe('findMissingFiles', () => {
  it('names each missing CV, while they are offered, and each sharing image', () => {
    const missing = findMissingFiles({ cv: { offered: true } } as unknown as Content, '/nowhere')
    expect(missing).toHaveLength(10)
    expect(missing[0]).toBe('public/cv/arthur-hamelin-cv-fr.pdf (CV offered by content/cv.yaml) does not exist')
    expect(missing[9]).toBe('public/og/og-en.png (sharing image, 1200×630) does not exist')
  })

  it('needs no CV while none is offered', () => {
    expect(findMissingFiles({ cv: { offered: false } } as unknown as Content, '/nowhere')).toHaveLength(2)
  })
})
