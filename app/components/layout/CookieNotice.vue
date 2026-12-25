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
      <CookieArt />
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
        <!-- No prefetch: the legal page's chunk and payload would spend two requests of the phone budget on every first visit (Spec 18). -->
        <NuxtLink
          class="cookie-notice__more"
          :to="`${t('footer.legalPath')}#cookies`"
          :prefetch="false"
          :aria-label="t('cookie.moreLabel')"
        >
          {{ t('cookie.more') }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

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
