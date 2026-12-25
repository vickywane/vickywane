"use client"

import React, { useId, useState } from "react"
import cn from "classnames"
import { container } from "../blog/shared"
import ProjectList from "./ProjectList"
import ProjectPreview from "./ProjectPreview"
import ProjectTabs, { panelId, tabId } from "./ProjectTabs"
import { ProjectItem } from "./projects"

/** Keeps the panel's height in `--panel-height`, for where it sticks. */
const measurePanel = (panel: HTMLDivElement) => {
  const observer = new ResizeObserver(() =>
    panel.style.setProperty("--panel-height", `${panel.offsetHeight}px`),
  )
  observer.observe(panel)
  return () => observer.disconnect()
}

/*
  /projects (design/portfolio.pen → Live Site (Projects)). On desktop, pointing
  at or focusing a project shows it in the preview next to the list, where the
  last one stays. On mobile there is only the list.
*/
const ProjectsIndex = ({ projects }: { projects: ProjectItem[] }) => {
  const idPrefix = useId()
  const [shownId, setShownId] = useState<string | undefined>(projects[0]?.id)
  const headingId = `${idPrefix}-heading`

  return (
    <main className="bg-cream">
      <div className="border-b-[0.5px] border-ink bg-white lg:border-b">
        <div className={cn(container, "py-7 lg:py-16")}>
          <h1 className="max-w-[760px] font-display text-[28px] leading-[1.1] font-bold tracking-[-0.56px] text-dark-teal lg:text-[40px] lg:tracking-[-0.8px]">
            I build with code, wires, <br />
            pixels and sound
          </h1>
        </div>
      </div>

      <div
        className={cn(
          container,
          "gap-10 pt-8 pb-16 lg:grid lg:grid-cols-[minmax(0,640fr)_minmax(0,504fr)] lg:pt-14 lg:pb-28 xl:gap-14",
        )}
      >
        <div>
          <h2
            id={headingId}
            className="flex items-center border-b border-ink pb-4 font-display text-[20px] leading-[1.25] font-medium text-dark-teal lg:h-16 lg:border-b-2 lg:text-[24px]"
          >
            All projects
          </h2>
          <ProjectTabs
            idPrefix={idPrefix}
            labelledBy={headingId}
            projects={projects}
            shownId={shownId}
            onShow={setShownId}
          />
          <ProjectList projects={projects} />
        </div>

        {/*
          On top of each other, so the page keeps its height between them. The
          shown one follows the reader down the list: it sticks below the header,
          or by its bottom edge when it is taller than the screen.
        */}
        <div className="hidden lg:grid">
          {projects.map((project, index) => (
            <div
              key={project.id}
              ref={measurePanel}
              role="tabpanel"
              id={panelId(idPrefix, project.id)}
              aria-labelledby={tabId(idPrefix, project.id)}
              className={cn(
                "sticky top-[min(119px,calc(100dvh-var(--panel-height,0px)-32px))] col-start-1 row-start-1 min-w-0 self-start border border-ink bg-white",
                project.id !== shownId && "invisible",
              )}
            >
              <ProjectPreview project={project} isFirst={index === 0} />
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

export default ProjectsIndex
