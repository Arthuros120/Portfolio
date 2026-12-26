<script setup lang="ts">
// The one thing to do first on a screen (ergonomics of 2026-12-26; mockup V2 `.first`): a framed card with its title, one
// sentence that says why, and its buttons, of which the only primary button of the screen. Calm, it stands back: nothing
// is asked.
defineProps<{
  title: string
  /** What the card is, for who does not see its frame. */
  label: string
  /** Nothing is to be done. */
  calm?: boolean
}>()
</script>

<template>
  <section
    class="first"
    :class="{ 'first--calm': calm }"
    :aria-label="label"
  >
    <h2 class="admin-title">
      {{ title }}
    </h2>
    <p v-if="$slots.default">
      <slot />
    </p>
    <div class="first__acts">
      <slot name="actions" />
    </div>
  </section>
</template>

<style lang="scss" scoped>
.first {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.375rem 1.25rem;
  align-items: center;
  padding: 1.25rem 1.375rem;
  border: 2px solid var(--ui-primary);
  border-radius: 0.875rem;
  background: var(--ui-bg);

  h2 {
    font-size: 1.5625rem;
    line-height: 1.15;
  }

  p {
    margin: 0;
    font-size: 0.90625rem;
  }

  p :slotted(.first__late) {
    color: var(--admin-warning);
    font-weight: 600;
  }

  &--calm {
    border: 1px solid var(--ui-border);
  }

  @media (width <= 43.75rem) {
    grid-template-columns: minmax(0, 1fr);
    padding: 1rem;

    h2 {
      font-size: 1.4375rem;
    }
  }
}

.first__acts {
  display: flex;
  flex-wrap: wrap;
  grid-row: 1 / 3;
  grid-column: 2;
  gap: 0.5rem;
  justify-content: flex-end;

  @media (width <= 43.75rem) {
    grid-row: auto;
    grid-column: 1;
    margin-top: 0.5rem;

    > :slotted(*) {
      flex: 1 1 auto;
    }
  }
}
</style>
