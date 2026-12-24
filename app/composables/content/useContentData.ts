import type { Collections } from '@nuxt/content'

/**
 * Reads one YAML file of `content/` through Nuxt Content.
 * The site is prerendered: the query runs at build only and its result travels in the page payload,
 * so the client bundle never ships the query engine (Spec 18 JavaScript budget). The client always reads that
 * payload, also after hydration: a component hydrated late (app/utils/hydrateWhenIdle.ts) gets its data at once,
 * so it needs no `await` and no Suspense.
 * @param name The collection, named like its file.
 * @returns The async data of the file's content.
 */
export function useContentData<Name extends keyof Collections>(name: Name) {
  return useAsyncData(`content-${name}`, () => (import.meta.server ? queryCollection(name).first() : Promise.resolve(null)), {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}
