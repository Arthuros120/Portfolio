<script setup lang="ts">
// A refusal said where it happened (mockup V2 `.msg`): above a button, read aloud when it appears.
defineProps<{ text: string }>()
</script>

<template>
  <p
    class="admin-message"
    role="alert"
  >
    <AdminIcon name="triangle-alert" />
    <span>{{ text }}</span>
  </p>
</template>

<style lang="scss" scoped>
.admin .admin-message {
  display: flex;
  gap: 0.625rem;
  align-items: flex-start;
  margin: 0 0 1rem;
  padding: 0.625rem 0.75rem;
  border-radius: 0.5rem;
  background: var(--admin-warning-ground);
  color: var(--admin-warning);
  font-size: 0.875rem;
  line-height: 1.45;
}
</style>
