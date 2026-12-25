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

/** A picture in the write-up. */
export interface Figure {
  image: CloudinaryAsset
  alt: string
  caption?: string
}

export interface ProjectPageContent {
  title: string
  tagline?: string
  /** A string, or the Description with its links. */
  intro?: string | NonNullable<Projects["description"]>
  /** Plain text, for search engines and link previews. */
  summary?: string
  status?: string
  /** Only when it isn't the repository, which older projects repeat here. */
  liveUrl?: string
  githubUrl?: string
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
export const toProjectPage = (project: SanityProject): ProjectPageContent => {
  const body = (project.body ?? []).filter(hasContent)
  const url = toUrl(project.url)

  const description = plainText(project.description).trim()
  const summary =
    project.summary?.trim() || description.split("\n\n")[0].trim() || undefined

  return {
    title: tidy(project.name) || "Untitled project",
    tagline: project.teaser?.trim() || undefined,
    // Without a write-up, nothing else on the page has the rest of it.
    intro: !body.length && description ? project.description : summary,
    summary,
    status: project.status,
    liveUrl: isGithub(url) ? undefined : url,
    // Older projects keep the repository in the Url field.
    githubUrl: toUrl(project.github_url) ?? (isGithub(url) ? url : undefined),
    cover: toAsset(project.cover),
    body: body.length ? body : undefined,
  }
}
