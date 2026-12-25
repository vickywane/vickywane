import {defineArrayMember, defineField, defineType} from 'sanity'

// const projectData = [
//     {
//       name: "Email Application Extractor",
//       description:
//         " MyCurrency is a project for visualizing currency trends over a selected period. The Great British Pound (GBP), American Dollar (USD), Canadian Dollar (CAD), and Ghana Cedis (GHS) were the currencies selected to work within this project.",
//       tools: [
//         "AWS SageMake",
//         "AWS S3 Buckets",
//         "AWS APIGateway",
//         "AWS DynamoDB",
//         "AWS Lambda Functions",
//       ],
//       project_image:
//         "v1718966044/personal-portfolio-app/projects/hvemi0lu6nbkapskbs6m.png",
//     },
//   ]

export default defineType({
  name: 'projects',
  title: 'Engineering Projects',
  type: 'document',
  fieldsets: [
    {
      name: 'repository',
      title: 'Repository facts',
      description:
        'Copied from GitHub. Shown on /projects when the project has a GitHub URL; empty ones are left out.',
      options: {columns: 2},
    },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description:
        'The project page is at /projects/<slug>. Without one, the link is made from the title.',
      options: {
        source: 'name',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'url',
      title: 'Url',
      type: 'string',
    }),
    defineField({
      name: 'github_url',
      title: 'GitHub URL',
      type: 'string',
    }),
    defineField({
      name: 'project_type',
      title: 'Type',
      type: 'string',
      description: 'Shown next to the project on /projects.',
      options: {list: ['Software', 'Hardware', 'Image', 'Sound']},
    }),
    defineField({
      title: 'Description',
      name: 'description',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      description:
        'One or two sentences shown on /projects. Falls back to the first paragraph of Description.',
      validation: Rule => Rule.max(200).warning('Keep the summary under 200 characters'),
    }),
    defineField({
      name: 'teaser',
      title: 'Teaser',
      type: 'string',
      description:
        'One-line summary shown in the home hero\'s "Recent" list, where it falls back to the first sentence of Description, and under the title on the project page.',
      validation: Rule => Rule.max(100).warning('Keep the teaser under 100 characters'),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      description: 'Shown in the Overview on the project page.',
      options: {list: ['In active development', 'Maintained', 'Completed', 'Archived']},
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      description:
        'What you did, such as "Design, build, ship". Shown in the Overview on the project page.',
    }),
    defineField({
      name: 'platforms',
      title: 'Platforms',
      type: 'string',
      description:
        'Where it runs, such as "Web, iOS". Shown in the Overview on the project page.',
    }),
    defineField({
      name: 'package_url',
      title: 'Package URL',
      type: 'url',
      description:
        'Where to install it from, such as its npm page. Shown in the Overview on the project page.',
    }),
    defineField({
      name: 'body',
      title: 'Write-up body',
      type: 'projectBody',
      description:
        'The long write-up on the project page. Without one, the page shows the whole Description instead.',
    }),
    defineField({
      name: 'project_tools',
      type: 'array',
      title: 'Project Tools',
      description:
        'List of tools or technologies used to develop project. Shown as "Built with" on the project page.',
      of: [
        defineArrayMember({
          name: 'tools',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'cover',
      title: 'Cover',
      type: 'cloudinary.asset',
      description: 'Project cover image on Cloudinary',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'demo_url',
      title: 'Demo URL',
      type: 'url',
      description:
        'A video of the project: YouTube, Vimeo, Loom, Mux or a file. Shown first in the Quick dive on the project page.',
    }),
    defineField({
      name: 'demo_caption',
      title: 'Demo caption',
      type: 'string',
      description: 'Shown under the video on the project page.',
    }),
    defineField({
      name: 'screenshots',
      title: 'Screenshots',
      type: 'array',
      of: [defineArrayMember({type: 'projectImage'})],
      description:
        'Shown after the video in the Quick dive on the project page. Without any, it shows the cover.',
    }),
    defineField({
      name: 'write_up',
      title: 'Write-up',
      type: 'reference',
      to: [{type: 'article'}],
      description: 'The article about this project, if there is one. Not shown on the site yet.',
    }),
    defineField({
      name: 'repo_stars',
      title: 'Stars',
      type: 'number',
      fieldset: 'repository',
      validation: Rule => Rule.integer().min(0),
    }),
    defineField({
      name: 'repo_commits',
      title: 'Commits',
      type: 'number',
      fieldset: 'repository',
      validation: Rule => Rule.integer().min(0),
    }),
    defineField({
      name: 'repo_language',
      title: 'Main language',
      type: 'string',
      fieldset: 'repository',
    }),
    defineField({
      name: 'repo_updated_at',
      title: 'Last updated',
      type: 'date',
      fieldset: 'repository',
    }),
    defineField({
      name: 'publish_date',
      title: 'Publish Date',
      type: 'datetime',
    }),
  ],
  preview: {
    select: {
      title: 'name',
      media: 'cover',
    },
  },
})
