<script setup lang="ts">
import { ACCOUNT_NAME, codeKeyAddress, PASSWORD_MIN_LENGTH } from '#shared/admin/passwordSignIn'
import type { NewPassword } from '#shared/admin/passwordSignIn'

// The fields that set the password and its codes up (Spec 21, flow 8), on the setup screen and on the security screen.
const model = defineModel<NewPassword>({ required: true })
const { t } = useI18n()
const address = computed(() => codeKeyAddress(model.value.key, location.hostname))
// Groups of four, as an app shows them: the key may have to be typed on a phone.
const shownKey = computed(() => model.value.key.match(/.{4}/g)!.join(' '))
</script>

<template>
  <div>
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
      v-model="model.password"
      type="password"
      name="new-password"
      autocomplete="new-password"
      required
      :minlength="PASSWORD_MIN_LENGTH"
      :label="t('admin.password.new')"
      :hint="t('admin.password.newHint', { count: PASSWORD_MIN_LENGTH })"
    />
    <AdminField
      group
      :label="t('admin.password.key')"
      :hint="t('admin.password.keyHint')"
    >
      <code class="setup__key">{{ shownKey }}</code>
      <AdminButton
        class="setup__open"
        small
        icon="key"
        external
        :href="address"
        :label="t('admin.password.keyAction')"
      />
    </AdminField>
    <AdminField
      v-model="model.code"
      name="code"
      autocomplete="one-time-code"
      inputmode="numeric"
      pattern="\s*(\d\s*){6}"
      required
      :title="t('admin.password.codeHint')"
      :label="t('admin.password.code')"
      :hint="t('admin.password.firstCodeHint')"
    />
  </div>
</template>

<style lang="scss" scoped>
.setup__key {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.5rem;
  background: var(--ui-bg);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
  user-select: all;
}

.setup__open {
  justify-self: start;
  margin-top: 0.25rem;
}
</style>
