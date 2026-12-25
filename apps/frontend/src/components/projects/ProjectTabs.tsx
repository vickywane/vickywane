import React, { useRef } from "react"
import cn from "classnames"
import { FiStar } from "react-icons/fi"
import { ProjectItem } from "./projects"

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`

interface ProjectTabsProps {
  idPrefix: string
  labelledBy: string
  projects: ProjectItem[]
  shownId?: string
  /** The mouse is over a project. */
  onPoint: (id: string) => void
  /** The mouse left the list. */
  onLeave: () => void
  /** A project was clicked or focused. */
  onSelect: (id: string) => void
}

/**
 * The desktop list. It is a set of tabs for the preview next to it: Tab goes
 * from the list straight to the preview's links, the arrow keys move between
 * projects.
 */
const ProjectTabs = ({
  idPrefix,
  labelledBy,
  projects,
  shownId,
  onPoint,
  onLeave,
  onSelect,
}: ProjectTabsProps) => {
  const listRef = useRef<HTMLDivElement>(null)

  const onKeyDown = (event: React.KeyboardEvent) => {
    const tabs = Array.from(listRef.current?.children ?? []) as HTMLElement[]
    const current = tabs.indexOf(event.target as HTMLElement)
    const last = tabs.length - 1
    const next = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return

    event.preventDefault()
    // Focusing it selects it.
    tabs[next].focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation="vertical"
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      onMouseLeave={onLeave}
      className="hidden lg:block"
    >
      {projects.map(({ id, title, type, year, stars }) => {
        const isShown = id === shownId

        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={tabId(idPrefix, id)}
            aria-controls={panelId(idPrefix, id)}
            aria-selected={isShown}
            tabIndex={isShown ? 0 : -1}
            // A page that scrolls under a still mouse also sends this event.
            onMouseMove={({ movementX, movementY }) => {
              if (movementX !== 0 || movementY !== 0) onPoint(id)
            }}
            onFocus={() => onSelect(id)}
            onClick={() => onSelect(id)}
            // `relative` holds the hidden "stars" text, which would otherwise make
            // the document taller than the screen.
            className={cn(
              "relative flex min-h-[72px] w-full scroll-mt-24 cursor-pointer items-center gap-5 border-b border-hairline px-4 py-3 text-left font-code text-[13px] leading-[1.35] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dark-teal",
              isShown ? "bg-soft-yellow-green text-ink" : "text-body",
            )}
          >
            <span className="min-w-0 flex-1 wrap-anywhere font-display text-[20px] leading-[1.2] font-medium tracking-[-0.4px] text-ink min-[1440px]:text-[26px]">
              {title}
            </span>
            <span className="flex w-9 shrink-0 items-center gap-[5px]">
              {stars && (
                <>
                  <FiStar
                    aria-hidden
                    size={14}
                    className={cn("shrink-0", !isShown && "text-dark-teal")}
                  />
                  {stars}
                  <span className="sr-only">
                    {stars === 1 ? " star" : " stars"}
                  </span>
                </>
              )}
            </span>
            <span className="w-[72px] shrink-0 font-display text-[14px]">
              {type}
            </span>
            <span className="w-8 shrink-0">{year}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ProjectTabs
