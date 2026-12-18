<script setup lang="ts">
import { toSceneStops } from '~/scene/stops'

const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: profile } = await useContentData('profile')
const { data: path } = await useContentData('path')
const stops = computed(() => toSceneStops(path.value?.path ?? [], { locale: lang.value, today: t('scene.today') }))
useSeoMeta({ title: () => profile.value?.name, description: () => profile.value?.summary[lang.value] })
</script>

<template>
  <main
    v-if="profile"
    id="content"
    tabindex="-1"
  >
    <section
      id="path"
      :aria-label="t('nav.path')"
    >
      <!-- The rest of the identity layer (sentence, actions, sail control) comes with #25. -->
      <PathScene :stops="stops">
        <p class="hero-role">
          {{ t('hero.roleIn', { role: profile.role[lang], city: profile.location[lang] }) }}
        </p>
        <h1 class="hero-name">
          {{ profile.name }}
        </h1>
      </PathScene>
    </section>
  </main>
</template>

<style lang="scss" scoped>
// Identity layer of the mockup (`.idk`, `.idn`, Spec 03).
.hero-role {
  margin: 0 0 0.4rem;
  color: var(--ui-primary);
}

.hero-name {
  margin: 0;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.125rem, 11vw, 3.25rem);
  line-height: 1.05;

  @media (min-width: 75rem) {
    font-size: clamp(3rem, 4.6vw, 4rem);
  }
}
</style>
