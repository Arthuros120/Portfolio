<script setup lang="ts">
// The shared pieces of the private area on one screen, for AdminFixture.vue.
// Its routes do not exist on the server: the tests answer in its place. Every name is made up.
interface Contact { id: string, name: string, company: string, status: string }

const { data, state, load } = useAdminData<Contact[]>('e2e/contacts')
const { request } = useAdminArea()
const columns: AdminColumn[] = [
  { key: 'name', label: 'Nom', width: '50%', card: 'title' },
  { key: 'status', label: 'Statut', card: 'aside' },
  { key: 'company', label: 'Entreprise' },
]
const notes = ref('')
const saved = ref('')
const error = ref<string>()
const isConfirming = ref(false)

/** Saves the notes. */
async function save() {
  error.value = undefined
  try {
    saved.value = (await request<{ notes: string }>('e2e/notes', { method: 'PATCH', body: { notes: notes.value } })).notes
  }
  catch {
    error.value = 'Pas enregistré. Ce que tu as tapé est toujours là.'
  }
}

/** Removes a contact. */
async function remove() {
  await request('e2e/contacts', { method: 'DELETE' })
}
</script>

<template>
  <AdminPage
    title="Carnet de contacts"
    what="les contacts"
    :state="state"
    @retry="load"
  >
    <template #actions>
      <AdminButton
        look="primary"
        icon="plus"
        label="Nouveau contact"
        shortcut="N"
        @click="isConfirming = true"
      />
    </template>
    <AdminEmpty
      v-if="!data?.length"
      title="Aucun contact pour l’instant"
      text="Un contact arrive avec sa candidature, ou par la ligne d’ajout rapide."
    />
    <AdminTable
      v-else
      label="Contacts"
      :columns="columns"
      :rows="data"
      :to="row => `/admin/contacts/${row.id}`"
      :open-label="row => `Ouvrir la fiche de ${row.name}`"
    >
      <template #name="{ row }">
        <b>{{ row.name }}</b><small>Responsable recrutement</small>
      </template>
      <template #status="{ row }">
        {{ row.status }}
      </template>
      <template #company="{ row }">
        {{ row.company }}
      </template>
    </AdminTable>
    <AdminField
      v-model="notes"
      label="Notes"
      hint="Rien de sensible : ni adresse privée, ni téléphone personnel."
      :rows="2"
      :limit="40"
      :error="error"
      retryable
      @retry="save"
    />
    <AdminButton
      label="Enregistrer"
      @click="save"
    />
    <output>{{ saved }}</output>
    <AdminConfirm
      v-model:open="isConfirming"
      title="Supprimer ce contact ?"
      action="Supprimer"
      icon="trash-2"
      failure="La suppression a échoué."
      :run="remove"
    >
      <p>Ses e-mails restent dans la candidature.</p>
    </AdminConfirm>
  </AdminPage>
</template>
