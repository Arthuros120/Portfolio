// The error pages the server sends by itself (Spec 15): 500, 403 and 503, plus a 404 for addresses the server knows
// nothing about. Each is one self-contained HTML file per language, with its styles and drawing inline and no script:
// it must show even when the site's own files cannot be served. The build writes them (modules/error-pages.ts) from the same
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
  /** The page's drawing, the SVG file of app/assets/svg/bands/ as it is. */
  art: string
  /** The home page of that language. */
  home: string
  /** The site's tokens (scene palettes, accent) and the band rules, already made static by `staticStyles`. */
  styles: string
}

/**
 * Turns the site's stylesheets into what a page without the app needs: the scene's palettes and the accent from
 * main.css, the band rules from bands.css with their dark palette behind the system preference (no theme switch
 * without a script), and the few page colours, on the same scales as Nuxt UI's (app.config.ts).
 * @param mainCss The text of app/assets/css/main.css.
 * @param bandsCss The text of app/assets/css/bands.css.
 * @param themeCss The text of Tailwind's theme.css, for the greys that Nuxt UI takes from it.
 * @returns The CSS to inline.
 */
export function staticStyles(mainCss: string, bandsCss: string, themeCss: string) {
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
  ${pick(mainCss, /^--color-sky-(400|700)$/)}
  ${pick(themeCss, /^--color-(white$|slate-(200|300|400|600|700|900)$)/)}
  --ui-bg: var(--color-white);
  --page-text: var(--color-slate-700);
  --page-strong: var(--color-slate-900);
  --page-muted: var(--color-slate-600);
  --page-line: var(--color-slate-300);
  --page-primary: var(--color-sky-700);
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :root {
    ${pick(dark, /^--(scene-(?!day|night)|port-hatch$)/)}
    --ui-bg: var(--color-slate-900);
    --page-text: var(--color-slate-200);
    --page-strong: var(--color-white);
    --page-muted: var(--color-slate-400);
    --page-line: var(--color-slate-700);
    --page-primary: var(--color-sky-400);
  }
}
${bands}
body { margin: 0; background: var(--ui-bg); color: var(--page-text); font: 1.125rem/1.5 ui-sans-serif, system-ui, sans-serif; }
main { display: block; }
.error-page__body { width: min(100%, 40rem); margin-inline: auto; padding: 1.5rem 1rem 4rem; box-sizing: border-box; text-align: center; }
.error-page__code { margin: 0 0 0.35rem; color: var(--page-muted); font-size: 0.875rem; font-weight: 500; }
h1 { margin: 0 0 0.9rem; color: var(--page-strong); font: 400 clamp(2.25rem, 4.6vw, 3.5rem)/1.04 ui-rounded, system-ui, sans-serif; }
p { margin: 0; overflow-wrap: anywhere; }
.error-page__actions { display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; margin-top: 1.5rem; }
.error-page__actions a { display: inline-flex; align-items: center; min-height: 3rem; box-sizing: border-box; padding: 0 1.375rem 0 1.125rem; border: 1px solid var(--page-line); border-radius: 999px; color: var(--page-text); font-size: 1rem; font-weight: 600; text-decoration: none; }
.error-page__actions a:first-child { border: 0; background: var(--page-primary); color: var(--ui-bg); }
@media (min-width: 40rem) { .error-page__body { padding-top: 2.25rem; } }
.error-page__actions a:focus-visible { outline: 2px solid var(--site-accent); outline-offset: 3px; }
`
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
<div class="page-band">${page.art.replace(/<!--[\s\S]*?-->\s*/, '').trim()}</div>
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
