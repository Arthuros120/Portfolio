<script setup lang="ts">
import { APPLICATION_BOUNDS } from '#shared/admin/applicationRows'
import { CONTRACTS } from '#shared/admin/vocabulary'

// “Nouvelle candidature” (Spec 28, “Adding”): a dialog that opens from the dashboard and from the list. Two fields are
// enough, in one column with their names above them; what can wait is folded under “Ajouter des détails”.
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ added: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

/** The places he finds offers at, proposed under the field. */
const SOURCES = ['linkedin', 'jungle', 'company', 'word'] as const

/**
 * Empties the fields.
 * @returns The value of each field.
 */
const emptyValues = () => ({ jobTitle: '', company: '', offerUrl: '', place: '', contract: '', offerSource: '' })
const form = ref(emptyValues())
const isAddingAnother = ref(false)
const added = ref('')
const first = useTemplateRef('first')
watch(open, (isOpen) => {
  if (!isOpen) return
  form.value = emptyValues()
  added.value = ''
})

/** Creates the application, then opens it, or empties the fields for the next one. */
async function add() {
  const { contract, ...texts } = form.value
  const { id } = await request<{ id: string }>('applications', { method: 'POST', body: { ...texts, contract: contract || null } })
  emit('added')
  if (!isAddingAnother.value) {
    open.value = false
    await navigateTo(`/admin/candidatures/${id}`)
    return
  }
  added.value = t('admin.applications.added', { job: form.value.jobTitle })
  form.value = emptyValues()
  first.value?.$el.querySelector('input')?.focus()
}
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    kept
    icon="plus"
    :title="t('admin.applications.new')"
    :action="t('admin.applications.adding.action')"
    :failure="t('admin.applications.adding.failure')"
    :run="add"
  >
    <p class="new__intro">
      {{ t('admin.applications.adding.intro') }}
    </p>
    <AdminField
      ref="first"
      v-model="form.jobTitle"
      required
      autocomplete="off"
      :label="t('admin.applications.column.job')"
      :limit="APPLICATION_BOUNDS.jobTitle"
    />
    <AdminField
      v-model="form.company"
      required
      autocomplete="off"
      :label="t('admin.applications.field.company')"
      :limit="APPLICATION_BOUNDS.company"
    />
    <AdminField
      v-model="form.offerUrl"
      optional
      type="url"
      autocomplete="off"
      :pattern="WEB_ADDRESS"
      :title="t('admin.applications.field.offerUrlHelp')"
      :label="t('admin.applications.field.offerUrl')"
      :hint="t('admin.applications.adding.urlHint')"
      :limit="APPLICATION_BOUNDS.offerUrl"
    />
    <details class="new__more">
      <summary>
        <AdminIcon name="chevron-down" />
        <span>{{ t('admin.applications.adding.more') }}</span>
        <small>{{ t('admin.applications.adding.moreWhat') }}</small>
      </summary>
      <div class="new__details">
        <AdminField
          v-model="form.place"
          optional
          autocomplete="off"
          :label="t('admin.applications.adding.place')"
          :limit="APPLICATION_BOUNDS.place"
        />
        <AdminField
          v-slot="{ id }"
          group
          optional
          :label="t('admin.applications.editing.contract')"
        >
          <div
            :id="id"
            class="new__choices"
            role="group"
            :aria-label="t('admin.applications.editing.contract')"
          >
            <button
              v-for="contract in CONTRACTS"
              :key="contract"
              type="button"
              class="new__choice"
              :aria-pressed="form.contract === contract"
              @click="form.contract = form.contract === contract ? '' : contract"
            >
              {{ t(`admin.applications.editing.contracts.${contract}`) }}
            </button>
          </div>
        </AdminField>
        <AdminField
          v-model="form.offerSource"
          optional
          autocomplete="off"
          :label="t('admin.applications.adding.source')"
          :limit="APPLICATION_BOUNDS.offerSource"
        />
        <div
          class="new__sources"
          role="group"
          :aria-label="t('admin.applications.adding.sources')"
        >
          <button
            v-for="source in SOURCES"
            :key="source"
            type="button"
            class="new__source"
            @click="form.offerSource = t(`admin.applications.adding.sourceNames.${source}`)"
          >
            {{ t(`admin.applications.adding.sourceNames.${source}`) }}
          </button>
        </div>
      </div>
    </details>
    <label class="new__again">
      <input
        v-model="isAddingAnother"
        type="checkbox"
      >
      {{ t('admin.applications.adding.again') }}
    </label>
    <p
      class="new__added"
      role="status"
    >
      {{ added }}
    </p>
  </AdminConfirm>
</template>

<style lang="scss" scoped src="./ApplicationNew.scss" />
