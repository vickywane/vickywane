import { PROJECT_LINKS_QUERY } from "@/data/gqols"
import { Projects } from "@/data/schema"
import { getProjectUrl } from "@/utils/linkTransforms"
import { SanityClient } from "@/utils/Sanity"

export interface ProjectLink {
  id: string
  /** Such as "/projects/relay". */
  path: string
  updatedAt: string
}

/** The local dev server also shows drafts, to check them before publishing. */
export const PROJECT_PERSPECTIVE =
  process.env.NODE_ENV === "development" ? "drafts" : "published"

/**
 * Server only: every project's address, newest first. A project
 * without a slug has one made from its title, so it can't be looked up in Sanity.
 */
export const getProjectLinks = async (): Promise<ProjectLink[]> => {
  const projects = await SanityClient().fetch<Array<
    Pick<Projects, "_id" | "name" | "slug" | "_updatedAt">
  > | null>(PROJECT_LINKS_QUERY, {}, { perspective: PROJECT_PERSPECTIVE })

  return (projects ?? []).map(project => ({
    id: project._id,
    path: getProjectUrl(project),
    updatedAt: project._updatedAt,
  }))
}
