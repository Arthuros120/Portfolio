<script setup lang="ts">
import Dock from '~/assets/svg/admin/dock.svg'

// What stands in place of a list or of a screen (mockup V2 `.emp`): a drawing or an icon, a sentence, one button at most.
// AdminEmpty and AdminFailure say when.
withDefaults(defineProps<{
  title: string
  text: string
  /** An icon in place of the boat at the dock. */
  icon?: string
  warning?: boolean
}>(), { icon: undefined })
</script>

<template>
  <section class="admin-card block">
    <span
      v-if="icon"
      class="block__icon"
      :class="{ 'block__icon--warning': warning }"
    ><AdminIcon :name="icon" /></span>
    <Dock
      v-else
      class="block__drawing"
    />
    <h2 class="block__title">
      {{ title }}
    </h2>
    <p class="block__text">
      {{ text }}
    </p>
    <div
      v-if="$slots.default"
      class="block__action"
    >
      <slot />
    </div>
  </section>
</template>

<style lang="scss" scoped>
.block {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.625rem 1.5rem 1.75rem;
  text-align: center;
}

.block__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-bottom: 0.625rem;
  border-radius: 50%;
  background: var(--ui-bg-elevated);
  color: var(--ui-text-muted);

  &--warning {
    background: var(--admin-warning-ground);
    color: var(--admin-warning);
  }
}

.block__drawing {
  max-width: 100%;
  margin-bottom: 0.875rem;
  border-radius: 0.75rem;
}

.block__title {
  margin: 0 0 0.375rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 1.0625rem;
  font-weight: 700;
}

.block__text {
  max-width: 28.75rem;
  font-size: 0.875rem;
}

.block__action {
  margin-top: 0.875rem;
}
</style>
