<script setup lang="ts">
// An address of the area without a screen. The title is that of the menu when the entry has no screen yet.
const { t } = useI18n()
const route = useRoute()
const entry = computed(() => adminMenuEntry(route.path.replace(/\/$/, '')))
</script>

<template>
  <AdminPage :title="entry ? t(`admin.menu.${entry.key}`) : t('admin.title')">
    <AdminEmpty
      :title="t('admin.unknown.title')"
      :text="t('admin.unknown.text')"
    >
      <AdminButton
        v-if="entry?.key !== 'dashboard'"
        to="/admin"
        :label="t('admin.unknown.action')"
      />
    </AdminEmpty>
  </AdminPage>
</template>
