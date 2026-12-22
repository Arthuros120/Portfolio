import { expect, test, type APIRequestContext } from '@playwright/test'
import { existsSync } from 'node:fs'
import { gotoHydrated } from './hydrated'

// Spec 15 / issue 42: search and sharing tags in the generated HTML of both locales, sitemap and robots.txt.
test.use({ locale: 'fr-FR' })

const base = 'https://arthurhamelin.fr'
const pages = [
  { path: '/', canonical: base, ogLocale: 'fr_FR', image: `${base}/og/og-fr.png` },
  { path: '/en', canonical: `${base}/en`, ogLocale: 'en', image: `${base}/og/og-en.png` },
]

/**
 * Fetches a page as a crawler sees it: the generated HTML, before any script runs.
 * @param request Playwright's request context.
 * @param path The page's path.
 * @returns The HTML.
 */
async function generated(request: APIRequestContext, path: string) {
  const response = await request.get(path)
  expect(response.ok()).toBe(true)
  return response.text()
}

/**
 * Reads the content of a `<meta>` tag of the HTML.
 * @param html The page's HTML.
 * @param attribute `name` or `property`.
 * @param key The tag's name or property.
 * @returns Its content, or null when the tag is missing.
 */
function meta(html: string, attribute: 'name' | 'property', key: string) {
  return new RegExp(`<meta[^>]*${attribute}="${key}"[^>]*content="([^"]*)"`).exec(html)?.[1] ?? null
}

/**
 * Reads the target of a `<link>` tag of the HTML.
 * @param html The page's HTML.
 * @param rel The link's `rel`.
 * @param hreflang The link's `hreflang`, for alternates.
 * @returns Its `href`, or null when the tag is missing.
 */
function link(html: string, rel: string, hreflang?: string) {
  const tag = [...html.matchAll(/<link[^>]*>/g)].map(match => match[0])
    .find(candidate => candidate.includes(`rel="${rel}"`) && (!hreflang || candidate.includes(`hreflang="${hreflang}"`)))
  return tag ? /href="([^"]*)"/.exec(tag)?.[1] ?? null : null
}

for (const page of pages) {
  test(`${page.path} has one h1, its canonical, the hreflang trio and the sharing tags`, async ({ request }) => {
    const html = await generated(request, page.path)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(link(html, 'canonical')).toBe(page.canonical)
    expect(link(html, 'alternate', 'fr')).toBe(base)
    expect(link(html, 'alternate', 'en')).toBe(`${base}/en`)
    expect(link(html, 'alternate', 'x-default')).toBe(base)
    // Lengths a results page shows whole (decision 77): a title up to about 60 characters, a description of 120 to 160.
    expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toMatch(/^Arthur Hamelin — .{10,45}$/)
    expect(meta(html, 'name', 'description')?.length).toBeGreaterThanOrEqual(120)
    expect(meta(html, 'name', 'description')?.length).toBeLessThanOrEqual(160)
    expect(meta(html, 'property', 'og:title')).toMatch(/^Arthur Hamelin — /)
    expect(meta(html, 'property', 'og:url')).toBe(page.canonical)
    expect(meta(html, 'property', 'og:locale')).toBe(page.ogLocale)
    // The images are optional until provided (decision 54): without them, no tag points to a missing file.
    const withImage = existsSync(`public/og/og-${page.path === '/' ? 'fr' : 'en'}.png`)
    expect(meta(html, 'property', 'og:image')).toBe(withImage ? page.image : null)
    expect(meta(html, 'name', 'twitter:card')).toBe(withImage ? 'summary_large_image' : 'summary')
    expect(meta(html, 'name', 'robots')).toMatch(/^index/)
    expect(link(html, 'me')).toBe('https://github.com/Arthuros120')
  })
}

test('the canonical ignores the detail parameters once the page runs', async ({ page }) => {
  await gotoHydrated(page, '/?project=unknown')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', base)
})

test('robots.txt allows the site, keeps the error pages out and points to the sitemap', async ({ request }) => {
  const robots = await generated(request, '/robots.txt')
  expect(robots).toContain('Disallow: /errors/')
  expect(robots).not.toMatch(/Disallow: \/\s*$/m)
  expect(robots).toContain(`Sitemap: ${base}/sitemap_index.xml`)
})

test('the sitemap lists both locales with alternates and lastmod, and not the legal notice', async ({ request }) => {
  const index = await generated(request, '/sitemap.xml')
  const children = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]!).pathname)
  expect(children).toHaveLength(2)
  const sitemaps = await Promise.all(children.map(child => generated(request, child)))
  const all = sitemaps.join('\n')
  expect(all).toContain(`<loc>${base}/</loc>`)
  expect(all).toContain(`<loc>${base}/en</loc>`)
  expect(all.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)).toHaveLength(2)
  expect(all).toContain('hreflang="x-default"')
  expect(all).not.toMatch(/mentions-legales|legal-notice|e2e/)
})

/**
 * Reads the JSON-LD graphs of a page's generated HTML.
 * @param html The page's HTML.
 * @returns Each graph's nodes.
 */
function graphs(html: string) {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]!) as { '@context': string, '@graph': Array<Record<string, unknown>> })
}

for (const page of pages) {
  test(`${page.path} carries one JSON-LD graph of the person, from the content`, async ({ request }) => {
    const found = graphs(await generated(request, page.path))
    expect(found).toHaveLength(1)
    const [{ '@context': context, '@graph': nodes }] = found as [ReturnType<typeof graphs>[number]]
    expect(context).toBe('https://schema.org')
    expect(nodes.every(node => typeof node['@type'] === 'string')).toBe(true)
    expect(nodes.filter(node => node['@type'] === 'WebSite')).toMatchObject([{ '@id': `${base}/#website` }])
    expect(nodes.filter(node => node['@type'] === 'ProfilePage')).toMatchObject([{ url: page.canonical, mainEntity: { '@id': `${base}/#person` } }])
    const person = nodes.find(node => node['@type'] === 'Person')!
    expect(person).toMatchObject({ '@id': `${base}/#person`, 'name': 'Arthur Hamelin', 'knowsLanguage': ['fr', 'en'] })
    for (const property of ['alumniOf', 'worksFor', 'hasOccupation', 'knowsAbout', 'sameAs']) expect((person[property] as unknown[]).length).toBeGreaterThan(0)
    expect(person.telephone).toBeUndefined()
    expect(nodes.some(node => node['@type'] === 'CreativeWork')).toBe(true)
    expect(JSON.stringify(nodes)).not.toMatch(/\[(TO PROVIDE|PLACEHOLDER)\]/)
  })
}

test('the legal notice carries no structured data', async ({ request }) => {
  expect(graphs(await generated(request, '/mentions-legales'))).toHaveLength(0)
})
