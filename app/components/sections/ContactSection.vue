<script setup lang="ts">
// The contact port (Spec 09, mockup v8 to v10): the last section, where the boat arrives. The port runs from one edge
// of the screen to the other, the text follows it closely. A mailto link with its draft, no form and no mail API.
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: contact } = useContentData('contact')
const { data: availability } = useContentData('availability')
const { data: social } = useContentData('social')
const cvLink = useCv()

const networks = [
  { key: 'linkedin', label: 'LinkedIn', icon: 'i-lucide-linkedin' },
  { key: 'github', label: 'GitHub', icon: 'i-lucide-github' },
  { key: 'instagram', label: 'Instagram', icon: 'i-lucide-instagram' },
] as const
const links = computed(() => networks.filter(network => social.value?.[network.key]).map(network => ({ ...network, href: social.value![network.key]! })))

const until = computed(() => {
  const date = availability.value?.until
  return date && /^\d/.test(date) ? date : null
})
const untilText = computed(() => until.value && new Intl.DateTimeFormat(lang.value, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(until.value)))
// Days left, counted after hydration only: the static page shows the date, never a day count baked at build.
const daysLeft = ref<number | null>(null)
onMounted(() => {
  if (until.value) daysLeft.value = daysBetween(todayInParis(), until.value)
})

const mailto = computed(() => contact.value && `mailto:${contact.value.email}?subject=${encodeURIComponent(contact.value.subject[lang.value])}&body=${encodeURIComponent(contact.value.body[lang.value])}`)
const drafting = ref(false)
const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Today's date in Paris, where the countdown is counted (Spec 09).
 * @returns The date as `YYYY-MM-DD`.
 */
function todayInParis(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

/**
 * Whole days from one date to another.
 * @param from The first date, `YYYY-MM-DD`.
 * @param to The second date, `YYYY-MM-DD`.
 * @returns The number of days, negative when `to` has passed.
 */
function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

/** The mail app opens on the draft; the page shows that draft too, and a bottle leaves the port. */
function write() {
  drafting.value = true
}

/** Copies the address for visitors without a mail app; the button says it for a moment. */
async function copy() {
  try {
    await navigator.clipboard.writeText(contact.value?.email ?? '')
  }
  catch {
    // A closed clipboard: the address stays in clear just above the button.
    return
  }
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => (copied.value = false), 2400)
}
onBeforeUnmount(() => clearTimeout(copiedTimer))
</script>

<template>
  <div class="contact">
    <ContactPort :sent="drafting" />
    <div class="contact__inner">
      <div class="contact__about">
        <h2
          id="contact-title"
          class="contact__title"
        >
          {{ t('contact.title') }}
        </h2>
        <p
          v-if="contact"
          class="contact__lead"
        >
          {{ contact.intro[lang] }}
        </p>
        <p
          v-if="until"
          class="contact__availability"
        >
          <span
            class="contact__dot"
            aria-hidden="true"
          />
          <span v-if="daysLeft !== null && daysLeft <= 0">{{ t('contact.now') }}</span>
          <span v-else>
            <time :datetime="until">{{ t('contact.mission', { date: untilText }) }}</time>
            <template v-if="daysLeft !== null">
              {{ ' ' + t('contact.countdown', { n: daysLeft }, daysLeft) }}
            </template>
          </span>
        </p>
        <ul
          v-if="availability"
          class="contact__kinds"
          :aria-label="t('contact.kinds')"
        >
          <li
            v-for="kind in availability.openTo"
            :key="kind"
          >
            {{ t(`contact.kind.${kind}`) }}
          </li>
        </ul>
      </div>
      <div
        v-if="contact"
        class="contact__card"
      >
        <p class="contact__label">
          {{ t('contact.writeTo') }}
        </p>
        <p class="contact__email">
          {{ contact.email }}
        </p>
        <div class="contact__actions">
          <UButton
            class="contact__write"
            :to="mailto!"
            external
            icon="i-lucide-mail"
            :label="t('contact.write')"
            :aria-expanded="drafting"
            @click="write"
          />
          <UButton
            variant="outline"
            color="neutral"
            @click="copy"
          >
            <span aria-live="polite">{{ copied ? t('contact.copied') : t('contact.copy') }}</span>
          </UButton>
        </div>
        <div
          v-if="drafting"
          class="contact__draft"
        >
          <p class="contact__draft-title">
            {{ t('contact.draft') }}
          </p>
          <dl>
            <dt>{{ t('contact.to') }}</dt>
            <dd>{{ contact.email }}</dd>
            <dt>{{ t('contact.subject') }}</dt>
            <dd>{{ contact.subject[lang] }}</dd>
          </dl>
          <p
            v-for="(paragraph, index) in contact.body[lang].split(/\n\n+/).filter(Boolean)"
            :key="index"
            class="contact__draft-line"
          >
            {{ paragraph }}
          </p>
        </div>
        <p
          v-if="cvLink"
          class="contact__cv"
        >
          <a
            :href="cvLink.file"
            :download="cvLink.fileName"
          >
            <UIcon
              name="i-lucide-download"
              aria-hidden="true"
            />{{ t('hero.cv') }} <span class="contact__cv-details">({{ cvLink.details }})</span>
          </a>
          <span
            v-if="cvLink.updated"
            class="contact__cv-date"
          >
            {{ t('cv.updated', { date: cvLink.updated }) }}
          </span>
        </p>
        <ul
          v-if="links.length"
          class="contact__social"
          :aria-label="t('footer.social')"
        >
          <li
            v-for="link in links"
            :key="link.key"
          >
            <a
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              <UIcon
                :name="link.icon"
                aria-hidden="true"
              />{{ link.label }}<span class="sr-only">, {{ t('footer.newTab') }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./ContactSection.scss"></style>
