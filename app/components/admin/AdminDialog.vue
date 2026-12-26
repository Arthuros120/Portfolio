<script setup lang="ts">
import DialogSea from '~/assets/svg/admin/dialog-sea.svg'

// The frame of the area's dialogs (mockup V2 `.dlg`): Nuxt UI's modal, which traps the focus and gives it back, with a
// band of sea at its top. Its veil has no blur, unlike the one of the public site.
const open = defineModel<boolean>('open', { required: true })
withDefaults(defineProps<{
  title: string
  /** 440 px instead of 520. */
  narrow?: boolean
  /** 640 px instead of 520. */
  wide?: boolean
  /** Above another dialog, whichever opened first. */
  over?: boolean
  /** Whether Esc and a click outside close it. */
  dismissible?: boolean
}>(), { dismissible: true })
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :close="false"
    :dismissible="dismissible"
    :ui="{ overlay: `admin-dim backdrop-blur-none ${over ? 'admin-over' : ''}`, content: `admin admin-dialog divide-y-0 ring-0 ${narrow ? 'admin-dialog--narrow' : ''} ${wide ? 'admin-dialog--wide' : ''} ${over ? 'admin-over' : ''}` }"
  >
    <template #content>
      <DialogSea
        class="dialog__sea"
        preserveAspectRatio="xMidYMid slice"
      />
      <div class="dialog__body">
        <slot name="kicker" />
        <h2 class="admin-title dialog__title">
          {{ title }}
        </h2>
        <slot />
      </div>
    </template>
  </UModal>
</template>

<style lang="scss" scoped>
.dialog__sea {
  display: block;
  flex: none;
  width: 100%;
}

.dialog__body {
  padding: 1.125rem 1.5rem 1.375rem;
  font-size: 0.875rem;
}

.dialog__title {
  margin-bottom: 0.625rem;
  font-size: 1.625rem;
}
</style>
