import type {StructureResolver} from 'sanity/structure'
import {SITE_SETTINGS_ID} from './schemaTypes/siteSettings'

// Site settings is a single document, so it opens directly instead of as a list.
const SINGLETON_TYPES = new Set(['siteSettings'])

export const structure: StructureResolver = S =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .id(SITE_SETTINGS_ID)
        .child(S.document().schemaType('siteSettings').documentId(SITE_SETTINGS_ID)),
      S.divider(),
      ...S.documentTypeListItems().filter(item => !SINGLETON_TYPES.has(item.getId() ?? '')),
    ])

export {SINGLETON_TYPES}
