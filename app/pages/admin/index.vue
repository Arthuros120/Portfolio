<script setup lang="ts">
import type { Dashboard } from '#shared/admin/dashboard'
import { DAILY_MAIL_CAP } from '#shared/admin/mails'
import { APPLICATION_STATUSES } from '#shared/admin/vocabulary'

// What the applications ask for today (Spec 28; mockup V2 boards AdminTableau, AdminSombre and AdminMobile). “Relancer”
// opens the composer when the application left from here, and otherwise the application, where he notes the follow-up he sent.
const words = useAdminDate()
const { t, long } = words
const isPhone = useIsPhone()
const { data: dashboard, state, load } = useAdminData<Dashboard>('dashboard')
const now = new Date()
const leaving = computed(() => dashboard.value ? leavingText(dashboard.value.leaving, t) : '')

const isAdding = ref(false)

/** Opens “Nouvelle candidature”. */
function create() {
  isAdding.value = true
}
defineShortcuts({ c: create })
</script>

<template>
  <AdminPage
    :title="t('admin.menu.dashboard')"
    :what="t('admin.dashboard.what')"
    :state="state"
    @retry="load"
  >
    <template
      v-if="!isPhone"
      #actions
    >
      <AdminButton
        look="primary"
        icon="plus"
        :label="t('admin.applications.new')"
        shortcut="C"
        @click="create"
      />
    </template>
    <template
      v-if="!isPhone"
      #lead
    >
      {{ long(now.toISOString()) }}
    </template>
    <template #skeleton>
      <div class="admin-columns">
        <AdminSkeleton
          v-for="panel in 2"
          :key="panel"
          :rows="3"
          :toolbar="false"
        />
      </div>
    </template>
    <template v-if="dashboard">
      <div class="admin-columns">
        <AdminPanel
          icon="clock"
          :title="t('admin.dashboard.followUps.title')"
          :count="dashboard.followUps.total"
        >
          <ul class="dashboard__rows">
            <AdminRow
              v-for="row in dashboard.followUps.rows"
              :key="row.id"
              :title="`${row.jobTitle} · ${row.company}`"
              :text="waitingText(row, words)"
            >
              <AdminButton
                small
                icon="send"
                :to="!row.isClosing && row.contact && isFollowedUpHere(row) ? composerPath(row.id) : `/admin/candidatures/${row.id}`"
                :label="t(`admin.dashboard.followUps.${row.isClosing ? 'close' : 'action'}`)"
                :aria-label="`${t(`admin.dashboard.followUps.${row.isClosing ? 'close' : 'action'}`)} : ${row.jobTitle}, ${row.company}`"
              />
            </AdminRow>
          </ul>
          <p
            v-if="!dashboard.followUps.total"
            class="dashboard__note"
          >
            {{ t('admin.dashboard.followUps.none') }}
          </p>
          <NuxtLink
            v-else-if="dashboard.followUps.total > dashboard.followUps.rows.length"
            class="dashboard__more"
            to="/admin/candidatures?statut=sent"
          >
            {{ t('admin.dashboard.followUps.all') }}
          </NuxtLink>
        </AdminPanel>
        <AdminPanel
          icon="mail"
          :title="t('admin.dashboard.answers.title')"
          :count="dashboard.answers.total"
        >
          <ul class="dashboard__rows">
            <AdminRow
              v-for="row in dashboard.answers.rows"
              :key="row.id"
              :title="`${row.jobTitle} · ${row.company}`"
              :text="answerText(row, now, words)"
            >
              <AdminButton
                small
                icon="chevron-right"
                :to="`/admin/candidatures/${row.id}`"
                :label="t('admin.open')"
                :aria-label="`${t('admin.open')} : ${row.jobTitle}, ${row.company}`"
              />
            </AdminRow>
          </ul>
          <NuxtLink
            v-if="dashboard.answers.total > dashboard.answers.rows.length"
            class="dashboard__more"
            to="/admin/candidatures"
          >
            {{ t('admin.dashboard.answers.all') }}
          </NuxtLink>
          <p class="dashboard__note">
            {{ dashboard.answers.total ? t('admin.dashboard.answers.note') : `${t('admin.dashboard.answers.none')} ${t('admin.dashboard.answers.note')}` }}
          </p>
        </AdminPanel>
      </div>
      <nav
        class="dashboard__tiles"
        :aria-label="t('admin.applications.filters')"
      >
        <NuxtLink
          v-for="status in APPLICATION_STATUSES"
          :key="status"
          class="dashboard__tile"
          :to="`/admin/candidatures?statut=${status}`"
        >
          <b>{{ dashboard.counts[status] }}</b>
          <span>{{ t(`admin.applications.filter.${status}`) }}</span>
        </NuxtLink>
      </nav>
      <div class="dashboard__states">
        <AdminPanel
          icon="send"
          :title="t('admin.dashboard.mails.title')"
          :count="t('admin.dashboard.mails.count', { sent: dashboard.mailsToday, cap: DAILY_MAIL_CAP })"
        >
          <span class="dashboard__bar"><i :style="{ width: `${Math.min(100, dashboard.mailsToday / DAILY_MAIL_CAP * 100)}%` }" /></span>
          <p class="dashboard__note">
            {{ t('admin.dashboard.mails.note', { cap: DAILY_MAIL_CAP }) }}
          </p>
        </AdminPanel>
        <AdminPanel
          icon="file-text"
          :title="t('admin.menu.cvs')"
        >
          <!-- A field left to complete blocks the build (Spec 23): the running version cannot have any. -->
          <p class="admin-check">
            <AdminIcon :name="dashboard.cvs.builtOn ? 'check' : 'info'" />
            <span>{{ dashboard.cvs.builtOn ? t('admin.dashboard.cvs.printed', { count: dashboard.cvs.files, day: words.day(dashboard.cvs.builtOn) }) : t('admin.dashboard.cvs.none') }}</span>
          </p>
          <AdminButton
            small
            to="/admin/cv"
            :label="t('admin.dashboard.cvs.open')"
          />
        </AdminPanel>
        <AdminPanel
          icon="shield"
          :title="t('admin.dashboard.data.title')"
        >
          <p
            v-if="!dashboard.leaving.contacts.length && !leaving"
            class="admin-check"
          >
            <AdminIcon name="check" />
            <span>{{ t('admin.dashboard.data.none') }}</span>
          </p>
          <p
            v-else
            class="admin-check"
          >
            <AdminIcon name="trash-2" />
            <span>
              {{ t('admin.dashboard.data.leaving') }}
              <template
                v-for="(contact, index) in dashboard.leaving.contacts"
                :key="contact.id"
              >{{ index ? ', ' : '' }}<NuxtLink :to="`/admin/contacts/${contact.id}`">{{ contact.name }}</NuxtLink></template>{{ dashboard.leaving.contacts.length && leaving ? t('admin.dashboard.data.then') : '' }}{{ leaving }}.
            </span>
          </p>
          <p
            v-if="dashboard.isPurgeLate"
            class="admin-check admin-check--warning"
          >
            <AdminIcon name="triangle-alert" />
            <span>{{ t('admin.dashboard.data.late') }}</span>
          </p>
          <p class="admin-check">
            <AdminIcon name="info" />
            <span>{{ t('admin.dashboard.data.objections', { count: dashboard.objections }, dashboard.objections) }}</span>
          </p>
        </AdminPanel>
      </div>
    </template>
    <ApplicationNew
      v-model:open="isAdding"
      @added="load"
    />
  </AdminPage>
</template>

<style lang="scss" scoped>
.dashboard__rows {
  margin: 0;
  padding: 0;
  list-style: none;
}

.admin .dashboard__note {
  margin: 0.625rem 0 0;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}

.dashboard__more {
  display: inline-block;
  margin-top: 0.625rem;
  font-size: 0.8125rem;
}

.dashboard__tiles {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.5rem;
  margin-top: 0.75rem;

  @media (width <= 62rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (width <= 43.75rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.admin .dashboard__tile {
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.625rem;
  background: var(--ui-bg);
  color: var(--ui-primary);
  text-decoration: none;

  b {
    display: block;
    color: var(--ui-text-highlighted);
    font-family: var(--font-title);
    font-size: 1.625rem;
    font-weight: 400;
    line-height: 1.1;
  }

  span {
    color: var(--ui-text-muted);
    font-size: 0.78125rem;
  }
}

.dashboard__states {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 0.75rem;

  @media (width <= 62rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (width <= 43.75rem) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.dashboard__bar {
  display: block;
  height: 0.5rem;
  overflow: hidden;
  border-radius: 9999px;
  background: var(--ui-bg-elevated);

  i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--site-sail);
  }
}

.dashboard__states .admin-check:last-child {
  margin: 0;
}
</style>
