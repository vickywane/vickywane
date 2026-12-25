import { SITEMAP_QUERY } from "@/data/gqols"
import { getProjectLinks } from "@/data/projectLinks"
import { SanityClient } from "@/utils/Sanity"
import { MetadataRoute } from "next"

const SITE_URL = process.env.NEXT_PUBLIC_DOMAIN

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!SITE_URL) {
    throw new Error("SITE_URL is not defined in environment variables")
  }

  const articles = await SanityClient().fetch(SITEMAP_QUERY)

  const articleUrls = articles.map((item: any) => ({
    url: item?.articles
      ? `${SITE_URL}/blog/category/${item.slug.current?.replace("&", "&amp;")}`
      : `${SITE_URL}/blog/${item.slug.current?.replace("&", "&amp;")}`,
    lastModified: new Date(item.publish_date),
    priority: 1,
  }))

  const projectUrls = (await getProjectLinks()).map(({ path, updatedAt }) => ({
    url: `${SITE_URL}${path.replace("&", "&amp;")}`,
    lastModified: new Date(updatedAt),
    priority: 1,
  }))

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      priority: 1,
    },
    ...articleUrls,
    ...projectUrls,
  ]
}
