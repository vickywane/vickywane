export const SITEMAP_QUERY = `
  *[_type == 'article' || _type == 'blogCategory']{ 
    _id,
    slug, 
    publish_date,

    articles[] -> {
        _id,
        slug
      }
  }
`

export const HOME_QUERY = `
    *[_type == 'homepage'][0]{ 
      _id,
       _createdAt,
       banner_text,
       banner_description,
       hero_pitch,
       banner_image,
       banner_image_alt,
       human_description,
       experiences[] -> {
         name,
         role,
         summary,
         description,
         start_date,
         end_date,
         thumbnail,
         url
       },
       gallery[0] -> {
         all_alt_texts,
         images 
       },
      "articles": articles[] -> {
        _createdAt,
        cover,
        is_external,
        is_travel_featured,
        publish_date,
        summary,
        seo_summary,
        tags,
        url,
        title,
        slug
      },
      "projects": projects[] -> {
        publish_date,
        _id,
        name,
        description,
        teaser,
        github_url,
        url,
        project_tools,
        cover
      },
    engagements[] -> {
        _createdAt,
        _id,
        thumbnail,
        summary,
        teaser,
        event_date,
        type,
        name,
        event_name,
        event_link,
        session_link
     }, 
     notifications[] -> {
        _createdAt,
        _id,
        used_by, 
        notification_text,
        tag_label,
        cta_label,
        cta_url,
        starts_at,
        ends_at
     }, 
    }
`

export const VACATION_PREVIEW_QUERY = `
*[_type == 'vacation_preview']{ 
    _id,
    vacation_name, 
    images, 
    article -> {
      summary,
      title,
      slug
    }
  }
`

export const COMPANIES_QUERY = `
  *[_type == 'company']{ 
    _id,
    _createdAt,
    name, 
    thumbnail,
    company_link
  }
`

export const REVIEWS_QUERY = (type: string) => `
  *[_type == 'review' && review_type[0] == "${type}"]{ 
    _id,
       _createdAt,
       name,
       review_type, 
       review_text,
       reviewer_role,
       company_link,
       thumbnail, 
       reviewer_link,
       company,
       work_duration
  }
`

interface QueryTypeProps {
  type?: string
  slug?: string
}

export const ARTICLES_QUERY = ({ type, slug }: QueryTypeProps) => {
  if (slug) {
    return `*[_type == 'article' && slug.current == "${slug}"] { 
      _id,
      _createdAt,
      cover, 
      body,
      is_external,
      is_travel_featured,
      slug, 
      summary, 
      gallery,
      seo_summary,
      tags,
      title, 
      recommended[] -> {
        _createdAt,
        _id,
        title, 
        summary,
        cover,
        slug
      },
      url,
      publish_date
    }`
  }

  return `
    *[_type == 'article']{
      _id, 
      _createdAt,
      cover, 
      is_external,
      is_travel_featured,
      seo_summary,
      slug, 
      summary, 
      tags,
      title, 
      url,
      publish_date
    }
`
}

export const GET_CATEGORY_QUERY = ({ slug }: QueryTypeProps) => {
  if (slug) {
    return `
    *[_type == 'blogCategory' && slug.current == "${slug}"] { 
        name, 
        slug,
        articles[] -> {
          _createdAt,
          _id,
          title, 
          summary,
          cover,
          slug,
          is_external
        },
        _createdAt
    }
  `
  }

  return `
  *[_type == 'blogCategory'] { 
      slug,
       name, 
      _createdAt,
      articles[] -> {
        _createdAt,
        _id,
        title, 
        summary,
        seo_summary,
        cover,
        is_external,
        url,
        tags,
        publish_date,
        slug
      }
  }
`
}

// What a project's address is made from (see getProjectUrl). Fetch this and
// PROJECT_QUERY with PROJECT_PERSPECTIVE: by default this API version returns a
// draft and its published version as two projects.
export const PROJECT_LINKS_QUERY = `
    *[_type == 'projects'] | order(publish_date desc){
      _id,
      name,
      slug,
      _updatedAt
    }
`

// Everything /projects/<slug> shows, by $id.
export const PROJECT_QUERY = `
    *[_type == 'projects' && _id == $id][0]{
      _id,
      _updatedAt,
      name,
      slug,
      url,
      github_url,
      teaser,
      summary,
      description,
      status,
      role,
      platforms,
      package_url,
      project_tools,
      cover,
      demo_url,
      demo_caption,
      screenshots,
      body
    }
`

// Site-wide copy (the footer sign-off). One document, id "siteSettings".
export const SITE_SETTINGS_QUERY = `
    *[_id == "siteSettings"][0]{
      footer_sign_off,
      career_start_date
    }
`

// Every project, newest first, for /projects. Fetch it with the "published"
// perspective: this API version returns drafts too by default.
export const PROJECTS_QUERY = `
    *[_type == 'projects'] | order(publish_date desc){
      _id,
      name,
      slug,
      project_type,
      description,
      summary,
      github_url,
      project_tools,
      cover,
      publish_date,
      repo_stars,
      repo_commits,
      repo_language,
      repo_updated_at
    }
`
