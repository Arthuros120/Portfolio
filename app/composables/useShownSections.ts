/**
 * Whether the path holds any recommendation, read at build like the content (useContentData): the payload carries a
 * single boolean, not the path, so every page's menu can hide the section's link (Spec 20: no recommendation, no
 * section and no link).
 * @returns The async data of that boolean.
 */
export function useHasRecommendations() {
  return useAsyncData('content-has-recommendations', () => (import.meta.server
    ? queryCollection('path').first().then(file => !!file?.path.some(step => step.recommendations?.length))
    : Promise.resolve(null)), {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}

/**
 * Leaves out the menu entries of sections the page does not show.
 * @param sections The sections of a menu, in order.
 * @returns The same list, as a computed, without the hidden ones.
 */
export function useShownSections<Section extends string>(sections: readonly Section[]) {
  const { data: recommended } = useHasRecommendations()
  return computed(() => sections.filter(section => section !== 'recommendations' || recommended.value))
}
