import { Article, Projects } from "@/data/schema"
import { getBlogUrl } from "@/utils/linkTransforms"
import { plainText, tidy } from "@/components/heros/home/recentItems"

/** A project as PROJECTS_QUERY returns it: the write-up is already looked up. */
export type SanityProject = Omit<Partial<Projects>, "write_up"> & {
  _id: string
  write_up?: Pick<Article, "slug" | "is_external" | "url"> | null
}

export type ProjectLinkType = "site" | "repository" | "demo" | "write-up"

export interface ProjectLink {
  type: ProjectLinkType
  href: string
  isExternal: boolean
}

export interface ProjectFact {
  label: "Stars" | "Commits" | "Language" | "Updated"
  value: string
}

export interface ProjectCover {
  publicId: string
  isVideo: boolean
  /** Taller than wide: shown whole, as cropping would lose most of it. */
  isPortrait: boolean
}

export interface ProjectItem {
  id: string
  title: string
  type?: string
  year?: string
  /** Such as "Apr 2024". */
  date?: string
  summary: string
  tools: string[]
  cover?: ProjectCover
  stars?: number
  /** Such as "vickywane/figma-ai-tickets". */
  repository?: string
  /** Empty for a project without a repository. */
  facts: ProjectFact[]
  /** The first one is the main button. */
  links: ProjectLink[]
}

const formatDate = (
  date: string | undefined,
  options: Intl.DateTimeFormatOptions,
) => {
  const parsed = new Date(date || "")
  if (Number.isNaN(parsed.getTime())) return undefined
  // Not en-GB, which shortens September to "Sept".
  return parsed.toLocaleDateString("en-US", { ...options, timeZone: "UTC" })
}

const formatMonth = (date?: string) =>
  formatDate(date, { month: "short", year: "numeric" })

const GITHUB_URL = /^(?:https?:\/\/)?(?:www\.)?github\.com(?:\/|$)/i

const getRepository = (url?: string) => {
  const [owner, name] = (url ?? "")
    .trim()
    .replace(GITHUB_URL, "")
    .split(/[?#]/)[0]
    .split("/")
  return owner && name ? `${owner}/${name.replace(/\.git$/, "")}` : undefined
}

const getCover = (cover: Projects["cover"]): ProjectCover | undefined =>
  cover?.public_id
    ? {
        publicId: cover.public_id,
        isVideo: cover.resource_type === "video",
        isPortrait: cover.height > cover.width,
      }
    : undefined

const getLinks = (project: SanityProject): ProjectLink[] => {
  const { url, github_url, demo_url, cover, write_up } = project
  const links: ProjectLink[] = []
  const add = (type: ProjectLinkType, href?: string, isExternal = true) => {
    if (href?.trim()) links.push({ type, href: href.trim(), isExternal })
  }

  // Many projects repeat the repository as their Url: that is not a live site.
  if (url && !GITHUB_URL.test(url.trim())) add("site", url)
  add("repository", github_url)
  add(
    "demo",
    demo_url || (cover?.resource_type === "video" ? cover.secure_url : ""),
  )
  if (write_up?.is_external && write_up.url) add("write-up", write_up.url)
  else if (write_up?.slug?.current)
    add("write-up", getBlogUrl(write_up.slug), false)

  return links
}

const getFacts = (project: SanityProject): ProjectFact[] => {
  if (!project.github_url?.trim()) return []

  const facts: Array<[ProjectFact["label"], string | undefined]> = [
    // A count of zero is left out, so new work never looks unpopular.
    ["Stars", project.repo_stars ? String(project.repo_stars) : undefined],
    [
      "Commits",
      project.repo_commits ? String(project.repo_commits) : undefined,
    ],
    ["Language", project.repo_language?.trim()],
    ["Updated", formatMonth(project.repo_updated_at)],
  ]
  return facts.flatMap(([label, value]) => (value ? [{ label, value }] : []))
}

/** What /projects shows for a project from Sanity. */
export const toProjectItem = (project: SanityProject): ProjectItem => ({
  id: project._id,
  title: tidy(project.name),
  type: project.project_type,
  year: formatDate(project.publish_date, { year: "numeric" }),
  date: formatMonth(project.publish_date),
  summary:
    project.summary?.trim() ||
    plainText(project.description).split("\n\n")[0].trim(),
  tools: ((project.project_tools ?? []) as string[]).map(tidy).filter(Boolean),
  cover: getCover(project.cover),
  stars: project.github_url?.trim()
    ? project.repo_stars || undefined
    : undefined,
  repository: getRepository(project.github_url),
  facts: getFacts(project),
  links: getLinks(project),
})
