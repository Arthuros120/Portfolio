<script setup lang="ts">
import type { MailDocument } from '../../utils/mailDocument'
import { DAY } from '../palette'
import { styles } from '../styles'

// The foot of the e-mail: what the kind of the application asks for (`footerFor`), then the links.
defineProps<{ footer: MailDocument['footer'], name: string }>()
</script>

<template>
  <tr>
    <td
      class="ftm"
      :bgcolor="DAY.deep"
      :style="styles.foot"
    >
      <p
        v-for="paragraph in footer.paragraphs"
        :key="paragraph"
        :style="styles.footLine"
      >
        {{ paragraph }}
      </p>
      <p :style="styles.footLast">
        {{ footer.paragraphs.length ? '' : `${name} · ` }}<template
          v-for="(link, index) in footer.links"
          :key="link.address"
        >
          {{ index > 0 ? ' · ' : '' }}<a
            :href="link.address"
            :style="styles.footLink"
          >{{ link.label }}</a>
        </template>
      </p>
    </td>
  </tr>
</template>
