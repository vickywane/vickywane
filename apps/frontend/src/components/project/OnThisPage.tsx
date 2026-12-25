"use client"

import React from "react"
import cn from "classnames"
import { useActiveSection } from "@/hooks/useActiveSection"
import { focusRing } from "../blog/shared"
import { ProjectSection } from "./project"
import { monoLabel } from "./ui"

/** Links to the page's sections. On mobile they are boxes that scroll sideways. */
const OnThisPage = ({ sections }: { sections: ProjectSection[] }) => {
  const activeId = useActiveSection(sections.map(({ id }) => id))

  return (
    <nav
      aria-label="On this page"
      className="mt-5 lg:mt-8 lg:flex lg:items-center lg:gap-8 lg:border-t lg:border-hairline lg:pt-6"
    >
      <span aria-hidden className={cn(monoLabel, "hidden text-body lg:block")}>
        On this page
      </span>
      {/* The padding keeps the focus ring from being cut off. */}
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:-mx-12 md:px-12 lg:mx-0 lg:gap-8 lg:overflow-visible lg:p-0">
        {sections.map(({ id, label }, index) => {
          const isActive = id === activeId
          return (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "flex h-11 items-center border border-ink px-[13px] font-display text-[14px] leading-5 whitespace-nowrap underline-offset-4 transition-colors lg:h-auto lg:border-0 lg:bg-transparent lg:px-0 lg:text-[15px] lg:hover:text-dark-teal lg:hover:underline",
                  isActive
                    ? "bg-ink text-white lg:text-dark-teal lg:underline"
                    : "text-ink",
                  focusRing,
                )}
              >
                {`${String(index + 1).padStart(2, "0")}\u00a0 ${label}`}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default OnThisPage
