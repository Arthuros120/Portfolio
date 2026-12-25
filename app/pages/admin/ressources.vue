<script setup lang="ts">
import { DRAWING_GROUPS, type DrawingGroup, type ResourceGroup, type ResourceLocale, type ResourcesAnswer, type ResourceTheme } from '#shared/admin/resources'
import { CV_FILES, CV_LOCALES } from '#shared/cv/files'

// Every file that carries Arthur's image, in one place (Spec 30, mockup V2 board AdminRessources). The screen changes
// nothing: it shows the list written at build. The language and the theme are those of the files, kept for the visit.
const { t } = useI18n()
const { data, state, load } = useAdminData<ResourcesAnswer>('resources')

const language = ref<ResourceLocale>('fr')
const theme = ref<ResourceTheme>('light')
const group = ref<DrawingGroup>('scene')
const languages = CV_LOCALES.map(value => ({ value, label: t(`admin.resources.languages.${value}`) }))
const themes = [
  { value: 'light' as const, icon: 'sun', label: t('admin.resources.themes.light') },
  { value: 'dark' as const, icon: 'moon', label: t('admin.resources.themes.dark') },
]

/**
 * Finds the resources of a group.
 * @param name The group.
 * @returns Its resources, in the order of the list.
 */
const inGroup = (name: ResourceGroup) => data.value?.resources.filter(resource => resource.group === name) ?? []
const drawingGroups = computed(() => DRAWING_GROUPS.map(key => ({ key, label: t(`admin.resources.groups.${key}`), count: inGroup(key).length })))
const drawingCount = computed(() => drawingGroups.value.reduce((sum, { count }) => sum + count, 0))
const archive = computed(() => data.value?.archive)
/** The four CVs of the language chosen; a version built without them says so on each line. */
const cvs = computed(() => CV_FILES.filter(({ locale }) => locale === language.value).map(({ id, style, length, fileName }) => {
  const printed = data.value?.cvs.find(file => file.id === id)
  return {
    id,
    fileName,
    title: t(`admin.cvs.titles.${style}-${length}`),
    text: printed ? `${fileName} · ${t('admin.cvs.pages', { n: printed.pages }, printed.pages)}` : t('admin.resources.missing'),
    isThere: Boolean(printed),
  }
}))
</script>

<template>
  <AdminPage
    :title="t('admin.menu.resources')"
    :what="t('admin.resources.what')"
    :state="state"
    @retry="load"
  >
    <template #actions>
      <AdminSegment
        v-model="language"
        :label="t('admin.resources.language')"
        :options="languages"
      />
      <AdminSegment
        v-model="theme"
        :label="t('admin.resources.theme')"
        :options="themes"
      />
    </template>
    <template #lead>
      {{ t('admin.resources.lead') }}
    </template>
    <section>
      <div class="resources__head">
        <h2 class="resources__title">
          <AdminIcon name="sailboat" />
          {{ t('admin.resources.kit') }}
          <span class="resources__count">{{ inGroup('kit').length }}</span>
        </h2>
        <AdminButton
          v-if="archive"
          look="primary"
          small
          icon="archive"
          external
          :href="`/api/admin/resources/${archive.id}`"
          :download="archive.name"
          :aria-label="t('admin.resources.archiveNamed', { size: Math.ceil(archive.bytes / 1_000_000) })"
          :label="t('admin.resources.archive')"
        />
      </div>
      <ul class="resources__cards">
        <ResourceCard
          v-for="resource in inGroup('kit')"
          :key="resource.key"
          :resource="resource"
          :language="language"
          :theme="theme"
        />
      </ul>
    </section>
    <div class="resources__pair">
      <section class="resources__half">
        <div class="resources__head">
          <h2 class="resources__title">
            <AdminIcon name="id-card" />
            {{ t('admin.resources.card') }}
          </h2>
        </div>
        <ul class="resources__one">
          <ResourceCard
            v-for="resource in inGroup('card')"
            :key="resource.key"
            :resource="resource"
            :language="language"
            :theme="theme"
          />
        </ul>
      </section>
      <section class="resources__half">
        <div class="resources__head">
          <h2 class="resources__title">
            <AdminIcon name="file-text" />
            {{ t('admin.resources.cvs') }}
            <span class="resources__count">{{ t('admin.resources.perLanguage', { n: cvs.length }) }}</span>
          </h2>
        </div>
        <div class="admin-card resources__cvs">
          <ul>
            <AdminRow
              v-for="cv in cvs"
              :key="cv.id"
              :title="cv.title"
              :text="cv.text"
            >
              <AdminButton
                v-if="cv.isThere"
                small
                icon="download"
                external
                :href="`/api/admin/cvs/${cv.id}`"
                :download="cv.fileName"
                :aria-label="t('admin.cvs.downloadNamed', { file: cv.fileName })"
                label="PDF"
              />
            </AdminRow>
          </ul>
          <p class="resources__note">
            {{ t('admin.resources.cvChecks') }} <NuxtLink to="/admin/cv">
              {{ t('admin.menu.cvs') }}
            </NuxtLink>.
          </p>
        </div>
      </section>
    </div>
    <section>
      <div class="resources__head">
        <h2 class="resources__title">
          <AdminIcon name="image" />
          {{ t('admin.resources.drawings') }}
          <span class="resources__count">{{ drawingCount }}</span>
        </h2>
      </div>
      <AdminFilters
        v-model="group"
        class="resources__groups"
        :label="t('admin.resources.group')"
        :filters="drawingGroups"
      />
      <ul class="resources__cards resources__cards--small">
        <ResourceCard
          v-for="resource in inGroup(group)"
          :key="resource.key"
          is-small
          :resource="resource"
          :language="language"
          :theme="theme"
        />
      </ul>
    </section>
    <div class="resources__letters">
      <AdminIcon name="pen-line" />
      <p>
        {{ t('admin.resources.letters') }} <NuxtLink to="/admin/lettres">
          {{ t('admin.menu.letters') }}
        </NuxtLink>.
      </p>
    </div>
  </AdminPage>
</template>

<style lang="scss" scoped src="./ressources.scss"></style>
