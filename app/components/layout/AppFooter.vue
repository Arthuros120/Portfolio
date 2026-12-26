<script setup lang="ts">
// Site footer (Spec 01, mockup board Main): the deep sea. Links come from social.yaml;
// an empty optional link is hidden.
const { t } = useI18n()
const lang = useLang()
const { data: profile } = useContentData('profile')

const links = useSocialLinks()
const repository = 'https://github.com/Arthuros120/Portfolio'
// The year in Paris, on the server as in the browser: near New Year their clocks disagree.
const year = todayInParis().slice(0, 4)
// "Back to the scene" only where the scene is: the annex pages have their own way home (Spec 17).
const annex = useAnnexPage()
</script>

<template>
  <footer class="site-footer bg-deep text-on-deep">
    <div class="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 pt-7 pb-6">
      <div>
        <!-- The empty alternative text keeps the prompt's mark out of screen readers. -->
        <p class="flex font-mono text-[1.0625rem] font-semibold tracking-tight text-on-deep-strong before:text-accent before:content-['~/'/'']">
          arthur-hamelin
        </p>
        <p
          v-if="profile"
          class="mt-0.5 text-sm/normal text-on-deep-muted"
        >
          {{ t('hero.roleIn', { role: profile.role[lang], city: profile.location[lang] }) }}
        </p>
      </div>
      <!-- Short rows of links, not lists: each item counted in the page's EcoIndex (issue 231). -->
      <p
        v-if="links.length"
        class="flex flex-wrap gap-x-5"
        role="group"
        :aria-label="t('footer.social')"
      >
        <a
          v-for="link in links"
          :key="link.key"
          class="footer-link network-link"
          :style="{ '--glyph': networkMask(link.key) }"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${link.label}, ${t('footer.newTab')}`"
        >{{ link.label }}</a>
      </p>
      <p class="flex flex-wrap gap-x-5">
        <!-- No prefetch: every visit would load a page that few open (Spec 18). -->
        <NuxtLink
          class="footer-link footer-link--page"
          :to="t('footer.legalPath')"
          :prefetch="false"
        >{{ t('footer.legal') }}</NuxtLink>
        <a
          class="footer-link footer-link--page"
          :href="repository"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${t('footer.source')}, ${t('footer.sourceHint')}`"
        >{{ t('footer.source') }}</a>
        <a
          v-if="!annex"
          class="footer-link footer-link--page"
          href="#top"
        >{{ t('footer.backToScene') }}</a>
      </p>
      <p class="mt-2 basis-full border-t border-on-deep-line pt-3.5 text-base/normal text-on-deep-muted">
        {{ t('footer.copyright', { year }) }}
      </p>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
// The deep sea rises over the last section with the same wave crest as the sections (mockup `.ft::before`).
.site-footer {
  position: relative;

  &::before {
    position: absolute;
    right: 0;
    bottom: calc(100% - 1px);
    left: 0;
    height: 16px;
    background: inherit;
    content: '';
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='16' viewBox='0 0 80 16'%3E%3Cpath d='M0 16V9q20-12 40 0t40 0v7z'/%3E%3C/svg%3E") repeat-x left bottom / 80px 16px;
    pointer-events: none;
  }
}

.footer-link {
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
  min-height: 2.75rem;
  color: var(--site-on-deep-strong);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.5;

  // The pages of the site weigh more than the networks (mockup `.more` beside `.soc`).
  &--page {
    font-weight: 600;
  }

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}
</style>
