// The preview of a link to a project or a step (Spec 29): a request for the home page whose address names a known one
// gets the variant of the page that modules/link-previews.ts wrote at build. Nothing of the address is ever written in
// a page or used as a file name: it only finds an entry of a fixed list, or nothing. No redirect.

/** The parameters that open an item; a project first, as an address with both names the project (useHomeView). */
const KEYS = ['project', 'step']

/**
 * Finds the variant a request asks for.
 * @param address The requested path and query.
 * @param previews The files, by the address of their view.
 * @returns The variant's file, or undefined for any other request.
 */
export function previewFile(address: string, previews: ReadonlyMap<string, string>): string | undefined {
  const start = address.indexOf('?')
  if (start < 0) return undefined
  const path = address.slice(0, start)
  if (path !== '/' && path !== '/en') return undefined
  const query = new URLSearchParams(address.slice(start))
  for (const key of KEYS) {
    const ids = query.getAll(key)
    // Twice in the address, the page opens nothing (useDetailModal).
    const file = ids.length === 1 && previews.get(`${path}?${key}=${encodeURIComponent(ids[0]!)}`)
    if (file) return file
  }
  return undefined
}
