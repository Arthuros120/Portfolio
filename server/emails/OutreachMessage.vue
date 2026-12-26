<script setup lang="ts">
import type { MailDocument } from '../utils/mailDocument'
import MailActions from './parts/MailActions.vue'
import MailBrief from './parts/MailBrief.vue'
import MailFiles from './parts/MailFiles.vue'
import MailFooter from './parts/MailFooter.vue'
import MailPicture from './parts/MailPicture.vue'
import MailSignature from './parts/MailSignature.vue'
import { DAY } from './palette'
import { blocks, styles } from './styles'

// The four templates of Spec 22: they differ by what they say (server/utils/mailDocument.ts), never by their look.
// Tables, inline styles and sizes in attributes, because mail apps read little else; the classes serve the style blocks.
defineProps<{ mail: MailDocument }>()
</script>

<template>
  <EHtml :lang="mail.language">
    <EHead>
      <meta
        name="viewport"
        content="width=device-width"
      >
      <meta
        name="color-scheme"
        content="light dark"
      >
      <meta
        name="supported-color-schemes"
        content="light dark"
      >
      <title>{{ mail.subject }}</title>
      <EStyle
        v-for="block in blocks"
        :key="block"
      >
        {{ block }}
      </EStyle>
    </EHead>
    <body
      class="gnd"
      :style="styles.ground"
    >
      <EPreview style="mso-hide:all">
        {{ mail.preheader }}
      </EPreview>
      <div
        class="gnd"
        :lang="mail.language"
        :style="{ padding: '16px 10px', backgroundColor: DAY.ground }"
      >
        <table
          class="crd txt"
          role="presentation"
          align="center"
          width="600"
          cellpadding="0"
          cellspacing="0"
          border="0"
          :bgcolor="DAY.paper"
          :style="styles.card"
        >
          <tbody>
            <tr>
              <td
                class="top"
                :style="styles.top"
              >
                <span
                  class="stg"
                  :style="styles.wordmark"
                ><span
                  class="lnk"
                  :style="styles.link"
                >~/</span>arthur-hamelin</span>
              </td>
            </tr>
            <tr>
              <td>
                <MailPicture
                  name="band"
                  class="bnd"
                  :width="600"
                  :height="124"
                  has-phone
                  :style="styles.band"
                />
              </td>
            </tr>
            <tr>
              <td
                class="bdy"
                :style="styles.body"
              >
                <h1
                  class="ttl stg"
                  :style="styles.title"
                >
                  {{ mail.greeting }}
                </h1>
                <p
                  v-if="mail.reference"
                  :style="styles.referenceLine"
                >
                  <span
                    class="mut"
                    :style="styles.reference"
                  >{{ mail.reference }}</span>
                </p>
                <p
                  v-for="(paragraph, index) in mail.paragraphs"
                  :key="index"
                  class="txt"
                  :style="styles.paragraph"
                >
                  <template
                    v-for="(line, position) in paragraph.split('\n')"
                    :key="position"
                  >
                    <br v-if="position > 0">{{ line }}
                  </template>
                </p>
                <MailBrief
                  v-if="mail.brief"
                  :brief="mail.brief"
                />
                <MailActions
                  v-if="mail.button"
                  :button="mail.button"
                  :link="mail.cvLink"
                />
                <MailFiles
                  v-if="mail.files.length"
                  :files="mail.files"
                />
                <MailSignature :signature="mail.signature" />
              </td>
            </tr>
            <MailFooter
              :footer="mail.footer"
              :name="mail.signature.name"
            />
          </tbody>
        </table>
      </div>
    </body>
  </EHtml>
</template>
