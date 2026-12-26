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
    <div class="a11y-row a11y-row--sizes">
      <span id="a11y-size">{{ t('a11y.size') }}</span>
      <div
        role="group"
        aria-labelledby="a11y-size"
        class="a11y-sizes"
      >
        <button
          v-for="size in sizes"
          :key="size"
          type="button"
          class="a11y-size"
          :aria-pressed="settings.size === size"
          @click="set({ size })"
        >
          <span
            class="a11y-size__letter"
            aria-hidden="true"
          >A</span>
          <span class="a11y-size__name">{{ label('a11y.sizes', size) }}</span>
          <span class="a11y-size__share">{{ label('a11y.sizeNotes', size) }}</span>
        </button>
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
  // The 3.5rem of the mockup do not count the line above.
  min-height: calc(3.5rem + 1px);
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

// Three named choices (decision 99): the title above, the boxes on the whole width.
.a11y-row--sizes {
  flex-direction: column;
  align-items: stretch;
  padding: 0.8rem 0 0.9rem;
}

// Three boxes of the same width; on a small phone at the largest size, where the system's typeface is too wide for them,
// one goes on the next line instead of cutting its name.
.a11y-sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.a11y-size {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 0.15rem;
  align-items: center;
  justify-content: flex-end;
  min-height: 4.75rem;
  padding: 0.4rem 0.2rem 0.5rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.5rem;
  background: var(--ui-bg);
  color: var(--ui-text);
  line-height: 1.5;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;

  &:hover {
    background: var(--ui-bg-elevated);
  }

  &[aria-pressed="true"] {
    border-color: var(--ui-primary);
    background: var(--ui-primary);
    color: var(--ui-bg);

    // The system's own colours take the fill away: its selection colours keep the current choice apart.
    @media (forced-colors: active) {
      background: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }
  }
}

// The letter grows with what the choice gives, on one baseline.
.a11y-size__letter {
  display: flex;
  align-items: flex-end;
  height: 1.9rem;
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1;

  .a11y-size:nth-child(2) & {
    font-size: 1.3125rem;
  }

  .a11y-size:nth-child(3) & {
    font-size: 1.875rem;
  }
}

.a11y-size__name {
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.2;
}

.a11y-size__share {
  color: var(--ui-text-muted);
  font-size: 0.6875rem;
  line-height: 1.2;
}

.a11y-size[aria-pressed="true"] :is(.a11y-size__letter, .a11y-size__share) {
  color: inherit;
}

.a11y-reset {
  @include action-link;

  line-height: normal;
  cursor: pointer;
}
</style>
