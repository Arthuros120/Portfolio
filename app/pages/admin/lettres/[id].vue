<script setup lang="ts">
import type { OpenedLetter } from '#shared/admin/letterRows'

// The editor of a letter (Spec 26; mockup V2 boards AdminLettre and AdminLettreMobile): read here, written in LetterEditor.
const { id } = defineProps<{ id: string }>()
const { t } = useI18n()
const { data: letter, state, isUnknown, load } = useAdminData<OpenedLetter>(() => `letters/${encodeURIComponent(id)}`)
</script>

<template>
  <AdminUnknown v-if="isUnknown" />
  <LetterEditor
    v-else-if="letter"
    :key="letter.updatedAt"
    :letter="letter"
    @reload="load"
  />
  <AdminPage
    v-else
    :title="t('admin.letters.editor.title')"
    :what="t('admin.letters.editor.what')"
    :state="state"
    @retry="load"
  >
    <template #lead>
      <NuxtLink to="/admin/lettres">{{ t('admin.menu.letters') }}</NuxtLink>
    </template>
    <template #skeleton>
      <div class="admin-columns">
        <AdminSkeleton
          v-for="panel in 2"
          :key="panel"
          :rows="8"
          :toolbar="false"
        />
      </div>
    </template>
  </AdminPage>
</template>
