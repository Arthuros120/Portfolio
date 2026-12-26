// Writes app/assets/svg/admin/*.svg: the seas of the private area (sign-in screens, foot of the menu, empty lists, top of
// a dialog) and of the objection page, taken from the V2 mockup boards (docs/mockup/v2/boards). The mockup paints them
// with its `.s-*` classes; the files carry the site's tokens instead, so they follow the theme.
// Run `node scripts/admin-drawings.mjs` after changing a board's drawing or the list below.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// One entry per file: its name, the board, and which drawing of the board, icons left out.
const drawings = [
  { name: 'harbour', board: 'Connexion', index: 0 },
  { name: 'harbour-phone', board: 'ConnexionMobile', index: 0 },
  { name: 'menu-sea', board: 'AdminChargement', index: 0 },
  { name: 'dock', board: 'AdminVide', index: 2 },
  { name: 'dialog-sea', board: 'AdminErreur', index: 2 },
  { name: 'open-sea', board: 'Opposition', index: 0 },
]

// The mockup's classes and what they paint.
const paints = {
  's-sail': 'fill="var(--scene-sail)"', 's-jib': 'fill="var(--scene-jib)"', 's-hull': 'fill="var(--scene-hull)"', 's-win': 'fill="var(--scene-win)"',
  's-boom': 'fill="none" stroke="var(--scene-hull)" stroke-width="2.2" stroke-linecap="round"',
  's1': 'fill="var(--scene-sea1)"', 's2': 'fill="var(--scene-sea2)"', 's3': 'fill="var(--scene-sea3)"',
  's-cloud': 'fill="var(--port-cloud)"', 's-coast': 'fill="var(--port-coast)"', 's-sun': 'fill="var(--port-sun)"', 's-pile': 'fill="var(--port-pile)"',
  's-gull': 'fill="none" stroke="var(--port-gull)" stroke-width="1.6" stroke-linecap="round"',
  's-deck': 'fill="var(--ui-bg)" stroke="var(--port-pile)" stroke-width="2"',
}
const variables = { '--sky': '--port-sky', '--sky2': '--port-sky-low' }

/**
 * Finds a drawing of a board.
 * @param board The board's name.
 * @param index Which drawing, from 0, icons left out.
 * @returns Its markup.
 */
function boardDrawing(board, index) {
  const html = readFileSync(new URL(`../docs/mockup/v2/boards/${board}.dc.html`, import.meta.url), 'utf8')
  const drawing = [...html.matchAll(/<svg(?![^>]*class="ic")[^>]*>.*?<\/svg>/gs)][index]?.[0]
  if (!drawing) throw new Error(`no drawing ${index} in ${board}`)
  return drawing
}

/**
 * Paints a drawing with the site's tokens. Fails on a class it does not know, so that no shape ships unpainted.
 * @param drawing The mockup's markup.
 * @param name The file's name, which its gradient takes, so that two drawings on a page never share an id.
 * @returns The file's content.
 */
function painted(drawing, name) {
  return drawing
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" focusable="false" ')
    .replace(' style="display:block"', '')
    .replace(/class="([^"]*)"/g, (_match, className) => {
      if (!paints[className]) throw new Error(`unknown class ${className} in ${name}`)
      return paints[className]
    })
    .replace(/var\((--sky2?)\)/g, (_match, variable) => `var(${variables[variable]})`)
    .replace(/id="[^"]+"/g, `id="admin-${name}"`)
    .replace(/url\(#[^)]+\)/g, `url(#admin-${name})`)
}

const folder = new URL('../app/assets/svg/admin/', import.meta.url)
mkdirSync(folder, { recursive: true })
for (const { name, board, index } of drawings) {
  writeFileSync(new URL(`${name}.svg`, folder), `${painted(boardDrawing(board, index), name)}\n`)
}
