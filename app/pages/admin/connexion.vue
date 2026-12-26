<script setup lang="ts">
import type { PasswordAnswer } from '#shared/admin/passwordSignIn'

// The sign-in screen (Spec 21, flows 2 and 8; mockup V2 boards Connexion, ConnexionMobile and
// ConnexionMotDePasse). Drawn at whatever address of the
// area is asked without a session: once signed in, that address shows its screen.
const { t } = useI18n()
const { signIn } = useAdminArea()
useHead({ title: () => t('admin.title') })
const isPending = ref(false)
const isRefused = ref(false)
const hasPassword = ref(false)
watch(hasPassword, () => (isRefused.value = false))

/**
 * Signs in. One sentence for any refusal: it says neither whether an account exists nor what failed.
 * @param answer The password and its code; the passkey is asked when they are left out.
 */
async function enter(answer?: PasswordAnswer) {
  isPending.value = true
  isRefused.value = false
  try {
    await signIn(answer)
  }
  catch {
    isRefused.value = true
  }
  isPending.value = false
}
</script>

<template>
  <AdminHarbour>
    <h1 class="admin-title sign-in__title">
      {{ t('admin.signIn.title') }}
    </h1>
    <p class="sign-in__text">
      {{ t('admin.signIn.text') }}
    </p>
    <AdminMessage
      v-if="isRefused"
      :text="t(hasPassword ? 'admin.password.refused' : 'admin.signIn.refused')"
    />
    <AdminPasswordForm
      v-if="hasPassword"
      :pending="isPending"
      :action="t('admin.password.action')"
      @send="enter"
    />
    <AdminButton
      v-else
      look="primary"
      wide
      icon="key"
      :pending="isPending"
      :label="t('admin.signIn.action')"
      @click="enter()"
    />
    <AdminButton
      class="sign-in__other"
      wide
      :label="t(hasPassword ? 'admin.password.usePasskey' : 'admin.password.use')"
      @click="hasPassword = !hasPassword"
    />
    <p class="sign-in__hint">
      {{ t(hasPassword ? 'admin.password.hint' : 'admin.signIn.hint') }}
    </p>
  </AdminHarbour>
</template>

<style lang="scss" scoped>
.sign-in__title {
  margin-bottom: 0.625rem;
  font-size: 2rem;
}

.admin .sign-in__text {
  margin-bottom: 1.125rem;
}

.sign-in__other {
  margin-top: 0.5rem;
}

.admin .sign-in__hint {
  margin-top: 0.875rem;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}
</style>
