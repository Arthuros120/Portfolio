<script setup lang="ts">
// First-visit notice of the language cookie (Spec 17, mockup v11 boards EtatCookie and MobileCookie).
// It blocks nothing and asks no consent; "Compris" hides it for good (localStorage, not a second cookie).
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()

/** Hides the notice for good: the choice stays in localStorage, not in a second cookie. */
function close() {
  localStorage.setItem('cookie-notice', 'seen')
  emit('close')
}
</script>

<template>
  <section
    class="cookie-notice"
    aria-labelledby="cookie-notice-title"
  >
    <span class="cookie-notice__art">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
      >
        <g transform="rotate(-8 32 33)">
          <rect
            class="o"
            x="6"
            y="8"
            width="50"
            height="50"
            rx="11"
          />
          <rect
            class="i"
            x="11.5"
            y="13.5"
            width="39"
            height="39"
            rx="8"
          />
          <circle
            v-for="([x, y], index) in holes"
            :key="index"
            class="h"
            :cx="x"
            :cy="y"
            r="1.7"
          />
          <circle
            class="bite"
            cx="55"
            cy="10"
            r="12.5"
          />
          <circle
            class="bite"
            cx="43"
            cy="3"
            r="8"
          />
          <circle
            class="bite"
            cx="61.5"
            cy="22"
            r="7"
          />
        </g>
        <rect
          class="o"
          x="56"
          y="32"
          width="4.6"
          height="4.6"
          rx="1.3"
          transform="rotate(20 58.3 34.3)"
        />
        <rect
          class="o"
          x="58.4"
          y="40.5"
          width="3.2"
          height="3.2"
          rx="1"
          transform="rotate(-15 60 42.1)"
        />
      </svg>
    </span>
    <div>
      <h2
        id="cookie-notice-title"
        class="cookie-notice__title"
      >
        {{ t('cookie.title') }}
      </h2>
      <p class="cookie-notice__text">
        {{ t('cookie.text') }}
      </p>
      <div class="cookie-notice__actions">
        <UButton
          :label="t('cookie.ok')"
          @click="close"
        />
        <NuxtLink
          class="cookie-notice__more"
          :to="`${t('footer.legalPath')}#cookies`"
        >
          {{ t('cookie.more') }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
// The biscuit's holes, drawn like the mockup's sea biscuit.
const holes = [[19, 21], [26.5, 21], [19, 28.5], [26.5, 28.5], [34, 28.5], [19, 36], [26.5, 36], [34, 36], [41.5, 36], [19, 43.5], [26.5, 43.5], [34, 43.5], [41.5, 43.5]]
</script>

<style lang="scss" scoped>
$art: 4.75rem;
$art-phone: 3.75rem;

.cookie-notice {
  position: fixed;
  z-index: 35;
  right: 0.75rem;
  bottom: 0.75rem;
  left: 0.75rem;
  display: grid;
  grid-template-columns: $art-phone minmax(0, 1fr);
  gap: 0.8rem;
  align-items: center;
  padding: 0.85rem 1.1rem 0.85rem 0.85rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 1rem;
  background: var(--ui-bg);
  box-shadow: 0 1.4rem 2.6rem -1.4rem var(--site-shadow);

  @media (min-width: 40rem) {
    right: auto;
    bottom: 1rem;
    left: 1rem;
    width: min(25rem, calc(100% - 2rem));
    grid-template-columns: $art minmax(0, 1fr);
    gap: 1rem;
  }

  &__art {
    display: flex;
    align-items: center;
    justify-content: center;
    height: $art-phone;
    border-radius: 0.7rem;
    background: var(--site-wash);

    svg {
      width: 2.8rem;
      height: 2.8rem;

      @media (min-width: 40rem) {
        width: 3.6rem;
        height: 3.6rem;
      }
    }

    .o { fill: var(--scene-sail); }
    .i { fill: var(--scene-jib); }
    .h { fill: var(--scene-hull); }
    .bite { fill: var(--site-wash); }

    @media (min-width: 40rem) {
      height: $art;
    }
  }

  &__title {
    margin: 0 0 0.2rem;
    color: var(--ui-text-highlighted);
    font-size: 1.25rem;
    line-height: 1.2;
  }

  &__text {
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.45;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
    align-items: center;
    margin-top: 0.7rem;
  }

  &__more {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: var(--ui-primary);
    font-size: 0.875rem;
    font-weight: 600;

    &:hover,
    &:focus-visible {
      text-decoration: underline;
      text-underline-offset: 0.18em;
    }
  }
}
</style>
