<script setup lang="ts">
import type { PasswordAnswer } from '#shared/admin/passwordSignIn'

// The passkey, or the password and its code, asked over a screen (Spec 21, "Session ended" and "Fresh sign-in"; mockup V2 board AdminErreur): the
// fields behind keep what is typed, and the request that was refused leaves again by itself.
const { t } = useI18n()
const { asked, answerPasskey, dismissPasskey } = useAdminArea()
const reason = computed(() => asked.value?.reason ?? 'again')
const isRefused = ref(false)
const isPending = ref(false)
// Kept from one opening to the next: who signs in by password does so each time.
const hasPassword = ref(false)
watch(hasPassword, () => (isRefused.value = false))
const isOpen = computed({
  get: () => !!asked.value,
  set: (open) => {
    if (!open) dismissPasskey()
  },
})
watch(asked, () => (isRefused.value = false))

/**
 * Checks who is there; one sentence for any refusal, whatever failed.
 * @param typed The password and its code; the passkey is asked when they are left out.
 */
async function answer(typed?: PasswordAnswer) {
  isPending.value = true
  isRefused.value = false
  try {
    await answerPasskey(typed)
  }
  catch {
    isRefused.value = true
  }
  isPending.value = false
}
</script>

<template>
  <AdminDialog
    v-model:open="isOpen"
    narrow
    over
    :dismissible="reason === 'confirm'"
    :title="t(`admin.${reason}.title`)"
  >
    <template #kicker>
      <p class="admin-kicker">
        {{ t('admin.area') }}
      </p>
    </template>
    <p class="passkey__text">
      {{ t(`admin.${reason}.text`) }}
    </p>
    <AdminMessage
      v-if="isRefused"
      :text="t(hasPassword ? 'admin.password.refused' : reason === 'again' ? 'admin.signIn.refused' : 'admin.confirm.refused')"
    />
    <p
      v-else-if="reason === 'again' && asked?.isSentAgain"
      class="admin-check admin-check--done passkey__kept"
    >
      <AdminIcon name="check" />
      <span>{{ t('admin.again.kept') }}</span>
    </p>
    <AdminPasswordForm
      v-if="hasPassword"
      class="passkey__form"
      :pending="isPending"
      :action="t(`admin.password.${reason === 'again' ? 'action' : 'confirm'}`)"
      @send="answer"
    />
    <AdminButton
      v-else
      class="passkey__action"
      look="primary"
      wide
      icon="key"
      :pending="isPending"
      :label="t(`admin.${reason}.action`)"
      @click="answer()"
    />
    <AdminButton
      class="passkey__other"
      wide
      :label="t(hasPassword ? 'admin.password.usePasskey' : 'admin.password.use')"
      @click="hasPassword = !hasPassword"
    />
    <AdminButton
      v-if="reason === 'confirm'"
      class="passkey__cancel"
      look="plain"
      wide
      :label="t('admin.cancel')"
      @click="dismissPasskey"
    />
  </AdminDialog>
</template>

<style lang="scss" scoped>
.admin .passkey__text {
  margin-bottom: 0.75rem;
}

.admin .passkey__kept {
  margin: 0;
}

.passkey__action,
.passkey__form {
  margin-top: 1.125rem;
}

.passkey__other {
  margin-top: 0.5rem;
}

.passkey__cancel {
  margin-top: 0.25rem;
}
</style>
