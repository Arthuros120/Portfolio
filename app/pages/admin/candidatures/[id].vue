<script setup lang="ts">
import type { ApplicationSheet, ApplicationStatus } from '#shared/admin/applicationRows'
import type { TrailLine } from '~/utils/adminApplicationSheet'

// Everything about one application (Spec 28; mockup V2 boards AdminCandidature and AdminCandidatureMobile).
const { id } = defineProps<{ id: string }>()
const words = useAdminDate()
const { t } = words
const { request } = useAdminArea()
const isPhone = useIsPhone()
const { data: sheet, state, isUnknown, load } = useAdminData<ApplicationSheet>(() => `applications/${encodeURIComponent(id)}`)
const lines = computed(() => sheet.value ? trailLines(sheet.value, new Date(), words) : [])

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
 * Opens “Marquer…”.
 * @param status The status chosen first.
 */
function mark(status: ApplicationStatus) {
  proposed.value = status
  isMarking.value = true
}

/**
 * Opens what the top of the trail proposes.
 * @param proposal The proposal.
 */
function answer(proposal: NonNullable<TrailLine['proposal']>) {
  if (proposal === 'closing') {
    mark('closed')
    return
  }
  noted.value = dayField()
  isNoting.value = true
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
        look="primary"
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
      <AdminButton
        icon="check"
        :small="isPhone"
        :label="t('admin.applications.sheet.mark')"
        @click="mark(sheet.status)"
      />
      <AdminButton
        icon="plus"
        :small="isPhone"
        :label="t('admin.applications.sheet.interview')"
        @click="isInterviewing = true"
      />
      <AdminButton
        icon="trash-2"
        :small="isPhone"
        :label="t('admin.applications.sheet.remove')"
        @click="isRemoving = true"
      />
    </template>
    <template #lead>
      <NuxtLink to="/admin/candidatures">{{ t('admin.menu.applications') }}</NuxtLink>
      <template v-if="sheet">
        / {{ t('admin.applications.sheet.crumb', { job: sheet.jobTitle, company: sheet.company }) }}
        &nbsp;<AdminChip
          :look="STATUS_LOOKS[sheet.status]"
          :label="t(`admin.applications.status.${sheet.status}`)"
        />
      </template>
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
      <div class="admin-columns">
        <div class="sheet__column">
          <ApplicationOffer
            :sheet="sheet"
            @edit="isEditing = true"
          />
          <ApplicationSending
            :sheet="sheet"
            @people="isPeopling = true"
          />
        </div>
        <ApplicationTrail
          :lines="lines"
          @propose="answer"
        />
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

.admin .sheet__text {
  margin-bottom: 0.875rem;
}
</style>
