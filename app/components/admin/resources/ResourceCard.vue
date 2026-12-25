<script setup lang="ts">
import { matching, type Resource, type ResourceLocale, type ResourceTheme } from '#shared/admin/resources'

// A file that carries Arthur's image (Spec 30, mockup V2 `.res`): its picture, its name, and one link per format, in the
// language and the theme chosen at the top of the screen. The site's drawings have a smaller card.
const props = defineProps<{
  resource: Resource
  language: ResourceLocale
  theme: ResourceTheme
  isSmall?: boolean
}>()
const { t } = useI18n()

const hasAddress = ref(false)
const isChoosable = computed(() => props.resource.files.some(file => file.hasAddress))
const chosen = computed(() => ({ language: props.language, theme: props.theme, hasAddress: hasAddress.value }))
const files = computed(() => matching(props.resource.files, chosen.value))
const previews = computed(() => matching(props.resource.previews, chosen.value))
const main = computed(() => files.value[0])
const details = computed(() => [props.resource.size, props.resource.note].filter(Boolean).join(' · '))
/** The ground that suits the file, whatever the theme of the screen: a dark file has light strokes. */
const ground = computed(() => previews.value[0]?.theme)
</script>

<template>
  <li
    class="admin-card resource"
    :class="{ 'resource--wide': resource.isWide, 'resource--small': isSmall, 'resource--pair': previews.length > 1 }"
  >
    <div
      class="resource__well"
      :data-ground="ground"
    >
      <img
        v-for="(preview, index) in previews"
        :key="preview.id"
        :src="`/api/admin/resources/${preview.id}`"
        :alt="index ? '' : resource.alt"
        :width="preview.width"
        :height="preview.height"
        loading="lazy"
        decoding="async"
      >
    </div>
    <div class="resource__text">
      <h3 class="resource__title">
        {{ resource.title }}
      </h3>
      <p
        v-if="main"
        class="resource__file"
      >
        {{ isSmall ? main.name.replace(/\.\w+$/, '') : main.name }}
      </p>
      <p
        v-if="details"
        class="resource__details"
      >
        {{ details }}
      </p>
    </div>
    <div class="resource__actions">
      <label
        v-if="isChoosable"
        class="resource__option"
      >
        <input
          v-model="hasAddress"
          type="checkbox"
        >
        {{ t('admin.resources.address') }}
      </label>
      <p
        v-if="!main"
        class="resource__missing"
      >
        {{ t('admin.resources.missing') }}
      </p>
      <div
        v-else
        class="resource__links"
      >
        <AdminButton
          v-for="file in files"
          :key="file.id"
          small
          icon="download"
          external
          :href="`/api/admin/resources/${file.id}`"
          :download="file.name"
          :aria-label="t('admin.resources.download', { title: resource.title, format: file.format.toUpperCase() })"
          :label="file.format.toUpperCase()"
        />
      </div>
    </div>
  </li>
</template>

<style lang="scss" scoped src="./ResourceCard.scss"></style>
