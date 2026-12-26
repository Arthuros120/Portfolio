<script setup lang="ts">
import '~/assets/scss/admin.scss'
import messages from '~~/i18n/locales/admin.fr.json'
import SignIn from '~/pages/admin/connexion.vue'

// The private area around its screens (Spec 21): reads the session, draws the sign-in in place of the screen when there is
// none, and asks for the passkey over the screen when it ends later. French only, for its only reader: the texts are
// loaded here, so that the public pages do not download them.
defineProps<{
  /** Drawn without a session and without the menu: the setup. */
  bare?: boolean
  /** Drawn without the menu, but with a session: a page to print. */
  alone?: boolean
}>()
const { t, mergeLocaleMessage } = useI18n()
mergeLocaleMessage('fr', messages)
const { session, readSession } = useAdminArea()
const state = ref<'reading' | 'ready' | 'failed'>('reading')

/** Reads the session, once at the start. */
async function start() {
  state.value = 'reading'
  try {
    await readSession()
    state.value = 'ready'
  }
  catch {
    state.value = 'failed'
  }
}
start()
</script>

<template>
  <div class="admin area">
    <slot v-if="bare" />
    <main
      v-else-if="state === 'failed'"
      class="area__failure"
    >
      <AdminFailure
        :what="t('admin.failed.area')"
        @retry="start"
      />
    </main>
    <template v-else-if="state === 'ready'">
      <SignIn v-if="!session" />
      <slot v-else-if="alone" />
      <AdminShell v-else>
        <slot />
      </AdminShell>
      <AdminPasskeyDialog />
    </template>
  </div>
</template>

<style lang="scss" scoped>
.area {
  min-height: 100dvh;
  background: var(--site-tint);

  // On paper there is the document alone, whatever the height of the window.
  @media print {
    min-height: 0;
    background: none;
  }
}

.area__failure {
  max-width: 40rem;
  margin-inline: auto;
  padding: 4rem 1rem;
}
</style>
