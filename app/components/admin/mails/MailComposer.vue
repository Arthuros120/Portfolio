<script setup lang="ts">
import type { Composer } from '#shared/admin/mails'

// The draft, its real rendering, and its sending (mockup V2 boards AdminMail, AdminMailMobile and AdminEnvoi). On a phone,
// the checks and the buttons come after the rendering: he reads before he sends.
const contactId = defineModel<string>('contactId', { required: true })
const { composer } = defineProps<{ composer: Composer }>()
const emit = defineEmits<{ reload: [], sent: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()
const isPhone = useIsPhone()
const { person, draft, preview, hasFailed, refusal, flush, save } = useComposer(composer, contactId, () => emit('reload'))

const isConfirming = ref(false)
const isTesting = ref(false)
const notice = ref('')

/** Sends the draft to his own address. */
async function test() {
  isTesting.value = true
  notice.value = ''
  refusal.value = null
  try {
    await flush()
    const { sentTo } = await request<{ sentTo: string }>(`mails/${preview.value!.id}/test`, { method: 'POST' })
    notice.value = t('admin.mails.test.done', { address: sentTo })
  }
  catch (error) {
    refusal.value = refusalOf(error) ?? refusal.value
    // A save that failed is said under the message.
    if (!refusal.value && !hasFailed.value && !(error instanceof PasskeyDismissed)) refusal.value = 'provider'
  }
  isTesting.value = false
}

/** Opens the confirmation, or says at once what the server would refuse. */
async function ask() {
  notice.value = ''
  try {
    await flush()
  }
  catch {
    return
  }
  refusal.value = preview.value!.refusals[0] ?? null
  isConfirming.value = !refusal.value
}

/** Sends the e-mail he has read. A refusal closes the confirmation: its sentence is above the buttons. */
async function send() {
  const { id, seen } = preview.value!
  try {
    const { state } = await request<{ state: 'sent' | 'sending' | 'failed' }>(`mails/${id}/send`, { method: 'POST', body: { seen, ...actionAfter(draft.template, composer.application.followUps, t) } })
    if (state === 'sent') emit('sent')
    else if (state === 'sending') emit('reload')
    else refusal.value = 'provider'
  }
  catch (error) {
    const reason = refusalOf(error)
    if (!reason) throw error
    // Drawn again, for the checks and what changed.
    save()
    refusal.value = reason
  }
}
</script>

<template>
  <div class="composer">
    <form
      class="admin-card composer__form"
      @submit.prevent
    >
      <MailFields
        v-model:contact-id="contactId"
        :draft="draft"
        :people="composer.people"
        :letter="composer.letter"
        :preview="preview"
        :has-failed="hasFailed"
        @retry="save"
      />
      <MailSending
        v-if="!isPhone"
        v-bind="{ preview, refusal, isTesting, notice }"
        @test="test"
        @send="ask"
      />
    </form>
    <MailPreview
      :html="preview?.html ?? ''"
      :text="preview?.text ?? ''"
    />
    <section
      v-if="isPhone"
      class="admin-card composer__form"
    >
      <MailSending
        v-bind="{ preview, refusal, isTesting, notice }"
        @test="test"
        @send="ask"
      />
    </section>
    <MailConfirm
      v-model:open="isConfirming"
      :person="person"
      :draft="draft"
      :from="composer.from"
      :reply-to="composer.replyTo"
      :sent-today="preview?.sentToday ?? 0"
      :run="send"
    />
  </div>
</template>

<style lang="scss" scoped>
.composer {
  display: grid;
  grid-template-columns: minmax(0, 27.5rem) minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;

  @media (width <= 62rem) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.composer__form {
  padding: 0.875rem 1rem 1rem;
}
</style>
