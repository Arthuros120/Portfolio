<script setup lang="ts">
import { ConfigProvider, TooltipProvider } from 'reka-ui'
import { localeContextInjectionKey } from '@nuxt/ui/runtime/composables/useLocale.js'
import { portalTargetInjectionKey } from '@nuxt/ui/runtime/composables/usePortal.js'
import { useId } from 'vue'
import type { Locale, Messages } from '@nuxt/ui'

// What Nuxt UI's UApp gives its components, without its toaster and overlay provider: the site shows no toast and
// opens no overlay through useOverlay, and UApp imports both whatever its props say (Spec 18 JavaScript budget,
// decision 64). The language of Nuxt UI's own strings, the portal target and the tooltips' provider stay.
const props = defineProps<{ locale: Locale<Messages> }>()

provide(localeContextInjectionKey, toRef(() => props.locale))
provide(portalTargetInjectionKey, ref('body'))
</script>

<template>
  <ConfigProvider
    :use-id="() => useId()"
    :dir="props.locale.dir"
    :locale="props.locale.code"
  >
    <TooltipProvider>
      <slot />
    </TooltipProvider>
  </ConfigProvider>
</template>
