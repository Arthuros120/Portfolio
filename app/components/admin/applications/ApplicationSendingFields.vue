<script setup lang="ts">
import { SENDING_WAYS } from '#shared/admin/vocabulary'
import { CV_FILES } from '#shared/cv/files'

// How an application left, when he did it himself: “Marquer…” and “Modifier” ask the same.
const via = defineModel<string>('via', { required: true })
const day = defineModel<string>('day', { required: true })
const cv = defineModel<string>('cv', { required: true })
const { t } = useI18n()
</script>

<template>
  <div class="admin-pair">
    <AdminSelect
      v-model="via"
      required
      :label="t('admin.applications.mark.via')"
      :options="SENDING_WAYS.map(way => ({ value: way, label: t(`admin.applications.wayName.${way}`) }))"
    />
    <AdminField
      v-model="day"
      type="date"
      required
      :max="dayField()"
      :label="t('admin.applications.mark.day')"
    />
  </div>
  <AdminSelect
    v-model="cv"
    :label="t('admin.applications.mark.cv')"
    :none="t('admin.applications.mark.noCv')"
    :options="CV_FILES.map(({ id }) => ({ value: id, label: cvText(id, t) }))"
  />
</template>
