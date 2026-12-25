import { readFileSync } from 'node:fs'

/** A route of the private area. */
export interface AdminRoute {
  /** Its address, with its parameters (`:id`). */
  path: string
  /** Its method. */
  method: string
  /** Its file, from the root of the repository, without its extension. */
  file: string
}

/**
 * Reads the routes of the private area from what Nuxt generates (`nuxt prepare`, run at each install and build): a new
 * route is in the list without anybody adding it, whether its file or a module brings it.
 * @returns The routes, one per method.
 */
export function adminRoutes(): AdminRoute[] {
  const generated = readFileSync(new URL('../../.nuxt/types/nitro-routes.d.ts', import.meta.url), 'utf8')
  const routes: AdminRoute[] = []
  let path = ''
  for (const line of generated.split('\n')) {
    path = /^\s*'(\/[^']*)': \{/.exec(line)?.[1] ?? path
    const [, method, file] = /^\s*'(\w+)': .*import\('(?:\.\.\/)*([^']+)'\)/.exec(line) ?? []
    if (method && file && /admin/i.test(path)) routes.push({ path, method: method === 'default' ? 'get' : method, file })
  }
  return routes
}
