<script setup lang="ts">
// The notes of a sheet, which save themselves (mockup V2 boards AdminCandidature and AdminContact).
const props = defineProps<{
  /** The route of what they belong to, after `/api/admin/`. */
  path: string
  /** What is saved. */
  text: string | null
  limit: number
}>()
const { t } = useI18n()
const { request } = useAdminArea()

/** How long he stops typing before the notes are saved, in milliseconds. */
const PAUSE = 800
const notes = ref(props.text ?? '')
const settled = useSettled(notes, PAUSE)
let savedNotes = notes.value
const state = ref<'saved' | 'failed' | ''>('')

/** Saves the notes when they changed; a failure is said under the field, which keeps its text. */
async function save() {
  const sent = notes.value
  if (sent === savedNotes) return
  try {
    await request(props.path, { method: 'PATCH', body: { notes: sent } })
    savedNotes = sent
    state.value = 'saved'
  }
  catch {
    state.value = 'failed'
  }
}
watch(settled, save)
// Leaving the screen right after a word must not lose it.
onBeforeUnmount(save)
</script>

<template>
  <AdminField
    v-model="notes"
    class="notes"
    :rows="2"
    :label="t('admin.notes.label')"
    :hint="t('admin.notes.hint')"
    :limit="limit"
    :error="state === 'failed' ? t('admin.failed.save') : undefined"
    retryable
    @retry="save"
  />
  <span
    class="admin-hidden"
    role="status"
  >{{ state === 'saved' ? t('admin.notes.saved') : '' }}</span>
</template>

<style lang="scss" scoped>
.notes {
  margin: 0.875rem 0 0;
}
</style>
