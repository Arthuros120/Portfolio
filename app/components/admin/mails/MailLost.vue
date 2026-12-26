<script setup lang="ts">
import { SENDING_LENGTH } from '#shared/admin/mails'
import type { UnsentMail } from '#shared/admin/mails'

// An e-mail whose sending was not confirmed (Spec 22): it may have left, so nothing sends it again before he says.
const { mail, followUps } = defineProps<{ mail: UnsentMail, followUps: number }>()
const emit = defineEmits<{ settled: [hasLeft: boolean], check: [] }>()
const { t, full } = useAdminDate()
const { request } = useAdminArea()
const isLate = Date.now() - Date.parse(mail.attemptedAt!) > SENDING_LENGTH
const isPending = ref(false)
const hasFailed = ref(false)

/**
 * Says whether the e-mail left.
 * @param hasLeft What he found in his mailbox.
 */
async function settle(hasLeft: boolean) {
  isPending.value = true
  hasFailed.value = false
  try {
    await request(`mails/${mail.id}/settle`, { method: 'POST', body: { hasLeft, ...(hasLeft && actionAfter(mail.template, followUps, t)) } })
    emit('settled', hasLeft)
  }
  catch (error) {
    hasFailed.value = !(error instanceof PasskeyDismissed)
  }
  isPending.value = false
}
</script>

<template>
  <AdminBlock
    icon="triangle-alert"
    warning
    :title="t('admin.mails.lost.title')"
    :text="isLate ? t('admin.mails.lost.text', { date: full(mail.attemptedAt!) }) : t('admin.mails.lost.wait')"
  >
    <div class="lost__buttons">
      <template v-if="isLate">
        <AdminButton
          :pending="isPending"
          :label="t('admin.mails.lost.left')"
          @click="settle(true)"
        />
        <AdminButton
          :pending="isPending"
          :label="t('admin.mails.lost.notLeft')"
          @click="settle(false)"
        />
      </template>
      <AdminButton
        v-else
        :label="t('admin.mails.lost.check')"
        @click="emit('check')"
      />
    </div>
    <AdminMessage
      v-if="hasFailed"
      class="lost__failure"
      :text="t('admin.mails.lost.failure')"
    />
  </AdminBlock>
</template>

<style lang="scss" scoped>
.lost__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.admin .lost__failure {
  margin: 0.875rem 0 0;
}
</style>
