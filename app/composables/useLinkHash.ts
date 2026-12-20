/**
 * The section anchor that links to a modal keep in their address, so opening the modal does not move the page
 * (app/router.options.ts). The server never sees the anchor of the address, so it stays empty until the page has
 * hydrated: links rendered with it on the first client render did not match the prerendered HTML (issue 128).
 *
 * @returns The current route's hash once the component is mounted, an empty string before.
 */
export function useLinkHash() {
  const route = useRoute()
  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
  })
  return computed(() => mounted.value ? route.hash : '')
}
