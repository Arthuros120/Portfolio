<script setup lang="ts">
import type { LetterPart } from '#shared/admin/letterRows'

// A base paragraph on one line (mockup V2 board AdminLettres): its part, the start of its text, and what changes it.
defineProps<{
  part: LetterPart
  text: string
  /** Its name, where a part has several. */
  label?: string
}>()
const { t } = useI18n()
</script>

<template>
  <li class="block">
    <AdminChip
      class="block__part"
      look="blue"
      :label="t(`admin.letters.part.${part}`)"
    />
    <span class="block__text">
      <b v-if="label">{{ label }}</b>
      <span>{{ text }}</span>
    </span>
    <slot />
  </li>
</template>

<style lang="scss" scoped>
.block {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 3.25rem;
  padding: 0.375rem 0;
  border-top: 1px solid var(--ui-border);
  font-size: 0.875rem;
}

.block__part {
  flex: none;
  justify-content: center;
  width: 5.75rem;
}

.block__text {
  flex: 1;
  min-width: 0;

  b {
    display: block;
    color: var(--ui-text-highlighted);
  }

  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (width <= 43.75rem) {
  .block {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  // Under the part and the buttons, over two lines: one would hold three words.
  .block__text {
    flex-basis: 100%;
    order: 1;

    span {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      white-space: normal;
    }
  }

  .block__part {
    margin-right: auto;
  }
}
</style>
