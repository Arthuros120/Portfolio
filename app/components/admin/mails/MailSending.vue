<script setup lang="ts">
import { DAILY_MAIL_CAP } from '#shared/admin/mails'
import type { MailPreview } from '#shared/admin/mails'
import type { ComposerRefusal } from '~/composables/admin/useComposer'

// The checks and the two buttons (mockup V2 boards AdminMail, AdminErreur): a refusal is said just above the buttons.
const props = defineProps<{ preview: MailPreview | null, refusal: ComposerRefusal | null, isTesting: boolean, notice: string }>()
const emit = defineEmits<{ test: [], send: [] }>()
const { t } = useI18n()
const left = computed(() => Math.max(0, DAILY_MAIL_CAP - (props.preview?.sentToday ?? 0)))
const checks = computed(() => props.preview ? mailChecks(props.preview.refusals, left.value, t) : [])
</script>

<template>
  <AdminMessage
    v-if="refusal"
    class="sending__refusal"
    :text="t(`admin.mails.refused.${refusal}`, { cap: DAILY_MAIL_CAP })"
  />
  <p
    v-for="check in checks"
    :key="check.key"
    class="admin-check"
    :class="`admin-check--${check.look}`"
  >
    <AdminIcon
      v-if="check.look === 'done'"
      name="check"
    />
    <AdminIcon
      v-else-if="check.look === 'warning'"
      name="triangle-alert"
    />
    <AdminIcon
      v-else
      name="info"
    />
    <span>{{ check.text }}</span>
  </p>
  <p class="sending__buttons">
    <AdminButton
      :label="t('admin.mails.test.action')"
      :pending="isTesting"
      @click="emit('test')"
    />
    <AdminButton
      look="primary"
      icon="send"
      :class="{ sending__off: !left }"
      :aria-disabled="!left || undefined"
      :label="t('admin.mails.send.action')"
      @click="emit('send')"
    />
  </p>
  <p
    class="sending__notice"
    role="status"
  >
    {{ notice }}
  </p>
</template>

<style lang="scss" scoped>
.admin .sending__refusal {
  margin-bottom: 0.75rem;
}

.admin .sending__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.875rem 0 0;
}

.sending__off {
  opacity: 0.55;
}

.admin .sending__notice:not(:empty) {
  margin-top: 0.625rem;
  color: var(--admin-success);
  font-size: 0.84375rem;
}
</style>
