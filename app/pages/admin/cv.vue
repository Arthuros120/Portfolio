<script setup lang="ts">
import type { CvsAnswer } from '#shared/admin/cvs'
import { CV_FILES, CV_LOCALES, type CvLocale } from '#shared/cv/files'

// The CV screen (Spec 23, mockup V2 board AdminCV): the eight files of the running version, which it shows and does not
// change. Each preview is drawn by the components the file was printed from, with the content it was printed with.
const { t, te } = useI18n()
const { data, state, load } = useAdminData<CvsAnswer>('cvs')

const locale = ref<CvLocale>('fr')
const languages = CV_LOCALES.map(value => ({ value, label: t(`admin.cvs.languages.${value}`) }))
const cards = computed(() => CV_FILES.filter(file => file.locale === locale.value).flatMap(({ id, style, length }) => {
  const printed = data.value?.files.find(file => file.id === id)
  if (!printed) return []
  const kind = `${style}-${length}`
  return [{
    ...printed,
    title: t(`admin.cvs.titles.${kind}`),
    note: te(`admin.cvs.notes.${kind}`) ? t(`admin.cvs.notes.${kind}`) : '',
    details: t('admin.cvs.details', { pages: t('admin.cvs.pages', { n: printed.pages }, printed.pages), size: Math.ceil(printed.bytes / 1024) }),
  }]
}))

/** What the build checked: a file that fails one of them is never packed, so all of them are true here. */
const CHECKS = ['onePage', 'text', 'ats', 'private', 'complete'] as const
</script>

<template>
  <AdminPage
    :title="t('admin.menu.cvs')"
    :what="t('admin.cvs.what')"
    :state="state"
    @retry="load"
  >
    <template #actions>
      <AdminSegment
        v-model="locale"
        :label="t('admin.cvs.language')"
        :options="languages"
      />
    </template>
    <template #lead>
      {{ t('admin.cvs.lead') }}
    </template>
    <AdminEmpty
      v-if="!cards.length"
      :title="t('admin.cvs.none.title')"
      :text="t('admin.cvs.none.text')"
    />
    <template v-else>
      <ul class="cvs">
        <li
          v-for="card in cards"
          :key="card.id"
          class="admin-card cvs__card"
        >
          <!-- A picture of the file: its links and its headings are not those of this screen. -->
          <div
            class="cvs__preview"
            aria-hidden="true"
            inert
          >
            <div class="cvs__sheet">
              <CvPages :document="card.document" />
            </div>
          </div>
          <h2 class="cvs__title">
            {{ card.title }}
          </h2>
          <p class="cvs__file">
            {{ card.fileName }}
          </p>
          <p class="cvs__details">
            {{ card.details }}<span
              v-if="card.note"
              class="cvs__note"
            >{{ card.note }}</span>
          </p>
          <AdminButton
            class="cvs__download"
            small
            icon="download"
            :href="`/api/admin/cvs/${card.id}`"
            external
            :download="card.fileName"
            :aria-label="t('admin.cvs.downloadNamed', { file: card.fileName })"
            :label="t('admin.cvs.download')"
          />
        </li>
      </ul>
      <AdminPanel
        class="cvs__checks"
        icon="check"
        :title="t('admin.cvs.checks.title')"
      >
        <ul class="cvs__list">
          <li
            v-for="check in CHECKS"
            :key="check"
            class="admin-check admin-check--done"
          >
            <AdminIcon name="check" />
            {{ t(`admin.cvs.checks.${check}`) }}
          </li>
        </ul>
      </AdminPanel>
    </template>
  </AdminPage>
</template>

<style lang="scss" scoped src="./cv.scss"></style>
