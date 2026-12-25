import React from "react"
import { Metadata } from "next"

import Header from "@/components/headers"
import Footer from "@/components/Footer"
import ProjectsIndex from "@/components/projects"
import { SanityProject, toProjectItem } from "@/components/projects/projects"
import { SanityClient } from "@/utils/Sanity"
import { getFooterContent } from "@/data/siteSettings"
import { PROJECTS_QUERY } from "@/data/gqols"

/* /projects: every project in Sanity, newest first. */

export const metadata: Metadata = {
  title: "Victory Nwani | Projects",
  description:
    "Public projects Victory Nwani has built and the technologies behind them.",
}

const getProjects = async () => {
  const projects = await SanityClient().fetch<SanityProject[] | null>(
    PROJECTS_QUERY,
    {},
    // Leaves out drafts, which the token can read.
    { perspective: "published" },
  )
  return (projects ?? []).map(toProjectItem)
}

export default async function ProjectsPage() {
  const [projects, footerContent] = await Promise.all([
    getProjects(),
    getFooterContent(),
  ])

  return (
    <div>
      <Header />
      <ProjectsIndex projects={projects} />
      <Footer content={footerContent} />
    </div>
  )
}
