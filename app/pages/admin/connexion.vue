<script setup lang="ts">
// The sign-in screen (Spec 21, flow 2; mockup V2 boards Connexion and ConnexionMobile). Drawn at whatever address of the
// area is asked without a session: once signed in, that address shows its screen.
const { t } = useI18n()
const { signIn } = useAdminArea()
useHead({ title: () => t('admin.title') })
const isPending = ref(false)
const isRefused = ref(false)

/** Asks for the passkey. One sentence for any refusal: it says neither whether an account exists nor what failed. */
async function enter() {
  isPending.value = true
  isRefused.value = false
  try {
    await signIn()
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
      :text="t('admin.signIn.refused')"
    />
    <AdminButton
      look="primary"
      wide
      icon="key"
      :pending="isPending"
      :label="t('admin.signIn.action')"
      @click="enter"
    />
    <p class="sign-in__hint">
      {{ t('admin.signIn.hint') }}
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

.admin .sign-in__hint {
  margin-top: 0.875rem;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}
</style>
