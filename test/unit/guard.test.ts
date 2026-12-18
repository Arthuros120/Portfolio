import { describe, expect, it } from 'vitest'
import type { Content } from '../../shared/content/schemas'
import { findMarkers } from '../../modules/content-guard/guard'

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
