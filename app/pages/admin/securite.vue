<script setup lang="ts">
import { PASSKEY_LABEL_LENGTH } from '#shared/admin/security'
import type { AuditAnswer, PasskeyRow, SessionRow } from '#shared/admin/security'
import type { PasswordStatus } from '#shared/admin/passwordSignIn'

// The security screen (Spec 21, flows 5, 6 and 8; mockup V2 board AdminSecurite): the passkeys, the password and its
// codes, the open sessions and the end of the audit log. Every change asks for a recent check of the passkey, which `request` handles.
const { t } = useI18n()
const { day, short, moment, ago } = useAdminDate()
const { request, signOutEverywhere } = useAdminArea()
const passkeys = useAdminData<PasskeyRow[]>('passkeys')
const sessions = useAdminData<SessionRow[]>('sessions')
const audit = useAdminData<AuditAnswer>('audit')
const password = useAdminData<PasswordStatus>('password')
const parts = [passkeys, sessions, audit, password]
const state = computed(() => (['failed', 'loading'] as const).find(name => parts.some(part => part.state.value === name)) ?? 'ready')

/** Reads every part again: a change in one also shows in the log. */
async function reload() {
  await Promise.all(parts.map(part => part.load()))
}

/** The changes asked before they are made, by the name of their texts. */
type Change = 'removing' | 'revoking' | 'leaving' | 'password.removing'

const label = ref('')
const isAdding = ref(false)
watch(isAdding, () => (label.value = ''))

/** Registers a passkey under the name he typed. */
async function add() {
  await registerPasskey(request, label.value.trim())
  await reload()
}

const savedPassword = computed(() => password.data.value?.saved ?? null)
const passwordText = computed(() => {
  const saved = savedPassword.value
  if (!saved) return ''
  if (saved.isClosed) return t('admin.security.password.closed')
  return t(`admin.security.password.${saved.lastUsedAt ? 'used' : 'unused'}`, { created: day(saved.createdAt), used: saved.lastUsedAt ? moment(saved.lastUsedAt) : '' })
})
const typed = ref(emptyPassword())
const isSettingPassword = ref(false)
// A new key each time: the one shown before may have been saved in an app, or seen.
watch(isSettingPassword, () => (typed.value = emptyPassword()))

/** Saves the password and its codes in place of the former ones. */
async function savePassword() {
  await registerPassword(request, typed.value)
  await reload()
}

/** What the confirmation dialog is about; kept while it closes, so that its words stay. */
const change = shallowRef<{ name: Change, values: Record<string, string>, run: () => Promise<void> }>()
const isConfirming = ref(false)

/**
 * Asks before a change.
 * @param name Its texts.
 * @param values What they name.
 * @param run What it does.
 */
function ask(name: Change, values: Record<string, string>, run: () => Promise<void>) {
  change.value = { name, values, run }
  isConfirming.value = true
}

/**
 * Deletes a passkey or a session, then reads the screen again.
 * @param path Its route.
 */
async function remove(path: string) {
  await request(path, { method: 'DELETE' })
  await reload()
}

const columns = computed<AdminColumn[]>(() => [
  { key: 'date', label: t('admin.security.log.date'), width: '17%' },
  { key: 'action', label: t('admin.security.log.action'), width: '41%', card: 'title' },
  { key: 'result', label: t('admin.security.log.result'), width: '14%', card: 'aside' },
  { key: 'browser', label: t('admin.security.log.browser'), width: '28%' },
])
</script>

