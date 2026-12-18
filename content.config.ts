import { defineCollection, defineContentConfig } from '@nuxt/content'
import { contentSchemas } from './shared/content/schemas'

/** One data collection per YAML file of `content/`, typed by its schema (Spec 14). */
export default defineContentConfig({
  collections: Object.fromEntries(
    Object.entries(contentSchemas).map(([name, schema]) => [
      name,
      defineCollection({ type: 'data', source: `${name}.yaml`, schema }),
    ]),
  ) as { [K in keyof typeof contentSchemas]: ReturnType<typeof defineCollection> },
})
