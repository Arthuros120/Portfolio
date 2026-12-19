<script setup lang="ts">
// Site footer (Spec 01, mockup board Main): the deep sea. Links come from social.yaml;
// an empty optional link is hidden.
const { t, locale } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: profile } = useContentData('profile')
const { data: social } = useContentData('social')

const networks = [
  { key: 'linkedin', label: 'LinkedIn', icon: 'i-lucide-linkedin' },
  { key: 'github', label: 'GitHub', icon: 'i-lucide-github' },
  { key: 'instagram', label: 'Instagram', icon: 'i-lucide-instagram' },
] as const
const links = computed(() => networks.filter(network => social.value?.[network.key]).map(network => ({ ...network, href: social.value![network.key]! })))
const repository = 'https://github.com/Arthuros120/Portfolio'
const year = new Date().getFullYear()
// "Back to the scene" only where the scene is: the annex pages have their own way home (Spec 17).
const route = useRoute()
const onHome = computed(() => String(route.name ?? '').startsWith('index'))
</script>

<template>
  <footer class="site-footer bg-deep text-on-deep">
    <div class="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 pt-7 pb-6">
      <div>
        <p class="font-mono text-[1.0625rem] font-semibold tracking-tight text-on-deep-strong">
          <span
            class="text-accent"
            aria-hidden="true"
          >~/</span>arthur-hamelin
        </p>
        <p
          v-if="profile"
          class="mt-0.5 text-sm text-on-deep-muted"
        >
          {{ t('hero.roleIn', { role: profile.role[lang], city: profile.location[lang] }) }}
        </p>
      </div>
      <ul
        v-if="links.length"
        class="flex flex-wrap gap-x-5"
        :aria-label="t('footer.social')"
      >
        <li
          v-for="link in links"
          :key="link.key"
        >
          <a
            class="footer-link"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
          ><UIcon
            :name="link.icon"
            class="size-4.5"
          />{{ link.label }}<span class="sr-only">, {{ t('footer.newTab') }}</span></a>
        </li>
      </ul>
      <ul class="flex flex-wrap gap-x-5">
        <li>
          <a
            class="footer-link"
            :href="t('footer.legalPath')"
          >{{ t('footer.legal') }}</a>
        </li>
        <li>
          <a
            class="footer-link"
            :href="repository"
            target="_blank"
            rel="noopener noreferrer"
          >{{ t('footer.source') }}<span class="sr-only">, {{ t('footer.sourceHint') }}</span></a>
        </li>
        <li v-if="onHome">
          <a
            class="footer-link"
            href="#top"
          >{{ t('footer.backToScene') }}</a>
        </li>
      </ul>
      <p class="mt-2 basis-full border-t border-on-deep-line pt-3.5 text-sm text-on-deep-muted">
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
  line-height: 1.25rem;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}
</style>
