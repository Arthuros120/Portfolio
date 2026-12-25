<script setup lang="ts">
import type { MailDocument } from '../../utils/mailDocument'
import { styles } from '../styles'
import MailPicture from './MailPicture.vue'

// The CVs of a thank-you e-mail, one card each.
defineProps<{ files: MailDocument['files'] }>()
</script>

<template>
  <table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    :style="styles.files"
  >
    <tbody>
      <template
        v-for="(file, index) in files"
        :key="file.address"
      >
        <tr
          v-if="index > 0"
          aria-hidden="true"
        >
          <td
            height="8"
            style="height:8px;font-size:0;line-height:0"
          />
        </tr>
        <tr>
          <td>
            <table
              class="fil"
              role="presentation"
              width="100%"
              cellpadding="0"
              cellspacing="0"
              border="0"
              :style="styles.file"
            >
              <tbody>
                <tr>
                  <td
                    width="18"
                    valign="middle"
                    :style="styles.fileIcon"
                  >
                    <MailPicture
                      name="file"
                      :width="18"
                      :height="18"
                      style="display:block;border:0"
                    />
                  </td>
                  <td :style="styles.fileText">
                    <a
                      class="stg"
                      :href="file.address"
                      :style="styles.fileLink"
                    >{{ file.label }}</a>
                    <div
                      class="mut"
                      :style="styles.fileFormat"
                    >
                      {{ file.format }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </template>
    </tbody>
  </table>
</template>
