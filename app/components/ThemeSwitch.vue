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
const current = computed(() => modes.find(m => m.value === preference.value) ?? modes[2])

function pick(value: string) {
  colorMode.preference = value
  open.value = false
}
</script>

<template>
  <UPopover v-model:open="open">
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
        class="flex flex-col gap-1 p-1"
      >
        <UButton
          v-for="m in modes"
          :key="m.value"
          :icon="m.icon"
          :label="t(`theme.${m.value}`)"
          :aria-pressed="preference === m.value"
          :variant="preference === m.value ? 'soft' : 'ghost'"
          :color="preference === m.value ? 'primary' : 'neutral'"
          @click="pick(m.value)"
        />
      </div>
    </template>
  </UPopover>
</template>
