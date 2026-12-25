<script setup lang="ts">
import { DAILY_MAIL_CAP } from '#shared/admin/mails'
import type { Composer, MailDraft } from '#shared/admin/mails'

// The last look before an e-mail leaves (mockup V2 board AdminEnvoi): who receives it, written in full, and both addresses.
const open = defineModel<boolean>('open', { required: true })
const { draft, sentToday } = defineProps<{ person: Composer['people'][number], draft: MailDraft, from: string, replyTo: string, sentToday: number, run: () => Promise<void> }>()
const { t } = useI18n()
const rank = computed(() => sentToday + 1)
// The rank has a raised suffix, which a translation cannot hold: the sentence is cut where it stands.
const sentence = computed(() => t('admin.mails.send.rank', { rank: '|', cap: DAILY_MAIL_CAP }).split('|'))
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    icon="key"
    :title="t('admin.mails.send.title')"
    :action="t('admin.mails.send.confirm')"
    :failure="t('admin.mails.send.failure')"
    :run="run"
  >
    <dl class="admin-facts confirm__facts">
      <dt>{{ t('admin.mails.to') }}</dt>
      <dd><b>{{ person.name }}</b><span class="confirm__address">{{ person.email }}</span></dd>
      <dt>{{ t('admin.mails.subject') }}</dt>
      <dd>{{ draft.subject }}</dd>
      <dt>{{ t('admin.mails.template') }}</dt>
      <dd>{{ t(`admin.mails.send.in.${draft.language}`, { template: t(`admin.contacts.mail.${draft.template}`) }) }}</dd>
      <template v-if="draft.cvFile">
        <dt>{{ t('admin.mails.cv') }}</dt>
        <dd>{{ cvText(draft.cvFile, t) }}</dd>
      </template>
      <dt>{{ t('admin.mails.send.from') }}</dt>
      <dd>{{ from }}</dd>
      <dt>{{ t('admin.mails.send.replies') }}</dt>
      <dd>{{ replyTo }}</dd>
    </dl>
    <p class="confirm__rank">
      {{ sentence[0] }}{{ rank }}<sup>{{ t(`admin.mails.send.${rank === 1 ? 'firstSuffix' : 'nthSuffix'}`) }}</sup>{{ sentence[1] }}
    </p>
  </AdminConfirm>
</template>

<style lang="scss" scoped>
.admin .confirm__facts {
  grid-template-columns: 5.25rem minmax(0, 1fr);
}

.confirm__address {
  display: block;
}

.admin .confirm__rank {
  margin: 0.875rem 0 0.25rem;

  // The reset flattens it, so it would touch the letters around.
  sup {
    position: static;
    font-size: smaller;
    line-height: inherit;
    vertical-align: super;
  }
}
</style>
