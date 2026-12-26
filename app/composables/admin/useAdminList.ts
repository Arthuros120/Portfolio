/** What a route of a list answers. */
interface ListPage<Row> { rows: Row[], next: string | null }

/**
 * Loads a list of the private area, a page at a time: the next pages come under the first one.
 * @param path The route, after `/api/admin/`.
 * @param query The search and the filter; the list starts again when they change.
 * @returns The last answer, every row loaded, the state for `AdminPage`, and what loads.
 */
export function useAdminList<Row, Answer extends ListPage<Row>>(path: string, query: () => Record<string, string | undefined>) {
  const { request } = useAdminArea()
  const data = shallowRef<Answer | null>(null)
  const rows = shallowRef<Row[]>([])
  const state = ref<'loading' | 'ready' | 'failed'>('loading')
  let latest = 0

  /** Loads the first page; only the last request counts, whatever the order of the answers. */
  async function load() {
    const own = ++latest
    if (state.value === 'failed') state.value = 'loading'
    try {
      const answer = await request<Answer>(path, { query: query() })
      if (own !== latest) return
      data.value = answer
      rows.value = answer.rows
      state.value = 'ready'
    }
    catch {
      if (own === latest) state.value = 'failed'
    }
  }

  /** Adds the next page; it throws when it fails. */
  async function more() {
    const own = latest
    const answer = await request<Answer>(path, { query: { ...query(), after: data.value?.next ?? undefined } })
    // The search changed meanwhile: this page belongs to a list that is gone.
    if (own !== latest) return
    data.value = answer
    rows.value = [...rows.value, ...answer.rows]
  }

  watch(query, load, { immediate: true, deep: true })
  return { data, rows, state, load, more }
}
