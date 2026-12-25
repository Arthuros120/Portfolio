<script setup lang="ts">
import type { LetterBlock } from '#shared/admin/letterRows'
import { LANGUAGES, LETTER_PARTS } from '#shared/admin/vocabulary'

// The base paragraphs (Spec 26): under the letters, the default ones in French (board AdminLettres); on their own tab,
// all of them, in both languages.
const props = defineProps<{
  blocks: LetterBlock[]
  /** Only what a new letter in French starts from. */
  onlyDefaults?: boolean
}>()
const emit = defineEmits<{ changed: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

/** The default of each part in French; a part without one leads to a new paragraph. */
const defaults = computed(() => LETTER_PARTS.map((part): LetterBlockDraft =>
  props.blocks.find(block => block.language === 'fr' && block.part === part && block.isDefault) ?? { language: 'fr', part, isDefault: true }))
const byLanguage = computed(() => LANGUAGES.map(language => ({ language, blocks: props.blocks.filter(block => block.language === language) })))

const edited = shallowRef<LetterBlockDraft>({ language: 'fr', part: 'opening', isDefault: false })
const isEditing = ref(false)
/**
 * Opens the dialog of a paragraph.
 * @param block The paragraph, or the start of a new one.
 */
function edit(block: LetterBlockDraft = { language: 'fr', part: 'opening', isDefault: false }) {
  edited.value = block
  isEditing.value = true
}
defineExpose({ edit })

const removed = shallowRef<LetterBlock>()
const isRemoving = ref(false)
/**
 * Asks before a paragraph is deleted.
 * @param block The paragraph.
 */
function askRemoval(block: LetterBlock) {
  removed.value = block
  isRemoving.value = true
}

/** Deletes the paragraph. */
async function remove() {
  await request(`letter-blocks/${removed.value!.id}`, { method: 'DELETE' })
  emit('changed')
}
</script>

<template>
  <div class="blocks">
    <AdminPanel
      v-if="onlyDefaults"
      icon="type"
      :title="t('admin.letters.blocks.defaults')"
      :count="t('admin.letters.blocks.parts', { count: LETTER_PARTS.length }, LETTER_PARTS.length)"
    >
      <ul class="blocks__rows">
        <LetterBlockRow
          v-for="block in defaults"
          :key="block.part"
          :part="block.part"
          :text="block.text ?? t('admin.letters.blocks.noDefault')"
        >
          <AdminButton
            small
            :label="t('admin.letters.blocks.edit')"
            :aria-label="t('admin.letters.blocks.editOne', { name: t(`admin.letters.part.${block.part}`) })"
            @click="edit(block)"
          />
        </LetterBlockRow>
      </ul>
      <p class="blocks__note">
        {{ t('admin.letters.blocks.note') }}
      </p>
    </AdminPanel>
    <template v-else>
      <AdminPanel
        v-for="group in byLanguage"
        :key="group.language"
        icon="type"
        :title="t(`admin.letters.blocks.in.${group.language}`)"
        :count="group.blocks.length"
      >
        <ul class="blocks__rows">
          <LetterBlockRow
            v-for="block in group.blocks"
            :key="block.id"
            :part="block.part"
            :label="block.label"
            :text="block.text"
          >
            <AdminChip
              v-if="block.isDefault"
              :label="t('admin.letters.blocks.isDefault')"
            />
            <AdminButton
              small
              :label="t('admin.letters.blocks.edit')"
              :aria-label="t('admin.letters.blocks.editOne', { name: block.label })"
              @click="edit(block)"
            />
            <AdminButton
              small
              icon="trash-2"
              :aria-label="t('admin.letters.blocks.remove', { name: block.label })"
              @click="askRemoval(block)"
            />
          </LetterBlockRow>
        </ul>
        <p
          v-if="!group.blocks.length"
          class="blocks__note"
        >
          {{ t('admin.letters.blocks.none') }}
        </p>
      </AdminPanel>
    </template>
    <LetterBlockEdit
      v-model:open="isEditing"
      :block="edited"
      @saved="emit('changed')"
    />
    <AdminConfirm
      v-model:open="isRemoving"
      icon="trash-2"
      :title="t('admin.letters.blockRemoving.title')"
      :action="t('admin.letters.blockRemoving.action')"
      :failure="t('admin.letters.blockRemoving.failure')"
      :run="remove"
    >
      <p>{{ t('admin.letters.blockRemoving.text', { name: removed?.label ?? '' }) }}</p>
    </AdminConfirm>
  </div>
</template>

<style lang="scss" scoped>
.blocks {
  display: grid;
  gap: 0.75rem;
}

.blocks__rows {
  margin: 0;
  padding: 0;
  list-style: none;
}

.admin .blocks__note {
  margin: 0.625rem 0 0;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}
</style>
