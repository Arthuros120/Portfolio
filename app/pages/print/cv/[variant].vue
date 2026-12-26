<script setup lang="ts">
import { buildCv } from '#shared/cv/buildCv'
import { CV_FILES } from '#shared/cv/files'
import { cvWords, fill } from '#shared/cv/words'

// One of the eight CVs, alone on the page, as the build prints it (Spec 23): modules/print-pages.ts adds this address to
// the builds that ask for it. The title and the language of the page become those of the PDF.
definePageMeta({ i18n: false })
const file = CV_FILES.find(({ id }) => id === useRoute().params.variant)
if (!file) throw createError({ statusCode: 404, statusMessage: 'No such CV' })
const content = await useCvContent()
if (!content) throw createError({ statusCode: 500, statusMessage: 'The content of the CV is missing' })
// The date of the build: the browser must write the same one as the prerendered page.
const builtOn = useState('cv-built-on', todayInParis)
const cv = buildCv(content, { ...file, builtOn: builtOn.value })

useHead({
  htmlAttrs: { lang: file.locale },
  title: fill(cvWords(file.locale).title, { role: cv.role }),
  // Read by the print script: the previews of the private area are drawn from it.
  script: [{ id: 'cv-document', type: 'application/json', innerHTML: JSON.stringify(cv) }],
  // The information of the PDF, with the tools of the one-page file: all of them would be a list nobody reads.
  meta: [
    { name: 'author', content: cv.name },
    { name: 'description', content: `${cv.role}, ${cv.location}` },
    { name: 'keywords', content: buildCv(content, { ...file, length: 'one-page', builtOn: builtOn.value }).skills.flatMap(({ tools }) => tools).join(', ') },
    { name: 'robots', content: 'noindex' },
  ],
})
</script>

<template>
  <main>
    <CvPages :document="cv" />
  </main>
</template>
