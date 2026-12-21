<script setup lang="ts">
import type { Content } from '#shared/content/schemas'

// The publisher and the host of the legal notice, side by side (Spec 17, mockup board Legal v11). Every value comes
// from content/legal.yaml; a `[TO PROVIDE]` marker shows muted until Arthur fills it (Spec 14 blocks it in production).
const props = defineProps<{ legal: Content['legal'], lang: 'fr' | 'en' }>()
const { t } = useI18n()
const mailto = computed(() => `mailto:${props.legal.publisher.email}`)

type Address = Exclude<Content['legal']['host']['address'], string>

/**
 * Says whether a content value is still a `[TO PROVIDE]` marker, shown muted until Arthur fills it (Spec 14 blocks it
 * in production).
 * @param value The content value.
 * @returns True for a marker.
 */
function missing(value: unknown) {
  return typeof value === 'string' && value.startsWith('[')
}

/**
 * Writes a postal address on one line, or the marker as it is.
 * @param address The address from the content, or its marker.
 * @returns The address as text.
 */
function addressLine(address: Address | string) {
  if (typeof address === 'string') return address
  return `${address.street}, ${address.postcode} ${address.city}, ${address.country[props.lang]}`
}
</script>

<template>
  <div class="parties">
    <section
      class="legal__card"
      aria-labelledby="publisher"
    >
      <h2
        id="publisher"
        class="legal__heading"
      >
        {{ t('legal.publisher.title') }}
      </h2>
      <dl class="legal__facts-list">
        <dt>{{ t('legal.publisher.name') }}</dt>
        <dd>{{ t('legal.publisher.individual', { name: legal.publisher.name }) }}</dd>
        <dt>{{ t('legal.publisher.status') }}</dt>
        <dd>{{ legal.publisher.status[lang] }}</dd>
        <dt>{{ t('legal.publisher.siret') }}</dt>
        <dd :class="{ legal__missing: missing(legal.publisher.siret) }">
          {{ legal.publisher.siret }}
        </dd>
        <dt>{{ t('legal.publisher.address') }}</dt>
        <dd :class="{ legal__missing: missing(legal.publisher.address) }">
          {{ addressLine(legal.publisher.address) }}
        </dd>
        <dt>{{ t('legal.publisher.email') }}</dt>
        <dd><a :href="mailto">{{ legal.publisher.email }}</a></dd>
        <dt>{{ t('legal.publisher.phone') }}</dt>
        <dd :class="{ legal__missing: missing(legal.publisher.phone) }">
          {{ legal.publisher.phone }}
        </dd>
        <dt>{{ t('legal.publisher.director') }}</dt>
        <dd>{{ t('legal.publisher.directorText', { name: legal.director }) }}</dd>
      </dl>
    </section>
    <section
      class="legal__card"
      aria-labelledby="host"
    >
      <h2
        id="host"
        class="legal__heading"
      >
        {{ t('legal.host.title') }}
      </h2>
      <dl class="legal__facts-list">
        <dt>{{ t('legal.host.company') }}</dt>
        <dd :class="{ legal__missing: missing(legal.host.name) }">
          {{ legal.host.name }}
        </dd>
        <dt>{{ t('legal.host.address') }}</dt>
        <dd :class="{ legal__missing: missing(legal.host.address) }">
          {{ addressLine(legal.host.address) }}
        </dd>
        <dt>{{ t('legal.host.phone') }}</dt>
        <dd :class="{ legal__missing: legal.host.phone && missing(legal.host.phone) }">
          {{ legal.host.phone ?? t('legal.host.noPhone') }}
        </dd>
      </dl>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.parties {
  display: grid;
  gap: 1rem;

  @media (width >= 48rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.legal__card {
  padding: 1.25rem 1.25rem 1.4rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;
  background: var(--ui-bg);
}
.legal__facts-list {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.5rem 1rem;
  margin: 0.85rem 0 0;
  font-size: 0.9375rem;
  line-height: 1.45;

  dt {
    padding-top: 0.08rem;
    color: var(--ui-text-muted);
    font-size: 0.8125rem;
  }

  dd {
    margin: 0;
    color: var(--ui-text-highlighted);
    overflow-wrap: anywhere;
  }
}
.legal__missing {
  color: var(--ui-text-muted) !important;
}
</style>
