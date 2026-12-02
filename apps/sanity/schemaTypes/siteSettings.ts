import {defineField, defineType} from 'sanity'

/*
  Site-wide copy shown on every page (today: the footer sign-off). There is
  one document, opened from "Site settings" in the desk (see structure.ts).
*/
export const SITE_SETTINGS_ID = 'siteSettings'

export default defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'footer_sign_off',
      title: 'Footer sign-off',
      type: 'string',
      description:
        'Line at the top of the footer. The site adds "N years" after it, linked to /history, so end it where the years should follow, e.g. "Crafted with love and optimism for over".',
      // Separate rules: .warning() would otherwise downgrade required() too.
      validation: Rule => [
        Rule.required(),
        Rule.max(80).warning('Keep the sign-off under 80 characters'),
      ],
    }),
    defineField({
      name: 'career_start_date',
      title: 'Career start date',
      type: 'date',
      description:
        'When you started working as an engineer. The footer counts the full years since this date, so the number stays current on its own.',
      validation: Rule => Rule.required(),
    }),
  ],
  preview: {
    prepare: () => ({title: 'Site settings'}),
  },
})
