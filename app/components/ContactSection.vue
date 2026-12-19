<script setup lang="ts">
// The contact port (Spec 09, mockup v8 to v10): the last section, where the boat arrives. The port runs from one edge
// of the screen to the other, the text follows it closely. A mailto link with its draft, no form and no mail API.
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: contact } = useContentData('contact')
const { data: availability } = useContentData('availability')
const { data: social } = useContentData('social')
const dock = useDock()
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
    <ContactPort
      :boat="dock"
      :sent="drafting"
    />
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

<style lang="scss" scoped>
.contact__inner {
  // As tall as its content, so no empty band opens between the port and the text (Spec 09, Arthur on mockup v7).
  display: grid;
  gap: 1.5rem 3rem;
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.5rem 1rem 3rem;

  @media (width >= 56rem) {
    grid-template-columns: minmax(0, 1fr) minmax(19rem, 27rem);
    align-items: center;
    padding: 1.5rem 1rem 3.5rem;
  }
}

// On the near sea: one dark ink in light, white in dark (mockup `.ct-a`).
.contact__about {
  color: var(--port-text);
}

.contact__title {
  margin: 0 0 0.9rem;
  color: var(--port-text);
  font-size: clamp(2.5rem, 5.4vw, 4.25rem);
  line-height: 1.04;
  text-wrap: balance;
}

.contact__lead {
  max-width: 44rem;
  margin: 0;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.contact__availability {
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  margin: 1rem 0 0.9rem;
  font-weight: 500;
  line-height: 1.45;
}

// The light of the site (mockup `.ct-dot`): the accent glows on the availability only.
.contact__dot {
  flex: none;
  width: 0.7rem;
  height: 0.7rem;
  margin-top: 0.4rem;
  border-radius: 9999px;
  background: var(--site-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--site-accent) 35%, transparent);
}

// Mockup `.tag`: chips on the element ground.
.contact__kinds {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
    background: var(--ui-bg-elevated);
    box-shadow: inset 0 0 0 1px var(--ui-border-accented);
    color: var(--ui-text-highlighted);
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1rem;
    white-space: nowrap;
  }
}

.contact__card {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  padding: 1.4rem 1.4rem 1rem;
  border: 1px solid var(--ui-border);
  border-radius: 1rem;
  background: var(--ui-bg);

  @media (width < 40rem) {
    padding: 1.1rem 1rem 0.8rem;
  }
}

.contact__label {
  margin: 0;
  color: var(--ui-text-muted);
  font-size: 0.875rem;
}

.contact__email {
  margin: 0.1rem 0 1.1rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(1.125rem, 2.2vw, 1.5rem);
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.contact__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-bottom: 0.35rem;

  > * {
    flex: 1 1 11rem;
    justify-content: center;
  }
}

// The one button that carries the light of the site (mockup `.ub.ac`).
.contact__write {
  background: var(--site-accent);
  color: var(--site-on-accent);

  &:hover {
    background: color-mix(in srgb, var(--site-accent) 86%, var(--site-on-deep-strong));
  }
}

// Mockup `.ct-cv`: the CV under a line, its format and size, its update date (Spec 16).
.contact__cv {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 1rem;
  margin: 1.1rem 0 0;
  padding-top: 0.5rem;
  border-top: 1px solid var(--ui-border);

  a {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 2.75rem;
    color: var(--ui-primary);
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: none;

    &:hover,
    &:focus-visible {
      text-decoration: underline;
      text-underline-offset: 0.18em;
    }
  }

  :deep(.iconify) {
    width: 1.125rem;
    height: 1.125rem;
  }
}

.contact__cv-details {
  font-weight: 400;
  opacity: 0.8;
}

.contact__cv-date {
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
}

// What the mail app opens on (mockup `.ct-dr`): a dashed page, the address, the subject, the first lines.
.contact__draft {
  margin: 1rem 0 0;
  padding: 0.9rem 1rem 1rem;
  border: 1px dashed var(--site-stage-border);
  border-radius: 0.5rem;
  background: var(--ui-bg);

  dl {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.2rem 0.75rem;
    margin: 0 0 0.7rem;
    padding: 0 0 0.7rem;
    border-bottom: 1px solid var(--ui-border);
    font-size: 0.875rem;
    line-height: 1.45;
  }

  dt {
    color: var(--ui-text-muted);
  }

  dd {
    margin: 0;
    color: var(--ui-text-highlighted);
    overflow-wrap: anywhere;
  }
}

.contact__draft-title {
  margin: 0 0 0.6rem;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
}

.contact__draft-line {
  margin: 0.4rem 0 0;
  font-size: 0.9375rem;
  line-height: 1.5;
}

.contact__social {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  margin: 0.5rem 0 0;
  padding: 0;
  list-style: none;

  a {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 2.75rem;
    color: var(--ui-primary);
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;

    &:hover,
    &:focus-visible {
      text-decoration: underline;
      text-underline-offset: 0.18em;
    }
  }

  :deep(svg),
  :deep(.iconify) {
    width: 1.125rem;
    height: 1.125rem;
  }
}
</style>
