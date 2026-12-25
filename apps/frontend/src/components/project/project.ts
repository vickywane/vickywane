import {
  ProjectBody,
  ProjectImage as SanityProjectImage,
  Projects,
} from "@/data/schema"
import { plainText, tidy } from "@/components/heros/home/recentItems"

/** A project as PROJECT_QUERY returns it. */
export type SanityProject = Partial<Projects> & { _id: string }

export interface CloudinaryAsset {
  publicId: string
  type: "image" | "video"
  width?: number
  height?: number
}

/** A screenshot, or a picture in the write-up. */
export interface Figure {
  image: CloudinaryAsset
  alt: string
  caption?: string
}

export interface VideoSlide {
  kind: "video"
  src: string
  /** The cover, or the address of the video site's own picture. */
  poster?: CloudinaryAsset | string
  caption: string
}

export type ImageSlide = Figure & { kind: "image" }

export type Slide = VideoSlide | ImageSlide

export interface ProjectOverview {
  facts: Array<{ label: string; value: string }>
  links: Array<{ label: string; href: string }>
  /** Such as "18 Nov 2026". */
  updated?: string
}

export interface ProjectPageContent {
  title: string
  tagline?: string
  /** Plain text, for search engines and link previews. */
  summary?: string
  tools: string[]
  slides: Slide[]
  overview: ProjectOverview
  /** For link previews. */
  cover?: CloudinaryAsset
  body?: ProjectBody
}

/** Links typed without a protocol would open under this site. */
const toUrl = (value?: string) => {
  const url = value?.trim()
  if (!url) return undefined
  const absolute = /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
  return /^https?:/i.test(absolute) ? absolute : undefined
}

const isGithub = (url?: string) =>
  /^https?:\/\/(?:www\.)?github\.com(?:\/|$)/i.test(url ?? "")

const toAsset = (asset: Projects["cover"]): CloudinaryAsset | undefined =>
  asset?.public_id && ["image", "video"].includes(asset.resource_type)
    ? {
        publicId: asset.public_id,
        type: asset.resource_type,
        width: asset.width,
        height: asset.height,
      }
    : undefined

/** An image added in Sanity, or undefined while it has no picture yet. */
export const toFigure = (
  { image, alt, caption }: SanityProjectImage,
  fallbackAlt: string,
): Figure | undefined => {
  const asset = toAsset(image)
  if (asset?.type !== "image") return undefined
  return {
    image: asset,
    alt: alt?.trim() || caption?.trim() || fallbackAlt,
    caption: caption?.trim() || undefined,
  }
}

/** The video, then the screenshots. The cover stands in for either. */
const getSlides = (
  project: SanityProject,
  title: string,
  videoPreview?: string,
): Slide[] => {
  const cover = toAsset(project.cover)
  const slides: Slide[] = []

  const src =
    toUrl(project.demo_url) ??
    (cover?.type === "video" ? project.cover?.secure_url : undefined)
  if (src) {
    slides.push({
      kind: "video",
      src,
      poster: cover ?? videoPreview,
      caption: project.demo_caption?.trim() || `Walkthrough of ${title}`,
    })
  }

  const screenshots = (project.screenshots ?? []).flatMap(
    (screenshot, index): ImageSlide[] => {
      const figure = toFigure(screenshot, `${title} screenshot ${index + 1}`)
      return figure ? [{ kind: "image", ...figure }] : []
    },
  )
  if (screenshots.length) return [...slides, ...screenshots]

  if (!slides.length && cover?.type === "image") {
    slides.push({ kind: "image", image: cover, alt: `${title} cover` })
  }
  return slides
}

/** "18 Nov 2026". */
const formatDate = (value?: string) => {
  const date = new Date(value || "")
  if (Number.isNaN(date.getTime())) return undefined
  // Not en-GB, which shortens September to "Sept".
  const month = date.toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  })
  return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`
}

/** An address the way people write it: no protocol, "www." or final slash. */
export const toLabel = (url: string) =>
  url.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/\/$/, "")

const getOverview = (project: SanityProject): ProjectOverview => {
  const url = toUrl(project.url)
  // Older projects keep the repository in the Url field.
  const liveUrl = isGithub(url) ? undefined : url
  const githubUrl =
    toUrl(project.github_url) ?? (isGithub(url) ? url : undefined)
  const packageUrl = toUrl(project.package_url)

  const facts = [
    { label: "Role", value: project.role?.trim() },
    { label: "Platforms", value: project.platforms?.trim() },
    { label: "Status", value: project.status },
  ]
  const links = [
    { label: liveUrl && toLabel(liveUrl), href: liveUrl },
    { label: "GitHub", href: githubUrl },
    {
      label:
        packageUrl &&
        (/^https?:\/\/(?:www\.)?npmjs\.com\//i.test(packageUrl)
          ? "npm"
          : toLabel(packageUrl)),
      href: packageUrl,
    },
  ]

  return {
    facts: facts.flatMap(({ label, value }) =>
      value ? [{ label, value }] : [],
    ),
    links: links.flatMap(({ label, href }) =>
      label && href ? [{ label, href }] : [],
    ),
    updated: formatDate(project._updatedAt),
  }
}

type BodyItem = ProjectBody[number]

/** Every block of the body that shows something. */
const hasContent = (item: BodyItem) =>
  item._type !== "block" || Boolean(plainText([item]).trim())

/** Keeps letters of any language, unlike a project's slug. */
const toAnchor = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")

/** An id for each heading to link to, by the block's key in Sanity. */
export const getHeadingIds = (body: ProjectBody) => {
  const taken = new Set<string>()

  return new Map(
    body.flatMap((item): Array<[string, string]> => {
      if (item._type !== "block" || !/^h[23]$/.test(item.style)) return []

      const base = toAnchor(plainText([item])) || "section"
      let id = base
      for (let n = 2; taken.has(id); n++) id = `${base}-${n}`
      taken.add(id)
      return [[item._key, id]]
    }),
  )
}

/** What /projects/<slug> shows for a project from Sanity. */
export const toProjectPage = (
  project: SanityProject,
  videoPreview?: string,
): ProjectPageContent => {
  const writeUp = (project.body ?? []).filter(hasContent)
  // Without a write-up, the page shows the Description in its place.
  const body = writeUp.length
    ? writeUp
    : ((project.description ?? []) as ProjectBody).filter(hasContent)
  const title = tidy(project.name) || "Untitled project"

  const description = plainText(project.description).trim()
  const summary =
    project.summary?.trim() || description.split("\n\n")[0].trim() || undefined

  return {
    title,
    tagline: project.teaser?.trim() || undefined,
    summary,
    tools: [
      ...new Set(((project.project_tools ?? []) as string[]).map(tidy)),
    ].filter(Boolean),
    slides: getSlides(project, title, videoPreview),
    overview: getOverview(project),
    cover: toAsset(project.cover),
    body: body.length ? body : undefined,
  }
}
