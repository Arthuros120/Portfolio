<script setup lang="ts">
import { ACCOUNT_NAME, PASSWORD_MAX_LENGTH } from '#shared/admin/passwordSignIn'
import type { PasswordAnswer } from '#shared/admin/passwordSignIn'

// The password and its six-digit code (Spec 21, flow 8), on the sign-in screen and in the dialog that asks again. Both
// are sent together: a refusal never says which one was wrong.
defineProps<{
  /** The verb of the button. */
  action: string
  pending: boolean
}>()
const emit = defineEmits<{ send: [answer: PasswordAnswer] }>()
const { t } = useI18n()
const password = ref('')
const code = ref('')

/** Sends both. The code serves once, so its field is emptied in every case; the password stays, to correct it. */
function send() {
  emit('send', { password: password.value, code: code.value.replace(/\D/g, '') })
  code.value = ''
}
</script>

<template>
  <form @submit.prevent="send">
    <!-- Never shown: the password manager needs a name to propose the password and its code. -->
    <input
      class="sr-only"
      type="text"
      name="username"
      autocomplete="username"
      tabindex="-1"
      aria-hidden="true"
      readonly
      :value="ACCOUNT_NAME"
    >
    <AdminField
      v-model="password"
      type="password"
      name="password"
      autocomplete="current-password"
      required
      :maxlength="PASSWORD_MAX_LENGTH"
      :label="t('admin.password.password')"
    />
    <AdminField
      v-model="code"
      class="password__code"
      name="code"
      autocomplete="one-time-code"
      inputmode="numeric"
      pattern="\s*(\d\s*){6}"
      required
      :title="t('admin.password.codeHint')"
      :label="t('admin.password.code')"
      :hint="t('admin.password.codeHint')"
    />
    <AdminButton
      type="submit"
      look="primary"
      wide
      icon="lock"
      :pending="pending"
      :label="action"
    />
  </form>
</template>

<style lang="scss" scoped>
.password__code {
  margin-bottom: 1rem;
}
</style>
