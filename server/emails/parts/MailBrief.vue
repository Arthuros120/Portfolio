<script setup lang="ts">
import type { MailDocument } from '../../utils/mailDocument'
import { DAY } from '../palette'
import { styles } from '../styles'

// The “En bref” block: three facts read from the content files. A real table, since it has labels and values.
defineProps<{ brief: NonNullable<MailDocument['brief']> }>()
</script>

<template>
  <table
    class="brf"
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    :bgcolor="DAY.tint"
    :style="styles.brief"
  >
    <tbody>
      <tr>
        <td :style="styles.briefInside">
          <h2
            class="lnk"
            :style="styles.briefTitle"
          >
            {{ brief.title }}
          </h2>
          <table
            class="fct"
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
          >
            <tbody>
              <template
                v-for="(fact, index) in brief.facts"
                :key="fact.label"
              >
                <tr
                  v-if="index > 0"
                  class="gap"
                  aria-hidden="true"
                >
                  <td
                    colspan="3"
                    height="8"
                    style="height:8px;font-size:0;line-height:0"
                  />
                </tr>
                <!-- A class, not `:last-child`: Gmail does not know it, and would drop the whole block of the phones. -->
                <tr :class="{ lst: index === brief.facts.length - 1 }">
                  <th
                    class="mut"
                    scope="row"
                    valign="top"
                    :style="styles.factLabel"
                  >
                    {{ fact.label }}
                  </th>
                  <td
                    class="spc"
                    width="12"
                    :style="styles.factSpace"
                  />
                  <td
                    class="fct-value stg"
                    valign="top"
                    :style="styles.fact"
                  >
                    {{ fact.value }}
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</template>
