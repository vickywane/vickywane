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

/**
 * Server only: every published project's address, newest first. A project
 * without a slug has one made from its title, so it can't be looked up in Sanity.
 */
export const getProjectLinks = async (): Promise<ProjectLink[]> => {
  const projects = await SanityClient().fetch<
    Array<Pick<Projects, "_id" | "name" | "slug" | "_updatedAt">> | null
  >(PROJECT_LINKS_QUERY, {}, { perspective: "published" })

  return (projects ?? []).map(project => ({
    id: project._id,
    path: getProjectUrl(project),
    updatedAt: project._updatedAt,
  }))
}
