<script setup lang="ts">
// Site footer (Spec 01, mockup board Main): the deep sea. Links come from social.yaml;
// an empty optional link is hidden.
const { t, locale } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: profile } = await useContentData('profile')
const { data: social } = await useContentData('social')

const networks = [
  { key: 'linkedin', label: 'LinkedIn', icon: 'i-lucide-linkedin' },
  { key: 'github', label: 'GitHub', icon: 'i-lucide-github' },
  { key: 'instagram', label: 'Instagram', icon: 'i-lucide-instagram' },
] as const
const links = computed(() => networks.filter(n => social.value?.[n.key]).map(n => ({ ...n, href: social.value![n.key]! })))
const repository = 'https://github.com/Arthuros120/Portfolio'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="bg-deep text-[#e8f4ff]">
    <div class="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 pt-7 pb-6">
      <div>
        <p class="font-mono text-[1.0625rem] font-semibold tracking-tight text-white">
          <span
            class="text-accent"
            aria-hidden="true"
          >~/</span>arthur-hamelin
        </p>
        <p
          v-if="profile"
          class="mt-0.5 text-sm text-[#d8ecfb]"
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
          v-for="l in links"
          :key="l.key"
        >
          <a
            class="footer-link"
            :href="l.href"
            target="_blank"
            rel="noopener noreferrer"
          ><UIcon
            :name="l.icon"
            class="size-4.5"
          />{{ l.label }}<span class="sr-only">, {{ t('footer.newTab') }}</span></a>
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
        <li>
          <a
            class="footer-link"
            href="#top"
          >{{ t('footer.backToScene') }}</a>
        </li>
      </ul>
      <p class="mt-2 basis-full border-t border-white/28 pt-3.5 text-sm text-[#d8ecfb]">
        {{ t('footer.copyright', { year }) }}
      </p>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.footer-link {
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
  min-height: 2.75rem;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.25rem;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}
</style>
