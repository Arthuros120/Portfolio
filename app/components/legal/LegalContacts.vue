<script setup lang="ts">
// What Arthur keeps on the people he writes to, and how they object (Specs 17, 21 and 22). Shown once the private area
// is open (`outreach` of content/legal.yaml): app/pages/legal.vue loads its texts.
defineProps<{ email: string }>()
const { t } = useI18n()
const rows = ['who', 'data', 'purpose', 'basis', 'retention', 'recipient', 'rights'] as const
</script>

<template>
  <section aria-labelledby="contacts">
    <h2
      id="contacts"
      class="legal__heading"
    >
      {{ t('legal.contacts.title') }}
    </h2>
    <p>{{ t('legal.contacts.intro') }}</p>
    <dl class="legal__rights">
      <div
        v-for="row in rows"
        :key="row"
      >
        <dt>{{ t(`legal.contacts.${row}`) }}</dt>
        <dd>{{ t(`legal.contacts.${row}Text`, { email }) }}</dd>
      </div>
    </dl>
    <p>{{ t('legal.contacts.object') }}</p>
  </section>
</template>
