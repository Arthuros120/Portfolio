<script setup lang="ts">
// Every address of the private area (Spec 21). The screens are the files of app/pages/admin/, named as Nuxt names its
// pages, but they are found here and not by Nuxt: the list of the routes is in the script of every public page, which
// must not grow with the area. A screen receives the values of its address as props; `definePageMeta` does nothing there.
definePageMeta({ path: '/admin/:screen(.*)*', key: 'admin', i18n: { locales: ['fr'] } })

const files = import.meta.glob<{ default: Component }>('./admin/**/*.vue')
/** The screens drawn without a session. */
const BARE = ['/admin/setup', '/admin/connexion']

/** The screens that print, drawn without the menu. */
const ALONE = /^\/admin\/lettres\/[^/]+\/imprimer$/

const route = useRoute()
const { session } = useAdminArea()
const path = computed(() => route.path.replace(/\/$/, ''))
const screen = computed(() => {
  const found = findAdminScreen(files, path.value)
  return found && { ...found, component: defineAsyncComponent(found.load) }
})

// Signed in at the sign-in's own address: there is nothing more to see there.
watch([session, path], () => {
  if (session.value && path.value === '/admin/connexion') navigateTo('/admin', { replace: true })
}, { immediate: true })
</script>

<template>
  <AdminArea
    :bare="BARE.includes(path)"
    :alone="ALONE.test(path)"
  >
    <component
      :is="screen.component"
      v-if="screen"
      v-bind="screen.params"
      :key="path"
    />
    <AdminUnknown v-else />
  </AdminArea>
</template>
