<script setup lang="ts">
// The settings of the accessibility panel (Spec 13, mockup board EtatAccessibilite): dyslexia font, text size, stronger
// contrast, reduced motion, reset. A component of their own, loaded at the panel's first opening: its switches stay
// out of the first JavaScript (Spec 18 budget, decision 64).
const emit = defineEmits<{ close: [] }>()
const { t, tm, rt } = useI18n()
const { settings, reduced, set, reset } = useA11y()
const sizes = [0, 1, 2] as const
/**
 * One label of a list in the locale files, such as the three text sizes.
 * @param key The i18n key of the list.
 * @param index The label's position in the list.
 * @returns The translated label.
 */
const label = (key: string, index: number) => rt((tm(key) as unknown as string[])[index]!)
const systemReduced = computed(() => settings.value.rm === null && reduced.value)
</script>

<template>
  <div
    role="dialog"
    aria-labelledby="a11y-title"
    class="w-84 max-w-[calc(100vw-1.5rem)] px-4 pt-1 pb-3"
  >
    <div class="flex min-h-13 items-center justify-between gap-4">
      <h2
        id="a11y-title"
        class="font-sans text-base font-semibold text-highlighted"
      >
        {{ t('a11y.title') }}
      </h2>
      <UButton
        class="-mr-2"
        variant="ghost"
        color="neutral"
        icon="i-lucide-x"
        :aria-label="t('a11y.close')"
        @click="emit('close')"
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
          v-for="size in sizes"
          :key="size"
          :variant="settings.size === size ? 'solid' : 'outline'"
          :aria-pressed="settings.size === size"
          :aria-label="label('a11y.sizes', size)"
          class="size-11 px-0 font-semibold"
          @click="set({ size })"
        >
          <span
            aria-hidden="true"
            :class="['text-sm', 'text-base', 'text-lg'][size]"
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
    <p class="border-t border-default">
      <button
        type="button"
        class="a11y-reset"
        @click="reset"
      >
        {{ t('a11y.reset') }}
      </button>
    </p>
  </div>
</template>

<style lang="scss" scoped>
@use "~/assets/scss/mixins" as *;

.a11y-row {
  display: flex;
  gap: 0.5rem 1rem;
  align-items: center;
  justify-content: space-between;
  min-height: 3.5rem;
  border-top: 1px solid var(--ui-border);

  > span {
    color: var(--ui-text-highlighted);
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.3;
  }

  small {
    display: block;
    margin-top: 0.1rem;
    color: var(--ui-text-muted);
    font-size: 0.75rem;
    font-weight: 400;
    line-height: 1.3;
  }
}

.a11y-reset {
  @include action-link;

  line-height: normal;
  cursor: pointer;
}
</style>
