<script setup lang="ts">
import { APPLICATION_BOUNDS } from '#shared/admin/applicationRows'
import type { ApplicationSheet } from '#shared/admin/applicationRows'
import { APPLICATION_KINDS, CONTRACTS } from '#shared/admin/vocabulary'

// “Modifier”: what he typed about the job and the offer, the next action, and how it left when a date or a CV is wrong.
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ sheet: ApplicationSheet }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

/**
 * Fills the fields with what is saved.
 * @returns The value of each field.
 */
function savedValues() {
  const { sheet } = props
  return {
    jobTitle: sheet.jobTitle, company: sheet.company, place: sheet.place ?? '', contract: sheet.contract ?? '', kind: sheet.kind as string,
    offerReference: sheet.offerReference ?? '', offerUrl: sheet.offerUrl ?? '', offerSource: sheet.offerSource ?? '', offerText: sheet.offerText ?? '',
    nextAction: sheet.nextAction ?? '', nextDay: sheet.nextActionAt ? dayField(sheet.nextActionAt) : '', nextTime: sheet.nextActionAt ? timeField(sheet.nextActionAt) : '',
    via: sheet.sentVia ?? '', sentOn: sheet.sentAt ? dayField(sheet.sentAt) : '', cv: sheet.cvFile as string ?? '',
  }
}
const form = ref(savedValues())
watch(open, isOpen => isOpen && (form.value = savedValues()))

/** Saves the fields. */
async function save() {
  const { nextDay, nextTime, via, sentOn, cv, contract, ...texts } = form.value
  const { sentAt } = props.sheet
  await request(`applications/${props.sheet.id}`, {
    method: 'PATCH',
    body: {
      ...texts, contract: contract || null, nextActionAt: momentOf(nextDay, nextTime),
      ...(sentAt && { sentVia: via || null, cvFile: cv || null }),
      // The hour it left is known only for the day it was saved with.
      ...(sentAt && sentOn !== dayField(sentAt) && { sentAt: momentOf(sentOn) }),
    },
  })
  emit('saved')
}
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    icon="check"
    :title="t('admin.applications.editing.title')"
    :action="t('admin.applications.editing.action')"
    :failure="t('admin.applications.editing.failure')"
    :run="save"
  >
    <AdminField
      v-model="form.jobTitle"
      required
      autocomplete="off"
      :label="t('admin.applications.column.job')"
      :limit="APPLICATION_BOUNDS.jobTitle"
    />
    <div class="admin-pair">
      <AdminField
        v-model="form.company"
        required
        autocomplete="off"
        :label="t('admin.applications.field.company')"
        :limit="APPLICATION_BOUNDS.company"
      />
      <AdminField
        v-model="form.place"
        autocomplete="off"
        :placeholder="t('admin.applications.editing.placeHint')"
        :label="t('admin.applications.editing.place')"
        :limit="APPLICATION_BOUNDS.place"
      />
      <AdminSelect
        v-model="form.kind"
        :label="t('admin.applications.sheet.kind')"
        :options="APPLICATION_KINDS.map(kind => ({ value: kind, label: t(`admin.applications.sheet.kinds.${kind}`) }))"
      />
      <AdminSelect
        v-model="form.contract"
        :label="t('admin.applications.editing.contract')"
        :none="t('admin.applications.editing.none')"
        :options="CONTRACTS.map(contract => ({ value: contract, label: t(`admin.applications.editing.contracts.${contract}`) }))"
      />
      <AdminField
        v-model="form.offerReference"
        autocomplete="off"
        :label="t('admin.applications.editing.reference')"
        :limit="APPLICATION_BOUNDS.offerReference"
      />
      <AdminField
        v-model="form.offerSource"
        autocomplete="off"
        :label="t('admin.applications.field.offerSource')"
        :limit="APPLICATION_BOUNDS.offerSource"
      />
    </div>
    <AdminField
      v-model="form.offerUrl"
      type="url"
      autocomplete="off"
      :pattern="WEB_ADDRESS"
      :title="t('admin.applications.field.offerUrlHelp')"
      :label="t('admin.applications.field.offerUrl')"
      :limit="APPLICATION_BOUNDS.offerUrl"
    />
    <AdminField
      v-model="form.offerText"
      :rows="4"
      :label="t('admin.applications.sheet.text')"
      :limit="APPLICATION_BOUNDS.offerText"
    />
    <AdminField
      v-model="form.nextAction"
      autocomplete="off"
      :label="t('admin.applications.editing.next')"
      :limit="APPLICATION_BOUNDS.nextAction"
    />
    <div class="admin-pair">
      <AdminField
        v-model="form.nextDay"
        type="date"
        :label="t('admin.applications.editing.nextDay')"
      />
      <AdminField
        v-model="form.nextTime"
        type="time"
        :label="t('admin.applications.editing.nextTime')"
      />
    </div>
    <ApplicationSendingFields
      v-if="sheet.sentAt"
      v-model:via="form.via"
      v-model:day="form.sentOn"
      v-model:cv="form.cv"
    />
  </AdminConfirm>
</template>
