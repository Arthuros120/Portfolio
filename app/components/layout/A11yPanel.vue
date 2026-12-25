<script setup lang="ts">
// Accessibility panel (Spec 13): the header's button and its popover. Closes with Esc or a click outside, no focus
// trap (Spec 01). The settings load at the first opening (A11ySettings).
const { t } = useI18n()
const open = ref(false)
const button = useTemplateRef<{ $el: HTMLElement }>('button')
// Lined up with the end of the controls, not with its own button: the menu button may follow it (mockup `.pp`).
const controls = computed(() => button.value?.$el.parentElement ?? undefined)
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{ align: 'end' }"
    :reference="controls"
  >
    <UButton
      ref="button"
      variant="ghost"
      color="neutral"
      icon="i-site-universal-access"
      :aria-label="t('a11y.title')"
      :title="t('a11y.title')"
      aria-haspopup="dialog"
      :class="{ 'bg-elevated': open }"
    />
    <template #content>
      <LazyA11ySettings @close="open = false" />
    </template>
  </UPopover>
</template>
