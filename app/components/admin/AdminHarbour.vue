<script setup lang="ts">
import Harbour from '~/assets/svg/admin/harbour.svg'
import HarbourPhone from '~/assets/svg/admin/harbour-phone.svg'

// The frame of the sign-in and setup screens (mockup V2 boards Connexion and Installation): the card stands over the
// harbour where the boat is moored.
const { t } = useI18n()
</script>

<template>
  <div class="harbour">
    <header class="harbour__bar">
      <!-- A full load: the public site is another application to this one (app/app.vue). -->
      <a
        href="/"
        class="admin-wordmark harbour__wordmark"
      ><b>~/</b>arthur-hamelin</a>
      <AdminButton
        look="plain"
        small
        href="/"
        external
        class="harbour__back"
        :label="t('admin.backToSite')"
      />
    </header>
    <main
      id="content"
      class="admin-card harbour__card"
    >
      <p class="admin-kicker">
        {{ t('admin.area') }}
      </p>
      <slot />
    </main>
    <div class="harbour__sea">
      <Harbour class="harbour__drawing" />
      <HarbourPhone class="harbour__drawing harbour__drawing--phone" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.harbour {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background: var(--port-sky);
}

.harbour__bar {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 3.5rem;
  padding: 0.3125rem 0.75rem;
}

.harbour__wordmark {
  font-size: 1.125rem;
}

.harbour__back {
  margin-left: auto;
}

.harbour__card {
  // The mockup's muted text is a little too pale on this grey (4.3:1): the one of the public pages is readable (Spec 13).
  --ui-text-muted: var(--ui-color-neutral-600);

  position: relative;
  z-index: 1;
  width: min(100% - 2rem, 27.5rem);
  margin: 4rem auto 1rem;
  padding: 1.75rem 1.75rem 1.625rem;
  border-color: var(--ui-border-accented);
  border-radius: 0.5rem;
  background: var(--ui-bg-elevated);
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;
}

.harbour__sea {
  margin-top: auto;
  line-height: 0;
}

.harbour__drawing {
  display: block;
  width: 100%;

  &--phone {
    display: none;
  }
}

.dark .harbour__card {
  --ui-text-muted: var(--ui-color-neutral-400);
}

@media (width <= 43.75rem) {
  .harbour__card {
    margin-top: 2.25rem;
  }

  .harbour__drawing {
    display: none;

    &--phone {
      display: block;
    }
  }
}
</style>
