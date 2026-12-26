<script setup lang="ts">
import type { Dashboard } from '#shared/admin/dashboard'
import { DAILY_MAIL_CAP } from '#shared/admin/mails'
import { APPLICATION_STATUSES } from '#shared/admin/vocabulary'

// What the applications ask for today (Spec 28; mockup V2 boards AdminTableau, AdminSombre and AdminMobile), in the order
// he needs it: the one thing to do first, then the others, then what comes and the counts; what only informs is one
// quiet line at the bottom. “Relancer” opens the composer when the application left from here, and otherwise the
// application, where he notes the follow-up he sent.
const words = useAdminDate()
const { t, long } = words
const { data: dashboard, state, load } = useAdminData<Dashboard>('dashboard')
const now = new Date()
const sorted = computed(() => dashboard.value ? dashboardTasks(dashboard.value, now, words) : { tasks: [], coming: [] })
const first = computed(() => sorted.value.tasks[0])
/** Everything that waits, shown or not: the lists stop at ten lines each. */
const waiting = computed(() => dashboard.value ? dashboard.value.followUps.total + dashboard.value.answers.total - sorted.value.coming.length : 0)
const leaving = computed(() => dashboard.value ? leavingText(dashboard.value.leaving, t) : '')
const highest = computed(() => Math.max(1, ...Object.values(dashboard.value?.counts ?? {})))

const isAdding = ref(false)

/** Opens “Nouvelle candidature”. */
function create() {
  isAdding.value = true
}
defineShortcuts({ c: create })
</script>

