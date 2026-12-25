import { vi } from 'vitest'
import EHead from '../../node_modules/nuxt-email-renderer/dist/runtime/components/head/EHead.vue'
import EHtml from '../../node_modules/nuxt-email-renderer/dist/runtime/components/html/EHtml.vue'
import EPreview from '../../node_modules/nuxt-email-renderer/dist/runtime/components/preview/EPreview.vue'
import EStyle from '../../node_modules/nuxt-email-renderer/dist/runtime/components/style/EStyle.vue'
import { render } from '../../node_modules/nuxt-email-renderer/dist/runtime/server/utils/render.js'
import OutreachMessage from '../../server/emails/OutreachMessage.vue'

// The server build provides this function, with the components of the renderer registered.
vi.stubGlobal('renderEmailComponent', (_name: string, props: Record<string, unknown>) =>
  render(OutreachMessage, props, {}, { components: { EHtml, EHead, EStyle, EPreview } }))
