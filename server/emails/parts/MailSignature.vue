<script setup lang="ts">
import type { MailDocument } from '../../utils/mailDocument'
import { styles } from '../styles'
import MailPicture from './MailPicture.vue'

// Who writes, beside the boat of the site.
defineProps<{ signature: MailDocument['signature'] }>()
</script>

<template>
  <table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
  >
    <tbody>
      <tr>
        <td
          class="sig"
          width="42"
          valign="middle"
          :style="{ ...styles.signature, ...styles.signatureImage }"
        >
          <MailPicture
            name="boat"
            :width="42"
            :height="56"
            style="display:block;border:0"
          />
        </td>
        <td
          class="sig txt"
          valign="middle"
          :style="{ ...styles.signature, ...styles.signatureText }"
        >
          <div
            class="mut"
            :style="styles.muted"
          >
            {{ signature.closing }}
          </div>
          <div
            class="nam stg"
            :style="styles.strong"
          >
            {{ signature.name }}
          </div>
          <div>{{ signature.role }} · {{ signature.location }}</div>
          <div>
            <template
              v-for="(link, index) in signature.links"
              :key="link.address"
            >
              {{ index > 0 ? ' · ' : '' }}<a
                class="lnk"
                :href="link.address"
                :style="styles.link"
              >{{ link.label }}</a>
            </template>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>
