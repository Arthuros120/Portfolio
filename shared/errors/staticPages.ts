import type { PageBandArt } from '../../app/utils/bands/types'

// The error pages the server sends by itself (Spec 15): 500, 403 and 503, plus a 404 for addresses the server knows
// nothing about. Each is one self-contained HTML file per language, with its styles and drawing inline and no script:
// it must show even when the site's own files cannot be served. The build writes them (nuxt.config.ts) from the same
// drawings, tokens and words as the in-app error page.

/** The words of one error page in one language, from the `error` keys of i18n/locales. */
export interface ErrorWords {
  code: string
  title: string
  text: string
  action?: string
  home: string
}

/** What the build gives to draw one page. */
export interface StaticErrorPage {
  code: number
  lang: 'fr' | 'en'
  words: ErrorWords
  art: PageBandArt
  /** The home page of that language. */
  home: string
  /** The site's tokens (scene palettes, accent) and the band rules, already made static by `staticStyles`. */
  styles: string
  /** The scene's sailing boat as SVG markup (`boatMarkup`). */
  boat: string
}

/**
 * Turns the site's stylesheets into what a page without the app needs: the scene's palettes and the accent from
 * main.css, the band rules from bands.css with their dark palette behind the system preference (no theme switch
 * without a script), and the few page colours, borrowed from the scene's tokens.
 * @param mainCss The text of app/assets/css/main.css.
 * @param bandsCss The text of app/assets/css/bands.css.
 * @returns The CSS to inline.
 */
export function staticStyles(mainCss: string, bandsCss: string) {
  const root = mainCss.slice(mainCss.indexOf('\n:root {'), mainCss.indexOf('\n}', mainCss.indexOf('\n:root {')))
  const dark = mainCss.slice(mainCss.indexOf('\n.dark {'), mainCss.indexOf('\n}', mainCss.indexOf('\n.dark {')))
  /**
   * Copies the custom properties of a CSS block whose names match.
   * @param block The CSS block.
   * @param pattern The names to keep.
   * @returns The declarations, one per line.
   */
  const pick = (block: string, pattern: RegExp) => [...block.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)]
    .filter(([, name]) => pattern.test(name!)).map(([, name, value]) => `${name}: ${value};`).join('\n  ')
  const tokens = /^--(scene-|site-accent$|port-hatch$)/
  const nightStart = bandsCss.indexOf('.dark .page-band {')
  const nightEnd = bandsCss.indexOf('}', nightStart) + 1
  const bands = `${bandsCss.slice(0, nightStart)}@media (prefers-color-scheme: dark) {\n${bandsCss.slice(nightStart, nightEnd).replace('.dark ', '')}\n}${bandsCss.slice(nightEnd)}`
  return `:root {
  ${pick(root, tokens)}
  --ui-bg: var(--scene-day-white-cap);
  --page-text: var(--scene-day-crew-4);
  --page-strong: var(--scene-day-hull);
  --page-muted: var(--scene-day-crew-3);
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :root {
    ${pick(dark, /^--(scene-(?!day|night)|port-hatch$)/)}
    --ui-bg: var(--scene-night-sky-1);
    --page-text: var(--scene-night-crew-1);
    --page-strong: var(--scene-night-hull);
    --page-muted: var(--scene-night-crew-2);
  }
}
${bands}
body { margin: 0; background: var(--ui-bg); color: var(--page-text); font: 1.0625rem/1.6 ui-sans-serif, system-ui, sans-serif; }
main { display: block; }
.error-page__body { width: min(100%, 40rem); margin-inline: auto; padding: 2rem 1rem 4rem; box-sizing: border-box; text-align: center; }
.error-page__code { margin: 0 0 0.5rem; color: var(--page-muted); font: 0.875rem ui-monospace, monospace; }
h1 { margin: 0 0 0.75rem; color: var(--page-strong); font: 400 clamp(2.25rem, 4.6vw, 3.5rem)/1.04 ui-rounded, system-ui, sans-serif; }
p { margin: 0; overflow-wrap: anywhere; }
.error-page__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; margin-top: 1.5rem; }
.error-page__actions a { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 1.25rem; border: 1px solid var(--page-strong); border-radius: 999px; color: var(--page-strong); font-weight: 600; text-decoration: none; }
.error-page__actions a:first-child { background: var(--page-strong); color: var(--ui-bg); }
.error-page__actions a:focus-visible { outline: 2px solid var(--site-accent); outline-offset: 3px; }
`
}

/**
 * Turns the SceneBoat component's template into plain SVG markup, placed where the bands put the boat.
 * @param component The text of app/components/SceneBoat.vue.
 * @returns The boat's markup.
 */
export function boatMarkup(component: string) {
  const template = component.slice(component.indexOf('<template>') + '<template>'.length, component.lastIndexOf('</template>'))
  return template.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim()
    .replace('<svg ', '<svg x="-60" y="-150" width="124" height="164" ')
}

/**
 * Escapes text for HTML.
 * @param text The text.
 * @returns The escaped text.
 */
function escaped(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/**
 * Writes one static error page.
 * @param page The page's code, language, words, drawing and styles.
 * @returns The whole HTML document.
 */
export function renderErrorPage(page: StaticErrorPage) {
  const [, , width, height] = page.art.viewBox.split(' ').map(Number)
  const parts = page.art.parts.map(part => (typeof part === 'string'
    ? part
    : `<g transform="${part.boat.transform}"><g class="${part.boat.motion}"><g transform="${part.boat.tilt}"><g${part.boat.mask ? ` mask="${part.boat.mask}"` : ''}>${page.boat}</g></g></g></g>`))
  // A plain link to the same address reloads it: the retry needs no script.
  const retry = page.words.action ? `<a href="">${escaped(page.words.action)}</a>` : ''
  return `<!DOCTYPE html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escaped(page.words.title)} · Arthur Hamelin</title>
<style>${page.styles}</style>
</head>
<body>
<main>
<div class="page-band" style="--band-ratio: ${width} / ${height}; --band-height: ${height! / 16}rem">
<svg class="page-band__art" viewBox="${page.art.viewBox}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${parts.join('')}</svg>
</div>
<div class="error-page__body">
<p class="error-page__code">${escaped(page.words.code)}</p>
<h1>${escaped(page.words.title)}</h1>
<p>${escaped(page.words.text)}</p>
<p class="error-page__actions">${retry}<a href="${page.home}">${escaped(page.words.home)}</a></p>
</div>
</main>
</body>
</html>
`
}
