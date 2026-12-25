/** A screen found for an address. */
export interface AdminScreen<Loader> {
  load: Loader
  /** The values of the address, given to the screen as its props. */
  params: Record<string, string>
}

/**
 * Finds the screen of an address among the files of app/pages/admin/, named as Nuxt names its pages:
 * `securite.vue`, `candidatures/index.vue`, `candidatures/[id].vue`.
 * @param files What loads each file, by its path under `./admin/`.
 * @param path The address, from `/admin`.
 * @returns The screen, or nothing for an unknown address.
 */
export function findAdminScreen<Loader>(files: Record<string, Loader>, path: string): AdminScreen<Loader> | undefined {
  let parts: string[]
  try {
    parts = path.split('/').slice(2).filter(Boolean).map(decodeURIComponent)
  }
  catch {
    // Malformed (`%zz`): no screen has this address.
    return undefined
  }
  // A name written in full comes before one that takes any value.
  const screens = Object.entries(files).sort(([first], [second]) => Number(first.includes('[')) - Number(second.includes('[')))
  for (const [file, load] of screens) {
    const names = file.replace(/^\.\/admin\//, '').replace(/(?:^|\/)index\.vue$|\.vue$/, '').split('/').filter(Boolean)
    if (names.length !== parts.length) continue
    const params: Record<string, string> = {}
    const matches = names.every((name, index) => {
      const param = /^\[(\w+)\]$/.exec(name)?.[1]
      if (param) params[param] = parts[index]!
      return param !== undefined || name === parts[index]
    })
    if (matches) return { load, params }
  }
}
