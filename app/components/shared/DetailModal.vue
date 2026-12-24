<script setup lang="ts">
// Detail modal (Spec 02, mockup v9 board EtatProjet): solid paper, a band of sea under the title,
// Esc, backdrop click and the close button close it, focus returns to the opener (Nuxt UI / Reka dialog).
import type { ModalKey } from '~/composables/navigation/useDetailModal'

const props = defineProps<{ name: ModalKey, title: string, kicker?: string, wide?: boolean }>()
const { t } = useI18n()
const { isOpen } = useDetailModal(props.name)
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :title="title"
    :description="kicker"
    :ui="{
      content: `divide-y-0 rounded-none sm:rounded-none ring-0 ${wide ? 'sm:max-w-[62rem]' : 'sm:max-w-xl'}`,
      header: 'sea-band relative block shrink-0 px-6.5 pt-5 pb-7.5 sm:px-6.5',
      wrapper: 'relative flex flex-col pr-12',
      title: 'font-title text-[1.75rem] leading-tight font-normal text-highlighted',
      description: 'order-first mb-1.5 font-mono text-[.8125rem] text-highlighted',
      body: 'px-6.5 pt-4 pb-6.5 sm:px-6.5 sm:pt-4 sm:pb-6.5',
    }"
  >
    <template #close>
      <UButton
        class="absolute top-4 right-4 bg-default"
        variant="ghost"
        color="neutral"
        icon="i-lucide-x"
        :aria-label="t('modal.close')"
      />
    </template>
    <template #body>
      <slot />
    </template>
  </UModal>
</template>
