/** The sections a menu leaves out when their content is empty. */
type OptionalSection = 'recommendations' | 'posts'

/**
 * Which optional sections have content, read at build like the content (useContentData): the payload carries two
 * booleans, not the path and the posts, so every page's menu can hide their links (Spec 20: no recommendation, no
 * section and no link; Spec 10: the same for the posts).
 * @returns The async data of those booleans.
 */
export function useFilledSections() {
  return useAsyncData('content-filled-sections', async (): Promise<Record<OptionalSection, boolean> | null> => {
    if (!import.meta.server) return null
    const [path, posts] = await Promise.all([queryCollection('path').first(), queryCollection('posts').first()])
    return { recommendations: !!path?.path.some(step => step.recommendations?.length), posts: !!posts?.posts.length }
  }, {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}

/**
 * Leaves out the menu entries of sections the page does not show.
 * @param sections The sections of a menu, in order.
 * @returns The same list, as a computed, without the hidden ones.
 */
export function useShownSections<Section extends string>(sections: readonly Section[]) {
  const { data: filled } = useFilledSections()
  return computed(() => sections.filter(section => !(section in { recommendations: 0, posts: 0 }) || filled.value?.[section as OptionalSection]))
}
