<script setup lang="ts">
// The line that follows an action (ergonomics of 2026-12-26; prototype `.toast`): what was done, and “Annuler” for as
// long as it shows. It waits while the pointer or the focus is on it, so that nobody has to race it (WCAG 2.2.1).
const { t } = useI18n()
const { toast, show, dismiss } = useAdminToast()

/** How long the line stays, in milliseconds. */
const SHOWN_FOR = 8000
const isUndoing = ref(false)
const isHeld = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

/** Starts the time of the line again, unless something holds it. */
function wait() {
  clearTimeout(timer)
  if (toast.value && !isHeld.value && !isUndoing.value) timer = setTimeout(dismiss, SHOWN_FOR)
}
watch([toast, isHeld], wait, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))

/** Takes the action back, and says so, or says that it is too late. */
async function undo() {
  isUndoing.value = true
  try {
    await toast.value?.undo?.()
    show({ text: t('admin.undone') })
  }
  catch {
    show({ text: t('admin.undoFailed'), hasFailed: true })
  }
  finally {
    isUndoing.value = false
    wait()
  }
}
</script>

<template>
  <!-- The region is always there: a screen reader only reads what appears in one it already knows. -->
  <div
    class="toast"
    role="status"
    @pointerenter="isHeld = true"
    @pointerleave="isHeld = false"
    @focusin="isHeld = true"
    @focusout="isHeld = false"
  >
    <div
      v-if="toast"
      class="toast__line"
    >
      <AdminIcon :name="toast.hasFailed ? 'triangle-alert' : 'check'" />
      <span>{{ toast.text }}</span>
      <button
        v-if="toast.undo"
        type="button"
        class="toast__undo"
        :disabled="isUndoing"
        @click="undo"
      >
        {{ t('admin.cancel') }}
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.toast {
  position: fixed;
  z-index: 45;
  inset: auto 0 1.25rem;
  display: flex;
  justify-content: center;
  padding-inline: 1rem;
  pointer-events: none;

  // Above the bar of tabs of a phone.
  @media (width <= 43.75rem) {
    bottom: calc(4.5rem + env(safe-area-inset-bottom));
  }
}

.toast__line {
  display: flex;
  gap: 0.625rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0.375rem 0.5rem 0.375rem 0.875rem;
  border-radius: 0.75rem;
  background: var(--ui-bg-inverted);
  color: var(--ui-bg);
  box-shadow: 0 0.5rem 1.5rem var(--admin-dim);
  font-size: 0.875rem;
  pointer-events: auto;

  @media (prefers-reduced-motion: no-preference) {
    animation: toast-in 0.18s ease-out;
  }
}

.admin .toast__undo {
  min-height: 2rem;
  padding: 0 0.75rem;
  border: 1px solid currentcolor;
  border-radius: 0.5rem;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
}

@keyframes toast-in {
  from {
    opacity: 0;
    transform: translateY(0.5rem);
  }
}
</style>
