<script setup lang="ts">
import { APPLICATION_BOUNDS } from '#shared/admin/applicationRows'
import type { ApplicationSheet } from '#shared/admin/applicationRows'
import { INTERVIEW_FORMATS } from '#shared/admin/vocabulary'

// “Entretien” (Spec 28): adds one to the trail and makes it the next action. The status follows only if he keeps the box
// ticked: nothing changes it without him.
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ sheet: ApplicationSheet }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

const form = reactive({ day: '', time: '', format: 'video', person: '', note: '', isStatusChanged: true })
const canChangeStatus = computed(() => props.sheet.status !== 'interview')
watch(open, (isOpen) => {
  if (!isOpen) return
  const main = props.sheet.people.find(({ isMain }) => isMain)
  // An interview after an offer does not take the application back.
  Object.assign(form, { day: '', time: '', format: 'video', person: main?.id ?? '', note: '', isStatusChanged: ['to-prepare', 'sent', 'answered'].includes(props.sheet.status) })
})

/** Adds the interview. One in the past is only noted. */
async function save() {
  const happensAt = momentOf(form.day, form.time)!
  await request(`applications/${props.sheet.id}/events`, {
    method: 'POST',
    body: {
      type: 'interview', happensAt, interviewFormat: form.format, contactId: form.person || undefined, note: form.note,
      status: canChangeStatus.value && form.isStatusChanged ? 'interview' : undefined,
      ...(Date.parse(happensAt) > Date.now() && { nextAction: t(`admin.applications.interviewing.formats.${form.format}`), nextActionAt: happensAt }),
    },
  })
  emit('saved')
}
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    icon="plus"
    :title="t('admin.applications.interviewing.title')"
    :action="t('admin.applications.interviewing.action')"
    :failure="t('admin.applications.interviewing.failure')"
    :run="save"
  >
    <div class="admin-pair">
      <AdminField
        v-model="form.day"
        type="date"
        required
        :label="t('admin.applications.interviewing.day')"
      />
      <AdminField
        v-model="form.time"
        type="time"
        required
        :label="t('admin.applications.interviewing.time')"
      />
      <AdminSelect
        v-model="form.format"
        :label="t('admin.applications.interviewing.format')"
        :options="INTERVIEW_FORMATS.map(format => ({ value: format, label: t(`admin.applications.interviewing.formats.${format}`) }))"
      />
      <AdminSelect
        v-if="sheet.people.length"
        v-model="form.person"
        :label="t('admin.applications.interviewing.with')"
        :none="t('admin.applications.interviewing.someone')"
        :options="sheet.people.map(({ id, name }) => ({ value: id, label: name }))"
      />
    </div>
    <AdminField
      v-model="form.note"
      :rows="2"
      :label="t('admin.applications.interviewing.note')"
      :hint="t('admin.applications.sheet.notesHint')"
      :limit="APPLICATION_BOUNDS.notes"
    />
    <label
      v-if="canChangeStatus"
      class="interview__status"
    >
      <input
        v-model="form.isStatusChanged"
        type="checkbox"
      >
      {{ t('admin.applications.interviewing.status') }}
    </label>
  </AdminConfirm>
</template>

<style lang="scss" scoped>
.interview__status {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 1.5rem;

  input {
    width: 1.125rem;
    height: 1.125rem;
    accent-color: var(--ui-primary);
  }
}
</style>
