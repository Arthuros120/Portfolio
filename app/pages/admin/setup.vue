<script setup lang="ts">
// The setup screen (Spec 21, flow 1; mockup V2 board Installation): it registers one passkey with the token set on the
// container. The site answers 404 at this address the rest of the time.
const { t } = useI18n()
useHead({ title: () => t('admin.title') })
// `send`: here a 401 means a wrong token, not a session to open again.
const { send } = useAdminArea()
const token = ref('')
const state = ref<'asking' | 'pending' | 'refused' | 'done'>('asking')

/** Creates the passkey. The token leaves in the body, never in the address, and the field is emptied in every case. */
async function create() {
  state.value = 'pending'
  const setupToken = token.value.trim()
  token.value = ''
  try {
    await registerPasskey(send, deviceName(navigator.userAgent) ?? t('admin.setup.device'), setupToken)
    state.value = 'done'
  }
  catch {
    state.value = 'refused'
  }
}
</script>

<template>
  <AdminHarbour>
    <template v-if="state === 'done'">
      <h1 class="admin-title setup__title setup__title--done">
        {{ t('admin.setup.done.title') }}
      </h1>
      <p
        class="admin-check admin-check--done"
        role="status"
      >
        <AdminIcon name="check" />
        <span>{{ t('admin.setup.done.text') }}</span>
      </p>
      <p class="setup__next">
        {{ t('admin.setup.done.next') }}
      </p>
      <ol class="setup__steps">
        <li>{{ t('admin.setup.done.removeToken') }}</li>
        <li>{{ t('admin.setup.done.addSecond') }}</li>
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
        {{ t('admin.setup.text') }}
      </p>
      <AdminMessage
        v-if="state === 'refused'"
        :text="t('admin.setup.refused')"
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
        <AdminButton
          type="submit"
          look="primary"
          wide
          icon="key"
          :pending="state === 'pending'"
          :label="t('admin.setup.action')"
        />
      </form>
      <p class="setup__hint">
        {{ t('admin.setup.hint') }}
      </p>
    </template>
  </AdminHarbour>
</template>

<style lang="scss" scoped>
.setup__token {
  margin-bottom: 1rem;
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
