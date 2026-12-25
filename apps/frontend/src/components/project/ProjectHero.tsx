import React from "react"
import Link from "next/link"
import cn from "classnames"
import { PortableText, PortableTextComponents } from "@portabletext/react"
import { container, focusRing } from "../blog/shared"
import OnThisPage from "./OnThisPage"
import { ProjectPageContent } from "./project"
import { monoLabel, OutlineLink } from "./ui"
import { TextLink } from "./WriteUpText"

const chip = cn(
  monoLabel,
  "inline-flex items-center gap-2 border border-ink px-[13px] py-2 text-ink",
)

const introComponents: PortableTextComponents = {
  // `pre-line`: descriptions often hold their paragraphs in one block.
  block: {
    normal: ({ children }) => <p className="whitespace-pre-line">{children}</p>,
  },
  marks: { link: TextLink },
}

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
              "-my-3 py-3 underline-offset-4 hover:text-dark-teal hover:underline",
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
  const { title, tagline, intro, status, date, liveUrl, githubUrl, sections } =
    project

  return (
    <div className="bg-cream">
      <div className={cn(container, "pt-10 pb-8 lg:pt-20 lg:pb-14")}>
        <Breadcrumb title={title} />

        <div className="mt-5 flex flex-col gap-5 lg:mt-8">
          {(status || date || liveUrl || githubUrl) && (
            <div className="flex flex-wrap items-center gap-2">
              {status && (
                <span className={cn(chip, "bg-mint")}>
                  <span
                    aria-hidden
                    className="size-2 rounded-full bg-dark-teal"
                  />
                  {status}
                </span>
              )}
              {date && <span className={chip}>{date}</span>}
              {liveUrl && <OutlineLink href={liveUrl}>Live site</OutlineLink>}
              {githubUrl && (
                <OutlineLink href={githubUrl}>Repository</OutlineLink>
              )}
            </div>
          )}

          <h1 className="font-display text-[36px] leading-[1.111] font-bold wrap-anywhere text-ink lg:text-[60px] lg:leading-none">
            {title}
          </h1>

          {tagline && (
            <p className="max-w-[860px] font-display text-[24px] leading-[1.333] wrap-anywhere text-dark-teal lg:text-[38px] lg:leading-[1.158]">
              {tagline}
            </p>
          )}

          {intro && (
            <div className="flex max-w-[760px] flex-col gap-4 font-body text-[15px] leading-[1.55] wrap-anywhere text-body lg:text-[16px] lg:leading-6">
              {typeof intro === "string" ? (
                <p className="whitespace-pre-line">{intro}</p>
              ) : (
                <PortableText value={intro} components={introComponents} />
              )}
            </div>
          )}
        </div>

        {sections.length > 1 && <OnThisPage sections={sections} />}
      </div>
    </div>
  )
}

export default ProjectHero
