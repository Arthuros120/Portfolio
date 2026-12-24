/**
 * Whether the floating "Retour à la scène" is offered (mockup board Main `.totop`): once the path section is above the
 * screen, and set aside over the footer, which has its own link and would sit under it.
 * @returns A computed flag.
 */
export function useAwayFromScene() {
  const pathAbove = ref(false)
  const footerShown = ref(false)
  let pageWatch: IntersectionObserver | undefined
  onMounted(() => {
    const section = document.getElementById('path')
    const footer = document.querySelector('footer')
    pageWatch = new IntersectionObserver(entries => entries.forEach((entry) => {
      if (entry.target === section) pathAbove.value = !entry.isIntersecting && entry.boundingClientRect.top < 0
      else footerShown.value = entry.isIntersecting
    }))
    if (section) pageWatch.observe(section)
    if (footer) pageWatch.observe(footer)
  })
  onBeforeUnmount(() => pageWatch?.disconnect())
  return computed(() => pathAbove.value && !footerShown.value)
}
