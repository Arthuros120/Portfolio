<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'
import AppFooter from '~/components/layout/AppFooter.vue'
import AppHeader from '~/components/layout/AppHeader.vue'
import CookieNotice from '~/components/layout/CookieNotice.vue'
import { SHARING_PRIORITY } from '#shared/seo'

// Header and footer hydrate after the page, each in a task of its own, so the first hydration stays short (issue 102).
// The header is already rendered; it answers clicks once the browser is idle, a few milliseconds after load.
const IdleFooter = hydrateWhenIdle(AppFooter)
const IdleHeader = hydrateWhenIdle(AppHeader)

const { locale } = useI18n()
// lang on <html>, hreflang fr / en / x-default and a canonical without the modal parameters (Spec 15). The sharing tags
// among them come first in the head, with those of the page (usePageSeo).
const localeHead = useLocaleHead({ seo: true })
// The private area, the CVs to print and the objection page draw their own frame, and give no address to share (Spec 29).
const isPublic = !isStandalonePage(useRoute().path)
useHead(() => ({ htmlAttrs: localeHead.value.htmlAttrs, ...isPublic && { link: localeHead.value.link, meta: localeHead.value.meta?.map(tag => ({ ...tag, tagPriority: SHARING_PRIORITY })) } }))
// Nuxt UI's own strings (close buttons…) follow the site language.
const uiLocale = computed(() => (locale.value === 'en' ? en : fr))
useStoredA11y()
// Language cookie notice, on a first visit only (Spec 17). Its 2 KB come with the page: apart, they took four requests
// of that first visit (EcoIndex, issue 231).
const cookieNotice = ref(false)
onMounted(() => {
  cookieNotice.value = isPublic && !localStorage.getItem('cookie-notice')
})
</script>

<template>
  <SiteApp :locale="uiLocale">
    <IdleHeader v-if="isPublic" />
    <NuxtPage />
    <IdleFooter v-if="isPublic" />
    <TripLayer v-if="isPublic" />
    <PageWave v-if="isPublic" />
    <CookieNotice
      v-if="cookieNotice"
      @close="cookieNotice = false"
    />
    <LazyDevPlaceholderBadge v-if="$nuxt.isDev" />
  </SiteApp>
</template>
