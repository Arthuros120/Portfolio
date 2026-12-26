<script setup lang="ts">
// The setup screen (Spec 21, flows 1 and 8; mockup V2 board Installation): it registers one passkey, or one password with
// its codes, with the token set on the container. The site answers 404 at this address the rest of the time.
const { t } = useI18n()
useHead({ title: () => t('admin.title') })
// `send`: here a 401 means a wrong token, not a session to open again.
const { send } = useAdminArea()
const token = ref('')
const hasPassword = ref(false)
const typed = ref(emptyPassword())
const state = ref<'asking' | 'pending' | 'refused' | 'done'>('asking')

watch(hasPassword, () => (state.value = 'asking'))

/** Creates the passkey, or saves the password. The token leaves in the body, never in the address, and the field is emptied in every case. */
async function create() {
  state.value = 'pending'
  const setupToken = token.value.trim()
  token.value = ''
  try {
    if (hasPassword.value) await registerPassword(send, typed.value, setupToken)
    else await registerPasskey(send, deviceName(navigator.userAgent) ?? t('admin.setup.device'), setupToken)
    state.value = 'done'
  }
  catch {
    typed.value.code = ''
    state.value = 'refused'
  }
}
</script>

<template>
  <AdminHarbour>
    <template v-if="state === 'done'">
      <h1 class="admin-title setup__title setup__title--done">
        {{ t(hasPassword ? 'admin.setup.done.passwordTitle' : 'admin.setup.done.title') }}
      </h1>
      <p
        class="admin-check admin-check--done"
        role="status"
      >
        <AdminIcon name="check" />
        <span>{{ t(hasPassword ? 'admin.setup.done.passwordText' : 'admin.setup.done.text') }}</span>
      </p>
      <p class="setup__next">
        {{ t('admin.setup.done.next') }}
      </p>
      <ol class="setup__steps">
        <li>{{ t('admin.setup.done.removeToken') }}</li>
        <li>{{ t(hasPassword ? 'admin.setup.done.addPasskey' : 'admin.setup.done.addSecond') }}</li>
      </ol>
      <AdminButton
        look="primary"
        wide
        to="/admin/connexion"
        trailing-icon="arrow-right"
        :label="t('admin.setup.done.action')"
      />
    </template>
    <template v-else>
      <h1 class="admin-title setup__title">
        {{ t('admin.setup.title') }}
      </h1>
      <p class="setup__text">
        {{ t(hasPassword ? 'admin.setup.passwordText' : 'admin.setup.text') }}
      </p>
      <AdminMessage
        v-if="state === 'refused'"
        :text="t(hasPassword ? 'admin.setup.passwordRefused' : 'admin.setup.refused')"
      />
      <form @submit.prevent="create">
        <AdminField
          v-model="token"
          class="setup__token"
          type="password"
          autocomplete="one-time-code"
          spellcheck="false"
          required
          :label="t('admin.setup.token')"
          :hint="t('admin.setup.tokenHint')"
        />
        <AdminPasswordSetup
          v-if="hasPassword"
          v-model="typed"
        />
        <AdminButton
          type="submit"
          look="primary"
          wide
          :icon="hasPassword ? 'lock' : 'key'"
          :pending="state === 'pending'"
          :label="t(hasPassword ? 'admin.password.save' : 'admin.setup.action')"
        />
      </form>
      <AdminButton
        class="setup__other"
        wide
        :label="t(hasPassword ? 'admin.setup.usePasskey' : 'admin.password.use')"
        @click="hasPassword = !hasPassword"
      />
      <p class="setup__hint">
        {{ t(hasPassword ? 'admin.password.hint' : 'admin.setup.hint') }}
      </p>
    </template>
  </AdminHarbour>
</template>

<style lang="scss" scoped>
.setup__token {
  margin-bottom: 1rem;
}

.setup__other {
  margin-top: 0.5rem;
}

.setup__title {
  margin-bottom: 0.625rem;
  font-size: 2rem;

  &--done {
    margin-bottom: 0.75rem;
  }
}

.admin .setup__text {
  margin-bottom: 1rem;
}

.admin .setup__hint {
  margin-top: 0.875rem;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}

.admin .setup__next {
  margin: 0.875rem 0 0.375rem;
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;
  font-weight: 600;
}

.setup__steps {
  margin: 0 0 1.125rem;
  padding-left: 1.25rem;
  font-size: 0.875rem;
  line-height: 1.5;
  list-style: decimal;
}
</style>
