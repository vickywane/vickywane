import React from "react"
import { ProjectPageContent } from "./project"
import ProjectHero from "./ProjectHero"
import WriteUp from "./WriteUp"

/*
  /projects/<slug> (design/portfolio.pen → Live Site (Project)): the hero, then
  the write-up, when the project has one.
*/
const ProjectPage = ({ project }: { project: ProjectPageContent }) => (
  <main>
    <ProjectHero project={project} />
    {project.body && <WriteUp body={project.body} />}
  </main>
)

export default ProjectPage
