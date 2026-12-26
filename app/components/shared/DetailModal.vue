<script setup lang="ts">
// Detail modal (Spec 02, mockup v9 board EtatProjet): solid paper, a band of sea under the title,
// the whole screen on a phone (mockup `.dlg`). The head holds the kind, the title and, in `#head`, whose work it was.
// Esc, backdrop click and the close button close it, focus returns to the opener (Nuxt UI / Reka dialog).
import type { ModalKey } from '~/composables/navigation/useDetailModal'

const props = defineProps<{ name: ModalKey, title: string, kicker?: string, wide?: boolean }>()
const { t } = useI18n()
const { isOpen } = useDetailModal(props.name)
// The scene waits for the end of the closing animation. Before the render that starts it, or the scene would start in
// between; a modal that leaves with its page never ends its animation.
const closing = useModalClosing()
watch(isOpen, open => closing.value = !open, { flush: 'sync' })
onBeforeUnmount(() => closing.value = false)
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :title="title"
    :description="kicker"
    :ui="{
      content: `divide-y-0 rounded-[1.1rem] shadow-[0_2.2rem_4.5rem_-1.8rem_var(--site-shadow)] ${wide ? 'max-w-[62rem]' : 'max-w-xl'} max-md:top-0 max-md:left-0 max-md:h-dvh max-md:max-h-none max-md:w-full max-md:max-w-none max-md:translate-0 max-md:rounded-none max-md:shadow-none max-md:ring-0`,
      header: 'sea-band relative block shrink-0 pt-[1.2rem] pr-19 pb-[1.85rem] pl-[1.6rem] sm:pr-19 sm:pl-[1.6rem]',
      wrapper: 'relative flex flex-col',
      title: 'font-title text-[1.75rem] leading-[1.1] font-normal text-pretty text-highlighted',
      description: `order-first mt-0 text-[.8125rem] text-highlighted ${name === 'step' ? 'mb-[.35rem] font-mono' : 'mb-[.4rem] leading-[1.35]'}`,
      body: 'px-[1.6rem] pt-[.95rem] pb-[1.6rem] sm:px-[1.6rem] sm:pt-[.95rem] sm:pb-[1.6rem]',
    }"
    @after:leave="closing = false"
  >
    <template
      v-if="kicker"
      #description
    >
      <slot name="kicker">
        {{ kicker }}
      </slot>
    </template>
    <template #actions>
      <slot name="head" />
    </template>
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
