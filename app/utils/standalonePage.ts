/**
 * Whether a page draws its own frame, without the header, the footer and the notices of the site, and is neither counted
 * nor described to search engines and link previews: the private area, the printed CVs and the objection page, whose
 * address holds a token. No link leads from one of them to the site, nor back, without a new load.
 * @param path The path of the page.
 * @returns True for those pages.
 */
export const isStandalonePage = (path: string): boolean => /^\/(?:admin|print|(?:en\/)?opposition)(?:\/|$)/.test(path)
