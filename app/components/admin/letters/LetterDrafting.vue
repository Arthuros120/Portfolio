<script setup lang="ts">
import { DAILY_DRAFT_CAP, OFFER_BOUND } from '#shared/admin/letterDrafting'
import type { DraftRefusal, LetterDrafting } from '#shared/admin/letterDrafting'

// Asks the language model for a first draft, and says what leaves for it (Spec 26; mockup V2 board AdminLettreIA).
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{
  drafting: LetterDrafting
  /** The name of the person the letter is for; empty without one. */
  person: string
  /** Whether the letter already has a motivation, which the draft replaces. */
  isWritten: boolean
  /** Writes the draft from the offer; it throws when there is none. */
  run: (offer: string) => Promise<void>
}>()
const { t } = useI18n()

const offer = ref(props.drafting.offer)
const today = ref(props.drafting.today)
const refusal = ref<DraftRefusal>('failed')
const sent = ['offer', 'job', 'path'] as const
const kept = computed(() => [props.person ? t('admin.letters.drafting.never.person', { person: props.person }) : t('admin.letters.drafting.never.nobody'), t('admin.letters.drafting.never.notes'), t('admin.letters.drafting.never.others')])

/** Asks for the draft, and keeps why there is none. */
async function draft() {
  try {
    await props.run(offer.value)
  }
  catch (error) {
    refusal.value = (error as { data?: { data?: { refusal?: DraftRefusal } } }).data?.data?.refusal ?? 'failed'
    // A draft that failed counts too: it may be billed.
    if (refusal.value === 'failed') today.value = Math.min(today.value + 1, DAILY_DRAFT_CAP)
    throw error
  }
}
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    wide
    held
    icon="sparkles"
    :title="t('admin.letters.drafting.title')"
    :action="t('admin.letters.drafting.action')"
    :failure="t(`admin.letters.drafting.refusal.${refusal}`)"
    :waiting="t('admin.letters.drafting.waiting')"
    :run="draft"
  >
    <AdminField
      v-model="offer"
      required
      :rows="5"
      :label="t('admin.letters.drafting.offer')"
      :limit="OFFER_BOUND"
      always-counted
    />
    <div class="drafting__lists">
      <div>
        <h3>{{ t('admin.letters.drafting.sent.title') }}</h3>
        <ul>
          <li
            v-for="line in sent"
            :key="line"
          >
            {{ t(`admin.letters.drafting.sent.${line}`) }}
          </li>
        </ul>
      </div>
      <div>
        <h3>{{ t('admin.letters.drafting.never.title') }}</h3>
        <ul>
          <li
            v-for="line in kept"
            :key="line"
          >
            {{ line }}
          </li>
        </ul>
      </div>
    </div>
    <p class="admin-banner drafting__note">
      <AdminIcon name="info" />
      <span>{{ t('admin.letters.drafting.note') }} <b v-if="isWritten">{{ t('admin.letters.drafting.replaces') }}</b></span>
    </p>
    <p class="drafting__cost">
      {{ t('admin.letters.drafting.cost') }} · {{ t('admin.letters.drafting.today', { count: today, cap: DAILY_DRAFT_CAP }, today) }}
    </p>
  </AdminConfirm>
</template>

<style lang="scss" scoped>
.drafting__lists {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  @media (width <= 43.75rem) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.admin-dialog .drafting__lists h3 {
  margin: 0 0 0.375rem;
  color: var(--ui-text-highlighted);
  font-weight: 700;
  font-family: inherit;
  font-size: 0.8125rem;
}

.admin-dialog .drafting__lists ul {
  margin: 0;
  padding-left: 1.125rem;
  font-size: 0.84375rem;
  line-height: 1.5;
  list-style: disc;
}

.admin-dialog .drafting__note {
  margin: 0.875rem 0 0;
}

.admin-dialog .drafting__cost {
  margin: 0.75rem 0 0;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}
</style>
