import type { Lang } from '~/types/content'

/**
 * The page's language, typed as the content files name it, to read a localized field: `title[lang]`.
 * @returns The language as a computed.
 */
export function useLang() {
  const { locale } = useI18n()
  return computed(() => locale.value as Lang)
}
