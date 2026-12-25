import React from "react"
import Link from "next/link"
import cn from "classnames"
import { FiStar } from "react-icons/fi"
import { focusRing } from "../blog/shared"
import { Tools } from "./ProjectPreview"
import { ProjectItem } from "./projects"

/** The mobile list, which has no preview: each row describes its project. */
const ProjectList = ({ projects }: { projects: ProjectItem[] }) => (
  <ul className="lg:hidden">
    {projects.map(({ id, title, href, type, year, stars, summary, tools }) => (
      <li
        key={id}
        // `relative` holds the link's tap area, and the hidden "stars" text as in
        // ProjectTabs.
        className="relative flex flex-col gap-2 border-b-[0.5px] border-hairline py-5 last:border-b-0"
      >
        <h3 className="wrap-anywhere font-display text-[18px] leading-[1.25] font-medium tracking-[-0.2px] text-ink">
          {/* Its tap area covers the whole row. Not prefetched, as in ProjectTabs. */}
          <Link
            href={href}
            prefetch={false}
            className={cn("after:absolute after:inset-0", focusRing)}
          >
            {title}
          </Link>
        </h3>
        {(type || year || stars) && (
          <p className="flex items-center gap-2.5 font-code text-[12px] leading-[1.35] text-body">
            {[type, year].filter(Boolean).join(" · ")}
            {stars && (
              <span className="flex items-center gap-[5px] text-[13px]">
                <FiStar aria-hidden size={13} className="text-dark-teal" />
                {stars}
                <span className="sr-only">
                  {stars === 1 ? " star" : " stars"}
                </span>
              </span>
            )}
          </p>
        )}
        {summary && (
          <p className="wrap-anywhere font-body text-[15px] leading-[1.55] text-body">
            {summary}
          </p>
        )}
        <Tools tools={tools} className="gap-1.5 pt-1" />
      </li>
    ))}
  </ul>
)

export default ProjectList
