import {
  ProjectBody,
  ProjectImage as SanityProjectImage,
  Projects,
} from "@/data/schema"
import { parseRepository, RepositoryRef } from "@/data/github"
import { plainText, tidy } from "@/components/heros/home/recentItems"

/** A project as PROJECT_QUERY returns it. */
export type SanityProject = Partial<Projects> & { _id: string }

export type SectionId = "demo" | "write-up" | "repository"

export interface ProjectSection {
  id: SectionId
  label: string
}

export interface VideoSlide {
  kind: "video"
  src: string
  /** A Cloudinary URL to size with `cloudinaryUrl`. */
  poster?: CloudinaryAsset
  caption: string
}

export interface ImageSlide {
  kind: "image"
  image: CloudinaryAsset
  alt: string
  caption?: string
}

export type Slide = VideoSlide | ImageSlide

export interface CloudinaryAsset {
  publicId: string
  type: "image" | "video"
  width?: number
  height?: number
}

export interface Heading {
  /** The block's key in Sanity. */
  key: string
  id: string
  text: string
}

export interface WriteUpContent {
  body: ProjectBody
  headings: Heading[]
  minutes: number
  updated?: string
}

export interface ProjectPageContent {
  title: string
  tagline?: string
  /** A string, or the Description with its links. */
  intro?: string | NonNullable<Projects["description"]>
  /** Plain text, for search engines and link previews. */
  summary?: string
  status?: string
  /** Such as "26th Mar 2026". */
  date?: string
  /** Only when it isn't the repository, which older projects repeat here. */
  liveUrl?: string
  githubUrl?: string
  repository?: RepositoryRef
  tools: string[]
  slides: Slide[]
  writeUp?: WriteUpContent
  sections: ProjectSection[]
}

const WORDS_PER_MINUTE = 200

const parseDate = (date?: string) => {
  const parsed = new Date(date || "")
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

const monthAndYear = (date: Date) =>
  // Not en-GB, which shortens September to "Sept".
  date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })

const ordinal = (day: number) => {
  const isTeen = day > 10 && day < 14
  return `${day}${(!isTeen && ["th", "st", "nd", "rd"][day % 10]) || "th"}`
}

/** "26th Mar 2026". */
const formatDate = (value?: string) => {
  const date = parseDate(value)
  return date && `${ordinal(date.getUTCDate())} ${monthAndYear(date)}`
}

/** "18 Nov 2026". */
const formatUpdated = (value?: string) => {
  const date = parseDate(value)
  return date && `${date.getUTCDate()} ${monthAndYear(date)}`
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
export const toImageSlide = (
  { image, alt, caption }: SanityProjectImage,
  fallbackAlt: string,
): ImageSlide | undefined => {
  const asset = toAsset(image)
  if (asset?.type !== "image") return undefined
  return {
    kind: "image",
    image: asset,
    alt: alt?.trim() || caption?.trim() || fallbackAlt,
    caption: caption?.trim() || undefined,
  }
}

/** The video, then the screenshots. The cover stands in for either. */
const getSlides = (project: SanityProject, title: string): Slide[] => {
  const cover = toAsset(project.cover)
  const slides: Slide[] = []

  const demoUrl = toUrl(project.demo_url)
  const coverVideo = cover?.type === "video" && project.cover.secure_url
  if (demoUrl || coverVideo) {
    slides.push({
      kind: "video",
      src: demoUrl || coverVideo,
      poster: cover,
      caption: project.demo_caption?.trim() || `Walkthrough of ${title}`,
    })
  }

  const screenshots = (project.screenshots ?? []).flatMap(
    (screenshot, index) =>
      toImageSlide(screenshot, `${title} screenshot ${index + 1}`) ?? [],
  )
  if (screenshots.length) return [...slides, ...screenshots]

  if (!slides.length && cover?.type === "image") {
    slides.push({ kind: "image", image: cover, alt: `${title} cover` })
  }
  return slides
}

type BodyItem = ProjectBody[number]

/** Every block of the body that shows something. */
const hasContent = (item: BodyItem) =>
  item._type !== "block" || Boolean(plainText([item]).trim())

/** The ids of the page's own sections, which a heading can't take too. */
const RESERVED_IDS: SectionId[] = ["demo", "write-up", "repository"]

/** Keeps letters of any language, unlike a project's slug. */
const toAnchor = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")

export const getHeadings = (body: ProjectBody): Heading[] => {
  const taken = new Set<string>(RESERVED_IDS)

  return body.flatMap(item => {
    if (item._type !== "block" || item.style !== "h2") return []
    const text = plainText([item]).trim()
    if (!text) return []

    const base = toAnchor(text) || "section"
    let id = base
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`
    taken.add(id)
    return { key: item._key, id, text }
  })
}

/** Counts the prose, the captions and the code. */
const countWords = (body: ProjectBody) =>
  body
    .map(item => {
      if (item._type === "block") return plainText([item])
      if (item._type === "projectImage") return item.caption
      if (item._type === "codeField") return item.code
      return item.text
    })
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length

const getWriteUp = (project: SanityProject): WriteUpContent | undefined => {
  const body = (project.body ?? []).filter(hasContent)
  if (!body.length) return undefined
  return {
    body,
    headings: getHeadings(body),
    minutes: Math.max(1, Math.round(countWords(body) / WORDS_PER_MINUTE)),
    updated: formatUpdated(project._updatedAt),
  }
}

/** What /projects/<slug> shows for a project from Sanity. */
export const toProjectPage = (project: SanityProject): ProjectPageContent => {
  const title = tidy(project.name) || "Untitled project"
  const slides = getSlides(project, title)
  const writeUp = getWriteUp(project)
  const githubUrl = toUrl(project.github_url)
  const repository = parseRepository(githubUrl)
  const url = toUrl(project.url)

  const description = plainText(project.description).trim()
  const summary =
    project.summary?.trim() || description.split("\n\n")[0].trim() || undefined

  const hasVideo = slides[0]?.kind === "video"
  const sections: Array<ProjectSection | false> = [
    slides.length > 0 && {
      id: "demo",
      label: hasVideo ? "Walkthrough" : "Screenshots",
    },
    writeUp !== undefined && { id: "write-up", label: "Write-up" },
    repository !== undefined && { id: "repository", label: "Repository" },
  ]

  return {
    title,
    tagline: project.teaser?.trim() || undefined,
    // Without a write-up, nothing else on the page has the rest of it.
    intro: !writeUp && description ? project.description : summary,
    summary,
    status: project.status,
    date: formatDate(project.publish_date),
    liveUrl: isGithub(url) ? undefined : url,
    githubUrl,
    repository,
    tools: [
      ...new Set(((project.project_tools ?? []) as string[]).map(tidy)),
    ].filter(Boolean),
    slides,
    writeUp,
    sections: sections.filter(section => section !== false),
  }
}
