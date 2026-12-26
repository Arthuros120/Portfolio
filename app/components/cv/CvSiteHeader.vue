<script setup lang="ts">
import Boat from '~/assets/svg/boat.svg'
import Band from '~/assets/svg/cv/band.svg'

// The top of a sheet in the style of the site: the sea band on the first one, a thin strip on the next ones.
defineProps<{
  name: string
  role: string
  photo?: { image: string, alt: string } | null
  strip?: boolean
}>()
</script>

<template>
  <div
    v-if="strip"
    class="strip"
  >
    <p>
      <span class="strip__name">{{ name }}</span> <span class="strip__role">{{ role }}</span>
    </p>
    <Boat
      width="26"
      height="35"
    />
  </div>
  <header
    v-else
    class="band"
  >
    <Band
      width="794"
      height="150"
    />
    <img
      v-if="photo"
      class="band__photo"
      :src="photo.image"
      :alt="photo.alt"
      width="104"
      height="104"
    >
    <div
      class="band__name"
      :class="{ 'band__name--beside': photo }"
    >
      <h1>{{ name }}</h1>
      <p>{{ role }}</p>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.band {
  position: relative;
  height: 150px;
  overflow: hidden;

  &__name { position: absolute; top: 40px; right: 300px; left: 40px; }
  &__name--beside { left: 164px; }
  &__photo { position: absolute; top: 23px; left: 40px; width: 104px; height: 104px; border: 4px solid var(--paper-ground); border-radius: 50%; object-fit: cover; }

  h1 {
    color: var(--paper-strong);
    font-family: var(--site-font-title);
    font-size: 40px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: 0.005em;
  }

  p { margin-top: 4px; color: var(--paper-link); font-size: 17px; font-weight: 700; }
}

.strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 40px 40px 10px;
  border-bottom: 1px solid var(--paper-line);

  &__name { color: var(--paper-strong); font-family: var(--site-font-title); font-size: 22px; line-height: 1.1; letter-spacing: 0.005em; }
  &__role { margin-left: 8px; color: var(--paper-link); font-size: 14px; font-weight: 700; }
}
</style>
