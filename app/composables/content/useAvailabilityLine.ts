import type { Content } from '#shared/content/schemas'

/**
 * The hero's availability line (Spec 03, same data as the contact, Spec 09): from its date, or now once it has passed.
 * @param availability The content of `availability.yaml`.
 * @returns The line as a computed, null while the date is still a marker.
 */
export function useAvailabilityLine(availability: Ref<Content['availability'] | null | undefined>) {
  const { t } = useI18n()
  const lang = useLang()
  return computed(() => {
    const until = availability.value?.until
    if (!availability.value || !until || until.startsWith('[')) return null
    const kinds = new Intl.ListFormat(lang.value, { type: 'disjunction' }).format(availability.value.openTo.map(kind => t(`availability.${kind}`)))
    if (new Date(until) <= new Date()) return t('availability.now', { kinds })
    return t('availability.from', { date: longDate(until, lang.value), kinds })
  })
}
