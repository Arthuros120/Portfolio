import type { Collections } from '@nuxt/content'

/**
 * Reads one YAML file of `content/` through Nuxt Content.
 * The site is prerendered: the query runs at build only and its result travels in the page payload,
 * so the client bundle never ships the query engine (Spec 18 JavaScript budget).
 */
export function useContentData<K extends keyof Collections>(name: K) {
  return useAsyncData(`content-${name}`, () => (import.meta.server ? queryCollection(name).first() : Promise.resolve(null)))
}
