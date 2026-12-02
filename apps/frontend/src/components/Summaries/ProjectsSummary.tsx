"use client"
import React from "react"
import Layout from "@/styles/Layout"
import Project from "../projects/Project"
import { Projects } from "@/data/schema"
import { Typography } from "@/components/ui/Typography"

// On Home it sits behind the `home-engineering-projects` flag (see
// app/page.tsx); /projects always shows it, with the heading as the page's h1.
const ProjectSummary = ({
  projects,
  headingAs = "h2",
}: {
  projects: Projects[]
  headingAs?: "h1" | "h2"
}) => {
  return (
    <Layout classNames="grid gap-8" bg={"#fff8f0"} id="projects">
      <div className="grid gap-2">
        <Typography as={headingAs} styleAs="heading_2" className="[&:span]">
          Life As An <span> Indie Hacker </span>
        </Typography>
        <Typography as="p" styleAs="body">
          Here are some of the public projects I have worked on and the
          technologies I used to build them.
        </Typography>
      </div>

      <div className="grid gap-28">
        {projects.map((project, idx) => (
          <div key={idx}>
            <Project
              order={idx}
              name={project.name}
              description={project.description}
              project_tools={project.project_tools}
              github_url={project.github_url}
              cover={project?.cover}
            />
          </div>
        ))}
      </div>
    </Layout>
  )
}

export default ProjectSummary
