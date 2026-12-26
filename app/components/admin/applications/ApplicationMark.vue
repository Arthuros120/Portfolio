<script setup lang="ts">
import { APPLICATION_BOUNDS } from '#shared/admin/applicationRows'
import type { ApplicationSheet, ApplicationStatus } from '#shared/admin/applicationRows'
import { APPLICATION_OUTCOMES, APPLICATION_STATUSES } from '#shared/admin/vocabulary'

// “Marquer…” (Spec 28, “Statuses”): any status, forwards or back, with what goes with it: how it ended, or how it left
// the first time, and what comes next.
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{
  /** The application: its sheet, or its line in the list. */
  sheet: Pick<ApplicationSheet, 'id' | 'sentAt'>
  /** The status chosen when the dialog opens. */
  proposed: ApplicationStatus
}>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

const status = ref<ApplicationStatus>('sent')
const form = reactive({ outcome: 'no-answer', via: 'form', sentOn: '', cv: '', action: '', actionDay: '' })
const isFirstSending = computed(() => status.value === 'sent' && !props.sheet.sentAt)
watch(open, (isOpen) => {
  if (!isOpen) return
  status.value = props.proposed
  Object.assign(form, { outcome: 'no-answer', via: 'form', sentOn: dayField(), cv: '' })
})
// Marking “sent” again keeps the date it left.
watch([open, status, () => form.sentOn], () => {
  const { action, day } = isFirstSending.value || status.value !== 'sent' ? proposedAction(status.value, form.sentOn, t) : { action: '', day: '' }
  Object.assign(form, { action, actionDay: day })
})

/** Saves the status and what goes with it. */
async function save() {
  const body: Record<string, unknown> = { status: status.value }
  if (status.value === 'closed') body.outcome = form.outcome
  else Object.assign(body, { nextAction: form.action, nextActionAt: momentOf(form.actionDay) })
  // Today is now; another day has no hour.
  if (isFirstSending.value) Object.assign(body, { sentVia: form.via, sentAt: form.sentOn === dayField() ? new Date().toISOString() : momentOf(form.sentOn), cvFile: form.cv || null })
  await request(`applications/${props.sheet.id}/status`, { method: 'POST', body })
  emit('saved')
}
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    icon="check"
    :title="t('admin.applications.mark.title')"
    :action="t('admin.applications.mark.action')"
    :failure="t('admin.applications.mark.failure')"
    :run="save"
  >
    <fieldset class="mark__statuses">
      <legend class="admin-hidden">
        {{ t('admin.applications.mark.status') }}
      </legend>
      <label
        v-for="name in APPLICATION_STATUSES"
        :key="name"
        class="mark__status"
      >
        <input
          v-model="status"
          type="radio"
          name="status"
          :value="name"
        >
        {{ t(`admin.applications.status.${name}`) }}
      </label>
    </fieldset>
    <ApplicationSendingFields
      v-if="isFirstSending"
      v-model:via="form.via"
      v-model:day="form.sentOn"
      v-model:cv="form.cv"
    />
    <AdminSelect
      v-if="status === 'closed'"
      v-model="form.outcome"
      :label="t('admin.applications.mark.outcome')"
      :options="APPLICATION_OUTCOMES.map(outcome => ({ value: outcome, label: t(`admin.applications.outcome.${outcome}`) }))"
    />
    <div
      v-else
      class="admin-pair"
    >
      <AdminField
        v-model="form.action"
        autocomplete="off"
        :label="t('admin.applications.editing.next')"
        :limit="APPLICATION_BOUNDS.nextAction"
      />
      <AdminField
        v-model="form.actionDay"
        type="date"
        :label="t('admin.applications.editing.nextDay')"
      />
    </div>
  </AdminConfirm>
</template>

<style lang="scss" scoped>
.mark__statuses {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.375rem;
  margin: 0 0 0.875rem;
  padding: 0;
  border: 0;
}

.mark__status {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.5rem;
  color: var(--ui-text-highlighted);
  cursor: pointer;

  &:has(:checked) {
    border-color: var(--ui-primary);
    background: var(--site-chip);
  }

  input {
    accent-color: var(--ui-primary);
  }
}
</style>
