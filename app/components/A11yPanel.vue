<script setup lang="ts">
// Accessibility panel (Spec 13, mockup board EtatAccessibilite): dyslexia font, text size, stronger
// contrast, reduced motion, reset. Closes with Esc or a click outside, no focus trap (Spec 01).
const { t, tm, rt } = useI18n()
const { settings, reduced, set, reset } = useA11y()
const open = ref(false)
const sizes = [0, 1, 2] as const
const label = (key: string, i: number) => rt((tm(key) as unknown as string[])[i]!)
const systemReduced = computed(() => settings.value.rm === null && reduced.value)
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{ align: 'end' }"
  >
    <UButton
      variant="ghost"
      color="neutral"
      icon="i-lucide-person-standing"
      :aria-label="t('a11y.title')"
      :title="t('a11y.title')"
      aria-haspopup="dialog"
      :class="{ 'bg-elevated': open }"
    />
    <template #content>
      <div
        role="dialog"
        aria-labelledby="a11y-title"
        class="w-80 max-w-[calc(100vw-2rem)] p-4"
      >
        <div class="mb-2 flex items-center justify-between gap-2">
          <h2
            id="a11y-title"
            class="font-sans text-base font-semibold text-highlighted"
          >
            {{ t('a11y.title') }}
          </h2>
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-x"
            :aria-label="t('a11y.close')"
            @click="open = false"
          />
        </div>

        <div class="a11y-row">
          <span id="a11y-dys">{{ t('a11y.dys') }}<small>Atkinson Hyperlegible</small></span>
          <USwitch
            :model-value="settings.dys"
            aria-labelledby="a11y-dys"
            @update:model-value="set({ dys: $event })"
          />
        </div>
        <div class="a11y-row">
          <span id="a11y-size">{{ t('a11y.size') }}<small>{{ label('a11y.sizeNotes', settings.size) }}</small></span>
          <div
            role="group"
            aria-labelledby="a11y-size"
            class="flex gap-1"
          >
            <UButton
              v-for="i in sizes"
              :key="i"
              :variant="settings.size === i ? 'solid' : 'outline'"
              :aria-pressed="settings.size === i"
              :aria-label="label('a11y.sizes', i)"
              class="size-11 justify-center font-semibold"
              @click="set({ size: i })"
            >
              <span
                aria-hidden="true"
                :class="['text-sm', 'text-base', 'text-lg'][i]"
              >A</span>
            </UButton>
          </div>
        </div>
        <div class="a11y-row">
          <span id="a11y-hc">{{ t('a11y.hc') }}</span>
          <USwitch
            :model-value="settings.hc"
            aria-labelledby="a11y-hc"
            @update:model-value="set({ hc: $event })"
          />
        </div>
        <div class="a11y-row">
          <span id="a11y-rm">{{ t('a11y.rm') }}<small>{{ systemReduced ? t('a11y.rmSystem') : t('a11y.rmNote') }}</small></span>
          <USwitch
            :model-value="reduced"
            :disabled="systemReduced"
            aria-labelledby="a11y-rm"
            @update:model-value="set({ rm: $event })"
          />
        </div>
        <p class="mt-3">
          <UButton
            variant="link"
            class="px-0"
            :label="t('a11y.reset')"
            @click="reset"
          />
        </p>
      </div>
    </template>
  </UPopover>
</template>

<style scoped>
@reference "../assets/css/main.css";

.a11y-row {
  @apply flex min-h-14 items-center justify-between gap-4 border-b border-default text-sm font-medium text-highlighted;
}
.a11y-row small {
  @apply block text-xs font-normal text-muted;
}
</style>
