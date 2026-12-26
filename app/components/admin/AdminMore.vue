<script setup lang="ts" generic="Name extends string">
// The actions that are not the next thing to do, behind one button (ergonomics of 2026-12-26; mockup V2 `.menu`): Nuxt
// UI's menu, which keeps the focus inside while it is open, closes on Escape and gives the focus back to its button.
// What destroys comes last, apart.
const props = defineProps<{
  /** What the button is, since it shows only three dots. */
  label: string
  items: { name: Name, label: string, icon: string, isDanger?: boolean }[]
}>()
const emit = defineEmits<{ choose: [name: Name] }>()

/** The actions in two groups, so that a line stands before what destroys. */
const groups = computed(() => [props.items.filter(item => !item.isDanger), props.items.filter(item => item.isDanger)]
  .map(group => group.map(item => ({ label: item.label, icon: item.icon, class: item.isDanger ? 'admin-more__item--danger' : undefined, onSelect: () => emit('choose', item.name) }))))
</script>

<template>
  <div class="more">
    <UDropdownMenu
      :items="groups"
      :content="{ align: 'end' }"
      :ui="{ content: 'admin-more', item: 'admin-more__item' }"
    >
      <AdminButton
        icon="ellipsis"
        class="more__opener"
        :aria-label="label"
      />
      <template #item="{ item }">
        <AdminIcon :name="item.icon" />
        {{ item.label }}
      </template>
    </UDropdownMenu>
  </div>
</template>

<style lang="scss" scoped>
// The row of buttons of a sheet pads its cells on a phone: this one holds a button, which has its own.
.admin .more {
  padding: 0;
}

// Across its cell when the buttons of a sheet stand on a grid (phone).
.more__opener {
  width: 100%;
}

// On a narrow phone the buttons of a sheet lose their icon: this one has nothing else to show.
.admin .more .more__opener :deep(.admin-icon) {
  display: block;
}
</style>

<style lang="scss">
// The list is drawn at the end of the page, out of this component: these rules cannot be scoped.
.admin-more {
  width: 14.375rem;
  border-radius: 0.75rem;
}

.admin-more__item {
  gap: 0.625rem;
  min-height: 2.625rem;
  padding-inline: 0.625rem;
  color: var(--ui-text);
  font-size: 0.875rem;
}

// Said by its words and its place too, last and apart: the colour only adds to them.
.admin-more__item--danger,
.admin-more__item--danger[data-highlighted] {
  color: var(--admin-danger);
}
</style>
