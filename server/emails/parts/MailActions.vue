<script setup lang="ts">
import type { MailLink } from '../../utils/mailDocument'
import { DAY } from '../palette'
import { styles } from '../styles'

// The one button of the e-mail, and the link to the CV beside it.
defineProps<{ button: MailLink, link: MailLink | null }>()
</script>

<template>
  <table
    class="act"
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    :style="styles.actions"
  >
    <tbody>
      <tr>
        <td
          width="1"
          nowrap
          align="center"
          :bgcolor="DAY.accent"
          :style="styles.buttonCell"
        >
          <a
            class="btn"
            :href="button.address"
            :style="styles.button"
          >{{ button.label }}</a>
        </td>
        <td
          class="bes"
          :style="styles.besideButton"
        >
          <a
            v-if="link"
            class="lnk"
            :href="link.address"
            :style="styles.cvLink"
          >{{ link.label }}</a>
        </td>
      </tr>
    </tbody>
  </table>
</template>
