<script setup lang="ts">
// The privacy section of the legal notice (Spec 17, mockup board Legal v11, section 4): the one cookie, what stays on
// the device, what the site counts. Its card is the #cookies anchor of the first-visit notice.
defineProps<{
  /** Tells about the cookie of the private area too. */
  outreach?: boolean
}>()
const { t } = useI18n()
const cookieRows = ['role', 'lifetime', 'consent', 'recipient'] as const
const counted = ['Views', 'Origin', 'Cv', 'Mail', 'Project', 'Social'] as const
</script>

<template>
  <section aria-labelledby="cookies">
    <h2
      id="cookies"
      class="legal__heading"
    >
      {{ t('legal.privacy.title') }}
    </h2>
    <p>{{ t('legal.privacy.intro') }}</p>
    <div class="privacy__cookie">
      <CookieArt class="privacy__cookie-art" />
      <dl>
        <div>
          <dt>{{ t('legal.cookie.name') }}</dt>
          <dd><code>lang</code></dd>
        </div>
        <div
          v-for="row in cookieRows"
          :key="row"
        >
          <dt>{{ t(`legal.cookie.${row}`) }}</dt>
          <dd>{{ t(`legal.cookie.${row}Text`) }}</dd>
        </div>
      </dl>
    </div>
    <p>{{ t('legal.privacy.delete') }}</p>
    <template v-if="outreach">
      <p>{{ t('legal.privacy.private') }}</p>
      <div class="privacy__cookie privacy__cookie--private">
        <dl>
          <div>
            <dt>{{ t('legal.cookie.name') }}</dt>
            <dd><code>__Host-session</code></dd>
          </div>
          <div
            v-for="row in cookieRows"
            :key="row"
          >
            <dt>{{ t(`legal.cookie.${row}`) }}</dt>
            <dd>{{ t(`legal.privateCookie.${row}Text`) }}</dd>
          </div>
        </dl>
      </div>
    </template>
    <div class="privacy__lists">
      <div class="privacy__box">
        <h3>{{ t('legal.privacy.device') }}</h3>
        <ul>
          <li>{{ t('legal.privacy.deviceTheme') }}</li>
          <li>{{ t('legal.privacy.deviceA11y') }}</li>
          <li>{{ t('legal.privacy.deviceNotice') }}</li>
        </ul>
        <p>{{ t('legal.privacy.deviceNote') }}</p>
      </div>
      <div class="privacy__box">
        <h3>{{ t('legal.privacy.counted') }}</h3>
        <ul>
          <li
            v-for="item in counted"
            :key="item"
          >
            {{ t(`legal.privacy.counted${item}`) }}
          </li>
        </ul>
        <p>{{ t('legal.privacy.countedNote') }}</p>
      </div>
    </div>
    <p>{{ t('legal.privacy.blocked') }}</p>
  </section>
</template>

<style lang="scss" scoped>
// The cookie card, anchor #cookies of the first-visit notice (Spec 17, mockup v11).
.privacy__cookie {
  --cookie-ground: var(--site-wash);

  display: grid;
  gap: 1.1rem;
  align-items: start;
  margin: 1.1rem 0;
  padding: 1rem 1.1rem;
  border-radius: 0.5rem;
  background: var(--site-wash);

  @media (width >= 40rem) {
    grid-template-columns: 5.5rem minmax(0, 1fr);
  }

  dl {
    display: grid;
    gap: 0.45rem;
    margin: 0;

    > div {
      display: grid;

      @media (width >= 40rem) {
        grid-template-columns: 8.5rem minmax(0, 1fr);
        gap: 0.75rem;
      }
    }
  }

  dt {
    color: var(--ui-text-highlighted);
    font-weight: 600;
  }

  dd {
    margin: 0;
  }

  code {
    font-size: 0.875em;
  }
}

.privacy__cookie--private {
  grid-template-columns: minmax(0, 1fr);
}

.privacy__cookie-art {
  width: 4rem;
  height: 4rem;

  @media (width >= 40rem) {
    width: 5.5rem;
    height: 5.5rem;
  }
}

.privacy__lists {
  display: grid;
  gap: 1rem;

  @media (width >= 48rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  margin-top: 1.1rem;
}

.privacy__box {
  padding: 1rem 1.1rem 1.05rem;
  border-radius: 0.5rem;
  background: var(--site-wash);

  h3 {
    margin: 0;
    color: var(--ui-text-highlighted);
    font-family: var(--font-sans);
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.35;
  }

  ul {
    margin: 0.5rem 0 0;
    padding-left: 1.1rem;
    list-style: disc;
    line-height: 1.6;
  }

  p {
    margin-top: 0.5rem;
    color: var(--ui-text-muted);
    font-size: 0.875rem;
    line-height: 1.45;
  }
}
</style>