<template>
  <AdminPage
    :title="t('admin.menu.security')"
    :what="t('admin.security.what')"
    :state="state"
    @retry="reload"
  >
    <template #skeleton>
      <div class="security__panels">
        <AdminSkeleton
          v-for="panel in 2"
          :key="panel"
          :rows="3"
          :toolbar="false"
        />
      </div>
      <AdminSkeleton :toolbar="false" />
    </template>
    <div class="security__panels">
      <AdminPanel
        icon="key"
        :title="t('admin.security.passkeys.title')"
        :count="passkeys.data.value?.length"
      >
        <ul class="security__rows">
          <AdminRow
            v-for="passkey in passkeys.data.value"
            :key="passkey.id"
            :title="passkey.label"
            :text="t(`admin.security.passkeys.${passkey.lastUsedAt ? 'used' : 'unused'}`, { created: day(passkey.createdAt), used: passkey.lastUsedAt ? moment(passkey.lastUsedAt) : '' })"
          >
            <!-- The site refuses to remove the last one. -->
            <AdminButton
              v-if="passkeys.data.value!.length > 1"
              small
              :label="t('admin.security.passkeys.remove')"
              :aria-label="t('admin.security.passkeys.removeNamed', { label: passkey.label })"
              @click="ask('removing', { label: passkey.label }, () => remove(`passkeys/${passkey.id}`))"
            />
          </AdminRow>
        </ul>
        <AdminButton
          class="security__action"
          small
          icon="plus"
          :label="t('admin.security.passkeys.add')"
          @click="isAdding = true"
        />
        <p class="security__note">
          {{ t('admin.security.passkeys.advice') }}
        </p>
        <h3 class="security__part">
          {{ t('admin.security.password.title') }}
        </h3>
        <ul
          v-if="savedPassword"
          class="security__rows"
        >
          <AdminRow
            :title="t('admin.security.password.row')"
            :text="passwordText"
          >
            <AdminButton
              v-if="passkeys.data.value?.length"
              small
              :label="t('admin.security.passkeys.remove')"
              :aria-label="t('admin.security.password.removeNamed')"
              @click="ask('password.removing', {}, () => remove('password'))"
            />
          </AdminRow>
        </ul>
        <AdminButton
          class="security__action"
          small
          :icon="savedPassword ? 'lock' : 'plus'"
          :label="t(`admin.security.password.${savedPassword ? 'change' : 'add'}`)"
          @click="isSettingPassword = true"
        />
        <p class="security__note">
          {{ t('admin.security.password.advice') }}
        </p>
      </AdminPanel>
      <AdminPanel
        icon="monitor"
        :title="t('admin.security.sessions.title')"
        :count="sessions.data.value?.length"
      >
        <ul class="security__rows">
          <AdminRow
            v-for="session in sessions.data.value"
            :key="session.id"
            :title="session.browser"
            :text="session.isCurrent
              ? t('admin.security.sessions.current', { opened: moment(session.createdAt, false), expires: moment(session.expiresAt, false) })
              : t('admin.security.sessions.other', { opened: moment(session.createdAt, false), seen: ago(session.lastSeenAt) })"
          >
            <span
              v-if="session.isCurrent"
              class="security__here"
            >{{ t('admin.security.sessions.here') }}</span>
            <AdminButton
              v-else
              small
              :label="t('admin.security.sessions.revoke')"
              :aria-label="t('admin.security.sessions.revokeNamed', { browser: session.browser })"
              @click="ask('revoking', { browser: session.browser }, () => remove(`sessions/${session.id}`))"
            />
          </AdminRow>
        </ul>
        <AdminButton
          class="security__action"
          small
          icon="log-out"
          :label="t('admin.security.sessions.everywhere')"
          @click="ask('leaving', {}, signOutEverywhere)"
        />
        <p class="security__note">
          {{ t('admin.security.sessions.limits') }}
        </p>
      </AdminPanel>
    </div>
    <h2 class="security__log">
      <AdminIcon name="shield" />
      {{ t('admin.security.log.title') }}
    </h2>
    <AdminTable
      :label="t('admin.security.log.title')"
      :columns="columns"
      :rows="audit.data.value?.entries ?? []"
    >
      <template #date="{ row }">
        <span class="security__date">{{ short(row.createdAt) }}</span>
      </template>
      <template #action="{ row }">
        {{ auditAction(row, t) }}
      </template>
      <template #result="{ row }">
        <span
          class="security__result"
          :class="`security__result--${row.result}`"
        >{{ auditResult(row, t) }}</span>
      </template>
      <template #browser="{ row }">
        {{ row.browser ?? t('admin.security.log.unknownBrowser') }}
      </template>
    </AdminTable>
    <p class="security__note">
      {{ t('admin.security.log.objections', audit.data.value?.objections ?? 0) }}
    </p>
    <AdminConfirm
      v-model:open="isAdding"
      :title="t('admin.security.adding.title')"
      :action="t('admin.security.adding.action')"
      icon="key"
      :failure="t('admin.security.adding.failure')"
      :run="add"
    >
      <p class="security__text">
        {{ t('admin.security.adding.text') }}
      </p>
      <AdminField
        v-model="label"
        required
        autocomplete="off"
        :label="t('admin.security.adding.label')"
        :hint="t('admin.security.adding.hint')"
        :limit="PASSKEY_LABEL_LENGTH"
      />
    </AdminConfirm>
    <AdminConfirm
      v-model:open="isSettingPassword"
      :title="t('admin.security.password.title')"
      :action="t('admin.password.save')"
      icon="lock"
      :failure="t('admin.security.password.failure')"
      :run="savePassword"
    >
      <p class="security__text">
        {{ t('admin.security.password.text') }}
      </p>
      <AdminPasswordSetup v-model="typed" />
    </AdminConfirm>
    <AdminConfirm
      v-if="change"
      v-model:open="isConfirming"
      :title="t(`admin.security.${change.name}.title`)"
      :action="t(`admin.security.${change.name}.action`)"
      :failure="t(`admin.security.${change.name}.failure`)"
      :run="change.run"
    >
      <p>{{ t(`admin.security.${change.name}.text`, change.values) }}</p>
    </AdminConfirm>
  </AdminPage>
</template>

<style lang="scss" scoped>
.security__panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 0.75rem;

  @media (width <= 43.75rem) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.security__rows {
  margin: 0;
  padding: 0;
  list-style: none;
}

.security__action {
  margin-top: 0.75rem;
}

.security__part {
  margin: 1.25rem 0 0.5rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 700;
}

.admin .security__note {
  margin: 0.625rem 0 0;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}

.admin .security__text {
  margin-bottom: 0.875rem;
}

.security__here {
  padding: 1px 0.5rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: var(--site-chip);
  color: var(--ui-primary);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.25rem;
}

.security__log {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin: 0 0 0.5rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 700;
}

.security__date {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.78125rem;
}

.security__result {
  color: var(--admin-success);
  font-weight: 600;

  &--refused {
    color: var(--admin-warning);
  }
}
</style>
