// Serves the scene's engine to a bare page that measures it (scene-bench.html), with no build: Node strips the types.
// The sources come from any checkout, so the same page compares two versions of the drawings (issues 224 and 227).
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { stripTypeScriptTypes } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const here = fileURLToPath(new URL('.', import.meta.url))

/**
 * One source file as a module the browser loads: types removed, imports with their extension. Each plane of drawScene
 * goes through `globalThis.plane`, so the page can time it alone without the scene knowing.
 * @param {string} source The file's text.
 * @param {string} path Its path in the repository.
 * @returns {string} The module.
 */
function toModule(source, path) {
  const module = stripTypeScriptTypes(source)
    .replace(/(from\s+')(#shared\/)?([^']+)(')/g, (whole, start, shared, target, end) => `${start}${shared ? '/shared/' : ''}${target}.ts${end}`)
  if (path !== '/app/scene/draw/scene.ts') return module
  return module.replace(/^ {2}(draw\w+\(context, view(.*)\))$/gm, (whole, call, rest) => `  plane('${call.split('(')[0]}${rest}', () => ${call})`)
}

/**
 * What the page gives the engine: the steps of the path and the scene's colours.
 * @param {string} root The checkout to read.
 * @returns {Promise<object>} The steps and the tokens.
 */
async function readData(root) {
  const { path } = parse(await readFile(join(root, 'content/path.yaml'), 'utf8'))
  const css = await readFile(join(root, 'app/assets/css/main.css'), 'utf8')
  const values = Object.fromEntries([...css.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map(match => [match[1], match[2]]))
  /**
   * The value of a token, followed through the tokens it points to.
   * @param {string} value As written in the style sheet.
   * @returns {string} The colour.
   */
  const resolveToken = (value) => {
    const target = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
    return target && values[target] ? resolveToken(values[target]) : value
  }
  const tokens = Object.fromEntries(Object.entries(values).filter(([name]) => /^--scene-(day|night)-/.test(name)).map(([name, value]) => [name, resolveToken(value)]))
  return { path, tokens }
}

/**
 * Starts the server.
 * @param {string} root The checkout whose scene is measured.
 * @returns {Promise<{ address: string, close: () => void }>} The page's address, and what stops the server.
 */
export async function serveScene(root) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost')
    try {
      if (pathname === '/') response.setHeader('content-type', 'text/html').end(await readFile(join(here, 'scene-bench.html')))
      else if (pathname === '/data.json') response.setHeader('content-type', 'application/json').end(JSON.stringify(await readData(root)))
      else if (/^\/(app\/scene|shared)\/[\w/-]+\.ts$/.test(pathname)) response.setHeader('content-type', 'text/javascript').end(toModule(await readFile(join(root, pathname), 'utf8'), pathname))
      else response.writeHead(404).end()
    }
    catch (error) {
      response.writeHead(500).end(String(error))
    }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  return { address: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() }
}