<template>
  <AdminPage
    :title="t('admin.dashboard.hello')"
    :tab="t('admin.menu.dashboard')"
    :what="t('admin.dashboard.what')"
    :state="state"
    @retry="load"
  >
    <template #actions>
      <AdminButton
        icon="plus"
        :label="t('admin.applications.new')"
        shortcut="C"
        @click="create"
      />
    </template>
    <template #lead>
      {{ long(now.toISOString()) }}.
      <b v-if="dashboard">{{ waiting ? t('admin.dashboard.lead.waiting', { count: waiting }, waiting) : t('admin.dashboard.lead.none') }}</b>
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
      <section
        v-if="first"
        class="dashboard__first"
        :aria-label="t('admin.dashboard.next.first')"
      >
        <h2 class="admin-title">
          {{ first.title }}
        </h2>
        <p>
          <NuxtLink :to="`/admin/candidatures/${first.id}`">{{ first.about }}</NuxtLink>. {{ first.why }}.
        </p>
        <div class="dashboard__acts">
          <AdminButton
            v-if="first.action.to !== `/admin/candidatures/${first.id}`"
            :to="`/admin/candidatures/${first.id}`"
            :label="t('admin.dashboard.task.open')"
          />
          <AdminButton
            look="primary"
            :icon="first.action.icon"
            :to="first.action.to"
            :label="first.action.label"
          />
        </div>
      </section>
      <section
        v-else
        class="dashboard__first dashboard__first--calm"
      >
        <h2 class="admin-title">
          {{ t('admin.dashboard.calm.title') }}
        </h2>
        <p>{{ t('admin.dashboard.calm.text') }}</p>
        <div class="dashboard__acts">
          <AdminButton
            look="primary"
            icon="plus"
            :label="t('admin.applications.new')"
            @click="create"
          />
        </div>
      </section>
      <div class="dashboard__columns">
        <section>
          <h2 class="dashboard__title">
            {{ t('admin.dashboard.next.title') }} <span>{{ Math.max(0, waiting - 1) }}</span>
          </h2>
          <ul
            v-if="sorted.tasks.length > 1"
            class="dashboard__tasks"
          >
            <li
              v-for="task in sorted.tasks.slice(1)"
              :key="task.id"
            >
              <span class="dashboard__what">
                <NuxtLink :to="`/admin/candidatures/${task.id}`">{{ task.title }}</NuxtLink>
                <small>{{ task.about }}. {{ task.why }}.</small>
              </span>
              <AdminButton
                small
                :icon="task.action.icon"
                :to="task.action.to"
                :label="task.action.label"
                :aria-label="`${task.action.label} : ${task.about}`"
              />
            </li>
          </ul>
          <p
            v-else
            class="dashboard__none"
          >
            {{ t('admin.dashboard.next.none') }}
          </p>
          <NuxtLink
            v-if="waiting > sorted.tasks.length"
            class="dashboard__more"
            to="/admin/candidatures"
          >
            {{ t('admin.dashboard.next.all') }}
          </NuxtLink>
        </section>
        <div class="dashboard__side">
          <section v-if="sorted.coming.length">
            <h2 class="dashboard__title">
              {{ t('admin.dashboard.coming') }}
            </h2>
            <ul class="dashboard__tasks">
              <li
                v-for="task in sorted.coming"
                :key="task.id"
              >
                <span class="dashboard__what">
                  <NuxtLink :to="`/admin/candidatures/${task.id}`">{{ task.title }}</NuxtLink>
                  <small>{{ task.about }}{{ task.why && `, ${task.why}` }}</small>
                </span>
              </li>
            </ul>
          </section>
          <nav :aria-label="t('admin.applications.filters')">
            <h2 class="dashboard__title">
              {{ t('admin.dashboard.counts') }}
            </h2>
            <ul class="dashboard__counts">
              <li
                v-for="status in APPLICATION_STATUSES"
                :key="status"
              >
                <NuxtLink :to="`/admin/candidatures?statut=${status}`">
                  <span>{{ t(`admin.applications.filter.${status}`) }}</span>
                  <i
                    :class="{ 'dashboard__bar--none': !dashboard.counts[status] }"
                    :style="{ width: dashboard.counts[status] ? `${Math.max(8, dashboard.counts[status] / highest * 100)}%` : '2%' }"
                  />
                  <b>{{ dashboard.counts[status] }}</b>
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>
      <ul
        class="dashboard__quiet"
        :aria-label="t('admin.dashboard.quiet')"
      >
        <li>{{ t('admin.dashboard.mails.today', { count: dashboard.mailsToday, cap: DAILY_MAIL_CAP }, dashboard.mailsToday) }}</li>
        <!-- A field left to complete blocks the build (Spec 23): the running version cannot have any. -->
        <li>
          <NuxtLink to="/admin/cv">{{ dashboard.cvs.builtOn ? t('admin.dashboard.cvs.fresh', { day: words.dayMonth(dashboard.cvs.builtOn) }) : t('admin.dashboard.cvs.none') }}</NuxtLink>
        </li>
        <li v-if="!dashboard.leaving.contacts.length && !leaving">
          {{ t('admin.dashboard.data.none') }}
        </li>
        <li v-else>
          {{ t('admin.dashboard.data.leaving') }}
          <template
            v-for="(contact, index) in dashboard.leaving.contacts"
            :key="contact.id"
          >
            <span v-if="index">{{ ', ' }}</span>
            <NuxtLink :to="`/admin/contacts/${contact.id}`">{{ contact.name }}</NuxtLink>
          </template>{{ dashboard.leaving.contacts.length && leaving ? t('admin.dashboard.data.then') : '' }}{{ leaving }}
        </li>
        <li
          v-if="dashboard.isPurgeLate"
          class="dashboard__late"
        >
          <AdminIcon name="triangle-alert" />
          {{ t('admin.dashboard.data.late') }}
        </li>
        <li>{{ t('admin.dashboard.data.objections', { count: dashboard.objections }, dashboard.objections) }}</li>
      </ul>
    </template>
    <ApplicationNew
      v-model:open="isAdding"
      @added="load"
    />
  </AdminPage>
</template>

<style lang="scss" scoped src="./index.scss" />
