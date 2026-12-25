<script setup lang="ts">
// Light / Dark / System (Spec 01, mockup board EtatTheme). @nuxtjs/color-mode (from Nuxt UI)
// stores the choice in localStorage and applies it with its head script before first paint.
// The panel closes with Esc or a click outside and does not trap focus.
const { t } = useI18n()
const colorMode = useColorMode()
const open = ref(false)

const modes = [
  { value: 'light', icon: 'i-lucide-sun' },
  { value: 'dark', icon: 'i-lucide-moon' },
  { value: 'system', icon: 'i-lucide-monitor' },
] as const

// The prerendered page cannot know the stored choice: it renders System, and the real choice
// shows once mounted (attributes are not patched during hydration).
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const preference = computed(() => (mounted.value ? colorMode.preference : 'system'))
const current = computed(() => modes.find(mode => mode.value === preference.value) ?? modes[2])

/**
 * Applies a theme and closes the panel.
 * @param value `light`, `dark` or `system`.
 */
function pick(value: string) {
  colorMode.preference = value
  open.value = false
}
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{ align: 'end' }"
  >
    <UButton
      variant="ghost"
      color="neutral"
      :icon="current.icon"
      :title="t('theme.title')"
      :aria-label="t('theme.label', { mode: t(`theme.${current.value}`) })"
      :class="{ 'bg-elevated': open }"
    />
    <template #content>
      <div
        role="group"
        :aria-label="t('theme.title')"
        class="flex w-46 flex-col gap-0.5 p-1.5"
      >
        <UButton
          v-for="mode in modes"
          :key="mode.value"
          :icon="mode.icon"
          :label="t(`theme.${mode.value}`)"
          :aria-pressed="preference === mode.value"
          :variant="preference === mode.value ? 'solid' : 'ghost'"
          color="neutral"
          class="justify-start gap-[.6rem] rounded-lg"
          @click="pick(mode.value)"
        />
      </div>
    </template>
  </UPopover>
</template>
