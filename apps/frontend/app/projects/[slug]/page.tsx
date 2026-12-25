import React, { cache } from "react"
import { Metadata } from "next"
import { notFound } from "next/navigation"

import Header from "@/components/headers"
import Footer from "@/components/Footer"
import ProjectPage from "@/components/project"
import { cloudinaryUrl } from "@/components/project/cloudinary"
import { SanityProject, toProjectPage } from "@/components/project/project"
import { getGithubRepository } from "@/data/github"
import { PROJECT_QUERY } from "@/data/gqols"
import { getProjectLinks } from "@/data/projectLinks"
import { getFooterContent } from "@/data/siteSettings"
import { SanityClient } from "@/utils/Sanity"

/* /projects/<slug>: one project from Sanity, with its repository on GitHub. */

// Made again at most once an hour, for the numbers from GitHub.
export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

/** Shared by the page and its metadata. */
const getProject = cache(async (slug: string) => {
  const links = await getProjectLinks()
  const link = links.find(({ path }) => path === `/projects/${slug}`)
  if (!link) return undefined

  const project = await SanityClient().fetch<SanityProject | null>(
    PROJECT_QUERY,
    { id: link.id },
    { perspective: "published" },
  )
  return project ? toProjectPage(project) : undefined
})

const getSlug = async (params: Props["params"]) => {
  const { slug } = await params
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject(await getSlug(params))
  if (!project) notFound()

  const title = `Victory Nwani | ${project.title}`
  const description = project.summary ?? project.tagline
  const [slide] = project.slides
  const cover = slide?.kind === "video" ? slide.poster : slide?.image

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      // JPEG, which every link preview can show.
      images: cover ? [cloudinaryUrl(cover, 1200, "f_jpg")] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const project = await getProject(await getSlug(params))
  if (!project) notFound()

  const [github, footerContent] = await Promise.all([
    project.repository ? getGithubRepository(project.repository) : null,
    getFooterContent(),
  ])

  return (
    <div>
      <Header />
      <ProjectPage project={project} github={github} />
      <Footer content={footerContent} />
    </div>
  )
}

export const generateStaticParams = async () =>
  (await getProjectLinks()).map(({ path }) => ({
    slug: path.replace("/projects/", ""),
  }))
