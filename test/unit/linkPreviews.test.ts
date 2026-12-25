import { describe, expect, it } from 'vitest'
import { readContent } from '../../modules/content-guard/guard'
import { previewFile } from '../../server/link-previews'
import { linkPreviews, withSharingTags } from '../../shared/linkPreviews'
import { documentTitle, sharingTags, type PageView } from '../../shared/seo'

const { content } = readContent(process.cwd())
const previews = linkPreviews(content, { fr: 'Le bateau', en: 'The boat' }, true)

/** A view with every character HTML reserves, and the `$` that a replacement string reads. */
const view: PageView = { title: 'A & B "$1"', description: '<b> $& </b>', name: 'Name', path: '/?project=a', image: { path: '/og.png', alt: 'Alt' } }

/**
 * Writes a page that carries the tags of an empty view, as the build does.
 * @returns The page.
 */
function home() {
  const tags = sharingTags({ title: '', description: '', name: '', path: '/', image: { path: '', alt: '' } })
    .map(tag => `<meta ${'name' in tag ? `name="${tag.name}"` : `property="${tag.property}"`} content="${tag.content}">`)
  return `<head><title>Home</title>${tags.join('')}<script>1</script></head><body><title>Drawing</title></body>`
}

describe('the views of the home page (Spec 29)', () => {
  it('covers every project and every visible step, in both languages', () => {
    const steps = content.path.path.filter(step => !step.hidden).length
    expect(previews).toHaveLength(2 * (content.projects.projects.length + steps))
    expect(new Set(previews.map(({ file }) => file)).size).toBe(previews.length)
  })

  it.each(['fr', 'en'])('gives each view a title and a description of its own (%s)', (lang) => {
    const views = previews.filter(preview => preview.lang === lang).map(preview => preview.view)
    expect(new Set(views.map(documentTitle)).size).toBe(views.length)
    expect(new Set(views.map(({ description }) => description)).size).toBe(views.length)
  })

  it('names a project by its title and its kind, a step by its title', () => {
    const titles = Object.fromEntries(previews.map(({ view: { path }, view: shown }) => [path, documentTitle(shown)]))
    expect(titles['/?project=monorga']).toBe('MonOrga — Application web interne · Arthur Hamelin')
    expect(titles['/en?step=enedis-project-manager']).toBe('Project manager · Arthur Hamelin')
  })
})

describe('writing the tags of a view in the page', () => {
  it('changes the title and the tags of the head only, and escapes the texts', () => {
    const page = withSharingTags(home(), view)
    expect(page).toContain('<title>A &amp; B &quot;$1&quot; · Name</title>')
    expect(page).toContain('<meta property="og:title" content="A &amp; B &quot;$1&quot;">')
    expect(page).toContain('<meta name="description" content="&lt;b&gt; $&amp; &lt;/b&gt;">')
    expect(page).toContain('<meta property="og:url" content="https://arthurhamelin.fr/?project=a">')
    expect(page).toMatch(/<script>1<\/script><\/head><body><title>Drawing<\/title><\/body>$/)
  })

  it('stops the build when a tag is missing or there twice', () => {
    expect(() => withSharingTags(home().replace('og:title', 'og:other'), view)).toThrow('og:title')
    expect(() => withSharingTags(home().replace('<script>', '<meta name="description" content=""><script>'), view)).toThrow('description')
  })
})

describe('the variant a request gets', () => {
  const files = new Map([['/?project=a', '/fr-a'], ['/en?project=a', '/en-a'], ['/?step=b', '/fr-b']])

  it.each([
    ['/?project=a', '/fr-a'],
    ['/en?project=a', '/en-a'],
    ['/?project=a&image=2&utm_source=x', '/fr-a'],
    ['/?step=b&project=a', '/fr-a'],
    ['/?step=b&project=unknown', '/fr-b'],
  ])('%s gives the file of its view', (address, file) => expect(previewFile(address, files)).toBe(file))

  it.each(['/', '/en', '/?', '/?project=', '/?project=A', '/?project=unknown', '/?project=a&project=a', '/?project=../a', '/?project=%', '/?project=a%00',
    '/en?step=b', '/mentions-legales?project=a', '//?project=a', '/?__proto__=a', '/?project=__proto__'])('%s gives the page as it is', address => expect(previewFile(address, files)).toBeUndefined())
})
