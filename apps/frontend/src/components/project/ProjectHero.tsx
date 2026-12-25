import React from "react"
import Link from "next/link"
import cn from "classnames"
import { container, focusRing } from "../blog/shared"
import BuiltWith from "./BuiltWith"
import { ProjectPageContent } from "./project"

const Breadcrumb = ({ title }: { title: string }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center font-display text-[14px] leading-5 text-ink">
      {[
        { label: "Home", href: "/" },
        { label: "Projects", href: "/projects" },
      ].map(({ label, href }) => (
        <li key={href} className="flex items-center">
          <Link
            href={href}
            className={cn(
              "-my-3 py-3 underline-offset-4 hover:text-ink hover:underline",
              focusRing,
            )}
          >
            {label}
          </Link>
          <span aria-hidden className="px-2">
            /
          </span>
        </li>
      ))}
      <li aria-current="page" className="min-w-0 wrap-anywhere">
        {title}
      </li>
    </ol>
  </nav>
)

const ProjectHero = ({ project }: { project: ProjectPageContent }) => {
  const { title, tagline, tools } = project

  return (
    <div className="bg-cream">
      <div className={cn(container, "pt-10 pb-8 lg:pt-20 lg:pb-14")}>
        <Breadcrumb title={title} />

        <div className="mt-5 flex flex-col gap-5 lg:mt-8">
          <h1 className="font-display text-[36px] leading-[1.111] font-bold wrap-anywhere text-ink lg:text-[60px] lg:leading-none">
            {title}
          </h1>

          {tagline && (
            <p className="max-w-[860px] font-display text-[18px] leading-[1.444] wrap-anywhere text-neutral-gray lg:text-[24px] lg:leading-[1.333]">
              {tagline}
            </p>
          )}
        </div>

        {tools.length > 0 && <BuiltWith tools={tools} />}
      </div>
    </div>
  )
}

export default ProjectHero
