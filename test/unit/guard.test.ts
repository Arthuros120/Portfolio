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
  it('names each missing CV and each sharing image', () => {
    const missing = findMissingFiles('/nowhere')
    expect(missing).toHaveLength(10)
    expect(missing[0]).toBe('.cv/files/arthur-hamelin-cv-fr.pdf does not exist: build with PRINT_PAGES=true, then `pnpm cv:print`')
    expect(missing[9]).toBe('public/og/og-en.png (sharing image, 1200×630) does not exist')
  })

  it('needs no CV in the build they are printed from', () => {
    expect(findMissingFiles('/nowhere', true)).toHaveLength(2)
  })
})
