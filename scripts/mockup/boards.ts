/**
 * The boards of the mockup, opened the same way by the render command and by the comparison with the site
 * (docs/plan/v2/01-mockup-render.md): no network, the site's own font files, no motion.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Page } from '@playwright/test'

const REPOSITORY = fileURLToPath(new URL('../../', import.meta.url))
const V2_FOLDER = `${REPOSITORY}docs/mockup/v2/boards/`
/** Boards the canvas had to draw, saved once drawn (docs/mockup/reference/README.md). */
const REFERENCE_FOLDER = `${REPOSITORY}docs/mockup/reference/`

/** Faces of the mockup, from the npm packages the site takes its own from. */
const FACES = [
  { family: 'Chewy', weight: 400, file: 'chewy/files/chewy-latin-400-normal.woff2' },
  { family: 'Atkinson Hyperlegible', weight: 400, file: 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2' },
  { family: 'Atkinson Hyperlegible', weight: 700, file: 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2' },
]

/** Families the machine provides, or that a board names only as a fallback for a visitor's own system. */
const SYSTEM_FAMILIES = new Set([
  'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'ui-serif', 'system-ui', 'sans-serif', 'serif', 'monospace', '-apple-system',
  'Arial', 'Helvetica', 'Georgia', 'Times New Roman',
])

/** Records of a choice, not screens: `Polices` compares typefaces the site does not ship. */
const NOT_RENDERED = new Set(['Polices'])

/** One board: its name, its size on the canvas and the file to open. */
export interface Board {
  name: string
  width: number
  height: number
  file: string
}

/**
 * Lists the boards that can be drawn, in the order of their names.
 * @returns The boards of the canvas, each with the file that draws without the canvas runtime.
 */
export function listBoards(): Board[] {
  const canvas = JSON.parse(readFileSync(`${V2_FOLDER}canvas.json`, 'utf8')) as { boards: Record<string, { w: number, h: number }> }
  const drawn = Object.entries(canvas.boards).map(([key, { w: width, h: height }]) => {
    const name = key.replace('.dc.html', '')
    const saved = `${REFERENCE_FOLDER}${name}.html`
    return { name, width, height, file: existsSync(saved) ? saved : `${V2_FOLDER}${key}` }
  })
  // A second state of a board, `EtatProjets-deplie`, has the size of its board.
  const states = readdirSync(REFERENCE_FOLDER).filter(file => /-.*\.html$/.test(file)).flatMap((file) => {
    const name = file.replace('.html', '')
    return drawn.filter(board => board.name === name.split('-')[0]).map(board => ({ ...board, name, file: `${REFERENCE_FOLDER}${file}` }))
  })
  return [...drawn, ...states]
    .filter(board => !NOT_RENDERED.has(board.name))
    .sort((first, second) => first.name.localeCompare(second.name))
}

/**
 * Finds one board.
 * @param name - The name of the board, as on the canvas (`Connexion`).
 * @returns The board.
 */
export function findBoard(name: string): Board {
  const board = listBoards().find(candidate => candidate.name === name)
  if (!board) throw new Error(`No board named "${name}" in docs/mockup/`)
  return board
}

/**
 * Writes the style sheet that stands for the one of Google Fonts.
 * @returns The `@font-face` rules, the files inside.
 */
function fontSheet(): string {
  return FACES.map(({ family, weight, file }) => {
    const data = readFileSync(`${REPOSITORY}node_modules/@fontsource/${file}`).toString('base64')
    return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`
  }).join('\n')
}

/**
 * Finds what would make the image of the open board wrong.
 * @param page - The page showing the board.
 * @returns One sentence per problem: a variable left unwritten, a typeface missing.
 */
async function boardProblems(page: Page): Promise<string[]> {
  return page.evaluate(async (systemFamilies) => {
    const problems = new Set<string>()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent ?? ''
      const parent = walker.currentNode.parentElement
      if (!text.trim() || !parent?.checkVisibility()) continue
      if (text.includes('{{')) problems.add(`shows "${text.trim().slice(0, 60)}"`)
      const style = getComputedStyle(parent)
      const family = (style.fontFamily.split(',')[0] ?? '').replaceAll('"', '').trim()
      if (systemFamilies.includes(family)) continue
      const loaded = [...document.fonts].some(face => face.family.replaceAll('"', '') === family && face.status === 'loaded')
      if (!loaded) problems.add(`lacks the typeface "${family}"`)
    }
    return [...problems]
  }, [...SYSTEM_FAMILIES])
}

/**
 * Opens a board at its size, without its notes and without motion, and refuses one that would not draw as designed.
 * @param page - An empty page of the browser.
 * @param board - The board to open.
 */
export async function openBoard(page: Page, board: Board): Promise<void> {
  const problems: string[] = []
  await page.route('**/*', async (route) => {
    const address = route.request().url()
    if (address.startsWith('https://fonts.googleapis.com/')) return route.fulfill({ contentType: 'text/css', body: fontSheet() })
    // The canvas runtime is not in the repository; the boards opened here were written, or saved, without needing it.
    if (address.endsWith('/support.js')) return route.fulfill({ contentType: 'text/javascript', body: '' })
    if (/^(file|data|blob):/.test(address)) return route.continue()
    problems.push(`asks for ${address}`)
    return route.abort()
  })
  page.on('requestfailed', request => problems.push(`could not load ${request.url()}`))
  await page.setViewportSize({ width: board.width, height: board.height })
  await page.goto(pathToFileURL(board.file).href)
  // Notes of the mockup to Arthur (the dashed "maquette" label and its sentence): never on the site.
  await page.addStyleTag({ content: '.mk,.nt{display:none!important}' })
  await page.evaluate(async () => {
    await document.fonts.ready
    for (const scroller of document.querySelectorAll<HTMLElement>('[data-scroll-top], [data-scroll-left]')) {
      scroller.scrollTo(Number(scroller.dataset.scrollLeft ?? 0), Number(scroller.dataset.scrollTop ?? 0))
    }
  })
  await stopMotion(page)
  problems.push(...await boardProblems(page))
  if (problems.length > 0) throw new Error(`Board ${board.name}: ${[...new Set(problems)].join('; ')}`)
}

/**
 * Puts every animation at its end, and removes the endless ones, so that two images of a page are the same.
 * @param page - The page to still.
 */
export async function stopMotion(page: Page): Promise<void> {
  await page.evaluate(async () => {
    // Stilling one can start another (a transition, an animation that waits for the scroll): three frames without any.
    for (let still = 0; still < 3; still++) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      for (const animation of document.getAnimations()) {
        // One led by the scroll, or paused on purpose halfway (`EtatTrajet`), is a position, not a motion.
        if (animation.timeline !== document.timeline || animation.playState !== 'running') continue
        still = 0
        if (animation.effect?.getComputedTiming().endTime === Infinity) animation.cancel()
        else animation.finish()
      }
    }
    // A shape drawn while it moved keeps the soft edges of that instant: hidden for two frames, it is drawn afresh.
    for (const visibility of ['hidden', '']) {
      document.documentElement.style.visibility = visibility
      for (let frame = 0; frame < 2; frame++) await new Promise(resolve => requestAnimationFrame(resolve))
    }
  })
}
