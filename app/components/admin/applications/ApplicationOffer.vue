<script setup lang="ts">
import { APPLICATION_BOUNDS } from '#shared/admin/applicationRows'
import type { ApplicationSheet } from '#shared/admin/applicationRows'

// The offer of an application and his notes (Spec 28; mockup V2 board AdminCandidature). The text of an offer is foreign:
// it is only ever drawn as text.
const props = defineProps<{ sheet: ApplicationSheet }>()
const emit = defineEmits<{ edit: [] }>()
const words = useAdminDate()
const { t, day } = words
const isReading = ref(false)

const kind = computed(() => [t(`admin.applications.sheet.kinds.${props.sheet.kind}`), props.sheet.contract && t(`admin.applications.contract.${props.sheet.contract}`)].filter(Boolean).join(' · '))
const found = computed(() => {
  const { offerSource, createdAt } = props.sheet
  return t(`admin.applications.sheet.${offerSource ? 'foundOn' : 'added'}`, { source: offerSource ?? '', day: day(createdAt) })
})
const next = computed(() => {
  const { nextAction, nextActionAt } = props.sheet
  return nextAction ? datedActionText(nextAction, nextActionAt, day, 'admin.applications.sheet.action', words) : t('admin.applications.noAction')
})
</script>

<template>
  <AdminPanel
    icon="briefcase"
    :title="t('admin.applications.sheet.offer')"
  >
    <template #action>
      <button
        type="button"
        class="admin-link offer__edit"
        @click="emit('edit')"
      >
        {{ t('admin.modify') }}
      </button>
    </template>
    <dl class="admin-facts">
      <dt>{{ t('admin.applications.sheet.company') }}</dt>
      <dd>{{ [sheet.company, sheet.place].filter(Boolean).join(', ') }}</dd>
      <dt>{{ t('admin.applications.sheet.kind') }}</dt>
      <dd>{{ kind }}</dd>
      <template v-if="sheet.offerReference">
        <dt>{{ t('admin.applications.sheet.reference') }}</dt>
        <dd>{{ sheet.offerReference }}</dd>
      </template>
      <template v-if="sheet.offerUrl">
        <dt>{{ t('admin.applications.sheet.url') }}</dt>
        <dd>
          <a
            :href="sheet.offerUrl"
            target="_blank"
            rel="noopener noreferrer"
          >{{ sheet.offerUrl.replace(/^https?:\/\//i, '') }}</a>
        </dd>
      </template>
      <dt>{{ t('admin.applications.sheet.found') }}</dt>
      <dd>{{ found }}</dd>
      <template v-if="sheet.offerText">
        <dt>{{ t('admin.applications.sheet.text') }}</dt>
        <dd>
          {{ t('admin.applications.sheet.textKept', { count: sheet.offerText.length.toLocaleString('fr-FR') }, sheet.offerText.length) }} ·
          <button
            type="button"
            class="admin-link"
            @click="isReading = true"
          >
            {{ t('admin.applications.sheet.reread') }}
          </button>
        </dd>
      </template>
      <dt>{{ t('admin.applications.sheet.next') }}</dt>
      <dd>{{ next }}</dd>
    </dl>
    <AdminNotes
      :path="`applications/${sheet.id}`"
      :text="sheet.notes"
      :limit="APPLICATION_BOUNDS.notes"
    />
    <AdminDialog
      v-model:open="isReading"
      :title="t('admin.applications.sheet.text')"
    >
      <p
        class="offer__text"
        tabindex="0"
      >
        {{ sheet.offerText }}
      </p>
      <AdminButton
        :label="t('admin.close')"
        @click="isReading = false"
      />
    </AdminDialog>
  </AdminPanel>
</template>

<style lang="scss" scoped>
.admin .offer__edit {
  font-size: 0.8125rem;
  font-weight: 400;
}

.admin .offer__text {
  max-height: 60vh;
  margin: 0 0 1rem;
  overflow: auto;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
</style>
