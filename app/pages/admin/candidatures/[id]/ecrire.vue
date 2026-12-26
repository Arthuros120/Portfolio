<script setup lang="ts">
import type { Composer } from '#shared/admin/mails'

// Writing to a person of an application (Specs 22 and 28; mockup V2 board AdminMail).
const { id } = defineProps<{ id: string }>()
const { t } = useI18n()
const route = useRoute()
const { data: composer, state, isUnknown, load } = useAdminData<Composer>(() => `applications/${encodeURIComponent(id)}/mail`)
const sheet = computed(() => `/admin/candidatures/${id}`)

const chosen = ref(typeof route.query.contact === 'string' ? route.query.contact : '')
const person = computed(() => composer.value?.people.find(one => one.id === chosen.value) ?? composer.value?.people[0])
const contactId = computed({ get: () => person.value?.id ?? '', set: other => (chosen.value = other) })
const lost = computed(() => composer.value?.mails.find(mail => mail.contactId === contactId.value && mail.state === 'sending'))
// Another person has another draft, and what the site says of it is read again: the fields start anew.
const version = ref(0)
watch(composer, () => version.value++)
watch(chosen, load)

/**
 * Follows what he said of an e-mail whose sending was not confirmed.
 * @param hasLeft Whether it left.
 * @returns Once the screen has changed.
 */
const settled = (hasLeft: boolean) => hasLeft ? navigateTo(sheet.value) : load()
</script>

<template>
  <AdminUnknown v-if="isUnknown" />
  <AdminPage
    v-else
    :title="person ? t('admin.mails.title', { name: person.name }) : t('admin.mails.titleEmpty')"
    :what="t('admin.mails.what')"
    :state="state"
    @retry="load"
  >
    <template #lead>
      <NuxtLink to="/admin/candidatures">{{ t('admin.menu.applications') }}</NuxtLink> /
      <template v-if="composer">
        <NuxtLink :to="sheet">{{ t('admin.applications.sheet.crumb', { job: composer.application.jobTitle, company: composer.application.company }) }}</NuxtLink> /
      </template>
      {{ t('admin.mails.crumb') }}
    </template>
    <template #skeleton>
      <AdminSkeleton
        :rows="6"
        :toolbar="false"
      />
    </template>
    <template v-if="composer">
      <AdminBlock
        v-if="!person"
        :title="t('admin.mails.nobody.title')"
        :text="t('admin.mails.nobody.text')"
      >
        <AdminButton
          :to="sheet"
          :label="t('admin.mails.nobody.action')"
        />
      </AdminBlock>
      <MailLost
        v-else-if="lost"
        :key="`lost-${version}`"
        :mail="lost"
        :follow-ups="composer.application.followUps"
        @settled="settled"
        @check="load"
      />
      <MailComposer
        v-else
        :key="version"
        v-model:contact-id="contactId"
        :composer="composer"
        @reload="load"
        @sent="navigateTo(sheet)"
      />
    </template>
  </AdminPage>
</template>
