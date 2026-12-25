import { Projects } from "@/data/schema"
import { plainText, tidy } from "@/components/heros/home/recentItems"
import { getProjectUrl } from "@/utils/linkTransforms"

/** A project as PROJECTS_QUERY returns it. */
export type SanityProject = Partial<Projects> & { _id: string }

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

export interface ProjectRepository {
  /** Such as "vickywane/figma-ai-tickets". */
  name: string
  href: string
}

export interface ProjectItem {
  id: string
  title: string
  /** Its page. */
  href: string
  type?: string
  year?: string
  /** Such as "Apr 2024". */
  date?: string
  summary: string
  tools: string[]
  cover?: ProjectCover
  stars?: number
  repository?: ProjectRepository
  /** Empty for a project without a repository. */
  facts: ProjectFact[]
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

const getRepository = (url?: string): ProjectRepository | undefined => {
  const href = url?.trim()
  if (!href) return undefined

  const path = href.replace(GITHUB_URL, "").split(/[?#]/)[0]
  const [owner, name] = path.split("/")
  return {
    href,
    name:
      owner && name
        ? `${owner}/${name.replace(/\.git$/, "")}`
        : href.replace(/^https?:\/\//i, ""),
  }
}

const getCover = (cover: Projects["cover"]): ProjectCover | undefined =>
  cover?.public_id
    ? {
        publicId: cover.public_id,
        isVideo: cover.resource_type === "video",
        isPortrait: cover.height > cover.width,
      }
    : undefined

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
  href: getProjectUrl(project),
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
})
