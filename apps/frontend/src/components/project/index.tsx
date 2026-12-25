import React from "react"
import { ProjectPageContent } from "./project"
import ProjectHero from "./ProjectHero"
import Slideshow from "./Slideshow"
import { Section } from "./ui"
import WriteUp from "./WriteUp"

/*
  /projects/<slug> (design/portfolio.pen → Project): the hero, the video and
  screenshots, then the write-up beside the project's facts and links. A
  section the project has nothing for is left out.
*/
const ProjectPage = ({ project }: { project: ProjectPageContent }) => (
  <main>
    <ProjectHero project={project} />
    {project.slides.length > 0 && (
      <Section title="Quick dive" className="bg-white">
        <Slideshow slides={project.slides} />
      </Section>
    )}
    <WriteUp project={project} />
  </main>
)

export default ProjectPage
