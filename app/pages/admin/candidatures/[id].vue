<script setup lang="ts">
import type { ApplicationSheet, ApplicationStatus } from '#shared/admin/applicationRows'
import type { SheetAct } from '~/utils/adminApplicationNext'

// Everything about one application (Spec 28; mockup V2 boards AdminCandidature and AdminCandidatureMobile), in the order
// he needs it: where it stands (the crossing), the one thing to do next with the only primary button of the screen, then
// what happened and what it holds. What is done seldom stands behind “Autres actions”.
const { id } = defineProps<{ id: string }>()
const words = useAdminDate()
const { t } = words
const { request } = useAdminArea()
const { show } = useAdminToast()
const { data: sheet, state, isUnknown, load } = useAdminData<ApplicationSheet>(() => `applications/${encodeURIComponent(id)}`)
const { mark: markNow } = useStatusMark(() => load())
const lines = computed(() => sheet.value ? trailLines(sheet.value, words) : [])
const next = computed(() => sheet.value && nextStep(sheet.value, new Date(), words))
const position = computed(() => sheet.value ? [sheet.value.company, sheet.value.place, sheet.value.contract && t(`admin.applications.contract.${sheet.value.contract}`)].filter(Boolean).join(', ') : '')
/** What is done seldom: behind “Autres actions”, the deletion last. */
type Other = 'edit' | 'people' | 'interview' | 'remove'
const others = computed<{ name: Other, label: string, icon: string, isDanger?: boolean }[]>(() => [
  { name: 'edit', label: t('admin.applications.sheet.edit'), icon: 'pen-line' },
  { name: 'people', label: t('admin.applications.sheet.choosePeople'), icon: 'users' },
  { name: 'interview', label: t('admin.applications.sheet.addInterview'), icon: 'clock' },
  { name: 'remove', label: t('admin.applications.sheet.remove'), icon: 'trash-2', isDanger: true },
])

const composer = composerPath(id)
const { isOpening, hasOpeningFailed, openLetter } = useLetterOpening(() => sheet.value && { id, letterId: sheet.value.letter?.id })
defineShortcuts({ e: () => void navigateTo(composer), l: () => void openLetter() })

const isMarking = ref(false)
const isInterviewing = ref(false)
const isEditing = ref(false)
const isPeopling = ref(false)
const isRemoving = ref(false)
const isNoting = ref(false)
const proposed = ref<ApplicationStatus>('sent')
const noted = ref('')

/**
 * Marks a status. At once, with “Annuler”, when the status says it all; “Marquer…” opens for what must be told with
 * it: how it ended, or how it left the first time.
 * @param status The status chosen.
 */
async function mark(status: ApplicationStatus) {
  if (status === 'closed' || (status === 'sent' && !sheet.value?.sentAt)) {
    proposed.value = status
    isMarking.value = true
    return
  }
  // What “Marquer…” would propose for this status.
  const { action, day } = proposedAction(status, '', t)
  try {
    await markNow(id, { status, nextAction: action, nextActionAt: momentOf(day) })
  }
  catch (error) {
    if (!(error instanceof PasskeyDismissed)) show({ text: t('admin.applications.mark.failure'), hasFailed: true })
  }
}

/**
 * Starts what a button of the card of the next thing to do stands for; the composer is a link, not started here.
 * @param act What it starts.
 */
function start(act: SheetAct) {
  if (act === 'letter') void openLetter()
  else if (act === 'interview') isInterviewing.value = true
  else if (act === 'note') {
    noted.value = dayField()
    isNoting.value = true
  }
  else if (act !== 'compose') void mark(act.slice('mark:'.length) as ApplicationStatus)
}

/**
 * Opens what was chosen among the other actions.
 * @param name The action.
 */
function open(name: Other) {
  const dialogs = { edit: isEditing, people: isPeopling, interview: isInterviewing, remove: isRemoving }
  dialogs[name].value = true
}

/** Notes a follow-up he sent himself, with the next one a week later, or none after the last. */
async function noteFollowUp() {
  const isLast = followUpsOf(sheet.value!).followUps + 1 >= 2
  await request(`applications/${id}/events`, {
    method: 'POST',
    body: {
      type: 'follow-up',
      happensAt: noted.value === dayField() ? new Date().toISOString() : momentOf(noted.value),
      nextAction: isLast ? null : t('admin.applications.mark.lastFollowUp'),
      nextActionAt: isLast ? null : momentOf(addDays(noted.value, 7)),
    },
  })
  await load()
}

