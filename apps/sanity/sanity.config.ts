import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure, SINGLETON_TYPES} from './structure'

import {codeInput} from '@sanity/code-input'
import {cloudinaryImageSource, cloudinarySchemaPlugin} from 'sanity-plugin-cloudinary'

export default defineConfig({
  name: 'default',
  title: 'oldlace-penguin',

  projectId: 'ymomkzct',
  dataset: 'production',

  plugins: [structureTool({structure}), visionTool(), cloudinarySchemaPlugin(), codeInput()],

  form: {
    image: {
      assetSources: (previousAssetSources, context) => {
        // @ts-ignore
        if (context.currentUser?.roles.includes('cloudinaryAccess')) {
          // appends cloudinary as an asset source
          return [...previousAssetSources, cloudinaryImageSource]
        }

        // @ts-ignore
        if (context.currentUser?.roles.includes('onlyCloudinaryAccess')) {
          return [cloudinaryImageSource]
        }
        // dont add cloudnary as an asset sources
        return previousAssetSources
      },
    },
  },

  schema: {
    types: schemaTypes,
    // No "new Site settings" option: there is only ever the one document.
    templates: templates => templates.filter(({schemaType}) => !SINGLETON_TYPES.has(schemaType)),
  },

  document: {
    // A singleton can't be duplicated or deleted, only edited and published.
    actions: (actions, {schemaType}) =>
      SINGLETON_TYPES.has(schemaType)
        ? actions.filter(({action}) => action !== 'duplicate' && action !== 'delete' && action !== 'unpublish')
        : actions,
  },
})
