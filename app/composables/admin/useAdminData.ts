/**
 * Loads the data of a screen of the private area, and says where it stands for `AdminPage`.
 * @param path The route, after `/api/admin/`.
 * @returns The data, the state, and what loads it again.
 */
export function useAdminData<Answer>(path: MaybeRefOrGetter<string>) {
  const { request } = useAdminArea()
  const data = shallowRef<Answer | null>(null)
  const state = ref<'loading' | 'ready' | 'failed'>('loading')
  let latest = 0

  /** Asks for the data; only the last request counts, whatever the order of the answers. */
  async function load() {
    const own = ++latest
    if (state.value === 'failed') state.value = 'loading'
    try {
      const answer = await request<Answer>(toValue(path))
      if (own !== latest) return
      data.value = answer
      state.value = 'ready'
    }
    catch {
      if (own === latest) state.value = 'failed'
    }
  }

  watch(() => toValue(path), load, { immediate: true })
  return { data, state, load }
}
