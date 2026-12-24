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
  it('names the missing CV and sharing image of each locale', () => {
    const content = { cv: { fr: { file: '/cv/fr.pdf' }, en: { file: '/cv/en.pdf' } } } as unknown as Content
    expect(findMissingFiles(content, '/nowhere')).toEqual([
      'content/cv.yaml: fr.file: /cv/fr.pdf does not exist',
      'content/cv.yaml: en.file: /cv/en.pdf does not exist',
      'public/og/og-fr.png (sharing image, 1200×630) does not exist',
      'public/og/og-en.png (sharing image, 1200×630) does not exist',
    ])
  })

  it('needs no CV while none is offered', () => {
    const content = { cv: { offered: false, fr: { file: '/cv/fr.pdf' }, en: { file: '/cv/en.pdf' } } } as unknown as Content
    expect(findMissingFiles(content, '/nowhere').filter(message => message.includes('cv.yaml'))).toEqual([])
  })
})
