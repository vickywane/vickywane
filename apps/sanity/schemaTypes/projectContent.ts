import {defineArrayMember, defineField, defineType} from 'sanity'

/** The Cloudinary picker also offers videos and audio, which these can't show. */
const isImage = (asset?: {resource_type?: string}) =>
  !asset?.resource_type || asset.resource_type === 'image' || 'Pick an image, not a video'

/** An image with a caption: a project's screenshots, and figures in its write-up. */
export const ProjectImage = defineType({
  name: 'projectImage',
  title: 'Image',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'cloudinary.asset',
      validation: Rule => [
        Rule.required(),
        Rule.custom(asset => isImage(asset as {resource_type?: string} | undefined)),
      ],
    }),
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
      description: 'Describes the image for screen readers. Falls back to the caption.',
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
    }),
  ],
  preview: {
    select: {caption: 'caption', alt: 'alt', imageUrl: 'image.secure_url'},
    prepare: ({caption, alt, imageUrl}) => ({title: caption || alt || 'Image', imageUrl}),
  },
})

export const ProjectCallout = defineType({
  name: 'projectCallout',
  title: 'Callout',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'Such as "Heads up".',
    }),
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      rows: 3,
      description: 'Web addresses, with their https://, become links.',
      validation: Rule => Rule.required(),
    }),
  ],
  preview: {
    select: {title: 'label', subtitle: 'text'},
  },
})

export const ProjectQuote = defineType({
  name: 'projectQuote',
  title: 'Quote',
  type: 'object',
  fields: [
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      rows: 3,
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      description: 'Who said it, such as "Store owner, Mar 2026".',
    }),
  ],
  preview: {
    select: {title: 'text', subtitle: 'source'},
  },
})

/** A project's long write-up. */
export const ProjectBody = defineType({
  name: 'projectBody',
  title: 'Project write-up',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Lead', value: 'lead'},
        {title: 'H2', value: 'h2'},
        {title: 'H3', value: 'h3'},
      ],
      lists: [
        {title: 'Bullet', value: 'bullet'},
        {title: 'Numbered', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Strong', value: 'strong'},
          {title: 'Emphasis', value: 'em'},
          {title: 'Code', value: 'code'},
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [{name: 'href', title: 'URL', type: 'url'}],
          },
        ],
      },
    }),
    defineArrayMember({type: 'projectImage'}),
    defineArrayMember({
      type: 'code',
      name: 'codeField',
      title: 'Code',
      options: {withFilename: true},
    }),
    defineArrayMember({type: 'projectQuote'}),
    defineArrayMember({type: 'projectCallout'}),
  ],
})
