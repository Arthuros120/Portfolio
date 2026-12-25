<script setup lang="ts">
// The buttons and button-like links of the private area (mockup V2 `.ub`): Nuxt UI's button, at the mockup's size.
// `v-bind="$attrs"` lets a listener or an `aria-*` attribute through.
withDefaults(defineProps<{
  label?: string
  icon?: string
  /** An icon after the text. */
  trailingIcon?: string
  /** `plain` has neither line nor ground. */
  look?: 'primary' | 'outline' | 'plain'
  small?: boolean
  /** As wide as its card, and higher (sign-in screens). */
  wide?: boolean
  /** The key of its keyboard shortcut, shown to who has a mouse. */
  shortcut?: string
  pending?: boolean
}>(), { label: undefined, icon: undefined, trailingIcon: undefined, look: 'outline', shortcut: undefined })
</script>

<template>
  <UButton
    class="admin-button"
    :class="[`admin-button--${look}`, { 'admin-button--small': small, 'admin-button--wide': wide }]"
    :color="look === 'primary' ? 'primary' : 'neutral'"
    :variant="look === 'primary' ? 'solid' : look === 'outline' ? 'outline' : 'ghost'"
    :disabled="pending"
    :aria-busy="pending || undefined"
  >
    <AdminIcon
      v-if="icon"
      :name="icon"
    />
    <slot>{{ label }}</slot>
    <kbd
      v-if="shortcut"
      class="admin-button__key"
      aria-hidden="true"
    >{{ shortcut }}</kbd>
    <AdminIcon
      v-if="trailingIcon"
      :name="trailingIcon"
    />
  </UButton>
</template>

<style lang="scss" scoped>
.admin-button {
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.375rem 1rem;
  border: 1px solid transparent;
  box-shadow: none;
  color: var(--ui-text);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.25rem;
  white-space: nowrap;

  &--primary {
    background: var(--ui-primary);
    color: var(--ui-bg);
  }

  &--outline {
    border-color: var(--ui-border-accented);
    background: var(--ui-bg);
  }

  &--small {
    padding: 0.25rem 0.75rem;
    font-size: 0.8125rem;
  }

  &--wide {
    width: 100%;
    min-height: 3rem;
    font-size: 0.9375rem;
  }
}

.admin-button__key {
  padding: 0 0.3125rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.25rem;
  background: var(--ui-bg);
  color: var(--ui-text-muted);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  line-height: 1rem;

  @media (hover: none), (width <= 43.75rem) {
    display: none;
  }
}
</style>
