<script setup lang="ts">
import type { MenuCounts } from '#shared/admin/session'
import MenuSea from '~/assets/svg/admin/menu-sea.svg'

// The frame of every screen (Spec 21, mockup V2 boards AdminChargement and AdminMobile): the side menu with its counts,
// the open session and the small sea; on a phone, a bar whose button opens the same menu.
const { t } = useI18n()
const route = useRoute()
const { session, lastAnswerAt, endsAt, request, signOut, expire } = useAdminArea()
const current = computed(() => adminMenuEntry(route.path)?.key)

const counts = shallowRef<MenuCounts | null>(null)
/** Reads the counts of the menu. Without them the menu still leads everywhere, so a failure says nothing. */
async function readCounts() {
  counts.value = await request<MenuCounts>('menu').catch(() => counts.value)
}
/**
 * Finds the count of an entry of the menu.
 * @param entry The entry.
 * @returns Its count; nothing when it has none, or when it is not read yet.
 */
const countOf = (entry: AdminMenuEntry) => (typeof entry.count === 'number' ? entry.count : entry.count && counts.value?.[entry.count])
watch(() => route.path, readCounts, { immediate: true })

/** Asks the site again when he comes back to the tab: a session revoked meanwhile must not leave its screen open. */
function checkSession() {
  if (!document.hidden) readCounts()
}
onMounted(() => document.addEventListener('visibilitychange', checkSession))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', checkSession))

const device = computed(() => session.value?.browser.split(' sur ')[1])
const now = ref(Date.now())
const clock = setInterval(() => {
  now.value = Date.now()
  if (now.value >= endsAt.value) expire()
}, 30_000)
onBeforeUnmount(() => clearInterval(clock))
/** The time left, as the menu says it: “1 h 48”, then “12 min”. */
const timeLeft = computed(() => {
  const minutes = Math.max(0, Math.floor((endsAt.value - Math.max(now.value, lastAnswerAt.value)) / 60_000))
  const hours = Math.floor(minutes / 60)
  return hours ? t('admin.session.hours', { hours, minutes: String(minutes % 60).padStart(2, '0') }) : t('admin.session.minutes', { minutes })
})

const isMenuOpen = ref(false)
watch(() => route.fullPath, () => (isMenuOpen.value = false))

const hasFailedToLeave = ref(false)
/** Ends the session and goes back to the sign-in screen; says so when the session is still open. */
async function leave() {
  hasFailedToLeave.value = false
  try {
    await signOut()
    await navigateTo('/admin/connexion')
  }
  catch {
    hasFailedToLeave.value = true
  }
}
</script>

<template>
  <div class="shell">
    <a
      href="#content"
      class="shell__skip"
    >{{ t('admin.skip') }}</a>
    <header class="shell__bar">
      <NuxtLink
        to="/admin"
        class="admin-wordmark shell__wordmark"
      ><b>~/</b>arthur-hamelin</NuxtLink>
      <span class="shell__area">{{ t('admin.area') }}</span>
      <AdminButton
        class="shell__toggle"
        look="plain"
        small
        :icon="isMenuOpen ? 'x' : 'menu'"
        :aria-label="t('admin.menu.open')"
        :aria-expanded="isMenuOpen"
        aria-controls="admin-menu"
        @click="isMenuOpen = !isMenuOpen"
      />
    </header>
    <aside
      id="admin-menu"
      class="side"
      :class="{ 'side--open': isMenuOpen }"
      @keydown.esc="isMenuOpen = false"
    >
      <NuxtLink
        to="/admin"
        class="admin-wordmark side__wordmark"
      ><b>~/</b>arthur-hamelin</NuxtLink>
      <p class="side__area">
        {{ t('admin.area') }}
      </p>
      <nav
        class="side__menu"
        :aria-label="t('admin.menu.label')"
      >
        <NuxtLink
          v-for="entry in adminMenu"
          :key="entry.key"
          :to="entry.to"
          class="side__link"
          :class="{ 'side__link--current': entry.key === current }"
          :aria-current="entry.key === current ? 'page' : undefined"
        >
          <AdminIcon :name="entry.icon" />
          {{ t(`admin.menu.${entry.key}`) }}
          <span
            v-if="countOf(entry)"
            class="side__count"
          >{{ countOf(entry) }}</span>
        </NuxtLink>
      </nav>
      <div class="side__session">
        <AdminMessage
          v-if="hasFailedToLeave"
          :text="t('admin.session.stillOpen')"
        />
        <p>
          {{ device ? t('admin.session.openOn', { device }) : t('admin.session.openHere') }}
          <span class="side__expiry">{{ t('admin.session.expires', { time: timeLeft }) }}</span>
        </p>
        <AdminButton
          small
          icon="log-out"
          :label="t('admin.session.signOut')"
          @click="leave"
        />
      </div>
      <MenuSea class="side__sea" />
    </aside>
    <main
      id="content"
      class="shell__content"
      tabindex="-1"
    >
      <slot />
    </main>
  </div>
</template>

<style lang="scss" scoped src="./AdminShell.scss"></style>
