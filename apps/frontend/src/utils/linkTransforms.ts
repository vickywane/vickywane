import { Article, Projects } from "@/data/schema"

export const getBlogUrl = (slug : Article['slug']) => {
    return `/blog/${slug?.current}`
  }

/** As Sanity's "Generate" button makes a slug. */
const slugify = (text = "") =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** A project without a slug is linked by its title, or else its id. */
export const getProjectUrl = ({
  _id,
  name,
  slug,
}: Pick<Projects, "_id" | "name" | "slug">) =>
  `/projects/${slug?.current || slugify(name) || _id}`
