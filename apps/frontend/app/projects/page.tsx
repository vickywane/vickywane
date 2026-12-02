import React from "react"
import { Metadata } from "next"

import Header from "@/components/headers"
import Footer from "@/components/Footer"
import ProjectsSummary from "@/components/Summaries/ProjectsSummary"
import { SanityClient } from "@/utils/Sanity"
import { getFooterContent } from "@/data/siteSettings"
import { PROJECTS_QUERY } from "@/data/gqols"
import { Projects } from "@/data/schema"

/*
  /projects: the projects picked on the homepage document in Sanity. The hero
  nav links here, so Projects is reachable even while its Home section is
  behind the `home-engineering-projects` flag.
*/

export const metadata: Metadata = {
  title: "Victory Nwani | Projects",
  description:
    "Public projects Victory Nwani has built and the technologies behind them.",
}

const getProjects = async (): Promise<Projects[]> => {
  const data = await SanityClient().fetch(PROJECTS_QUERY)
  return (data?.projects ?? []) as Projects[]
}

export default async function ProjectsPage() {
  const [projects, footerContent] = await Promise.all([
    getProjects(),
    getFooterContent(),
  ])

  return (
    <div>
      <Header />
      <main>
        <ProjectsSummary projects={projects} headingAs="h1" />
      </main>
      <Footer content={footerContent} />
    </div>
  )
}
