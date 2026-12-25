<script setup lang="ts">
import OpenSea from '~/assets/svg/admin/open-sea.svg'
import '~/assets/scss/admin.scss'
import { OBJECTION_DONE } from '#shared/objection'
import english from '~~/i18n/locales/objection.en.json'
import french from '~~/i18n/locales/objection.fr.json'

// The page the foot of an e-mail links to (Spec 22, “Law”; mockup V2 boards Opposition and OppositionFaite). It draws the
// same thing whatever the token, and opening it changes nothing: mail scanners open links. The button is a plain form,
// which needs no script (server/routes/opposition/).
const { t, locale, locales, mergeLocaleMessage } = useI18n()
// Loaded here, so that the other pages do not download them.
mergeLocaleMessage('fr', french)
mergeLocaleMessage('en', english)
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()
const isDone = route.params.token === OBJECTION_DONE
const other = computed(() => locales.value.find(language => language.code !== locale.value)!)
const year = new Date().getFullYear()
const title = computed(() => t(isDone ? 'objection.doneTitle' : 'objection.title'))
useHead({ title: () => `${title.value} · Arthur Hamelin`, meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="admin objection">
    <!-- Every link is a full load: the site's own header and footer are not on this page (app/app.vue). -->
    <header class="objection__bar">
      <a
        :href="localePath('index')"
        class="admin-wordmark objection__wordmark"
      ><b>~/</b>arthur-hamelin</a>
      <AdminButton
        look="plain"
        small
        external
        class="objection__language"
        :href="switchLocalePath(other.code)"
        :lang="other.language"
        :aria-label="`${other.code.toUpperCase()}, ${other.name}`"
        :label="other.code.toUpperCase()"
      />
      <ThemeSwitch />
    </header>
    <main
      id="content"
      class="objection__main"
    >
      <div class="objection__wrap">
        <div class="admin-card objection__card">
          <h1 class="admin-title objection__title">
            {{ title }}
          </h1>
          <p class="objection__text">
            {{ t(isDone ? 'objection.doneText' : 'objection.text') }}
          </p>
          <p class="objection__note">
            {{ t(isDone ? 'objection.doneNote' : 'objection.note') }}
          </p>
          <AdminButton
            v-if="isDone"
            external
            :href="localePath('index')"
            :label="t('objection.site')"
          />
          <form
            v-else
            method="post"
            class="objection__actions"
          >
            <AdminButton
              look="primary"
              type="submit"
              name="confirm"
              value="yes"
              :label="t('objection.confirm')"
            />
            <AdminButton
              external
              :href="localePath('index')"
              :label="t('objection.cancel')"
            />
          </form>
          <p class="objection__legal">
            <a :href="t('footer.legalPath')">{{ t('objection.legal') }}</a>
          </p>
        </div>
      </div>
      <OpenSea class="objection__sea" />
    </main>
    <footer class="objection__footer">
      <div class="objection__wrap objection__footer-line">
        <span><span class="admin-wordmark objection__wordmark"><b>~/</b>arthur-hamelin</span></span>
        <span><a
          class="objection__footer-link"
          :href="t('footer.legalPath')"
        >{{ t('footer.legal') }}</a></span>
        <span>{{ t('footer.copyright', { year }) }}</span>
      </div>
    </footer>
  </div>
</template>

<style lang="scss" scoped src="./opposition.scss"></style>
