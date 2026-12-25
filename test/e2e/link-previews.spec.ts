import { expect, test, type APIRequestContext } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 29 / issue 256: what an application that shows a preview reads in the HTML the server sends, in both languages.
test.use({ locale: 'fr-FR' })

const base = 'https://arthurhamelin.fr'
const views = [
  { path: '/', title: /^Arthur Hamelin — /, url: base, canonical: base, lang: 'fr' },
  { path: '/en', title: /^Arthur Hamelin — /, url: `${base}/en`, canonical: `${base}/en`, lang: 'en' },
  { path: '/mentions-legales', title: 'Mentions légales', url: `${base}/mentions-legales`, canonical: `${base}/mentions-legales`, lang: 'fr' },
  { path: '/en/legal-notice', title: /\w/, url: `${base}/en/legal-notice`, canonical: `${base}/en/legal-notice`, lang: 'en' },
  { path: '/?project=monorga', title: 'MonOrga — Application web interne', url: `${base}/?project=monorga`, canonical: base, lang: 'fr' },
  { path: '/en?project=monorga', title: 'MonOrga — Internal web application', url: `${base}/en?project=monorga`, canonical: `${base}/en`, lang: 'en' },
  { path: '/?step=enedis-project-manager', title: 'Chef de projet', url: `${base}/?step=enedis-project-manager`, canonical: base, lang: 'fr' },
  { path: '/en?step=enedis-project-manager', title: 'Project manager', url: `${base}/en?step=enedis-project-manager`, canonical: `${base}/en`, lang: 'en' },
]
const TAGS = ['description', 'og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:locale', 'og:locale:alternate', 'og:image',
  'og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']

/**
 * Asks a page as a crawler does: no language, no script, no redirect followed.
 * @param request Playwright's request context.
 * @param path The address.
 * @returns The page, its title, its body and its tags by name, with where the last one ends.
 */
async function crawl(request: APIRequestContext, path: string) {
  // An empty header: the test's locale would send the English pages' links elsewhere.
  const response = await request.get(path, { headers: { 'accept-language': '' }, maxRedirects: 0 })
  expect(response.status()).toBe(200)
  const html = await response.text()
  const head = html.slice(0, html.indexOf('</head>'))
  const found = [...head.matchAll(/<meta [^>]*?(?:name|property)="([^"]+)" content="([^"]*)">/g)]
  const sharing = found.filter(([, name]) => TAGS.includes(name!))
  return {
    html,
    headers: response.headers(),
    title: /<title>([^<]*)<\/title>/.exec(head)?.[1],
    canonical: /<link[^>]*rel="canonical" href="([^"]*)"/.exec(head)?.[1],
    body: html.slice(head.length),
    names: sharing.map(([, name]) => name!),
    tags: Object.fromEntries(sharing.map(([, name, content]) => [name, content])),
    end: Buffer.byteLength(head.slice(0, Math.max(0, ...sharing.map(({ index, 0: tag }) => index + tag.length)))),
    firstCode: Math.min(...['<style', '<script'].map(tag => Buffer.byteLength(head.slice(0, head.indexOf(tag))))),
  }
}

for (const view of views) {
  test(`${view.path} says what it leads to`, async ({ request }) => {
    const page = await crawl(request, view.path)
    // Each once, none empty, before any style or script, within the first 32 KB.
    expect([...page.names].sort()).toEqual([...TAGS].sort())
    expect(Object.values(page.tags).every(Boolean)).toBe(true)
    expect(page.end).toBeLessThanOrEqual(Math.min(32 * 1024, page.firstCode))
    expect(page.tags['og:title']).toMatch(view.title)
    expect(page.tags['og:url']).toBe(view.url)
    expect(page.canonical).toBe(view.canonical)
    // A project has an image of its own, the other views the site's.
    const project = /project=(.+)/.exec(view.path)?.[1]
    expect(page.tags['og:image']).toBe(`${base}/og/${project ? `project-${project}` : 'og'}-${view.lang}.png`)
    if (project) expect(page.tags['og:image:alt']).toBe(`${view.title.toString().replace(' — ', ', ')}. Arthur Hamelin.`)
    expect(page.tags['twitter:title']).toBe(page.tags['og:title'])
    expect(page.tags['og:description']).toBe(page.tags.description)
    if (!page.title?.startsWith('Arthur')) expect(page.title).toBe(`${page.tags['og:title']} · Arthur Hamelin`)
  })
}

test('no two views share a title or a description', async ({ request }) => {
  const pages = await Promise.all(views.map(view => crawl(request, view.path)))
  for (const lang of ['fr', 'en']) {
    const own = pages.filter((_page, index) => views[index]!.lang === lang)
    expect(new Set(own.map(({ title }) => title)).size).toBe(own.length)
    expect(new Set(own.map(({ tags }) => tags.description)).size).toBe(own.length)
  }
})

test('every sharing image is a PNG of 1200 × 630 pixels and 300 KB at most', async ({ request }) => {
  for (const { tags } of await Promise.all(views.map(view => crawl(request, view.path)))) {
    const image = await request.get(tags['og:image']!.replace(base, ''))
    const file = await image.body()
    expect(file.subarray(1, 4).toString()).toBe('PNG')
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([1200, 630])
    expect(file.length).toBeLessThanOrEqual(300 * 1024)
  }
})

test('a link serves the home page itself, with its headers, but for its tags', async ({ request }) => {
  const [home, link] = await Promise.all([crawl(request, '/'), crawl(request, '/?project=monorga&image=2&utm_source=x')])
  expect(link.body).toBe(home.body)
  expect(link.tags['og:url']).toBe(`${base}/?project=monorga`)
  for (const header of ['content-security-policy', 'cache-control', 'vary', 'x-frame-options', 'content-type']) expect(link.headers[header], header).toBe(home.headers[header])
})

test('an unknown id gets the home page, and nothing of the address is written in it', async ({ request }) => {
  const home = await crawl(request, '/')
  for (const id of ['unknown-id-of-a-test', '%22%3E%3Cscript%3E', '..%2F..%2Fen%2Findex.html', 'monorga&project=monorga']) {
    expect((await crawl(request, `/?project=${id}`)).html, id).toBe(home.html)
  }
})

test('an English visitor keeps the item of the link', async ({ request }) => {
  const response = await request.get('/?project=monorga', { headers: { 'accept-language': 'en' }, maxRedirects: 0 })
  expect([response.status(), response.headers().location]).toEqual([302, '/en?project=monorga'])
})

test('a page of the site without a preview says nothing', async ({ request }) => {
  const response = await request.get('/unknown-page', { headers: { accept: 'text/html' } })
  expect(await response.text()).not.toMatch(/(?:og:(?:title|image|description)|twitter:|name="description")/)
})

test('the title of the tab follows the open project, and comes back', async ({ page }) => {
  await gotoHydrated(page, '/')
  const home = await page.title()
  await page.evaluate(() => document.querySelector('#projects')?.scrollIntoView())
  await page.locator('a[href*="project=monorga"]').first().click()
  await expect(page).toHaveTitle('MonOrga — Application web interne · Arthur Hamelin')
  await expect(page.getByRole('dialog').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveTitle(home)
})
