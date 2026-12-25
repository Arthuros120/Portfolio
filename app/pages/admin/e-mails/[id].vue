<script setup lang="ts">
import type { SentMail } from '#shared/admin/mails'

// An e-mail as it was sent (Spec 22), reached from the steps of its application and the history of its contact.
const { id } = defineProps<{ id: string }>()
const { t, full } = useAdminDate()
const { data: mail, state, isUnknown, load } = useAdminData<SentMail>(() => `mails/${encodeURIComponent(id)}`)
</script>

<template>
  <AdminUnknown v-if="isUnknown" />
  <AdminPage
    v-else
    :title="mail ? t('admin.mails.sent.title', { name: mail.name }) : t('admin.mails.titleEmpty')"
    :what="t('admin.mails.sent.what')"
    :state="state"
    @retry="load"
  >
    <template #lead>
      <NuxtLink to="/admin/candidatures">{{ t('admin.menu.applications') }}</NuxtLink>
      <template v-if="mail">
        / <NuxtLink :to="`/admin/candidatures/${mail.applicationId}`">{{ t('admin.applications.sheet.crumb', { job: mail.jobTitle, company: mail.company }) }}</NuxtLink>
        / {{ t('admin.mails.sent.crumb', { date: full(mail.sentAt) }) }}
      </template>
    </template>
    <template v-if="mail">
      <section class="admin-card sent__head">
        <dl class="admin-facts">
          <dt>{{ t('admin.mails.to') }}</dt>
          <dd>{{ mail.name }} &lt;{{ mail.email }}&gt;</dd>
          <dt>{{ t('admin.mails.subject') }}</dt>
          <dd>{{ mail.subject }}</dd>
        </dl>
      </section>
      <MailPreview
        :html="mail.html"
        :text="mail.text"
      />
    </template>
  </AdminPage>
</template>

<style lang="scss" scoped>
.sent__head {
  margin-bottom: 0.75rem;
  padding: 0.875rem 1rem;
}
</style>
