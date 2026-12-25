"use client"

import React, { useRef } from "react"
import cn from "classnames"
import { FiChevronDown } from "react-icons/fi"
import { useActiveSection } from "@/hooks/useActiveSection"
import { focusRing } from "../blog/shared"
import { Heading } from "./project"
import { monoLabel } from "./ui"

/** The write-up's headings: a rail on desktop, a box that opens below that. */
const Contents = ({ headings }: { headings: Heading[] }) => {
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const activeId = useActiveSection(headings.map(({ id }) => id))

  return (
    <>
      <details
        ref={detailsRef}
        className="group border border-ink bg-white lg:hidden"
      >
        <summary
          className={cn(
            monoLabel,
            "flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 text-ink [&::-webkit-details-marker]:hidden",
            focusRing,
          )}
        >
          Contents · {headings.length}{" "}
          {headings.length === 1 ? "section" : "sections"}
          <FiChevronDown
            aria-hidden
            size={16}
            className="shrink-0 group-open:rotate-180"
          />
        </summary>
        <ul className="border-t border-hairline py-1">
          {headings.map(({ id, text }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => {
                  // Closed first: it is above the heading, which would move.
                  if (detailsRef.current) detailsRef.current.open = false
                }}
                className={cn(
                  "block px-4 py-3 font-display text-[14px] leading-5 wrap-anywhere text-ink",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dark-teal",
                )}
              >
                {text}
              </a>
            </li>
          ))}
        </ul>
      </details>

      <nav aria-labelledby="contents-title" className="hidden lg:block">
        <p id="contents-title" className={cn(monoLabel, "text-body")}>
          Contents
        </p>
        <ul className="mt-6">
          {headings.map(({ id, text }) => {
            const isActive = id === activeId
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "block border-l-2 py-2.5 pl-[18px] font-display text-[15px] leading-[1.467] wrap-anywhere transition-colors hover:text-dark-teal",
                    isActive
                      ? "border-dark-teal font-medium text-dark-teal"
                      : "border-hairline text-body",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dark-teal",
                  )}
                >
                  {text}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

export default Contents
