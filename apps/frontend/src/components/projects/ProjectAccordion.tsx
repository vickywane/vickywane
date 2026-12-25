import React, { useState } from "react"
import { flushSync } from "react-dom"
import cn from "classnames"
import { FiChevronDown, FiChevronUp, FiStar } from "react-icons/fi"
import ProjectDetails from "./ProjectDetails"
import { ProjectItem } from "./projects"

/**
 * The mobile list: tapping a project opens its details in place. One is open at
 * a time, the first one to begin with.
 */
const ProjectAccordion = ({
  idPrefix,
  projects,
}: {
  idPrefix: string
  projects: ProjectItem[]
}) => {
  const [openId, setOpenId] = useState<string | undefined>(projects[0]?.id)

  const toggle = (id: string, row: HTMLElement) => {
    const { top } = row.getBoundingClientRect()
    flushSync(() => setOpenId(openId === id ? undefined : id))

    // Closing a project further up moves the page: keep the tapped row where
    // it was.
    if (row.getBoundingClientRect().top === top) return
    row.style.scrollMarginTop = `${top}px`
    row.scrollIntoView({ block: "start", behavior: "instant" })
    row.style.scrollMarginTop = ""
  }

  return (
    <ul className="[overflow-anchor:none] lg:hidden">
      {projects.map((project, index) => {
        const { id, title, type, year, stars } = project
        const isOpen = id === openId
        const detailsId = `${idPrefix}-details-${id}`
        const Chevron = isOpen ? FiChevronUp : FiChevronDown

        return (
          <li key={id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={detailsId}
                onClick={event => toggle(id, event.currentTarget)}
                // `relative` holds the hidden "stars" text, as in ProjectTabs.
                className={cn(
                  "relative flex w-full cursor-pointer items-center gap-3 py-3.5 text-left text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dark-teal",
                  isOpen
                    ? "border-[0.5px] border-ink bg-soft-yellow-green px-4"
                    : "border-b-[0.5px] border-hairline",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="wrap-anywhere font-display text-[19px] leading-[1.25] font-medium tracking-[-0.2px]">
                    {title}
                  </span>
                  <span
                    className={cn(
                      "flex items-center gap-2.5 font-code text-[12px] leading-[1.35]",
                      !isOpen && "text-body",
                    )}
                  >
                    {[type, year].filter(Boolean).join(" · ")}
                    {stars && (
                      <span className="flex items-center gap-[5px] text-[13px]">
                        <FiStar
                          aria-hidden
                          size={13}
                          className={cn(!isOpen && "text-dark-teal")}
                        />
                        {stars}
                        <span className="sr-only">
                          {stars === 1 ? " star" : " stars"}
                        </span>
                      </span>
                    )}
                  </span>
                </span>
                <Chevron aria-hidden size={20} className="shrink-0" />
              </button>
            </h3>
            <div
              id={detailsId}
              hidden={!isOpen}
              className="border-x-[0.5px] border-b-[0.5px] border-ink bg-white"
            >
              <ProjectDetails project={project} isFirst={index === 0} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default ProjectAccordion
