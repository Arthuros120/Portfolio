<script setup lang="ts">
// The frame of a screen (mockup V2): its title and its buttons, the wave line, then its content, the skeleton that holds
// its place while it loads, or the block that says the load failed. The title is there in every state (Spec 21).
const props = withDefaults(defineProps<{
  title: string
  /** Where the content stands (`useAdminData`). */
  state?: 'loading' | 'ready' | 'failed'
  /** What loads, with its article, for the sentence of a failed load. */
  what?: string
  /** One thing and not a list: on a phone, its buttons stand on rows of three (board AdminCandidatureMobile). */
  isSheet?: boolean
}>(), { state: 'ready', what: '' })
const emit = defineEmits<{ retry: [] }>()
const { t } = useI18n()
const isPhone = useIsPhone()
useHead({ title: () => `${props.title} · ${t('admin.title')}` })

/** After how long a load is a database that wakes up (Spec 21, "Cold start"), in milliseconds. */
const SLOW_AFTER = 1000
const isSlow = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
watch(() => props.state, (state) => {
  clearTimeout(timer)
  if (state === 'loading') timer = setTimeout(() => (isSlow.value = true), SLOW_AFTER)
  else if (state === 'failed') isSlow.value = false
}, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="page">
    <div class="page__head">
      <h1 class="admin-title page__title">
        {{ title }}
      </h1>
      <div
        v-if="$slots.actions && !isPhone"
        class="page__actions"
      >
        <slot name="actions" />
      </div>
    </div>
    <p
      v-if="$slots.lead"
      class="page__lead"
    >
      <slot name="lead" />
    </p>
    <AdminWave />
    <div
      v-if="$slots.actions && isPhone"
      class="page__actions page__actions--phone"
      :class="{ 'page__actions--sheet': isSheet }"
    >
      <slot name="actions" />
    </div>
    <div
      class="page__content"
      :aria-busy="state === 'loading'"
    >
      <!-- Once shown, the line stays and changes its words: nothing moves when the data comes. -->
      <p
        v-if="isSlow"
        class="page__waking"
        role="status"
      >
        <AdminIcon name="clock" />
        {{ t(state === 'loading' ? 'admin.loading.waking' : 'admin.loading.awake') }}
      </p>
      <AdminFailure
        v-if="state === 'failed'"
        :what="what"
        @retry="emit('retry')"
      />
      <template v-else-if="state === 'loading'">
        <span class="admin-hidden">{{ t('admin.loading.label') }}</span>
        <slot name="skeleton">
          <AdminSkeleton />
        </slot>
      </template>
      <slot v-else />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page__head {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem 0.75rem;
  align-items: center;
  min-height: 2.875rem;
}

.page__title {
  font-size: 1.875rem;

  @media (width <= 43.75rem) {
    font-size: 1.6875rem;
  }
}

.page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-left: auto;

  // Under the wave, across the screen (board AdminCandidaturesMobile).
  &--phone {
    display: grid;
    margin: 0.625rem 0 0;
  }

  &--sheet {
    grid-template-columns: repeat(6, minmax(0, 1fr));

    > * {
      grid-column: span 2;
      padding-inline: 0.375rem;
    }

    @media (width <= 22.5rem) {
      :deep(svg) {
        display: none;
      }
    }

    // Two buttons, or four: two on a row (board AdminContactMobile).
    &:has(> :nth-child(2):last-child, > :nth-child(4):last-child) > * {
      grid-column: span 3;
    }

    // The place of “Lettre” beside “Écrire” is kept until it is there (issue 253): the others stand where the board has them.
    &:has(> .admin-button--primary:nth-last-child(3)) > *,
    &:has(> .admin-button--primary:nth-last-child(4)) > :first-child {
      grid-column: span 3;
    }

    &:has(> .admin-button--primary:nth-last-child(3)) > :nth-child(2) {
      grid-column: 1 / span 3;
    }

    &:has(> .admin-button--primary:nth-last-child(4)) > :nth-child(n + 2) {
      grid-column: span 2;
    }

    &:has(> .admin-button--primary:nth-last-child(4)) > :nth-child(2) {
      grid-column: 1 / span 2;
    }

    // Five buttons: the first two share a row.
    &:has(> :nth-child(5)) > :nth-child(-n + 2) {
      grid-column: span 3;
    }
  }
}

.admin .page__lead {
  margin: 0.125rem 0 0.875rem;
  color: var(--ui-text-muted);
  font-size: 0.875rem;

  @media (width <= 43.75rem) {
    margin-bottom: 0.5rem;
  }
}

.page__content {
  margin-top: 0.625rem;
}

.admin .page__waking {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin: 0 0 0.625rem;
  color: var(--ui-text-muted);
  font-size: 0.84375rem;
}
</style>
