/** The routes a visitor without a session may call: they check who asks by themselves. A new one needs a reason here. */
const OPEN_ROUTES = [
  // Sign-in by passkey.
  '/api/admin/auth/authenticate',
  // First passkey, with the setup token; the next ones ask for a fresh session.
  '/api/admin/auth/register',
  // Sign-in by password and code.
  '/api/admin/auth/password',
  // Password and codes set up with the setup token, or changed after a fresh sign-in.
  '/api/admin/auth/register-password',
]

/** An address of the private area. */
export interface AreaPath {
  /** The path, decoded and in lower case, without its last slash. */
  path: string
  /** Whether it is a route of the API, and not a page. */
  isApi: boolean
}

/**
 * Decodes a path until nothing is left to decode: `%2561dmin` must not pass for another address than `admin`. Ten times
 * at most, so that a long address made for it does not keep the server busy; nothing routes on a decoded path.
 * @param path The path of the request.
 * @param rounds How many times it may still be decoded.
 * @returns The decoded path; as it was when it cannot be decoded.
 */
function decoded(path: string, rounds = 10): string {
  try {
    const once = decodeURIComponent(path)
    return once === path || rounds === 1 ? once : decoded(once, rounds - 1)
  }
  catch {
    return path
  }
}

/**
 * Writes a path as the page router understands it: it ignores the case and doubled slashes, so a guard must too.
 * @param pathname The path of the request.
 * @returns The path, decoded and in lower case, without its last slash.
 */
export const decodedPath = (pathname: string): string => decoded(pathname).toLowerCase().replaceAll('\\', '/').replace(/\/{2,}/g, '/').replace(/(.)\/$/, '$1')

/**
 * Tells whether an address belongs to the private area. Wide on purpose, like the page router.
 * @param pathname The path of the request.
 * @returns The address, or null outside the area.
 */
export function areaPath(pathname: string): AreaPath | null {
  const path = decodedPath(pathname)
  const match = /^(?:\/(?:en|fr))?(\/api)?\/admin(?:\/|$)/.exec(path)
  return match && { path, isApi: match[1] !== undefined }
}

/**
 * Tells whether a route answers without a session.
 * @param path A path of the area, from `areaPath`.
 * @returns True for the short list above.
 */
export const isOpenRoute = (path: string): boolean => OPEN_ROUTES.includes(path)
