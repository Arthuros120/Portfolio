<script setup lang="ts">
import type { LetterFact } from '#shared/admin/letterRows'

// The facts of his path he can put in a letter, each with the content file it is read from (Spec 26).
const props = defineProps<{
  facts: LetterFact[]
  /** Puts a text at the cursor; false when there is no room. */
  insert: (text: string) => boolean
}>()
const { t } = useI18n()

/** How many are shown at first: those he puts forward (board AdminLettre). */
const FIRST = 4
const areAllShown = ref(false)
const shown = computed(() => areAllShown.value ? props.facts : props.facts.slice(0, FIRST))
const notice = ref<'inserted' | 'full' | ''>('')

/**
 * Puts a fact in the letter.
 * @param fact The fact.
 */
function put(fact: LetterFact) {
  notice.value = props.insert(fact.text) ? 'inserted' : 'full'
}
</script>

<template>
  <AdminPanel
    icon="info"
    :title="t('admin.letters.facts.title')"
  >
    <ul class="facts">
      <li
        v-for="fact in shown"
        :key="fact.text"
        class="facts__row"
      >
        <span class="facts__text">{{ fact.text }}</span>
        <span class="facts__file">{{ fact.file }}</span>
        <AdminButton
          small
          :label="t('admin.letters.facts.insert')"
          :aria-label="t('admin.letters.facts.insertOne', { fact: fact.text })"
          @click="put(fact)"
        />
      </li>
    </ul>
    <p
      role="status"
      :class="notice === 'full' ? 'facts__full' : 'admin-hidden'"
    >
      {{ notice && t(`admin.letters.facts.${notice}`) }}
    </p>
    <AdminButton
      v-if="facts.length > FIRST"
      small
      class="facts__more"
      :aria-expanded="areAllShown"
      :label="areAllShown ? t('admin.letters.facts.fewer') : t('admin.letters.facts.more', { count: facts.length - FIRST }, facts.length - FIRST)"
      @click="areAllShown = !areAllShown"
    />
    <p class="facts__note">
      {{ t('admin.letters.facts.note') }}
    </p>
  </AdminPanel>
</template>

<style lang="scss" scoped>
.admin .facts {
  margin: 0;
  padding: 0;
  list-style: none;
}

.facts__row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 3.25rem;
  padding: 0.375rem 0;
  border-top: 1px solid var(--ui-border);
  font-size: 0.875rem;

  // Its text takes a line of its own where the file and the button leave it too little.
  @media (width <= 23.4rem) {
    flex-wrap: wrap;
  }
}

.facts__text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;

  @media (width <= 23.4rem) {
    flex-basis: 100%;
  }
}

.facts__file {
  flex: none;
  padding: 0 0.3125rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.25rem;
  background: var(--ui-bg);
  color: var(--ui-text-muted);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  line-height: 1rem;
}

.facts__more {
  margin-top: 0.625rem;
}

.admin .facts__full {
  margin: 0.625rem 0 0;
  color: var(--admin-warning);
  font-size: 0.84375rem;
}

.admin .facts__note {
  margin: 0.625rem 0 0;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}
</style>