/** Deletes the application, then goes back to the list. */
async function remove() {
  await request(`applications/${id}`, { method: 'DELETE' })
  await navigateTo('/admin/candidatures')
}
</script>

<template>
  <AdminUnknown v-if="isUnknown" />
  <AdminPage
    v-else
    is-sheet
    :title="sheet?.jobTitle ?? t('admin.applications.sheet.title')"
    :what="t('admin.applications.sheet.what')"
    :state="state"
    @retry="load"
  >
    <template
      v-if="sheet"
      #actions
    >
      <AdminButton
        icon="mail"
        shortcut="E"
        :to="composer"
        :label="t('admin.write')"
      />
      <AdminButton
        icon="pen-line"
        shortcut="L"
        :pending="isOpening"
        :label="t('admin.applications.sheet.letter')"
        @click="openLetter"
      />
      <AdminMore
        :label="t('admin.applications.sheet.more')"
        :items="others"
        @choose="open"
      />
    </template>
    <template #lead>
      <NuxtLink to="/admin/candidatures">{{ t('admin.menu.applications') }}</NuxtLink>
      <template v-if="sheet">
        / <b>{{ position }}</b>
      </template>
    </template>
    <template
      v-if="sheet"
      #wave
    >
      <ApplicationCrossing
        :status="sheet.status"
        @mark="mark"
      />
    </template>
    <template #skeleton>
      <div class="admin-columns">
        <AdminSkeleton
          v-for="panel in 2"
          :key="panel"
          :rows="5"
          :toolbar="false"
        />
      </div>
    </template>
    <template v-if="sheet">
      <AdminMessage
        v-if="hasOpeningFailed"
        :text="t('admin.letters.choosing.failure')"
      />
      <AdminFirst
        v-if="next"
        class="sheet__next"
        :title="next.title"
        :label="t('admin.applications.todo.label')"
        :calm="next.isCalm"
      >
        <span :class="{ first__late: next.isLate }">{{ next.why }}</span>
        <template #actions>
          <AdminButton
            v-if="next.other"
            :label="next.other.label"
            @click="start(next.other.act)"
          />
          <!-- What leads to the composer is a link, so that it opens in a tab as any other. -->
          <AdminButton
            v-if="next.primary.act === 'compose'"
            look="primary"
            :icon="next.primary.icon"
            :to="composer"
            :label="next.primary.label"
          />
          <AdminButton
            v-else
            :look="next.isCalm ? 'outline' : 'primary'"
            :icon="next.primary.icon"
            :label="next.primary.label"
            @click="start(next.primary.act)"
          />
        </template>
      </AdminFirst>
      <div class="admin-columns">
        <ApplicationTrail :lines="lines" />
        <div class="sheet__column">
          <ApplicationSending
            :sheet="sheet"
            @people="isPeopling = true"
          />
          <ApplicationOffer
            :sheet="sheet"
            @edit="isEditing = true"
          />
        </div>
      </div>
      <ApplicationMark
        v-model:open="isMarking"
        :sheet="sheet"
        :proposed="proposed"
        @saved="load"
      />
      <ApplicationInterview
        v-model:open="isInterviewing"
        :sheet="sheet"
        @saved="load"
      />
      <ApplicationEdit
        v-model:open="isEditing"
        :sheet="sheet"
        @saved="load"
      />
      <ApplicationPeople
        v-model:open="isPeopling"
        :sheet="sheet"
        @saved="load"
      />
      <AdminConfirm
        v-model:open="isNoting"
        icon="check"
        :title="t('admin.applications.noting.title')"
        :action="t('admin.applications.noting.action')"
        :failure="t('admin.applications.noting.failure')"
        :run="noteFollowUp"
      >
        <p class="sheet__text">
          {{ t('admin.applications.noting.text') }}
        </p>
        <AdminField
          v-model="noted"
          type="date"
          required
          :max="dayField()"
          :label="t('admin.applications.noting.day')"
        />
      </AdminConfirm>
      <AdminConfirm
        v-model:open="isRemoving"
        icon="trash-2"
        :title="t('admin.applications.removing.title')"
        :action="t('admin.applications.removing.action')"
        :failure="t('admin.applications.removing.failure')"
        :run="remove"
      >
        <p>{{ t('admin.applications.removing.text', { job: sheet.jobTitle, company: sheet.company }) }}</p>
      </AdminConfirm>
    </template>
  </AdminPage>
</template>

<style lang="scss" scoped>
.sheet__column {
  display: grid;
  gap: 0.75rem;
  align-content: start;
}

.sheet__next {
  margin-bottom: 1rem;
}

.admin .sheet__text {
  margin-bottom: 0.875rem;
}
</style>
