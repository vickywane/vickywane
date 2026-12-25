import React from "react"
import { GithubRepository } from "@/data/github"
import { ProjectPageContent } from "./project"
import ProjectHero from "./ProjectHero"
import RepositoryCard from "./RepositoryCard"
import Slideshow from "./Slideshow"
import { Section } from "./ui"
import WriteUp from "./WriteUp"

const getDemoIntro = (slides: ProjectPageContent["slides"]) => {
  const hasVideo = slides[0].kind === "video"
  if (slides.length === 1) {
    return hasVideo ? "A short walkthrough." : "What it looks like."
  }
  return hasVideo
    ? "A short walkthrough first, then screenshots of each part of the product. Use the arrows or pick an item below."
    : "Screenshots of each part of the product. Use the arrows or pick an item below."
}

/*
  /projects/<slug> (design/portfolio.pen → Live Site (Project)): the hero, then
  the demo, the write-up and the repository. A section the project has nothing
  for is left out, along with its link.
*/
const ProjectPage = ({
  project,
  github,
}: {
  project: ProjectPageContent
  github: GithubRepository | null
}) => {
  const { title, summary, slides, writeUp, repository, githubUrl, tools } =
    project

  return (
    <main>
      <ProjectHero project={project} />
      {slides.length > 0 && (
        <Section
          id="demo"
          title={slides[0].kind === "video" ? "Demo" : "Screenshots"}
          intro={getDemoIntro(slides)}
          className="bg-white"
        >
          <Slideshow slides={slides} />
        </Section>
      )}
      {writeUp && <WriteUp title={title} content={writeUp} />}
      {repository && githubUrl && (
        <RepositoryCard
          repository={repository}
          href={githubUrl}
          github={github}
          fallback={{ description: summary, tools }}
        />
      )}
    </main>
  )
}

export default ProjectPage
