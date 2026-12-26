<script setup lang="ts">
// A list to choose from, as a labelled field: the device's own, which the keyboard and the phone know.
const model = defineModel<string>({ required: true })
defineProps<{
  label: string
  options: { value: string, label: string }[]
  /** The first line, for no choice; without it, one must be made. */
  none?: string
}>()
defineOptions({ inheritAttrs: false })
</script>

<template>
  <AdminField
    v-slot="{ id }"
    :label="label"
  >
    <select
      v-bind="$attrs"
      :id="id"
      v-model="model"
      class="admin-input"
    >
      <option
        v-if="none"
        value=""
      >
        {{ none }}
      </option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
  </AdminField>
</template>
